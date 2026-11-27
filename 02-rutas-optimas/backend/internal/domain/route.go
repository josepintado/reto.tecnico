package domain

import "errors"

var (
	ErrUnreachable  = errors.New("la ubicación del accidente no es alcanzable desde ninguna base")
	ErrInvalidInput = errors.New("datos de entrada inválidos: accidentLocation, depots y graph son requeridos")
)

type Graph map[string]map[string]int

type RouteRequest struct {
	AccidentLocation string   `json:"accidentLocation"`
	Depots           []string `json:"depots"`
	Graph            Graph    `json:"graph"`
}

type RouteResponse struct {
	FromDepot string   `json:"fromDepot"`
	To        string   `json:"to"`
	Path      []string `json:"path"`
	Distance  int      `json:"distance"`
}
