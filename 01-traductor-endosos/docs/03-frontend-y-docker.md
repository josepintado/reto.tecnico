# Paso 3: Frontend en React y Dockerización

## 1. Frontend (React + Vite + TypeScript)

El frontend consume el API del traductor de endosos usando `fetch` con `credentials: 'include'` para enviar automáticamente la cookie **`HttpOnly`** (`access_token`) emitida al iniciar sesión.

### Funcionalidades
* **Autenticación:** Formulario de login (`POST /api/v1/auth/login`) que establece la cookie `HttpOnly` sin exponer el JWT en `localStorage` ni en JavaScript.
* **Editor dinámico de JSON:** Área de texto precargada con el ejemplo del reto (`Rumbo` / `CambioFrecuencia`) para probar cualquier estructura plana.
* **Visualizador de salida:** Muestra el JSON traducido para el core principal o los mensajes de error controlados (`400` por campos faltantes, `404` por plantilla inexistente).

## 2. Dockerización y Despliegue

Se incluyen:
* `backend/Dockerfile`: Imagen multi-stage en Node 20 Alpine.
* `frontend/Dockerfile`: Imagen multi-stage (build con Vite + servido con Nginx).
* `docker-compose.yml`: Levanta **PostgreSQL** (con script de inicialización y datos semilla), **Backend** y **Frontend**.
* **Nube (Capa Gratuita):** Listo para desplegar en **GCP (Cloud Run + Cloud SQL / Supabase)** o **AWS (App Runner / ECS + RDS)**.
