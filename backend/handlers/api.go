// backend/handlers/api.go
package handlers

import (
	"context"
	"net/http"
	"time"

	"gebeya/config"
	"gebeya/models"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/gridfs"
)

type API struct {
	Cfg      config.Config
	Users    *mongo.Collection
	Shops    *mongo.Collection
	Products *mongo.Collection
	Orders   *mongo.Collection
	Files    *gridfs.Bucket
}

func New(cfg config.Config, d *mongo.Database) *API {
	files, err := gridfs.NewBucket(d)
	if err != nil {
		panic(err)
	}
	return &API{
		Files:    files,
		Cfg:      cfg,
		Users:    d.Collection("users"),
		Shops:    d.Collection("shops"),
		Products: d.Collection("products"),
		Orders:   d.Collection("orders"),
	}
}

func reqCtx(c *gin.Context) (context.Context, context.CancelFunc) {
	return context.WithTimeout(c.Request.Context(), 8*time.Second)
}

func fail(c *gin.Context, status int, msg string) {
	c.JSON(status, gin.H{"error": msg})
}

func uidOf(c *gin.Context) primitive.ObjectID {
	return c.MustGet("uid").(primitive.ObjectID)
}

func (a *API) sellerShop(c *gin.Context, ctx context.Context) (*models.Shop, bool) {
	var shop models.Shop
	if err := a.Shops.FindOne(ctx, bson.M{"ownerId": uidOf(c)}).Decode(&shop); err != nil {
		fail(c, http.StatusNotFound, "shop not found")
		return nil, false
	}
	return &shop, true
}

func (a *API) Config(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"currency":          "ETB",
		"commissionEnabled": a.Cfg.CommissionEnabled,
	})
}
