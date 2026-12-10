// backend/models/models.go
package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// ShopTypes are the kinds of shop a seller can open.
var ShopTypes = map[string]bool{
	"jewelry": true, "art": true, "hair": true, "shoes": true, "clothing": true,
	"electronics": true, "bags": true, "beauty": true, "home": true, "general": true,
}

const (
	PayCOD       = "cod"
	PayPending   = "pending_review"
	PayAccepted  = "accepted"
	PayRejected  = "rejected"
	PayCollected = "collected"
)

type User struct {
	ID           primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Name         string             `bson:"name" json:"name"`
	Phone        string             `bson:"phone" json:"phone"`
	Email        string             `bson:"email,omitempty" json:"email,omitempty"`
	PasswordHash string             `bson:"passwordHash" json:"-"`
	Role         string             `bson:"role" json:"role"`
	CreatedAt    time.Time          `bson:"createdAt" json:"createdAt"`
}

type Account struct {
	Number string `bson:"number" json:"number"`
	Holder string `bson:"holder" json:"holder"`
}

type BankAccount struct {
	Bank   string `bson:"bank" json:"bank"`
	Number string `bson:"number" json:"number"`
	Holder string `bson:"holder" json:"holder"`
}

type Payments struct {
	Telebirr       Account       `bson:"telebirr" json:"telebirr"`
	CBE            Account       `bson:"cbe" json:"cbe"`
	OtherBanks     []BankAccount `bson:"otherBanks" json:"otherBanks"`
	CashOnDelivery bool          `bson:"cashOnDelivery" json:"cashOnDelivery"`
}

type DeliverySettings struct {
	Enabled       bool    `bson:"enabled" json:"enabled"`
	Fee           float64 `bson:"fee" json:"fee"`
	FreeOver      float64 `bson:"freeOver" json:"freeOver"`
	Areas         string  `bson:"areas" json:"areas"`
	PickupEnabled bool    `bson:"pickupEnabled" json:"pickupEnabled"`
	PickupAddress string  `bson:"pickupAddress" json:"pickupAddress"`
}

type Shop struct {
	ID        primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	OwnerID   primitive.ObjectID `bson:"ownerId" json:"-"`
	Name      string             `bson:"name" json:"name"`
	Type      string             `bson:"type" json:"type"`
	Slug      string             `bson:"slug" json:"slug"`
	Bio       string             `bson:"bio" json:"bio"`
	City      string             `bson:"city" json:"city"`
	Phone     string             `bson:"phone" json:"phone"`
	LogoURL   string             `bson:"logoUrl" json:"logoUrl"`
	Delivery  DeliverySettings   `bson:"delivery" json:"delivery"`
	Payments  Payments           `bson:"payments" json:"payments"`
	Visits    int64              `bson:"visits" json:"visits"`
	CreatedAt time.Time          `bson:"createdAt" json:"createdAt"`
}

type ShopLite struct {
	ID       primitive.ObjectID `bson:"_id" json:"id"`
	Name     string             `bson:"name" json:"name"`
	Type     string             `bson:"type" json:"type"`
	Slug     string             `bson:"slug" json:"slug"`
	City     string             `bson:"city" json:"city"`
	LogoURL  string             `bson:"logoUrl" json:"logoUrl"`
	Delivery DeliverySettings   `bson:"delivery" json:"delivery"`
}

type Color struct {
	Name string `bson:"name" json:"name"`
	Hex  string `bson:"hex" json:"hex"`
}

type PreOrder struct {
	Enabled     bool `bson:"enabled" json:"enabled"`
	ReadyInDays int  `bson:"readyInDays" json:"readyInDays"`
}

// View3D says how a product is shown in 3D: "none", "preset" (premade model) or "cutout" (photo with background removed).
type View3D struct {
	Mode   string `bson:"mode" json:"mode"`
	Preset string `bson:"preset" json:"preset"`
}

// Art holds the details shown on a wall plaque in the gallery room.
type Art struct {
	Artist   string  `bson:"artist" json:"artist"`
	Medium   string  `bson:"medium" json:"medium"`
	WidthCM  float64 `bson:"widthCm" json:"widthCm"`
	HeightCM float64 `bson:"heightCm" json:"heightCm"`
	Year     int     `bson:"year" json:"year"`
	Framed   bool    `bson:"framed" json:"framed"`
}

