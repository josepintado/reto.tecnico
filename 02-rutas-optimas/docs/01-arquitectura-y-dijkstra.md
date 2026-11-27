# Proyecto 2: Servicio de Rutas Óptimas (Golang + Dijkstra)

## 1. Arquitectura del Servicio

Siguiendo principios SOLID y separación de responsabilidades:
* `internal/domain`: Contratos de entrada/salida (`RouteRequest`, `RouteResponse`) y errores de dominio (`ErrUnreachable`, `ErrInvalidInput`).
* `internal/service`: Implementación del algoritmo de **Dijkstra** con cola de prioridad (`container/heap`) para complejidad $O((V + E) \log V)$, evaluando múltiples depósitos (`depots`) y seleccionando el de menor distancia.
* `internal/handler`: Controladores HTTP (`/api/v1/routes/optimal`, `/api/v1/auth/login`, `/health`) con validación y respuestas JSON controladas.
* `internal/middleware`: Autenticación **JWT** (soporta cookie `HttpOnly` y `Authorization: Bearer`), CORS y headers de seguridad grado A+.

## 2. Contrato de la API (`POST /api/v1/routes/optimal`)

**Entrada:**
```json
{
  "accidentLocation": "San Isidro",
  "depots": ["Miraflores", "Ate"],
  "graph": {
    "Miraflores": { "San Isidro": 7, "Barranco": 3 },
    "San Isidro": { "Miraflores": 7, "Lince": 4 },
    "Barranco": { "Miraflores": 3, "Surco": 5 },
    "Lince": { "San Isidro": 4, "Surco": 6 },
    "Surco": { "Barranco": 5, "Lince": 6, "Ate": 10 },
    "Ate": { "Surco": 10 }
  }
}
```

**Salida:**
```json
{
  "fromDepot": "Miraflores",
  "to": "San Isidro",
  "path": ["Miraflores", "San Isidro"],
  "distance": 7
}
```
