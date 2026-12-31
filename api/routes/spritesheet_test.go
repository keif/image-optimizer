package routes

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"image"
	"image/color"
	"image/png"
	"io"
	"mime/multipart"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gofiber/fiber/v2"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// packTestSprite posts one patterned sprite to /pack-sprites and returns the response.
func packTestSprite(t *testing.T, query string) (PackSpritesResponse, []byte) {
	t.Helper()

	img := image.NewNRGBA(image.Rect(0, 0, 256, 256))
	for y := 0; y < 256; y++ {
		for x := 0; x < 256; x++ {
			// #nosec G115 - masked to one byte
			img.Set(x, y, color.NRGBA{R: uint8((x * y) & 0xff), G: uint8((x ^ y) & 0xff), B: uint8(x & 0xff), A: 255})
		}
	}

	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)
	part, err := writer.CreateFormFile("images", "sprite.png")
	require.NoError(t, err)
	require.NoError(t, png.Encode(part, img))
	require.NoError(t, writer.Close())

	app := fiber.New()
	SetupSpritesheetRoutes(app)
	req := httptest.NewRequest("POST", "/pack-sprites?"+query, body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	resp, err := app.Test(req, 30000)
	require.NoError(t, err)
	defer func() { _ = resp.Body.Close() }()

	data, err := io.ReadAll(resp.Body)
	require.NoError(t, err)
	require.Equal(t, fiber.StatusOK, resp.StatusCode, string(data))

	var result PackSpritesResponse
	require.NoError(t, json.Unmarshal(data, &result))
	require.Len(t, result.Sheets, 1)
	sheet, err := base64.StdEncoding.DecodeString(result.Sheets[0])
	require.NoError(t, err)
	return result, sheet
}

func TestPackSpritesAppliesCompressionQuality(t *testing.T) {
	_, fast := packTestSprite(t, "compressionQuality=fast")
	result, best := packTestSprite(t, "compressionQuality=best")

	assert.Less(t, len(best), len(fast), "best should be smaller than fast")

	img, err := png.Decode(bytes.NewReader(best))
	require.NoError(t, err)
	assert.Equal(t, result.Metadata[0].Width, img.Bounds().Dx())
	assert.Equal(t, result.Metadata[0].Height, img.Bounds().Dy())
}

func TestPackSpritesImagePathAndWarnings(t *testing.T) {
	result, _ := packTestSprite(t, "outputFormats=sparrow&packingMode=preserve&imagePath=spritesheet-0.png")

	assert.True(t, strings.Contains(result.OutputFiles["sparrow"].Content, `imagePath="spritesheet-0.png"`))
	assert.Empty(t, result.Warnings)
}

// TestPackingLimits checks that both packing endpoints reject out-of-range sizes and padding
// before any packing starts. Huge power-of-two limits once kept a request running forever.
func TestPackingLimits(t *testing.T) {
	img := image.NewRGBA(image.Rect(0, 0, 64, 32))
	for x := 0; x < 64; x++ {
		for y := 0; y < 32; y++ {
			img.Set(x, y, color.RGBA{R: uint8(x), G: 120, B: 200, A: 255})
		}
	}
	var sheet bytes.Buffer
	require.NoError(t, png.Encode(&sheet, img))
	const atlas = `<TextureAtlas imagePath="a.png">` +
		`<SubTexture name="a0" x="0" y="0" width="32" height="32"/>` +
		`<SubTexture name="a1" x="32" y="0" width="32" height="32"/></TextureAtlas>`

	app := fiber.New()
	app.Post("/pack-sprites", PackSprites)
	app.Post("/optimize-spritesheet", OptimizeSpritesheet)

	cases := []struct {
		query   string
		status  int
		message string
	}{
		{"", 200, ""},
		{"powerOfTwo=true&maxWidth=256&maxHeight=12288&padding=32", 200, ""},
		{"powerOfTwo=true&maxWidth=4611686018427387903", 400, "maxWidth"},
		{"powerOfTwo=true&maxHeight=4611686018427387903", 400, "maxHeight"},
		{"maxWidth=255", 400, "maxWidth"},
		{"maxWidth=12289", 400, "maxWidth"},
		{"maxHeight=-1", 400, "maxHeight"},
		{"maxHeight=abc", 400, "maxHeight"},
		{"padding=-1", 400, "padding"},
		{"padding=33", 400, "padding"},
	}
	for _, path := range []string{"/pack-sprites", "/optimize-spritesheet"} {
		for _, tc := range cases {
			t.Run(path+"?"+tc.query, func(t *testing.T) {
				body := &bytes.Buffer{}
				writer := multipart.NewWriter(body)
				for _, field := range []string{"images", "spritesheet"} {
					part, err := writer.CreateFormFile(field, "a.png")
					require.NoError(t, err)
					_, err = part.Write(sheet.Bytes())
					require.NoError(t, err)
				}
				part, err := writer.CreateFormFile("xml", "a.xml")
				require.NoError(t, err)
				_, err = io.WriteString(part, atlas)
				require.NoError(t, err)
				require.NoError(t, writer.Close())

				req := httptest.NewRequest("POST", path+"?"+tc.query, body)
				req.Header.Set("Content-Type", writer.FormDataContentType())
				resp, err := app.Test(req, 10000)
				require.NoError(t, err)
				defer func() { _ = resp.Body.Close() }()

				data, err := io.ReadAll(resp.Body)
				require.NoError(t, err)
				assert.Equal(t, tc.status, resp.StatusCode, string(data))
				assert.Contains(t, string(data), tc.message)
			})
		}
	}
}
