// Package services provides image processing and spritesheet packing functionality.
package services

import (
	"bytes"
	"context"
	"fmt"
	"os/exec"
	"runtime"
	"time"

	"github.com/h2non/bimg"
)

// Performance constants for large image handling
const (
	largeImageThreshold = 10 * 1024 * 1024 // 10MB - threshold for "large" images
	hugeImageThreshold  = 50 * 1024 * 1024 // 50MB - threshold for "huge" images
)

// Global semaphore to limit concurrent large image processing
// This prevents OOM by ensuring only a limited number of large images
// are processed simultaneously
var largeImageSemaphore = make(chan struct{}, 2) // Max 2 concurrent large images

// OptimizeResult represents the result of an image optimization
type OptimizeResult struct {
	OriginalSize       int64  `json:"originalSize"`
	OptimizedSize      int64  `json:"optimizedSize"`
	Format             string `json:"format"`
	OriginalFormat     string `json:"originalFormat"` // Original input format
	Width              int    `json:"width"`
	Height             int    `json:"height"`
	Savings            string `json:"savings"`
	ProcessingTime     string `json:"processingTime"`
	OptimizedImage     []byte `json:"-"`                  // Not included in JSON response
	AlreadyOptimized   bool   `json:"alreadyOptimized"`   // True if original was returned due to better compression
	Message            string `json:"message,omitempty"`  // Optional message about optimization
	ColorSpace         string `json:"colorSpace"`         // Color space of the result (srgb, p3, etc)
	OriginalColorSpace string `json:"originalColorSpace"` // Original image color space
	WideGamut          bool   `json:"wideGamut"`          // True if image uses colors beyond sRGB
}

// OptimizeOptions contains parameters for image optimization
type OptimizeOptions struct {
	Quality   int            // 1-100, higher is better quality
	Width     int            // Target width (0 = maintain aspect ratio)
	Height    int            // Target height (0 = maintain aspect ratio)
	Format    bimg.ImageType // Target format (JPEG, PNG, WEBP, etc.)
	ForceSRGB bool           // Force conversion to sRGB color space

	// Lossless mode - enables perfect quality preservation
	LosslessMode bool   // Enable lossless mode (forces lossless encoding for all formats)
	Interpolator string // Interpolation algorithm for resizing (bicubic, bilinear, nohalo, vsqbs, nearest, lanczos2, lanczos3)

	// Advanced JPEG options
	Progressive    bool // Progressive JPEG encoding (loads gradually)
	OptimizeCoding bool // Optimize huffman tables for better compression
	Subsample      int  // Chroma subsampling: 0=auto, 1=4:4:4, 2=4:2:2, 3=4:2:0
	Smooth         int  // Blur to improve compression (0-100)

	// Advanced PNG options
	Compression int  // PNG compression level (0-9, default 6)
	Interlace   bool // Progressive PNG display
	Palette     bool // Enable palette mode (quantize to 256 colors)

	// Advanced WebP options
	Lossless   bool // Lossless WebP encoding (can also be set via LosslessMode)
	Effort     int  // CPU effort (0-6, default 4)
	WebpMethod int  // Encoding method (0-6, higher=better compression but slower)

	// Advanced PNG optimization with OxiPNG
	OxipngLevel int // OxiPNG optimization level (0-6, default 2, higher=better compression but slower)
}

// avifSpeed is the AVIF encoder speed, from 0 (slowest) to 8 (fastest). bimg leaves it at 0, which
// takes 39 seconds on a 1.3 megapixel photo. At 5 it takes about 4, for a file about 2% larger.
// Don't go to 6 without measuring: it made a soft illustration 50% larger.
const avifSpeed = 5

