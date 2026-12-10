// backend/handlers/auth.go
package handlers

import (
	"context"
	"net/http"
	"strings"
	"time"

	"gebeya/models"
	"gebeya/utils"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type registerInput struct {
	Name     string `json:"name" binding:"required,min=2"`
	Phone    string `json:"phone" binding:"required,min=9"`
	Email    string `json:"email"`
	Password string `json:"password" binding:"required,min=6"`
	Role     string `json:"role"`
	ShopName string `json:"shopName"`
	ShopType string `json:"shopType"`
}

type loginInput struct {
	Phone    string `json:"phone" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func (a *API) createShop(ctx context.Context, owner models.User, name, shopType string) (*models.Shop, error) {
	base := utils.Slugify(name)
	shop := models.Shop{
		OwnerID:   owner.ID,
		Name:      name,
		Type:      shopType,
		Phone:     owner.Phone,
		Delivery:  models.DeliverySettings{Enabled: true, PickupEnabled: true},
		Payments:  models.Payments{CashOnDelivery: true, OtherBanks: []models.BankAccount{}},
		CreatedAt: time.Now().UTC(),
	}
	var lastErr error
	for attempt := 0; attempt < 5; attempt++ {
		shop.Slug = base
		if attempt > 0 {
			shop.Slug = base + "-" + utils.RandomSuffix(3)
		}
		res, err := a.Shops.InsertOne(ctx, shop)
		if err == nil {
			shop.ID = res.InsertedID.(primitive.ObjectID)
			return &shop, nil
		}
		lastErr = err
		if !mongo.IsDuplicateKeyError(err) {
			return nil, err
		}
	}
	return nil, lastErr
}

func (a *API) session(c *gin.Context, status int, user models.User, shop *models.Shop) {
	token, err := utils.SignToken(user.ID, user.Role, a.Cfg.JWTSecret, 30*24*time.Hour)
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not start session")
		return
	}
	c.JSON(status, gin.H{"token": token, "user": user, "shop": shop})
}

func (a *API) Register(c *gin.Context) {
	var in registerInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "name, phone and a password of 6 or more characters are required")
		return
	}
	role := "buyer"
	shopName := strings.TrimSpace(in.ShopName)
	if in.Role == "seller" {
		role = "seller"
	}
	if role == "seller" && len(shopName) < 2 {
		fail(c, http.StatusBadRequest, "shop name is required for sellers")
		return
	}
	shopType := in.ShopType
	if !models.ShopTypes[shopType] {
		shopType = "general"
	}
	hash, err := utils.HashPassword(in.Password)
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not create account")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()

	user := models.User{
		Name:         strings.TrimSpace(in.Name),
		Phone:        utils.NormalizePhone(in.Phone),
		Email:        strings.TrimSpace(in.Email),
		PasswordHash: hash,
		Role:         role,
		CreatedAt:    time.Now().UTC(),
	}
	res, err := a.Users.InsertOne(ctx, user)
	if mongo.IsDuplicateKeyError(err) {
		fail(c, http.StatusConflict, "this phone number is already registered")
		return
	}
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not create account")
		return
	}
	user.ID = res.InsertedID.(primitive.ObjectID)

	var shop *models.Shop
	if role == "seller" {
		shop, err = a.createShop(ctx, user, shopName, shopType)
		if err != nil {
			_, _ = a.Users.DeleteOne(ctx, bson.M{"_id": user.ID})
			fail(c, http.StatusInternalServerError, "could not create your shop")
			return
		}
	}
	a.session(c, http.StatusCreated, user, shop)
}

func (a *API) Login(c *gin.Context) {
	var in loginInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "phone and password are required")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()

	var user models.User
	err := a.Users.FindOne(ctx, bson.M{"phone": utils.NormalizePhone(in.Phone)}).Decode(&user)
	if err != nil || !utils.CheckPassword(user.PasswordHash, in.Password) {
		fail(c, http.StatusUnauthorized, "wrong phone number or password")
		return
	}
	var shop *models.Shop
	if user.Role == "seller" {
		var s models.Shop
		if a.Shops.FindOne(ctx, bson.M{"ownerId": user.ID}).Decode(&s) == nil {
			shop = &s
		}
	}
	a.session(c, http.StatusOK, user, shop)
}

func (a *API) Me(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()

	var user models.User
	if err := a.Users.FindOne(ctx, bson.M{"_id": uidOf(c)}).Decode(&user); err != nil {
		fail(c, http.StatusUnauthorized, "account not found")
		return
	}
	var shop *models.Shop
	if user.Role == "seller" {
		var s models.Shop
		if a.Shops.FindOne(ctx, bson.M{"ownerId": user.ID}).Decode(&s) == nil {
			shop = &s
		}
	}
	c.JSON(http.StatusOK, gin.H{"user": user, "shop": shop})
}
