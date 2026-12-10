// backend/handlers/orders.go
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
	"go.mongodb.org/mongo-driver/mongo/options"
)

type itemInput struct {
	ProductID string `json:"productId" binding:"required"`
	Color     string `json:"color"`
	Size      string `json:"size"`
	Qty       int    `json:"qty" binding:"required,min=1,max=20"`
}

type deliveryInput struct {
	Method  string `json:"method"`
	Name    string `json:"name"`
	Phone   string `json:"phone"`
	City    string `json:"city"`
	Address string `json:"address"`
}

type orderInput struct {
	ShopID        string        `json:"shopId" binding:"required"`
	Items         []itemInput   `json:"items" binding:"required,min=1,dive"`
	Delivery      deliveryInput `json:"delivery"`
	PaymentMethod string        `json:"paymentMethod" binding:"required"`
	BankName      string        `json:"bankName"`
	ScreenshotURL string        `json:"screenshotUrl"`
	MessageText   string        `json:"messageText"`
	Reference     string        `json:"reference"`
}

type reservation struct {
	id  primitive.ObjectID
	qty int
}

func hasBank(banks []models.BankAccount, name string) bool {
	for _, b := range banks {
		if strings.EqualFold(b.Bank, name) && b.Number != "" {
			return true
		}
	}
	return false
}

func validatePayment(s models.Shop, in orderInput) string {
	switch in.PaymentMethod {
	case "cod":
		if !s.Payments.CashOnDelivery {
			return "this shop does not take cash on delivery"
		}
		return ""
	case "telebirr":
		if s.Payments.Telebirr.Number == "" {
			return "this shop does not take Telebirr"
		}
	case "cbe":
		if s.Payments.CBE.Number == "" {
			return "this shop does not take CBE transfers"
		}
	case "bank":
		if !hasBank(s.Payments.OtherBanks, in.BankName) {
			return "choose one of the shop's bank accounts"
		}
	default:
		return "choose a payment method"
	}
	if in.ScreenshotURL == "" && strings.TrimSpace(in.MessageText) == "" {
		return "attach your payment screenshot or paste the confirmation message"
	}
	return ""
}

func validateDelivery(s models.Shop, d deliveryInput) string {
	if strings.TrimSpace(d.Name) == "" || strings.TrimSpace(d.Phone) == "" {
		return "name and phone are required"
	}
	switch d.Method {
	case "delivery":
		if !s.Delivery.Enabled {
			return "this shop does not deliver"
		}
		if strings.TrimSpace(d.City) == "" || strings.TrimSpace(d.Address) == "" {
			return "city and address are required for delivery"
		}
	case "pickup":
		if !s.Delivery.PickupEnabled {
			return "this shop does not offer pickup"
		}
	default:
		return "choose delivery or pickup"
	}
	return ""
}

func (a *API) release(reserved []reservation) {
	if len(reserved) == 0 {
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), 8*time.Second)
	defer cancel()
	for _, r := range reserved {
		_, _ = a.Products.UpdateOne(ctx, bson.M{"_id": r.id}, bson.M{"$inc": bson.M{"stock": r.qty}})
	}
}

func (a *API) buildLines(ctx context.Context, shopID primitive.ObjectID, in []itemInput) ([]models.OrderItem, []reservation, string) {
	lines := make([]models.OrderItem, 0, len(in))
	reserved := make([]reservation, 0, len(in))

	for _, it := range in {
		pid, err := primitive.ObjectIDFromHex(it.ProductID)
		if err != nil {
			return nil, reserved, "an item in your cart is invalid"
		}
		var p models.Product
		err = a.Products.FindOne(ctx, bson.M{"_id": pid, "shopId": shopID, "status": "active"}).Decode(&p)
		if err != nil {
			return nil, reserved, "an item in your cart is no longer available"
		}
		color := strings.ToLower(strings.TrimSpace(it.Color))
		if len(p.Colors) > 0 && !hasColor(p.Colors, color) {
			return nil, reserved, "choose a colour for " + p.Title
		}
		if len(p.Sizes) > 0 && !hasSize(p.Sizes, it.Size) {
			return nil, reserved, "choose a size for " + p.Title
		}
		if !p.PreOrder.Enabled {
			res, err := a.Products.UpdateOne(ctx,
				bson.M{"_id": pid, "stock": bson.M{"$gte": it.Qty}},
				bson.M{"$inc": bson.M{"stock": -it.Qty}},
			)
			if err != nil || res.MatchedCount == 0 {
				return nil, reserved, "not enough stock for " + p.Title
			}
			reserved = append(reserved, reservation{id: pid, qty: it.Qty})
		}
		image := ""
		if len(p.Images) > 0 {
			image = p.Images[0]
		}
		lines = append(lines, models.OrderItem{
			ProductID: pid, Title: p.Title, Brand: p.Brand, Image: image,
			Color: color, Size: it.Size, Qty: it.Qty,
			UnitPrice: utils.Round2(p.Price * (1 - p.DiscountPercent/100)),
			PreOrder:  p.PreOrder.Enabled,
		})
	}
	return lines, reserved, ""
}

func hasColor(colors []models.Color, name string) bool {
	for _, c := range colors {
		if strings.EqualFold(c.Name, name) {
			return true
		}
	}
	return false
}

func hasSize(sizes []string, size string) bool {
	for _, s := range sizes {
		if s == size {
			return true
		}
	}
	return false
}

