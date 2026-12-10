// backend/handlers/seller.go
package handlers

import (
	"math"
	"net/http"
	"strings"
	"time"

	"gebeya/models"
	"gebeya/services"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type shopInput struct {
	Name     string                 `json:"name" binding:"required,min=2"`
	Type     string                 `json:"type"`
	Bio      string                 `json:"bio"`
	City     string                 `json:"city"`
	Phone    string                 `json:"phone"`
	LogoURL  string                 `json:"logoUrl"`
	Delivery models.DeliverySettings `json:"delivery"`
	Payments models.Payments        `json:"payments"`
}

func (a *API) MyShop(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	c.JSON(http.StatusOK, shop)
}

func (a *API) UpdateShop(c *gin.Context) {
	var in shopInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "shop name is required")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	if in.Payments.OtherBanks == nil {
		in.Payments.OtherBanks = []models.BankAccount{}
	}
	shopType := in.Type
	if !models.ShopTypes[shopType] {
		shopType = shop.Type
	}
	var updated models.Shop
	err := a.Shops.FindOneAndUpdate(ctx, bson.M{"_id": shop.ID},
		bson.M{"$set": bson.M{
			"name": strings.TrimSpace(in.Name), "type": shopType, "bio": in.Bio, "city": in.City, "phone": in.Phone,
			"logoUrl": in.LogoURL, "delivery": in.Delivery, "payments": in.Payments,
		}},
		options.FindOneAndUpdate().SetReturnDocument(options.After),
	).Decode(&updated)
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not save shop")
		return
	}
	c.JSON(http.StatusOK, updated)
}

type productInput struct {
	Title           string         `json:"title" binding:"required,min=2"`
	Brand           string         `json:"brand"`
	Category        string         `json:"category" binding:"required"`
	Description     string         `json:"description"`
	Price           float64        `json:"price" binding:"required,gt=0"`
	DiscountPercent float64        `json:"discountPercent" binding:"gte=0,lt=100"`
	Colors          []models.Color `json:"colors"`
	Sizes           []string       `json:"sizes"`
	Images          []string       `json:"images" binding:"max=8"`
	CutoutURL       string         `json:"cutoutUrl"`
	View3D          models.View3D  `json:"view3d"`
	Art             models.Art     `json:"art"`
	Tags            []string       `json:"tags"`
	Stock           int            `json:"stock" binding:"gte=0"`
	PreOrder        models.PreOrder `json:"preOrder"`
	Status          string         `json:"status"`
}

func (in *productInput) normalize() {
	in.Title = strings.TrimSpace(in.Title)
	in.Brand = strings.TrimSpace(in.Brand)
	if in.Status != "hidden" {
		in.Status = "active"
	}
	colors := make([]models.Color, 0, len(in.Colors))
	for _, c := range in.Colors {
		name := strings.ToLower(strings.TrimSpace(c.Name))
		if name != "" {
			colors = append(colors, models.Color{Name: name, Hex: c.Hex})
		}
	}
	in.Colors = colors
	if in.Sizes == nil {
		in.Sizes = []string{}
	}
	if in.Images == nil {
		in.Images = []string{}
	}
	if in.Tags == nil {
		in.Tags = []string{}
	}
	if !in.PreOrder.Enabled {
		in.PreOrder.ReadyInDays = 0
	}
	in.Art.Artist = strings.TrimSpace(in.Art.Artist)
	in.Art.Medium = strings.TrimSpace(in.Art.Medium)
	in.Art.WidthCM = math.Min(math.Max(in.Art.WidthCM, 0), 1000)
	in.Art.HeightCM = math.Min(math.Max(in.Art.HeightCM, 0), 1000)
	if in.Art.Year < 0 || in.Art.Year > 2200 {
		in.Art.Year = 0
	}
	in.View3D.Preset = strings.TrimSpace(in.View3D.Preset)
	switch in.View3D.Mode {
	case "preset":
		if in.View3D.Preset == "" || len(in.View3D.Preset) > 30 {
			in.View3D.Mode = "none"
		}
	case "cutout":
		if in.CutoutURL == "" {
			in.View3D.Mode = "none"
		}
	default:
		in.View3D.Mode = "none"
	}
	if in.View3D.Mode != "preset" {
		in.View3D.Preset = ""
	}
	if in.View3D.Mode != "cutout" {
		in.CutoutURL = ""
	}
}

