package service

import (
	"errors"
	"reflect"
	"rutas-optimas/internal/domain"
	"testing"
)

func sampleGraph() domain.Graph {
	return domain.Graph{
		"Miraflores": {"San Isidro": 7, "Barranco": 3},
		"San Isidro": {"Miraflores": 7, "Lince": 4},
		"Barranco":   {"Miraflores": 3, "Surco": 5},
		"Lince":      {"San Isidro": 4, "Surco": 6},
		"Surco":      {"Barranco": 5, "Lince": 6, "Ate": 10},
		"Ate":        {"Surco": 10},
	}
}

func TestFindOptimalRoute_EjemploReto(t *testing.T) {
	svc := NewDijkstraService()
	req := domain.RouteRequest{
		AccidentLocation: "San Isidro",
		Depots:           []string{"Miraflores", "Ate"},
		Graph:            sampleGraph(),
	}

	resp, err := svc.FindOptimalRoute(req)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if resp.FromDepot != "Miraflores" || resp.To != "San Isidro" || resp.Distance != 7 {
		t.Errorf("got %+v, want fromDepot=Miraflores, to=San Isidro, distance=7", resp)
	}
	wantPath := []string{"Miraflores", "San Isidro"}
	if !reflect.DeepEqual(resp.Path, wantPath) {
		t.Errorf("got path %v, want %v", resp.Path, wantPath)
	}
}

func TestFindOptimalRoute_MultiHop(t *testing.T) {
	svc := NewDijkstraService()
	req := domain.RouteRequest{
		AccidentLocation: "Lince",
		Depots:           []string{"Barranco", "Ate"},
		Graph:            sampleGraph(),
	}

	resp, err := svc.FindOptimalRoute(req)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	// Barranco -> Surco (5) -> Lince (6) = 11 vs Ate -> Surco (10) -> Lince (6) = 16
	if resp.FromDepot != "Barranco" || resp.Distance != 11 {
		t.Errorf("got fromDepot=%s distance=%d, want Barranco distance=11", resp.FromDepot, resp.Distance)
	}
}

func TestFindOptimalRoute_Unreachable(t *testing.T) {
	svc := NewDijkstraService()
	req := domain.RouteRequest{
		AccidentLocation: "Callao",
		Depots:           []string{"Miraflores", "Ate"},
		Graph:            sampleGraph(),
	}

	_, err := svc.FindOptimalRoute(req)
	if !errors.Is(err, domain.ErrUnreachable) {
		t.Errorf("got err %v, want ErrUnreachable", err)
	}
}
