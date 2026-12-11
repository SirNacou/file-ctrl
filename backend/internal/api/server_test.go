package api

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/sirnacou/file-ctrl/backend/internal/common/config"
)

func TestNewEchoDevelopmentCORS(t *testing.T) {
	e := newEcho(&config.Env{AppEnv: "development"})
	e.GET("/test", func(c *echo.Context) error {
		return c.NoContent(http.StatusOK)
	})

	t.Run("allows frontend origin with credentials", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		req.Header.Set(echo.HeaderOrigin, "http://localhost:3000")
		rec := httptest.NewRecorder()

		e.ServeHTTP(rec, req)

		if got, want := rec.Header().Get(echo.HeaderAccessControlAllowOrigin), "http://localhost:3000"; got != want {
			t.Errorf("Access-Control-Allow-Origin = %q, want %q", got, want)
		}
		if got, want := rec.Header().Get(echo.HeaderAccessControlAllowCredentials), "true"; got != want {
			t.Errorf("Access-Control-Allow-Credentials = %q, want %q", got, want)
		}
	})

	t.Run("allows preflight request", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/test", nil)
		req.Header.Set(echo.HeaderOrigin, "http://localhost:3000")
		req.Header.Set(echo.HeaderAccessControlRequestMethod, http.MethodPost)
		req.Header.Set(echo.HeaderAccessControlRequestHeaders, echo.HeaderContentType)
		rec := httptest.NewRecorder()

		e.ServeHTTP(rec, req)

		if got, want := rec.Code, http.StatusNoContent; got != want {
			t.Errorf("status = %d, want %d", got, want)
		}
		if got, want := rec.Header().Get(echo.HeaderAccessControlAllowOrigin), "http://localhost:3000"; got != want {
			t.Errorf("Access-Control-Allow-Origin = %q, want %q", got, want)
		}
	})
}

func TestNewEchoProductionDisablesDevelopmentCORS(t *testing.T) {
	e := newEcho(&config.Env{AppEnv: "production"})
	e.GET("/test", func(c *echo.Context) error {
		return c.NoContent(http.StatusOK)
	})

	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	req.Header.Set(echo.HeaderOrigin, "http://localhost:3000")
	rec := httptest.NewRecorder()

	e.ServeHTTP(rec, req)

	if got := rec.Header().Get(echo.HeaderAccessControlAllowOrigin); got != "" {
		t.Errorf("Access-Control-Allow-Origin = %q, want empty", got)
	}
}
