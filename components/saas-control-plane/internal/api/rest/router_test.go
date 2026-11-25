package rest

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/m2p/clm/pkg/config"
	"go.uber.org/zap"
)

func TestHealthAndReadyRoutes(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := NewRouter(&Dependencies{
		Config: &config.ServerConfig{
			Env: "test",
		},
		Logger: zap.NewNop(),
	})

	for _, path := range []string{"/health", "/ready"} {
		recorder := httptest.NewRecorder()
		router.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, path, nil))
		if recorder.Code != http.StatusOK {
			t.Fatalf("path=%s status=%d body=%s", path, recorder.Code, recorder.Body.String())
		}
		if recorder.Header().Get("X-Content-Type-Options") != "nosniff" {
			t.Fatalf("path=%s missing security headers", path)
		}
	}
}

func TestGatewayDeploymentCreateHandlerFailsClosedInProduction(t *testing.T) {
	gin.SetMode(gin.TestMode)
	called := false
	handler := gatewayDeploymentCreateHandler("production", func(c *gin.Context) {
		called = true
		c.Status(http.StatusCreated)
	})
	router := gin.New()
	router.POST("/api/v1/satellites/deploy", handler)

	recorder := httptest.NewRecorder()
	router.ServeHTTP(recorder, httptest.NewRequest(http.MethodPost, "/api/v1/satellites/deploy", nil))
	if called {
		t.Fatal("legacy cloud deployment handler ran in production")
	}
	if recorder.Code != http.StatusServiceUnavailable || !strings.Contains(recorder.Body.String(), "pre-provisioned satellite credential") {
		t.Fatalf("status=%d body=%s", recorder.Code, recorder.Body.String())
	}
}

func TestGatewayDeploymentCreateHandlerFailsClosedOutsideProduction(t *testing.T) {
	gin.SetMode(gin.TestMode)
	called := false
	handler := gatewayDeploymentCreateHandler("development", func(c *gin.Context) {
		called = true
		c.Status(http.StatusCreated)
	})
	router := gin.New()
	router.POST("/api/v1/satellites/deploy", handler)
	recorder := httptest.NewRecorder()
	router.ServeHTTP(recorder, httptest.NewRequest(http.MethodPost, "/api/v1/satellites/deploy", nil))
	if called {
		t.Fatal("legacy cloud deployment handler ran outside production")
	}
	if recorder.Code != http.StatusServiceUnavailable || !strings.Contains(recorder.Body.String(), "pre-provisioned satellite credential") {
		t.Fatalf("called=%v status=%d body=%s", called, recorder.Code, recorder.Body.String())
	}
}
