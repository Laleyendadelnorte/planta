# Planta AI

## Qué es esta iteración

Esta versión reemplaza el núcleo principal de chat y diagnóstico por un motor propio dentro del backend TypeScript de `planta`.

No intenta fingir visión avanzada ni un modelo generalista entrenado desde cero. Usa:

- base de conocimiento botánica curada en código
- perfiles de cuidado por especie
- reglas de inferencia por síntomas y contexto
- score de confianza
- límites explícitos
- trazabilidad de evidencia y fuentes internas
- clima gratuito vía Open-Meteo cuando hay ubicación

## Módulos

### 1. Conocimiento botánico

Archivo principal:

- `src/server/planta-ai/knowledge-base.ts`

Contiene:

- perfiles de especies
- necesidades de luz
- riego por estación
- sustrato
- humedad
- temperatura
- fertilización
- poda
- trasplante
- problemas comunes
- tips preventivos
- fuentes internas versionadas

### 2. Motor de inferencia

Archivo principal:

- `src/server/planta-ai/engine.ts`

Responsabilidades:

- detectar síntomas desde texto
- ponderar hipótesis
- generar alternativas
- calcular confianza
- declarar limitaciones
- devolver evidencia usada
- producir recomendaciones seguras

### 3. Contexto climático

Archivo:

- `src/server/planta-ai/climate.ts`

Usa Open-Meteo para obtener:

- temperatura
- humedad relativa
- condición general

Persistencia:

- `ClimateSnapshot`

### 4. Persistencia de inferencias

Tablas nuevas o extendidas:

- `InferenceLog`
- `ClimateSnapshot`
- `ImageAnalysisResult`
- campos extra en `PlantDiagnosis`

Objetivo:

- guardar salida estructurada
- guardar evidencia y limitaciones
- preparar evaluación futura

## Estado real de visión por imagen

Todavía no existe identificación visual confiable en producción.

Por eso el sistema:

- no afirma detecciones visuales finas
- marca análisis de imagen como `pending` o `not_available`
- pide fotos mejores o más contexto cuando la confianza es baja

Esto deja listo el punto de integración para una fase siguiente con un módulo visual separado.

## Por qué esta arquitectura

Se eligió un motor híbrido en el backend existente porque:

- baja el costo operativo
- evita depender del API de OpenAI para el flujo principal
- es más auditable
- cabe bien en Docker/VPS
- permite mejorar por etapas sin rehacer la app

## Cómo extender la base de conocimiento

1. agregar o mejorar un `PlantCareProfile`
2. agregar reglas en `symptomRules`
3. mantener referencias en `sources`
4. validar con casos reales y ajustar pesos

## Limitaciones actuales

- visión todavía modular pero no resuelta
- cobertura botánica inicial, no exhaustiva
- extracción de síntomas basada en reglas y texto libre
- aún no hay evaluación automática sistemática

## Próxima fase recomendada

1. catálogo más amplio de especies y síntomas
2. pipeline visual separado para clasificación y señales visibles
3. ranking probabilístico más fino
4. pruebas de regresión con casos curados
5. UI más explícita para evidencia, confianza y seguimiento
