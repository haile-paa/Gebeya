// backend/config/config.go
package config

import (
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Port              string
	MongoURI          string
	MongoDB           string
	JWTSecret         string
	UploadDir         string
	AllowedOrigins    []string
	CommissionEnabled bool
	CommissionPercent float64
	CommissionFlat    float64
}

func Load() Config {
	return Config{
		Port:              getenv("PORT", "8080"),
		MongoURI:          getenv("MONGO_URI", "mongodb://localhost:27017"),
		MongoDB:           getenv("MONGO_DB", "gebeya"),
		JWTSecret:         getenv("JWT_SECRET", "dev-secret-change-me"),
		UploadDir:         getenv("UPLOAD_DIR", "./uploads"),
		AllowedOrigins:    strings.Split(getenv("ALLOWED_ORIGINS", "http://localhost:3000"), ","),
		CommissionEnabled: getBool("COMMISSION_ENABLED", false),
		CommissionPercent: getFloat("COMMISSION_PERCENT", 5),
		CommissionFlat:    getFloat("COMMISSION_FLAT", 0),
	}
}

func getenv(key, fallback string) string {
	v := strings.TrimSpace(os.Getenv(key))
	if v == "" {
		return fallback
	}
	return v
}

func getBool(key string, fallback bool) bool {
	v, err := strconv.ParseBool(getenv(key, ""))
	if err != nil {
		return fallback
	}
	return v
}

func getFloat(key string, fallback float64) float64 {
	v, err := strconv.ParseFloat(getenv(key, ""), 64)
	if err != nil {
		return fallback
	}
	return v
}
