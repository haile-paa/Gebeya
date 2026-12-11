// backend/handlers/upload.go
package handlers

import (
	"bytes"
	"io"
	"net/http"
	"path/filepath"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

const maxUpload = 6 << 20

var allowedTypes = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/webp": ".webp",
}

// Upload stores product photos, shop logos and payment screenshots.
func (a *API) Upload(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxUpload)
	header, err := c.FormFile("file")
	if err != nil {
		fail(c, http.StatusBadRequest, "choose an image under 6 MB")
		return
	}
	src, err := header.Open()
	if err != nil {
		fail(c, http.StatusBadRequest, "could not read the file")
		return
	}
	defer src.Close()

	sniff := make([]byte, 512)
	n, err := src.Read(sniff)
	if err != nil && err != io.EOF {
		fail(c, http.StatusBadRequest, "could not read the file")
		return
	}
	ext, ok := allowedTypes[http.DetectContentType(sniff[:n])]
	if !ok {
		fail(c, http.StatusBadRequest, "only JPG, PNG or WebP images are allowed")
		return
	}
	if _, err := src.Seek(0, io.SeekStart); err != nil {
		fail(c, http.StatusInternalServerError, "could not store the file")
		return
	}
	id := primitive.NewObjectID()
	name := id.Hex() + ext
	if err := a.Files.UploadFromStreamWithID(id, name, src); err != nil {
		fail(c, http.StatusInternalServerError, "could not store the file")
		return
	}
	c.JSON(http.StatusCreated, gin.H{"url": "/uploads/" + name})
}

// ServeUpload returns an image stored in MongoDB (GridFS).
func (a *API) ServeUpload(c *gin.Context) {
	name := filepath.Base(c.Param("name"))
	var buf bytes.Buffer
	if _, err := a.Files.DownloadToStreamByName(name, &buf); err != nil {
		fail(c, http.StatusNotFound, "image not found")
		return
	}
	c.Header("Cache-Control", "public, max-age=31536000, immutable")
	c.Data(http.StatusOK, http.DetectContentType(buf.Bytes()), buf.Bytes())
}