// CreateOrder places one order with one shop. A cart with several shops is checked out shop by shop.
func (a *API) CreateOrder(c *gin.Context) {
	var in orderInput
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "invalid order")
		return
	}
	shopID, err := primitive.ObjectIDFromHex(in.ShopID)
	if err != nil {
		fail(c, http.StatusBadRequest, "invalid shop")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()

	var shop models.Shop
	if err := a.Shops.FindOne(ctx, bson.M{"_id": shopID}).Decode(&shop); err != nil {
		fail(c, http.StatusNotFound, "shop not found")
		return
	}
	if msg := validatePayment(shop, in); msg != "" {
		fail(c, http.StatusBadRequest, msg)
		return
	}
	if msg := validateDelivery(shop, in.Delivery); msg != "" {
		fail(c, http.StatusBadRequest, msg)
		return
	}
	lines, reserved, msg := a.buildLines(ctx, shop.ID, in.Items)
	if msg != "" {
		a.release(reserved)
		fail(c, http.StatusConflict, msg)
		return
	}

	subtotal, isPre := 0.0, false
	for _, l := range lines {
		subtotal += l.UnitPrice * float64(l.Qty)
		isPre = isPre || l.PreOrder
	}
	subtotal = utils.Round2(subtotal)
	fee := 0.0
	if in.Delivery.Method == "delivery" {
		fee = shop.Delivery.Fee
		if shop.Delivery.FreeOver > 0 && subtotal >= shop.Delivery.FreeOver {
			fee = 0
		}
	}

	payStatus := models.PayPending
	if in.PaymentMethod == "cod" {
		payStatus = models.PayCOD
	}
	now := time.Now().UTC()
	oid := primitive.NewObjectID()
	order := models.Order{
		ID:          oid,
		Code:        "GB-" + strings.ToUpper(oid.Hex()[16:]),
		BuyerID:     uidOf(c),
		ShopID:      shop.ID,
		ShopName:    shop.Name,
		ShopSlug:    shop.Slug,
		Items:       lines,
		Subtotal:    subtotal,
		DeliveryFee: fee,
		Total:       utils.Round2(subtotal + fee),
		IsPreOrder:  isPre,
		Delivery: models.DeliveryInfo{
			Method: in.Delivery.Method, Name: strings.TrimSpace(in.Delivery.Name),
			Phone: utils.NormalizePhone(in.Delivery.Phone), City: strings.TrimSpace(in.Delivery.City),
			Address: strings.TrimSpace(in.Delivery.Address),
		},
		Payment: models.PaymentInfo{
			Method: in.PaymentMethod, BankName: in.BankName, Status: payStatus,
			ScreenshotURL: in.ScreenshotURL, MessageText: strings.TrimSpace(in.MessageText),
			Reference: strings.TrimSpace(in.Reference),
		},
		Status:    "placed",
		CreatedAt: now,
		UpdatedAt: now,
	}
	if _, err := a.Orders.InsertOne(ctx, order); err != nil {
		a.release(reserved)
		fail(c, http.StatusInternalServerError, "could not place the order")
		return
	}
	c.JSON(http.StatusCreated, order)
}

func (a *API) MyOrders(c *gin.Context) {
	ctx, cancel := reqCtx(c)
	defer cancel()

	cur, err := a.Orders.Find(ctx, bson.M{"buyerId": uidOf(c)}, // {buyerId, createdAt} index
		options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}).SetLimit(50))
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

type proofInput struct {
	ScreenshotURL string `json:"screenshotUrl"`
	MessageText   string `json:"messageText"`
	Reference     string `json:"reference"`
}

// ResubmitProof lets a buyer replace the proof after the seller rejected it.
func (a *API) ResubmitProof(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		fail(c, http.StatusNotFound, "order not found")
		return
	}
	var in proofInput
	if err := c.ShouldBindJSON(&in); err != nil || (in.ScreenshotURL == "" && strings.TrimSpace(in.MessageText) == "") {
		fail(c, http.StatusBadRequest, "attach a screenshot or paste the confirmation message")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()

	res, err := a.Orders.UpdateOne(ctx,
		bson.M{"_id": id, "buyerId": uidOf(c), "payment.status": models.PayRejected},
		bson.M{"$set": bson.M{
			"payment.status":        models.PayPending,
			"payment.screenshotUrl": in.ScreenshotURL,
			"payment.messageText":   strings.TrimSpace(in.MessageText),
			"payment.reference":     strings.TrimSpace(in.Reference),
			"payment.reviewNote":    "",
			"updatedAt":             time.Now().UTC(),
		}},
	)
	if err != nil || res.MatchedCount == 0 {
		fail(c, http.StatusConflict, "this order cannot take new proof")
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (a *API) restoreStock(ctx context.Context, o models.Order) {
	for _, it := range o.Items {
		if it.PreOrder {
			continue
		}
		_, _ = a.Products.UpdateOne(ctx, bson.M{"_id": it.ProductID}, bson.M{"$inc": bson.M{"stock": it.Qty}})
	}
}

// CancelOrder: a buyer can cancel until the seller has accepted the payment or confirmed the order.
func (a *API) CancelOrder(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		fail(c, http.StatusNotFound, "order not found")
		return
	}
	ctx, cancel := reqCtx(c)
	defer cancel()

	var o models.Order
	err = a.Orders.FindOneAndUpdate(ctx,
		bson.M{"_id": id, "buyerId": uidOf(c), "status": "placed", "payment.status": bson.M{"$ne": models.PayAccepted}},
		bson.M{"$set": bson.M{"status": "cancelled", "updatedAt": time.Now().UTC()}},
		options.FindOneAndUpdate().SetReturnDocument(options.Before),
	).Decode(&o)
	if err != nil {
		fail(c, http.StatusConflict, "this order can no longer be cancelled")
		return
	}
	a.restoreStock(ctx, o)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}