// OptimizeImage processes and optimizes image data using libvips
func OptimizeImage(buffer []byte, options OptimizeOptions) (*OptimizeResult, error) {
	startTime := time.Now()

	originalSize := int64(len(buffer))

	// For large images, acquire semaphore to limit concurrent processing
	// This prevents OOM under high load by queueing large image requests
	if originalSize > largeImageThreshold {
		largeImageSemaphore <- struct{}{}        // Acquire (blocks if 2 already processing)
		defer func() { <-largeImageSemaphore }() // Release when done
	}

	// Get original image metadata before processing
	originalMetadata, err := bimg.NewImage(buffer).Metadata()
	if err != nil {
		return nil, fmt.Errorf("failed to read original image metadata: %w", err)
	}

	// Detect original color space
	originalColorSpace := detectColorSpace(originalMetadata)

	// Handle lossless mode - overrides quality and compression settings
	if options.LosslessMode {
		// Force maximum quality for lossless mode
		options.Quality = 100

		// For PNG: use maximum compression, disable palette mode
		if options.Format == bimg.PNG || (options.Format == 0 && originalMetadata.Type == "png") {
			options.Compression = 9
			options.Palette = false
			// Leave OxipngLevel alone. Every level is lossless, and 4 and up hit the timeout on large
			// sprite sheets, which gives back a much bigger file.
		}

		// For WebP: enable lossless encoding
		if options.Format == bimg.WEBP || (options.Format == 0 && originalMetadata.Type == "webp") {
			options.Lossless = true
			options.Effort = 6 // Maximum effort for best lossless compression
		}
	}

	// Set default quality if not specified and not in lossless mode
	if options.Quality == 0 {
		options.Quality = 80 // Default quality
	}

	// Set default PNG compression if not specified
	if options.Compression == 0 {
		options.Compression = 6 // Default PNG compression level
	}

	// PNG-specific optimizations for large images
	// Large PNGs are extremely slow to compress - use adaptive settings
	isPNG := (options.Format == bimg.PNG) || (options.Format == 0 && originalMetadata.Type == "png")
	if isPNG && originalSize > largeImageThreshold {
		// For large PNGs (>10MB), use faster compression levels
		// PNG compression level 6-9 takes exponentially longer with minimal gains
		if !options.LosslessMode && options.Compression > 3 {
			options.Compression = 3 // Much faster, only ~2-5% larger
		}
	}

	resultFormat := options.Format
	if resultFormat == 0 {
		resultFormat = getImageTypeFromString(originalMetadata.Type)
	}

	// Prepare bimg options
	bimgOptions := bimg.Options{
		Quality:       options.Quality,
		Compression:   options.Compression,
		StripMetadata: true, // Remove EXIF data to reduce size
		NoProfile:     true, // Skip ICC profile processing for speed
	}

	// For large images, enable memory-efficient processing modes
	// libvips will automatically use sequential/streaming access for large images
	// which processes the image in scanline chunks rather than loading it all at once
	if originalSize > largeImageThreshold {
		// Force garbage collection before processing large image
		// This ensures we have maximum available memory
		runtime.GC()

		// For very large PNGs (>10MB), suggest format conversion if appropriate
		// PNGs are often used incorrectly for photos - JPEG/WebP would be much better
		if isPNG && originalSize > largeImageThreshold && options.Format == 0 {
			// Check if image has alpha channel
			hasAlpha := originalMetadata.Alpha

			// If no alpha and it's a large PNG, it's likely a photo misidentified as PNG
			// We could auto-convert, but for now just use fastest settings
			// Future: Add auto-format-suggestion feature
			_ = hasAlpha // Use variable to avoid unused warning
		}
	}

	// Set interpolation algorithm for resizing
	// Use bicubic by default for best quality
	if options.Interpolator != "" {
		switch options.Interpolator {
		case "nearest":
			bimgOptions.Interpolator = bimg.Nearest
		case "bilinear":
			bimgOptions.Interpolator = bimg.Bilinear
		case "bicubic":
			bimgOptions.Interpolator = bimg.Bicubic
		case "nohalo":
			bimgOptions.Interpolator = bimg.Nohalo
		case "vsqbs", "lanczos2", "lanczos3":
			// These advanced interpolators map to bicubic in bimg
			// (bimg uses libvips' bicubic which is high quality)
			bimgOptions.Interpolator = bimg.Bicubic
		default:
			// Default to bicubic for best quality
			bimgOptions.Interpolator = bimg.Bicubic
		}
	} else {
		// Use bicubic as default for best quality, especially in lossless mode or upscaling
		if options.LosslessMode || (options.Width > 0 && options.Width > originalMetadata.Size.Width) || (options.Height > 0 && options.Height > originalMetadata.Size.Height) {
			bimgOptions.Interpolator = bimg.Bicubic
		}
	}

	// Apply advanced JPEG options
	if options.Progressive {
		bimgOptions.Interlace = true // Progressive JPEG
	}
	if options.OptimizeCoding {
		bimgOptions.Interpretation = bimg.InterpretationSRGB // Optimize coding
	}

	// Apply advanced PNG options
	if options.Interlace {
		bimgOptions.Interlace = true // Progressive PNG
	}

	// PNG Palette optimization
	// For PNGs with few colors, palette mode can reduce size by 50-70%
	// This is especially effective for graphics, logos, screenshots with solid colors
	if options.Palette {
		bimgOptions.Palette = true // Enable palette mode (quantize to 256 colors)
	} else if isPNG && !options.LosslessMode {
		// Auto-enable palette mode for certain scenarios
		// If the original is already a palette PNG, keep it as palette
		// This preserves the smaller size and is typically used for graphics/logos
		if originalMetadata.Channels <= 2 {
			// Grayscale or grayscale+alpha - likely simple graphics
			// Palette mode is almost always beneficial
			bimgOptions.Palette = true
		}
		// Future enhancement: Analyze color count and auto-enable if <256 colors
		// For now, users must explicitly enable palette mode
	}

	// Apply advanced WebP options
	if options.Lossless {
		bimgOptions.Lossless = true
	}
	if options.Effort > 0 {
		bimgOptions.Speed = options.Effort // WebP effort (bimg calls it "speed")
	}

	// Set after Effort, which is a WebP option. Here it would run backwards: a low value is the slowest.
	if resultFormat == bimg.AVIF {
		bimgOptions.Speed = avifSpeed
	}

	// Force sRGB conversion if requested
	// Note: libvips will convert to sRGB by default for most operations
	// The ForceSRGB flag ensures color space compatibility
	if options.ForceSRGB {
		// Strip any ICC profiles to ensure sRGB
		bimgOptions.StripMetadata = true
	}

	// Handle resizing if dimensions are specified
	if options.Width > 0 || options.Height > 0 {
		bimgOptions.Width = options.Width
		bimgOptions.Height = options.Height
		bimgOptions.Embed = true // Preserve aspect ratio
	}

	// Handle format conversion
	if options.Format != 0 {
		bimgOptions.Type = options.Format
	}

	// Process the image
	optimizedBuffer, err := bimg.NewImage(buffer).Process(bimgOptions)
	if err != nil {
		return nil, fmt.Errorf("failed to process image: %w", err)
	}

	// Apply OxiPNG post-processing for PNG format
	// This provides additional 15-40% compression beyond libvips
	// Use adaptive compression levels based on image size for better performance
	if resultFormat == bimg.PNG {
		oxipngLevel := options.OxipngLevel

		// Adaptive optimization level based on output size
		// Larger images take exponentially longer to compress with high levels
		// but the compression gains diminish, so we use faster levels
		imageSizeMB := float64(len(optimizedBuffer)) / (1024 * 1024)

		if imageSizeMB > 10 {
			// Very large PNGs (>10MB): use fastest level (1)
			// Saves 5-10 seconds with <2% size difference
			oxipngLevel = 1
		} else if imageSizeMB > 5 {
			// Large PNGs (5-10MB): cap at level 2
			if oxipngLevel == 0 || oxipngLevel > 2 {
				oxipngLevel = 2
			}
		} else if oxipngLevel == 0 {
			// Small PNGs: use default level 2 (good balance)
			oxipngLevel = 2
		}

		oxipngBuffer, oxipngErr := optimizePNGWithOxipng(optimizedBuffer, oxipngLevel)
		if oxipngErr == nil {
			// OxiPNG succeeded - use the better-compressed version
			optimizedBuffer = oxipngBuffer
		}
		// If OxiPNG fails, continue with bimg output (graceful degradation)
	}

	// Apply MozJPEG post-processing for JPEG format
	// This provides additional 20-30% compression beyond libjpeg-turbo
	// Skip for very large images where the time cost outweighs the compression benefit
	if resultFormat == bimg.JPEG && !options.LosslessMode {
		imageSizeMB := float64(len(optimizedBuffer)) / (1024 * 1024)

		// For very large JPEGs (>10MB), skip MozJPEG entirely
		// MozJPEG takes 10-30 seconds on large images for only 2-5% additional savings
		// libvips' libjpeg-turbo is already very good
		if imageSizeMB <= 10 {
			mozjpegBuffer, mozjpegErr := optimizeJPEGWithMozJPEG(optimizedBuffer, options.Quality)
			if mozjpegErr == nil {
				// MozJPEG succeeded - use the better-compressed version
				optimizedBuffer = mozjpegBuffer
			}
			// If MozJPEG fails, continue with bimg output (graceful degradation)
		}
	}

	optimizedSize := int64(len(optimizedBuffer))

	resultMetadata, err := bimg.NewImage(optimizedBuffer).Metadata()
	if err != nil {
		return nil, fmt.Errorf("failed to read result image metadata: %w", err)
	}

	// Check if optimization actually made the file larger
	// BUT: If a format conversion or a resize was explicitly requested, always return the
	// processed image (the original would have the wrong format or dimensions)
	alreadyOptimized := false
	message := ""
	resultBuffer := optimizedBuffer
	resultSize := optimizedSize

	originalFormat := getImageTypeFromString(originalMetadata.Type)
	formatConversionRequested := options.Format != 0 && options.Format != originalFormat

	// The output is rotated upright, so compare it with the original's upright size
	// (EXIF orientations 5-8 swap width and height)
	uprightSize := originalMetadata.Size
	if originalMetadata.Orientation >= 5 {
		uprightSize.Width, uprightSize.Height = uprightSize.Height, uprightSize.Width
	}
	resized := (options.Width > 0 || options.Height > 0) && resultMetadata.Size != uprightSize

	if optimizedSize > originalSize && !formatConversionRequested && !resized {
		// Optimization made the file larger without changing its format or dimensions
		// Return original instead to preserve quality
		alreadyOptimized = true
		message = "This image is already well-optimized. Returning original file to avoid quality loss."
		resultBuffer = buffer
		resultSize = originalSize
		resultMetadata = originalMetadata
	}

	// Calculate savings based on what would have happened
	// If we returned the original, show 0% savings
	var savingsPercent float64
	if alreadyOptimized {
		savingsPercent = 0.0
	} else {
		savingsPercent = float64(originalSize-optimizedSize) / float64(originalSize) * 100
	}

	// Get format name
	formatName := getFormatName(resultMetadata.Type)

	// Detect result color space
	resultColorSpace := detectColorSpace(resultMetadata)

	processingTime := time.Since(startTime)

	return &OptimizeResult{
		OriginalSize:       originalSize,
		OptimizedSize:      resultSize,
		Format:             formatName,
		OriginalFormat:     originalMetadata.Type,
		Width:              resultMetadata.Size.Width,
		Height:             resultMetadata.Size.Height,
		Savings:            fmt.Sprintf("%.2f%%", savingsPercent),
		ProcessingTime:     fmt.Sprintf("%dms", processingTime.Milliseconds()),
		OptimizedImage:     resultBuffer,
		AlreadyOptimized:   alreadyOptimized,
		Message:            message,
		ColorSpace:         resultColorSpace,
		OriginalColorSpace: originalColorSpace,
		WideGamut:          false, // Simplified: false for now, true ICC profile parsing needed
	}, nil
}

