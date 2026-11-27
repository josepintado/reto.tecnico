# Paso 1: Modelado de Base de Datos (Plantillas Dinámicas)

Este documento define el diseño de la base de datos para soportar plantillas dinámicas de endosos según **producto** y **tipo de endoso**, permitiendo agregar nuevos productos/endosos sin modificar el código fuente.

## 1. Diagrama Entidad-Relación (ER)

```mermaid
erDiagram
    ENDORSE_TEMPLATES ||--o{ TEMPLATE_DYNAMIC_FIELDS : "contiene"
    ENDORSE_TEMPLATES ||--o{ TEMPLATE_EVENT_APPLIED : "define"

    ENDORSE_TEMPLATES {
        uuid id PK
        varchar producto "Ej: Rumbo"
        varchar tipo_endoso "Ej: CambioFrecuencia"
        varchar event_description "Ej: SolicitarEndoso"
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    TEMPLATE_DYNAMIC_FIELDS {
        uuid id PK
        uuid template_id FK
        varchar etiqueta "Nombre en dynamicData"
        varchar source_field "Campo en JSON plano (null si es fijo/default)"
        varchar default_value "Valor por defecto si no se envía"
        boolean is_required "Si es obligatorio en el JSON de entrada"
        int field_order "Orden en el arreglo dynamicData"
    }

    TEMPLATE_EVENT_APPLIED {
        uuid id PK
        uuid template_id FK
        varchar description "Ej: SolicitarEndoso, AprobarEndoso"
        int order_event "Orden de ejecución (1, 2...)"
    }
```

## 2. Descripción de Tablas

1. **`endorse_templates`**: Tabla maestra que identifica de forma única una plantilla por la combinación `(producto, tipo_endoso)`. Define también el `event_description` principal (ej. `SolicitarEndoso`).
2. **`template_dynamic_fields`**: Almacena los campos que compondrán `eventEntity.dynamicData`.
   * `etiqueta`: Clave que espera el core principal (ej. `ProductosVida`, `TipoEndosoPol`).
   * `source_field`: Nombre de la propiedad en el JSON plano de entrada (ej. `producto`, `usuario`). Si es `NULL`, el campo siempre toma `default_value`.
   * `default_value`: Valor por defecto cuando `source_field` no es enviado o es `NULL`.
   * `is_required`: Indica si el campo debe existir obligatoriamente en el JSON plano de entrada (para validación).
   * `field_order`: Garantiza el orden exacto de los elementos en `dynamicData`.
3. **`template_event_applied`**: Almacena la lista ordenada de eventos para `eventAppliedEntities` (`description` y `orderEvent`).

## 3. Script SQL (PostgreSQL)

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE endorse_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    producto VARCHAR(100) NOT NULL,
    tipo_endoso VARCHAR(100) NOT NULL,
    event_description VARCHAR(100) NOT NULL DEFAULT 'SolicitarEndoso',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_producto_tipo_endoso UNIQUE (producto, tipo_endoso)
);

CREATE TABLE template_dynamic_fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID NOT NULL REFERENCES endorse_templates(id) ON DELETE CASCADE,
    etiqueta VARCHAR(100) NOT NULL,
    source_field VARCHAR(100) NULL,
    default_value VARCHAR(255) NULL,
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    field_order INT NOT NULL
);

CREATE TABLE template_event_applied (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID NOT NULL REFERENCES endorse_templates(id) ON DELETE CASCADE,
    description VARCHAR(100) NOT NULL,
    order_event INT NOT NULL
);
```

## 4. Datos Semilla (Ejemplo del Reto: Rumbo / CambioFrecuencia)

```sql
WITH tpl AS (
    INSERT INTO endorse_templates (producto, tipo_endoso, event_description)
    VALUES ('Rumbo', 'CambioFrecuencia', 'SolicitarEndoso')
    RETURNING id
),
dyn AS (
    INSERT INTO template_dynamic_fields (template_id, etiqueta, source_field, default_value, is_required, field_order)
    SELECT id, v.etiqueta, v.source_field, v.default_value, v.is_required, v.field_order
    FROM tpl,
    (VALUES
        ('ProductosVida', 'producto', NULL, TRUE, 1),
        ('NombreUsuario', 'usuario', NULL, TRUE, 2),
        ('NumeroPolizaEndoso', 'policyNumber', NULL, TRUE, 3),
        ('TipoEndosoPol', NULL, 'Endoso Simple', FALSE, 4),
        ('ResponsableAtencion', NULL, 'SAC', FALSE, 5),
        ('EndosoModifPrima', NULL, 'Si', FALSE, 6),
        ('InicioVigenciaEndoso', NULL, 'Default', FALSE, 7),
        ('TipoVigenciaEndoso', NULL, '', FALSE, 8),
        ('EndososSimplesSACRumbo', NULL, 'TES008', FALSE, 9),
        ('FechaSolicitud', 'fechaSolicitud', NULL, TRUE, 10),
        ('FechaCliente', 'fechaCliente', NULL, TRUE, 11),
        ('FechaEfectiva', 'fechaEfectiva', NULL, TRUE, 12)
    ) AS v(etiqueta, source_field, default_value, is_required, field_order)
)
INSERT INTO template_event_applied (template_id, description, order_event)
SELECT id, v.description, v.order_event
FROM tpl,
(VALUES
    ('SolicitarEndoso', 1),
    ('AprobarEndoso', 2)
) AS v(description, order_event);
```
