// backend/services/commission.go
package services

import (
	"gebeya/config"
	"gebeya/utils"
)

// Commission is the platform fee on a delivered order's subtotal.
// It returns 0 while COMMISSION_ENABLED=false, so the code stays in place and
// switching it on is only an env change.
func Commission(cfg config.Config, subtotal float64) float64 {
	if !cfg.CommissionEnabled {
		return 0
	}
	return utils.Round2(subtotal*cfg.CommissionPercent/100 + cfg.CommissionFlat)
}