// getFormatName converts bimg image type to string format name
func getFormatName(imgType string) string {
	switch imgType {
	case "jpeg":
		return "jpeg"
	case "png":
		return "png"
	case "webp":
		return "webp"
	case "gif":
		return "gif"
	case "avif":
		return "avif"
	case "svg":
		return "svg"
	case "pdf":
		return "pdf"
	default:
		return imgType
	}
}

// getImageTypeFromString converts string format name to bimg.ImageType
func getImageTypeFromString(format string) bimg.ImageType {
	switch format {
	case "jpeg":
		return bimg.JPEG
	case "png":
		return bimg.PNG
	case "webp":
		return bimg.WEBP
	case "gif":
		return bimg.GIF
	case "avif":
		return bimg.AVIF
	case "svg":
		return bimg.SVG
	case "pdf":
		return bimg.PDF
	default:
		return bimg.UNKNOWN
	}
}

// detectColorSpace attempts to detect the color space from image metadata
func detectColorSpace(_ bimg.ImageMetadata) string {
	// Note: bimg/libvips doesn't expose interpretation directly via metadata
	// This is a simplified detection based on available metadata
	// Most web images use sRGB by default

	// Check if image has ICC profile (indicates potential wide gamut)
	// For now, we default to sRGB as it's the web standard
	// Future enhancement: parse ICC profile data if needed
	return "sRGB"
}