type Product struct {
	ID              primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	ShopID          primitive.ObjectID `bson:"shopId" json:"shopId"`
	Title           string             `bson:"title" json:"title"`
	Brand           string             `bson:"brand" json:"brand"`
	BrandKey        string             `bson:"brandKey" json:"-"`
	ShopType        string             `bson:"shopType" json:"shopType"`
	Category        string             `bson:"category" json:"category"`
	Description     string             `bson:"description" json:"description"`
	Price           float64            `bson:"price" json:"price"`
	DiscountPercent float64            `bson:"discountPercent" json:"discountPercent"`
	Colors          []Color            `bson:"colors" json:"colors"`
	Sizes           []string           `bson:"sizes" json:"sizes"`
	Images          []string           `bson:"images" json:"images"`
	CutoutURL       string             `bson:"cutoutUrl" json:"cutoutUrl"`
	View3D          View3D             `bson:"view3d" json:"view3d"`
	Art             Art                `bson:"art" json:"art"`
	Tags            []string           `bson:"tags" json:"tags"`
	Stock           int                `bson:"stock" json:"stock"`
	PreOrder        PreOrder           `bson:"preOrder" json:"preOrder"`
	Status          string             `bson:"status" json:"status"`
	CreatedAt       time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt       time.Time          `bson:"updatedAt" json:"updatedAt"`
	Shop            *ShopLite          `bson:"-" json:"shop,omitempty"`
}

type OrderItem struct {
	ProductID primitive.ObjectID `bson:"productId" json:"productId"`
	Title     string             `bson:"title" json:"title"`
	Brand     string             `bson:"brand" json:"brand"`
	Image     string             `bson:"image" json:"image"`
	Color     string             `bson:"color" json:"color"`
	Size      string             `bson:"size" json:"size"`
	Qty       int                `bson:"qty" json:"qty"`
	UnitPrice float64            `bson:"unitPrice" json:"unitPrice"`
	PreOrder  bool               `bson:"preOrder" json:"preOrder"`
}

type DeliveryInfo struct {
	Method  string `bson:"method" json:"method"`
	Name    string `bson:"name" json:"name"`
	Phone   string `bson:"phone" json:"phone"`
	City    string `bson:"city" json:"city"`
	Address string `bson:"address" json:"address"`
}

type PaymentInfo struct {
	Method        string     `bson:"method" json:"method"`
	BankName      string     `bson:"bankName,omitempty" json:"bankName,omitempty"`
	Status        string     `bson:"status" json:"status"`
	ScreenshotURL string     `bson:"screenshotUrl,omitempty" json:"screenshotUrl,omitempty"`
	MessageText   string     `bson:"messageText,omitempty" json:"messageText,omitempty"`
	Reference     string     `bson:"reference,omitempty" json:"reference,omitempty"`
	ReviewNote    string     `bson:"reviewNote,omitempty" json:"reviewNote,omitempty"`
	ReviewedAt    *time.Time `bson:"reviewedAt,omitempty" json:"reviewedAt,omitempty"`
}

type Order struct {
	ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Code        string             `bson:"code" json:"code"`
	BuyerID     primitive.ObjectID `bson:"buyerId" json:"buyerId"`
	ShopID      primitive.ObjectID `bson:"shopId" json:"shopId"`
	ShopName    string             `bson:"shopName" json:"shopName"`
	ShopSlug    string             `bson:"shopSlug" json:"shopSlug"`
	Items       []OrderItem        `bson:"items" json:"items"`
	Subtotal    float64            `bson:"subtotal" json:"subtotal"`
	DeliveryFee float64            `bson:"deliveryFee" json:"deliveryFee"`
	Total       float64            `bson:"total" json:"total"`
	Commission  float64            `bson:"commission" json:"commission"`
	IsPreOrder  bool               `bson:"isPreOrder" json:"isPreOrder"`
	Delivery    DeliveryInfo       `bson:"delivery" json:"delivery"`
	Payment     PaymentInfo        `bson:"payment" json:"payment"`
	Status      string             `bson:"status" json:"status"`
	CreatedAt   time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt   time.Time          `bson:"updatedAt" json:"updatedAt"`
}
