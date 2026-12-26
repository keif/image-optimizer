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