func (a *API) SellerProducts(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	cur, err := a.Products.Find(ctx, bson.M{"shopId": shop.ID}, // {shopId, createdAt} index
		options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}).SetLimit(200))
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not load products")
		return
	}
	items := make([]models.Product, 0, 50)
	if err := cur.All(ctx, &items); err != nil {
		fail(c, http.StatusInternalServerError, "could not load products")
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": items})
}

func (a *API) CreateProduct(c *gin.Context) {
	var in productInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "title, category and a price above zero are required")
		return
	}
	in.normalize()
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	now := time.Now().UTC()
	p := models.Product{
		ShopID: shop.ID, ShopType: shop.Type, CutoutURL: in.CutoutURL, View3D: in.View3D, Art: in.Art, Title: in.Title, Brand: in.Brand, BrandKey: strings.ToLower(in.Brand),
		Category: in.Category, Description: in.Description, Price: in.Price,
		DiscountPercent: in.DiscountPercent, Colors: in.Colors, Sizes: in.Sizes, Images: in.Images,
		Tags: in.Tags, Stock: in.Stock, PreOrder: in.PreOrder, Status: in.Status,
		CreatedAt: now, UpdatedAt: now,
	}
	res, err := a.Products.InsertOne(ctx, p)
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not save product")
		return
	}
	p.ID = res.InsertedID.(primitive.ObjectID)
	c.JSON(http.StatusCreated, p)
}

func (a *API) UpdateProduct(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		fail(c, http.StatusNotFound, "product not found")
		return
	}
	var in productInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "title, category and a price above zero are required")
		return
	}
	in.normalize()
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	var p models.Product
	err = a.Products.FindOneAndUpdate(ctx, bson.M{"_id": id, "shopId": shop.ID},
		bson.M{"$set": bson.M{
			"title": in.Title, "brand": in.Brand, "brandKey": strings.ToLower(in.Brand),
			"category": in.Category, "description": in.Description, "price": in.Price,
			"discountPercent": in.DiscountPercent, "colors": in.Colors, "sizes": in.Sizes,
			"images": in.Images, "cutoutUrl": in.CutoutURL, "view3d": in.View3D, "art": in.Art, "tags": in.Tags, "stock": in.Stock, "preOrder": in.PreOrder,
			"status": in.Status, "updatedAt": time.Now().UTC(),
		}},
		options.FindOneAndUpdate().SetReturnDocument(options.After),
	).Decode(&p)
	if err == mongo.ErrNoDocuments {
		fail(c, http.StatusNotFound, "product not found")
		return
	}
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not save product")
		return
	}
	c.JSON(http.StatusOK, p)
}

func (a *API) DeleteProduct(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		fail(c, http.StatusNotFound, "product not found")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	if _, err := a.Products.DeleteOne(ctx, bson.M{"_id": id, "shopId": shop.ID}); err != nil {
		fail(c, http.StatusInternalServerError, "could not delete product")
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (a *API) SellerOrders(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	filter := bson.M{"shopId": shop.ID}
	if v := c.Query("status"); v != "" {
		filter["status"] = v
	}
	if v := c.Query("pay"); v != "" {
		filter["payment.status"] = v
	}
	cur, err := a.Orders.Find(ctx, filter, // shopId-prefixed compound indexes cover all three shapes
		options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}).SetLimit(100))
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not load orders")
		return
	}
	orders := make([]models.Order, 0, 50)
	if err := cur.All(ctx, &orders); err != nil {
		fail(c, http.StatusInternalServerError, "could not load orders")
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": orders})
}

type reviewInput struct {
	Action string `json:"action" binding:"required,oneof=accept reject"`
	Note   string `json:"note"`
}

