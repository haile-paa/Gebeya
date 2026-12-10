// backend/db/db.go
package db

import (
	"context"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"go.mongodb.org/mongo-driver/mongo/readpref"
)

func Connect(ctx context.Context, uri, name string) (*mongo.Client, *mongo.Database, error) {
	client, err := mongo.Connect(ctx, options.Client().ApplyURI(uri))
	if err != nil {
		return nil, nil, err
	}
	if err := client.Ping(ctx, readpref.Primary()); err != nil {
		_ = client.Disconnect(ctx)
		return nil, nil, err
	}
	return client, client.Database(name), nil
}

func idx(unique bool, keys bson.D) mongo.IndexModel {
	return mongo.IndexModel{Keys: keys, Options: options.Index().SetUnique(unique)}
}

// EnsureIndexes creates every index the query paths rely on. No handler query runs without one.
func EnsureIndexes(ctx context.Context, d *mongo.Database) error {
	ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()

	sets := map[string][]mongo.IndexModel{
		"users": {
			idx(true, bson.D{{Key: "phone", Value: 1}}),
		},
		"shops": {
			idx(true, bson.D{{Key: "slug", Value: 1}}),
			idx(true, bson.D{{Key: "ownerId", Value: 1}}),
		},
		"products": {
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "shopId", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "category", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "shopType", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "brandKey", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "colors.name", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "price", Value: 1}}),
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "discountPercent", Value: -1}}),
			idx(false, bson.D{{Key: "status", Value: 1}, {Key: "preOrder.enabled", Value: 1}, {Key: "createdAt", Value: -1}}),
			{Keys: bson.D{{Key: "title", Value: "text"}, {Key: "brand", Value: "text"}, {Key: "tags", Value: "text"}}},
		},
		"orders": {
			idx(true, bson.D{{Key: "code", Value: 1}}),
			idx(false, bson.D{{Key: "buyerId", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "shopId", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "shopId", Value: 1}, {Key: "status", Value: 1}, {Key: "createdAt", Value: -1}}),
			idx(false, bson.D{{Key: "shopId", Value: 1}, {Key: "payment.status", Value: 1}, {Key: "createdAt", Value: -1}}),
		},
	}

	for name, models := range sets {
		if _, err := d.Collection(name).Indexes().CreateMany(ctx, models); err != nil {
			return err
		}
	}
	return nil
}
