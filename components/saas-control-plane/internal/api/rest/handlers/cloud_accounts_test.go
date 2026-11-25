package handlers

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestCloudAccountProviderSetup(t *testing.T) {
	gin.SetMode(gin.TestMode)
	handler := NewCloudAccountHandler(nil)
	router := gin.New()
	router.GET("/api/v1/cloud-accounts/providers/setup", handler.ProviderSetup)

	recorder := httptest.NewRecorder()
	router.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/api/v1/cloud-accounts/providers/setup", nil))
	if recorder.Code != http.StatusOK {
		t.Fatalf("status=%d body=%s", recorder.Code, recorder.Body.String())
	}
	for _, provider := range []string{"aws", "azure", "gcp"} {
		if !strings.Contains(recorder.Body.String(), provider) {
			t.Fatalf("provider setup missing %s", provider)
		}
	}
}
