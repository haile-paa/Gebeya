// backend/main.go
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"gebeya/config"
	"gebeya/db"
	"gebeya/handlers"
	"gebeya/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	_ = godotenv.Load()
	cfg := config.Load()

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	client, database, err := db.Connect(ctx, cfg.MongoURI, cfg.MongoDB)
	cancel()
	if err != nil {
		log.Fatalf("mongodb: %v", err)
	}
	defer func() {
		shutdown, stop := context.WithTimeout(context.Background(), 5*time.Second)
		defer stop()
		_ = client.Disconnect(shutdown)
	}()

	if err := db.EnsureIndexes(context.Background(), database); err != nil {
		log.Fatalf("indexes: %v", err)
	}

	api := handlers.New(cfg, database)
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery())
	r.Use(cors.New(cors.Config{
		AllowOrigins: cfg.AllowedOrigins,
		AllowMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Authorization", "Content-Type"},
		MaxAge:       12 * time.Hour,
	}))
	r.GET("/uploads/:name", api.ServeUpload)

	v1 := r.Group("/api")
	v1.GET("/config", api.Config)
	v1.POST("/auth/register", api.Register)
	v1.POST("/auth/login", api.Login)
	v1.GET("/products", api.ListProducts)
	v1.GET("/products/:id", api.GetProduct)
	v1.GET("/shops/:slug", api.GetShop)

	authed := v1.Group("", middleware.Auth(cfg.JWTSecret))
	authed.GET("/me", api.Me)
	authed.POST("/uploads", api.Upload)
	authed.POST("/orders", api.CreateOrder)
	authed.GET("/orders/mine", api.MyOrders)
	authed.PUT("/orders/:id/proof", api.ResubmitProof)
	authed.POST("/orders/:id/cancel", api.CancelOrder)

	seller := authed.Group("/seller", middleware.RequireRole("seller"))
	seller.GET("/shop", api.MyShop)
	seller.PUT("/shop", api.UpdateShop)
	seller.GET("/stats", api.SellerStats)
	seller.GET("/products", api.SellerProducts)
	seller.POST("/products", api.CreateProduct)
	seller.PUT("/products/:id", api.UpdateProduct)
	seller.DELETE("/products/:id", api.DeleteProduct)
	seller.GET("/orders", api.SellerOrders)
	seller.PATCH("/orders/:id/payment", api.ReviewPayment)
	seller.PATCH("/orders/:id/status", api.UpdateOrderStatus)

	srv := &http.Server{Addr: ":" + cfg.Port, Handler: r, ReadHeaderTimeout: 10 * time.Second}
	go func() {
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server: %v", err)
		}
	}()
	log.Printf("gebeya api listening on :%s (commission enabled: %v)", cfg.Port, cfg.CommissionEnabled)

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop
	shutdown, cancelShutdown := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelShutdown()
	_ = srv.Shutdown(shutdown)
}
