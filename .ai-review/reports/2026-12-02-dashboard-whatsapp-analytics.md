# 2026-12-02 · Dashboard: datos de WhatsApp (fase C)

Rama `feat/dashboard-whatsapp-analytics`. Tabla "Plantillas de WhatsApp" y tarjeta con fallidos, "registrados desde" y costo de Meta por categoría.

## Hallazgos y resolución
- [ALTO] Moneda inválida (`''` si Meta la omite) → `Intl` lanza y la página queda en blanco. Corregido: el normalizador exige 3 letras; si no, `invalid`. (02, 01, 03)
- [MEDIO] Cada tecla en la fecha o clic en Actualizar lanzaba otra consulta a Meta de 6–14 s. Corregido: espera de 400 ms y Actualizar no relanza una en curso. (02, 04)
- [MEDIO] Tabla vacía sin mensaje si no había datos ni carga. Corregido. (05)
- [BAJO] Corregidos: aviso "Actualizando datos de Meta…"; `volume` sin uso; costo sin moneda → "—"; chequeo único de request-id; test con fecha dependiente de zona horaria; asserts por subcadena; faltaban tests de Actualizar, carrera de rangos y utils; tipo `NoticeProps`; error viejo visible durante la espera; timeout del test de carrera.

## Aceptados sin cambio
- `meta-whatsapp` no se normaliza: campos faltantes muestran 0; una fecha inválida mostraría "Invalid Date" sin romper.
- `endDate` como 23:59:59.999Z UTC (preexistente).
- `DashboardPage` sigue en ~214 líneas (cabecera, KPIs y embudo preexistentes).
- Claves de React duplicadas si Meta repitiera categoría o plantilla: la API ya agrupa por clave.

## Gates
typecheck 46 = base (0 en dashboard) · lint 0 errores / 116 avisos = base · vitest 361/361 · build OK · e2e 43 ok / 21 omitidos (una falla intermitente `toBeHidden` no identificada en 1 de ~6 corridas).

## No verificado
Datos reales de producción en el admin nuevo; vista en navegador real (solo capturas de Playwright).

Veredicto 06: aprobar con pendientes (aplicados).
