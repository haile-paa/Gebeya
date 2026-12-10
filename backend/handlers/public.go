// backend/handlers/public.go
package handlers

import (
	"context"
	"net/http"
	"strconv"
	"strings"

	"gebeya/models"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func (a *API) attachShops(ctx context.Context, items []models.Product) {
	seen := map[primitive.ObjectID]bool{}
	ids := make([]primitive.ObjectID, 0, len(items))
	for _, p := range items {
		if !seen[p.ShopID] {
			seen[p.ShopID] = true
			ids = append(ids, p.ShopID)
		}
	}
	if len(ids) == 0 {
		return
	}
	cur, err := a.Shops.Find(ctx, bson.M{"_id": bson.M{"$in": ids}}) // _id index
	if err != nil {
		return
	}
	var shops []models.ShopLite
	if err := cur.All(ctx, &shops); err != nil {
		return
	}
	byID := make(map[primitive.ObjectID]*models.ShopLite, len(shops))
	for i := range shops {
		byID[shops[i].ID] = &shops[i]
	}
	for i := range items {
		items[i].Shop = byID[items[i].ShopID]
	}
}

func sortFor(key string) bson.D {
	switch key {
	case "price_asc":
		return bson.D{{Key: "price", Value: 1}}
	case "price_desc":
		return bson.D{{Key: "price", Value: -1}}
	case "discount":
		return bson.D{{Key: "discountPercent", Value: -1}}
	}
	return bson.D{{Key: "createdAt", Value: -1}}
}

func (a *API) ListProducts(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()

	empty := gin.H{"items": []models.Product{}, "total": 0, "page": 1}
	filter := bson.M{"status": "active"}

	if slug := c.Query("shop"); slug != "" {
		var s models.ShopLite
		err := a.Shops.FindOne(ctx, bson.M{"slug": slug}).Decode(&s)
		if err != nil {
			c.JSON(http.StatusOK, empty)
			return
		}
		filter["shopId"] = s.ID
	}
	if q := strings.TrimSpace(c.Query("q")); q != "" {
		filter["$text"] = bson.M{"$search": q}
	}
	if v := c.Query("shopType"); models.ShopTypes[v] {
		filter["shopType"] = v
	}
	if v := c.Query("category"); v != "" {
		filter["category"] = v
	}
	if v := strings.ToLower(strings.TrimSpace(c.Query("brand"))); v != "" {
		filter["brandKey"] = v
	}
	if v := strings.ToLower(strings.TrimSpace(c.Query("color"))); v != "" {
		filter["colors.name"] = v
	}
	price := bson.M{}
	if v, err := strconv.ParseFloat(c.Query("minPrice"), 64); err == nil {
		price["$gte"] = v
	}
	if v, err := strconv.ParseFloat(c.Query("maxPrice"), 64); err == nil {
		price["$lte"] = v
	}
	if len(price) > 0 {
		filter["price"] = price
	}
	if c.Query("preorder") == "1" {
		filter["preOrder.enabled"] = true
	}
	sortKey := c.Query("sort")
	if c.Query("deals") == "1" {
		filter["discountPercent"] = bson.M{"$gt": 0}
		if sortKey == "" {
			sortKey = "discount"
		}
	}

	page, _ := strconv.Atoi(c.Query("page"))
	if page < 1 {
		page = 1
	}
	limit, _ := strconv.Atoi(c.Query("limit"))
	if limit < 1 || limit > 60 {
		limit = 24
	}

	opts := options.Find().SetSort(sortFor(sortKey)).SetSkip(int64((page - 1) * limit)).SetLimit(int64(limit))
	cur, err := a.Products.Find(ctx, filter, opts)
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not load products")
		return
	}
	items := make([]models.Product, 0, limit)
	if err := cur.All(ctx, &items); err != nil {
		fail(c, http.StatusInternalServerError, "could not load products")
		return
	}
	total, err := a.Products.CountDocuments(ctx, filter)
	if err != nil {
		total = int64(len(items))
	}
	a.attachShops(ctx, items)
	c.JSON(http.StatusOK, gin.H{"items": items, "total": total, "page": page})
}

func (a *API) GetProduct(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		fail(c, http.StatusNotFound, "product not found")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()

	var p models.Product
	if err := a.Products.FindOne(ctx, bson.M{"_id": id, "status": "active"}).Decode(&p); err != nil {
		fail(c, http.StatusNotFound, "product not found")
		return
	}
	list := []models.Product{p}
	a.attachShops(ctx, list)
	c.JSON(http.StatusOK, list[0])
}

// GetShop serves a seller's public shop. ?view=1 also counts the visit in the same write.
func (a *API) GetShop(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()

	var shop models.Shop
	filter := bson.M{"slug": c.Param("slug")} // unique slug index
	var err error
	if c.Query("view") == "1" {
		err = a.Shops.FindOneAndUpdate(
			ctx, filter,
			bson.M{"$inc": bson.M{"visits": 1}},
			options.FindOneAndUpdate().SetReturnDocument(options.After),
		).Decode(&shop)
	} else {
		err = a.Shops.FindOne(ctx, filter).Decode(&shop)
	}
	if err != nil {
		fail(c, http.StatusNotFound, "shop not found")
		return
	}
	c.JSON(http.StatusOK, shop)
}