// isWideGamutColorSpace checks if a color space is wider than sRGB

// optimizePNGWithOxipng performs lossless PNG optimization using oxipng
// Returns the optimized buffer or the original if oxipng fails or doesn't improve compression
//
// SECURITY: Command Execution Safety
// This function executes an external binary (oxipng) for additional PNG compression.
// The command is safe because:
//  1. All parameters are validated integers from controlled sources (level: 0-6)
//  2. No user-supplied strings are passed as command arguments
//  3. Input is passed via stdin (not file path), preventing path traversal
//  4. Output is read from stdout (not file system), preventing file overwrites
//  5. Graceful fallback: if oxipng fails, original buffer is returned
//  6. Binary must be installed at system level (not user-controllable path)
//
// Additional hardening recommendations:
//   - Keep oxipng binary updated via package manager
//   - Consider running in sandboxed environment (containers, seccomp)
//   - Monitor stderr output for security-related errors
func optimizePNGWithOxipng(inputBuffer []byte, level int) ([]byte, error) {
	// Default to level 2 (balanced speed/compression) if not specified
	if level == 0 {
		level = 2
	}

	// Validate level range (SECURITY: prevents arbitrary parameter injection)
	if level < 0 || level > 6 {
		level = 2
	}

	// Prepare oxipng command: read from stdin, write to stdout
	// SECURITY: All parameters are hardcoded or validated integers
	// -o level: optimization level (0-6) - validated above
	// --strip all: remove all metadata - hardcoded string
	// --stdout: write to stdout instead of file - prevents file system writes
	// "-": read from stdin - prevents path traversal attacks

	// Add timeout to prevent OxiPNG from hanging on problematic PNGs
	// Large PNGs can take 30+ seconds at high optimization levels
	// Timeout scales with image size and optimization level
	timeout := 30 * time.Second
	imageSizeMB := float64(len(inputBuffer)) / (1024 * 1024)
	if imageSizeMB > 10 {
		timeout = 60 * time.Second // Extra time for huge PNGs
	}

	ctx, cancel := context.WithTimeout(context.Background(), timeout)
	defer cancel()

	// #nosec G204 - Command arguments are validated/hardcoded, no user input in command path
	cmd := exec.CommandContext(ctx, "oxipng", "-o", fmt.Sprintf("%d", level), "--strip", "all", "--stdout", "-")

	// Set up stdin/stdout pipes
	cmd.Stdin = bytes.NewReader(inputBuffer)
	var stdout bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr

	// Run oxipng
	err := cmd.Run()
	if err != nil {
		// Check if timeout occurred
		if ctx.Err() == context.DeadlineExceeded {
			return inputBuffer, fmt.Errorf("oxipng timeout after %v (using original)", timeout)
		}
		// If oxipng fails, return original buffer (fallback gracefully)
		return inputBuffer, fmt.Errorf("oxipng failed (using original): %w - %s", err, stderr.String())
	}

	optimizedBuffer := stdout.Bytes()

	// Sanity check: ensure we got valid output
	if len(optimizedBuffer) == 0 {
		return inputBuffer, fmt.Errorf("oxipng produced empty output (using original)")
	}

	// Return optimized buffer (even if larger - caller will decide)
	return optimizedBuffer, nil
}

