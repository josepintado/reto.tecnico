package service

import (
	"container/heap"
	"math"
	"rutas-optimas/internal/domain"
)

type RouteFinder interface {
	FindOptimalRoute(req domain.RouteRequest) (*domain.RouteResponse, error)
}

type DijkstraService struct{}

func NewDijkstraService() *DijkstraService {
	return &DijkstraService{}
}

type item struct {
	node string
	dist int
}

type priorityQueue []item

func (pq priorityQueue) Len() int           { return len(pq) }
func (pq priorityQueue) Less(i, j int) bool { return pq[i].dist < pq[j].dist }
func (pq priorityQueue) Swap(i, j int)      { pq[i], pq[j] = pq[j], pq[i] }
func (pq *priorityQueue) Push(x any)        { *pq = append(*pq, x.(item)) }
func (pq *priorityQueue) Pop() any {
	old := *pq
	n := len(old)
	it := old[n-1]
	*pq = old[:n-1]
	return it
}

func (s *DijkstraService) FindOptimalRoute(req domain.RouteRequest) (*domain.RouteResponse, error) {
	if req.AccidentLocation == "" || len(req.Depots) == 0 || len(req.Graph) == 0 {
		return nil, domain.ErrInvalidInput
	}

	var bestResp *domain.RouteResponse
	bestDist := math.MaxInt

	for _, depot := range req.Depots {
		if _, exists := req.Graph[depot]; !exists && depot != req.AccidentLocation {
			continue
		}
		path, dist, ok := shortestPath(req.Graph, depot, req.AccidentLocation)
		if ok && dist < bestDist {
			bestDist = dist
			bestResp = &domain.RouteResponse{
				FromDepot: depot,
				To:        req.AccidentLocation,
				Path:      path,
				Distance:  dist,
			}
		}
	}

	if bestResp == nil {
		return nil, domain.ErrUnreachable
	}
	return bestResp, nil
}

func shortestPath(graph domain.Graph, start, target string) ([]string, int, bool) {
	dist := make(map[string]int)
	prev := make(map[string]string)
	dist[start] = 0

	pq := &priorityQueue{{node: start, dist: 0}}
	heap.Init(pq)

	for pq.Len() > 0 {
		curr := heap.Pop(pq).(item)
		if curr.node == target {
			return reconstructPath(prev, start, target), curr.dist, true
		}
		if d, ok := dist[curr.node]; ok && curr.dist > d {
			continue
		}
		for neighbor, weight := range graph[curr.node] {
			if weight < 0 {
				continue
			}
			newDist := curr.dist + weight
			if oldDist, ok := dist[neighbor]; !ok || newDist < oldDist {
				dist[neighbor] = newDist
				prev[neighbor] = curr.node
				heap.Push(pq, item{node: neighbor, dist: newDist})
			}
		}
	}

	return nil, 0, false
}

func reconstructPath(prev map[string]string, start, target string) []string {
	var rev []string
	curr := target
	for curr != start {
		rev = append(rev, curr)
		curr = prev[curr]
	}
	rev = append(rev, start)

	path := make([]string, len(rev))
	for i := range rev {
		path[i] = rev[len(rev)-1-i]
	}
	return path
}