// ReviewPayment accepts or rejects the buyer's Telebirr / bank proof.
func (a *API) ReviewPayment(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		fail(c, http.StatusNotFound, "order not found")
		return
	}
	var in reviewInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "action must be accept or reject")
		return
	}
	if in.Action == "reject" && strings.TrimSpace(in.Note) == "" {
		fail(c, http.StatusBadRequest, "tell the buyer why the payment was rejected")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	now := time.Now().UTC()
	set := bson.M{"payment.reviewedAt": now, "updatedAt": now, "payment.reviewNote": strings.TrimSpace(in.Note)}
	if in.Action == "accept" {
		set["payment.status"] = models.PayAccepted
		set["status"] = "confirmed"
	} else {
		set["payment.status"] = models.PayRejected
	}
	res, err := a.Orders.UpdateOne(ctx,
		bson.M{"_id": id, "shopId": shop.ID, "payment.status": models.PayPending, "status": "placed"},
		bson.M{"$set": set},
	)
	if err != nil || res.MatchedCount == 0 {
		fail(c, http.StatusConflict, "this payment is not waiting for review")
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

var transitions = map[string][]string{
	"placed":    {"confirmed", "cancelled"},
	"confirmed": {"shipped", "cancelled"},
	"shipped":   {"delivered"},
}

func canMove(from, to string) bool {
	for _, next := range transitions[from] {
		if next == to {
			return true
		}
	}
	return false
}

type statusInput struct {
	Status string `json:"status" binding:"required"`
}

func (a *API) UpdateOrderStatus(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		fail(c, http.StatusNotFound, "order not found")
		return
	}
	var in statusInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "status is required")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	var o models.Order
	if err := a.Orders.FindOne(ctx, bson.M{"_id": id, "shopId": shop.ID}).Decode(&o); err != nil {
		fail(c, http.StatusNotFound, "order not found")
		return
	}
	if !canMove(o.Status, in.Status) {
		fail(c, http.StatusBadRequest, "that status change is not allowed")
		return
	}
	paid := o.Payment.Method == "cod" || o.Payment.Status == models.PayAccepted
	if in.Status == "confirmed" && !paid {
		fail(c, http.StatusBadRequest, "review the payment before confirming")
		return
	}
	set := bson.M{"status": in.Status, "updatedAt": time.Now().UTC()}
	if in.Status == "delivered" {
		set["commission"] = services.Commission(a.Cfg, o.Subtotal)
		if o.Payment.Method == "cod" {
			set["payment.status"] = models.PayCollected
		}
	}
	res, err := a.Orders.UpdateOne(ctx, bson.M{"_id": id, "shopId": shop.ID, "status": o.Status}, bson.M{"$set": set})
	if err != nil || res.MatchedCount == 0 {
		fail(c, http.StatusConflict, "the order changed, refresh and try again")
		return
	}
	if in.Status == "cancelled" {
		a.restoreStock(ctx, o)
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

type statRow struct {
	Status     string  `bson:"_id"`
	Count      int64   `bson:"count"`
	Revenue    float64 `bson:"revenue"`
	Commission float64 `bson:"commission"`
}

func (a *API) SellerStats(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()
	shop, ok := a.sellerShop(c, ctx)
	if !ok {
		return
	}
	// Index: orders {shopId:1, status:1, createdAt:-1}. $match walks the shopId prefix,
	// $group then runs only over this shop's orders, so nothing scans the collection.
	pipeline := mongo.Pipeline{
		{{Key: "$match", Value: bson.M{"shopId": shop.ID}}},
		{{Key: "$group", Value: bson.M{
			"_id":        "$status",
			"count":      bson.M{"$sum": 1},
			"revenue":    bson.M{"$sum": "$subtotal"},
			"commission": bson.M{"$sum": "$commission"},
		}}},
	}
	cur, err := a.Orders.Aggregate(ctx, pipeline)
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not load stats")
		return
	}
	var rows []statRow
	if err := cur.All(ctx, &rows); err != nil {
		fail(c, http.StatusInternalServerError, "could not load stats")
		return
	}
	byStatus := gin.H{}
	revenue, commission := 0.0, 0.0
	for _, r := range rows {
		byStatus[r.Status] = r.Count
		if r.Status == "delivered" {
			revenue, commission = r.Revenue, r.Commission
		}
	}
	pending, _ := a.Orders.CountDocuments(ctx, bson.M{"shopId": shop.ID, "payment.status": models.PayPending})
	products, _ := a.Products.CountDocuments(ctx, bson.M{"shopId": shop.ID})
	c.JSON(http.StatusOK, gin.H{
		"orders": byStatus, "revenue": revenue, "commission": commission,
		"pendingReview": pending, "products": products, "visits": shop.Visits,
		"commissionEnabled": a.Cfg.CommissionEnabled,
	})
}
