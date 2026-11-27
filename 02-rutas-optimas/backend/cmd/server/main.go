package main

import (
	"log"
	"net/http"
	"os"
	"rutas-optimas/internal/handler"
	"rutas-optimas/internal/middleware"
	"rutas-optimas/internal/service"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dijkstraSvc := service.NewDijkstraService()
	routeHandler := handler.NewRouteHandler(dijkstraSvc)

	mux := http.NewServeMux()
	mux.HandleFunc("/health", routeHandler.Health)
	mux.HandleFunc("/api/v1/auth/login", routeHandler.Login)
	mux.HandleFunc("/api/v1/auth/logout", routeHandler.Logout)
	mux.Handle("/api/v1/routes/optimal", middleware.JWTAuth(http.HandlerFunc(routeHandler.OptimalRoute)))

	log.Printf("Rutas Óptimas API listening on :%s", port)
	if err := http.ListenAndServe(":"+port, middleware.SecurityHeadersAndCORS(mux)); err != nil {
		log.Fatal(err)
	}
}
