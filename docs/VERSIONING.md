# Versionado (Semantic Versioning 2.0.0)

## Fuentes de versión

| Dónde | Campo | Qué versiona | Valor actual |
| --- | --- | --- | --- |
| `docs/openapi.yaml` | `info.version` | Contrato de la API (endpoints, esquemas y respuestas) | `0.1.0` |
| `docs/openapi.yaml` | `openapi` | Versión de la especificación OpenAPI (no es la versión de la API) | `3.0.3` |
| `package.json` | `version` | Versión del paquete/proyecto npm | `1.0.0` |

`openapi` e `info.version` son campos independientes: `openapi` solo cambia si se
migra la especificación (por ejemplo 3.0.3 → 3.1.0), nunca al publicar cambios de
la API.

## Estado actual

- El proyecto está en desarrollo inicial: no hay etiquetas Git ni versiones publicadas.
- La API parte de `0.1.0` (MAJOR = 0: interfaz todavía no estable).
- La versión `1.0.0` de `package.json` es el valor inicial que genera npm, no una
  release publicada ni la versión del contrato de la API.

## Reglas de incremento

| Tipo | Cuándo se incrementa | Ejemplos |
| --- | --- | --- |
| MAJOR | Cambios incompatibles en el contrato o el comportamiento | Eliminar o renombrar un endpoint o un campo; cambiar el formato de respuesta o un código de estado |
| MINOR | Nueva funcionalidad compatible | Añadir un endpoint, un campo opcional o un filtro opcional |
| PATCH | Corrección compatible | Corregir un bug sin cambiar el contrato; ajustar un mensaje sin romper a los consumidores |

Mientras MAJOR sea `0`, la API se considera no estable: los cambios incompatibles
pueden introducirse en MINOR (`0.x.0`), según permite SemVer en la etapa inicial.

## Qué no cambia la versión

- Instalar, actualizar o desinstalar dependencias (salvo que alteren el contrato).
- Comentarios, formato, JSDoc o documentación que no modifiquen el contrato.
- Cambios internos sin efecto observable a través de la API.

## Cómo incrementar

1. Actualizar `info.version` en `docs/openapi.yaml`.
2. Si la API se distribuye como paquete npm, mantener `package.json` alineado con
   `npm version <major|minor|patch> --no-git-tag-version`.
3. Crear la etiqueta Git correspondiente (`v0.1.0`, `v0.2.0`, ...) al publicar.
