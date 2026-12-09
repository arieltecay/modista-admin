# Changelog

## [Unreleased]
- Testimonios suma pestañas: "Comentarios" (aprobar, rechazar, responder o destacar reseñas de compradores) y "Envíos de mails" (embudo del pedido de reseña y envío manual). (Reseñas de cursos)
- El menú lateral, el contenido y los modales usan una barra de scroll fina y sin fondo blanco. (Sidebar scrollbar)
- Cursos entra sin scroll lateral desde 1280 px: celdas más compactas, título en dos líneas y fecha `dd/mm/aaaa`. (Cursos responsive)
- Tarifarios, Testimonios, FAQ, Carrusel y Pagos de talleres confirman el borrado con el diálogo del panel en vez de la ventana del navegador. (Confirmaciones admin)
- Campañas confirma "Iniciar campaña" y "Retirar permiso" con el diálogo del panel en vez de la ventana del navegador. (Campañas WhatsApp)
- Dashboard de ventas: tabla "Plantillas de WhatsApp" (enviados, entregados, leídos, % de lectura y costo según Meta); la tarjeta suma fallidos, desde cuándo se registra y el costo por categoría. (feat/dashboard-whatsapp-analytics)
- Campañas aclara cuándo se puede seleccionar un destinatario, muestra el permiso en un diálogo visible y mejora lista, filtros y paginación. (Campañas WhatsApp)
- Mensajes incorpora Campañas para filtrar pendientes, registrar permiso, estimar costo y seguir envíos. (Campañas WhatsApp)
- Dashboard de ventas: sin la tabla "Campañas con UTM" (no pide `/analytics/traffic`); cursos y WhatsApp comparten fila y la tabla se apila en celular. (chore/dashboard-sin-tabla-utm)
- Inscripciones permite confirmar el importe transferido y emitir Factura C para pagos nuevos y anteriores. (Facturación manual)
- Cuponera: permite ampliar el límite de usos y ajustar la vigencia de un cupón existente; las fechas cierran según la hora argentina.
- Bandeja: en chats de WhatsApp, "Tomar control" / "Devolver a Mila" y aviso de cuándo vuelve el bot; responder a mano toma el chat solo. La conversación abierta se actualiza cada 10 s.
- Facturas: emitir la nota de crédito de una factura autorizada (con motivo y confirmación), verla, reenviarla o reintentarla.
- Facturas entra sin scroll lateral a 1440 px y se ve como tarjetas en celular; los modales vuelven a dejar ver la página detrás.
- Mensajes, Adquisición y Cuponera ya no se desplazan hacia los costados en celular; sus tablas se ven como tarjetas.
- Mensajes permite configurar frases y respuesta fija de WhatsApp para orientar consultas de acceso sin pasar por Mila.
- Agrega "Cuponera": crear cupones, ver el historial con su estado y las estadísticas de cada cupón (usos, descuento otorgado, ingreso neto, usos por día).
- Respuestas automáticas: una regla puede enviar en Instagram una respuesta fija, tal cual y sin Gemini, y combinarla con la consulta de inscripciones; las reglas existentes siguen con Mila redactando.
- Rediseña "Mensajes": Bandeja con búsqueda, reglas de respuesta automática explicadas por canal, plantillas y confirmaciones accesibles, usable en celular. Mismas llamadas al API.
- Mensajes: pruebas de página y en navegador (escritorio y móvil) que fijan el comportamiento actual, más revisión multiagente en `.ai-review/`.
- Agrega "Facturas": listado con filtros, ver/imprimir, reenviar el mail y reintentar las pendientes o con error.
- Entrenamiento del bot: cada bloque puede responder comentarios públicos de Instagram por mensaje privado (apagado por defecto); Conversaciones distingue comentarios y respuestas privadas.
- Nueva pestaña "Inscripciones" en Mila AI: interruptor de WhatsApp, textos editables con vista previa y restaurar originales.
- Entrenamiento del bot: cada bloque puede activarse para Instagram con frases y consulta de inscripciones.
- Agrega el tablero "Adquisición y conversión" con resumen, canales, embudo, actividad reciente, calidad de datos y recorridos.
- Repara ESLint y agrega Vitest con Testing Library para poder verificar el panel.
- El dashboard distingue pagos confirmados, campañas UTM registradas, mensajería de WhatsApp y eventos observados del sitio.