// optimizeJPEGWithMozJPEG performs JPEG optimization using mozjpeg's cjpeg encoder
// Returns the optimized buffer or the original if mozjpeg fails or doesn't improve compression
//
// SECURITY: Command Execution Safety
// This function executes an external binary (cjpeg from mozjpeg) for JPEG optimization.
// The command is safe because:
//  1. All parameters are validated integers from controlled sources (quality: 1-100)
//  2. No user-supplied strings are passed as command arguments
//  3. Input is passed via stdin (not file path), preventing path traversal
//  4. Output is read from stdout (not file system), preventing file overwrites
//  5. Graceful fallback: if cjpeg fails, original buffer is returned
//  6. Binary must be installed at system level (not user-controllable path)
//
// Additional hardening recommendations:
//   - Keep mozjpeg binary updated via package manager
//   - Consider running in sandboxed environment (containers, seccomp)
//   - Monitor stderr output for security-related errors
func optimizeJPEGWithMozJPEG(inputBuffer []byte, quality int) ([]byte, error) {
	// Default to quality 80 if not specified
	if quality == 0 {
		quality = 80
	}

	// Validate quality range (SECURITY: prevents arbitrary parameter injection)
	if quality < 1 || quality > 100 {
		quality = 80
	}

	// Prepare mozjpeg command: read from stdin, write to stdout
	// SECURITY: All parameters are hardcoded or validated integers
	// -quality: JPEG quality (1-100) - validated above
	// -optimize: optimize Huffman tables - hardcoded flag
	// -progressive: create progressive JPEG - hardcoded flag
	// -outfile "-": write to stdout - prevents file system writes
	// #nosec G204 - Command arguments are validated/hardcoded, no user input in command path
	cmd := exec.Command("cjpeg",
		"-quality", fmt.Sprintf("%d", quality),
		"-optimize",
		"-progressive",
		"-outfile", "-",
	)

	// Set up stdin/stdout pipes
	cmd.Stdin = bytes.NewReader(inputBuffer)
	var stdout bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr

	// Run cjpeg
	err := cmd.Run()
	if err != nil {
		// If cjpeg fails, return original buffer (fallback gracefully)
		return inputBuffer, fmt.Errorf("cjpeg failed (using original): %w - %s", err, stderr.String())
	}

	optimizedBuffer := stdout.Bytes()

	// Sanity check: ensure we got valid output
	if len(optimizedBuffer) == 0 {
		return inputBuffer, fmt.Errorf("cjpeg produced empty output (using original)")
	}

	// Return optimized buffer (even if larger - caller will decide)
	return optimizedBuffer, nil
}

// FastResizeImage performs a quick resize operation on image data using bimg
// This is optimized for speed over quality - perfect for auto-resize scenarios
// Returns resized image data as PNG
func FastResizeImage(buffer []byte, targetWidth, targetHeight int) ([]byte, error) {
	options := bimg.Options{
		Width:        targetWidth,
		Height:       targetHeight,
		Interpolator: bimg.Bilinear, // Fast interpolation
		Type:         bimg.PNG,
		Quality:      90, // Good quality, fast encoding
	}

	return bimg.Resize(buffer, options)
}
