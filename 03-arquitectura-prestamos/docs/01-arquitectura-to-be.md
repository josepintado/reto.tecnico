# Proyecto 3: Diseño de Arquitectura TO-BE — Préstamos de Renta Particular

## 1. Problemática Actual (AS-IS)
* Flujo **síncrono** desde `zona-segura-frontend` → `zona-segura-backend` (Cloud Run) → Proxy → `VMWARE INARI` (`admwr-api` on-premise).
* Cuando `admwr-api` presenta lentitud, el proxy devuelve **502 Bad Gateway**, pero `admwr-api` sigue procesando el desembolso en segundo plano.
* El cliente reintenta al ver el error 502, provocando **desembolsos duplicados**.

---

## 2. Solución Propuesta (TO-BE)

El diagrama editable se encuentra en [arquitectura-to-be-prestamos.drawio](file:///c:/Users/josep/IdeaProjects/unitsystem.pe.suite/recto.tecnico/03-arquitectura-prestamos/arquitectura-to-be-prestamos.drawio).

### Flujo Desacoplado e Idempotente
1. **Solicitud con `Idempotency-Key`:** El frontend genera un UUID único por solicitud (`Idempotency-Key`) y lo envía a `zona-segura-backend`.
2. **Registro y Respuesta Inmediata (`202 Accepted`):**
   * `zona-segura-backend` valida la llave de idempotencia en **Cloud SQL (`portal-db`)** mediante un constraint `UNIQUE(idempotency_key)` / lock transaccional.
   * Si la solicitud ya existe en estado `PENDING` o `COMPLETED`, devuelve el estado actual sin encolar nuevamente (eliminando el riesgo de duplicidad).
   * Si es nueva, la registra como `PENDING`, publica un mensaje en **Cloud Tasks / Pub/Sub** y responde inmediatamente **`202 Accepted`** al cliente con un `requestId`.
3. **Procesamiento Asíncrono y Resiliente (`loan-disbursement-worker`):**
   * Un worker en **Cloud Run** consume la cola con concurrencia controlada (`max-concurrent-dispatches`) para no saturar `VMWARE INARI`.
   * Se conecta a `admwr-api` a través de **Serverless VPC Access + Cloud VPN/Interconnect**, enviando también la `Idempotency-Key` hacia `admwr-api`.
   * Implementa **Circuit Breaker** y **reintentos con Exponential Backoff**. Si tras $N$ reintentos falla, pasa a una **Dead Letter Queue (DLQ)** para alerta y revisión operativa.
4. **Experiencia de Usuario (UX):**
   * El cliente ve en pantalla *"Solicitud en proceso"* y recibe la confirmación final mediante **Polling / SSE / Push Notification** cuando el worker actualiza el estado en `portal-db` a `COMPLETED`.

---

## 3. Evaluación según Criterios del Reto

| Criterio | Cómo lo resuelve la arquitectura TO-BE |
| :--- | :--- |
| **Escalabilidad** | `Cloud Run` (frontend, backend, worker) y `Cloud Tasks/Pub/Sub` escalan automáticamente a cero o a miles de instancias según demanda. |
| **Resiliencia y reintentos** | Desacoplamiento por cola, reintentos automáticos con *exponential backoff*, *Circuit Breaker* y *Dead Letter Queue (DLQ)*. |
| **Control de concurrencia** | `Idempotency-Key` con `UNIQUE` constraint en BD + control de tasa (*rate limiting* / `max-dispatches-per-second`) hacia `admwr-api`. |
| **Seguridad** | Autenticación JWT/OIDC en Cloud Run, comunicación privada hacia on-premise vía *Serverless VPC Access + Cloud VPN*, principios de menor privilegio (IAM). |
| **Costo de implementación** | Arquitectura 100% *serverless* en GCP (pago por uso en Cloud Run y Cloud Tasks), reutilizando `portal-db` y la conectividad existente con `VMWARE INARI`. |
