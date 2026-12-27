# Enviar una rúbrica desde ProyectaEC

El docente autorizado escribe una dirección, revisa el asunto y pulsa **Enviar**. La aplicación incluye la nota, la retroalimentación y el PDF. No abre Gmail ni pide acceso al buzón. La solicitud puede tardar un minuto en empezar a procesarse. La aceptación por Brevo no garantiza la entrega.

## Activación por la administración

1. En [Brevo](https://www.brevo.com/es/) elige el plan Gratis. Registra en Remitentes una dirección de servicio de ProyectaEC que controles, completa la verificación y comprueba que esté activa para envíos transaccionales. Genera una clave de API. No la compartas en GitHub, en el HTML ni por chat. La dirección del remitente es visible. El plan tiene un límite compartido de 300 correos al día. Revisa también las cuotas de Apps Script y Firebase.
2. Crea un proyecto privado en [Apps Script](https://script.google.com/) con una cuenta administradora autorizada para leer y escribir en Firestore mediante IAM. Copia Correo.gs. En Configuración del proyecto activa la visualización de appsscript.json y sustituye el manifiesto por el de esta carpeta. Asocia el número de proyecto de Google Cloud de proyectaec y comprueba que la API de Cloud Firestore esté habilitada. Mantén privado el editor. No despliegues una aplicación web. No se necesitan permisos de Gmail.
3. En Configuración del proyecto, en Propiedades de la secuencia de comandos, registra BREVO_API_KEY y REMITENTE (dirección exacta verificada en Brevo). Añade UID y CORREO de una cuenta de prueba de Firebase Authentication.
4. Compara firestore.rules con las reglas activas. Integra los dos bloques de correo y la función propio sin perder restricciones anteriores. Prueba en el simulador que un usuario sin autorización no puede crear solicitudes y que nadie puede leer las de otro docente ni modificar permisos desde el navegador. Publica las reglas.
5. Ejecuta activar y autoriza los permisos. Verifica en Activadores que procesar se ejecute cada minuto sin errores. Ejecuta autorizarDocente para la cuenta de prueba. Para habilitar a cada docente adicional verifica su identidad y su dirección por separado, actualiza UID y CORREO y repite autorizarDocente. Para revocar cambia activo a false en correoAutorizado para ese UID.
6. Prueba el formulario con datos ficticios y un destinatario propio autorizado. Comprueba el asunto personalizado, el adjunto legible, la nota y el aislamiento entre usuarios. Si el estado es incierto revisa el historial de Brevo antes de repetir. Para detener el proceso elimina el activador y revoca los permisos de envío.

## Protección de datos

Brevo procesa el destinatario, asunto, evaluación y PDF. Antes de usar información real confirma que la institución autoriza el proveedor y revisa su retención de mensajes y registros. Solo autoriza docentes de confianza. El texto procede del navegador. Cada docente tiene una solicitud activa como máximo y un intervalo mínimo de 60 segundos entre solicitudes. La cola conserva el contenido hasta que el proceso lo sustituye por un estado final. Revisa las solicitudes pendientes si se detiene el activador.

Prueba local desde la raíz con `node correo/pruebas.cjs`. Simula el transporte y la conversión. No prueba permisos reales, entrega o apariencia del adjunto.
