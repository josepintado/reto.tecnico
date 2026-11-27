# Paso 2: Arquitectura e Implementación del Backend (Node.js + Hapi)

## 1. Arquitectura en Capas

Siguiendo las pautas del reto, se emplean **únicamente las capas necesarias** para este servicio (sin `Integration` ni `Publisher`, ya que el traductor solo transforma y consulta BD):

| Capa | Responsabilidad |
| :--- | :--- |
| **Routes** | Define los endpoints versionados (`/api/v1/endorse/translate`, `/api/v1/auth/login`), validación de entrada con **Joi** y estrategia de autenticación **JWT**. |
| **Controller** | Recibe la petición HTTP, extrae el payload validado y delega al `Service`. |
| **Entity (DTO)** | Define los contratos de entrada (`EndorseTranslateRequestDto`) y salida (`EndorseTranslateResponseDto`). |
| **Service** | Orquesta la consulta de la plantilla en BD, valida campos requeridos por la plantilla y llama al `Mapper`. |
| **Mapper** | Transforma el JSON plano en la estructura esperada por el core (`dynamicData`, `eventAppliedEntities`, `riskUnitEntities`, etc.). |
| **Repository** | Encapsula las consultas a PostgreSQL usando **TypeORM**. |
| **Model** | Entidades TypeORM (`EndorseTemplate`, `TemplateDynamicField`, `TemplateEventApplied`). |
| **Test** | Pruebas unitarias con **Jest** sobre `Service` y `Mapper`. |

## 2. Seguridad: JWT con Cookie `HttpOnly` (y soporte Bearer)

Para proteger el API y cumplir con buenas prácticas de seguridad:
1. Se expone `POST /api/v1/auth/login` que emite un **JWT** firmado y lo establece en una cookie **`HttpOnly`** (`SameSite=Lax`, `Secure` en producción), evitando acceso desde JavaScript (`XSS`).
2. Además, el middleware de autenticación acepta el token tanto desde la **cookie `HttpOnly`** (ideal para el Frontend) como desde el header **`Authorization: Bearer <token>`** (ideal para pruebas con Postman/cURL o integraciones M2M).
3. Se habilita `CORS` con `credentials: true` para permitir el envío automático de cookies desde el Frontend.

## 3. Versionamiento

Todas las rutas se exponen bajo el prefijo `/api/v1/...`.
