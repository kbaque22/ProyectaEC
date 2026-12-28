# ProyectaEC · Envío de rúbricas

La cuenta de Firebase identifica al docente. Brevo entrega la rúbrica desde REMITENTE. El mensaje muestra nombre docente y correo verificado. La verificación confirma el control del correo, no que la persona sea docente.

## Actualizar una instalación existente

1. En [Apps Script](https://script.google.com/) abre el proyecto privado de envío. Sustituye todo Código.gs por [Correo.gs](./Correo.gs) y guarda. Conserva el manifiesto, la clave privada BREVO_API_KEY y el REMITENTE verificado. No publiques como aplicación web. No compartas el editor ni la clave. Si se ha mostrado la clave, revócala y guarda una nueva antes de probar.
2. En Configuración del proyecto → Propiedades de script añade CORREO_PRUEBA con la dirección personal que utilizas para ingresar a ProyectaEC. El nuevo proceso no usa UID ni CORREO. Ejecuta configurarPrueba una vez. Comprueba que termina sin errores. Reutiliza el activador procesar existente. No envía mensajes reales.
3. En Firebase → Firestore → Reglas guarda una copia de tus reglas. Compara con [firestore.rules](./firestore.rules). Si solo tienes las reglas anteriores de ProyectaEC puedes sustituirlas por este archivo completo. Si añadiste reglas propias consérvalas sin conceder permisos generales. Elimina los bloques de correoAutorizado y correoPendiente. La nueva cola es correoVerificado. Confirma en el simulador que ningún visitante sin sesión puede leer correoAjustes/estado, que otro UID no puede ver tus proyectos y que el propietario sí puede. Publica las reglas.
4. Entra al laboratorio con tu cuenta personal. Si falta verificarla, pulsa **Enviar enlace de verificación**, abre el enlace de Firebase y pulsa **Ya verifiqué mi correo**. Las cuentas nuevas reciben el enlace al crear la cuenta. Puedes seguir planificando e imprimiendo sin verificar.
5. Abre un proyecto guardado con datos ficticios. Completa la rúbrica y pulsa **Enviar rúbrica por correo**. Comprueba que tu dirección de prueba aparece fija. Envía solo a tu propia dirección, espera el procesamiento y revisa el PDF, la nota, el remitente y el correo no deseado. La aceptación por el servicio no garantiza recepción. Si hay dudas revisa los registros de Brevo antes de repetir.

## Apertura a cuentas verificadas

Antes de abrir, confirma la autorización institucional para el uso del remitente por terceros, la autenticación del dominio y la protección de los datos en Firebase y Brevo. Revisa la retención de los registros. El uso por terceros puede afectar la reputación de la dirección remitente. Usa una dirección dedicada cuando sea posible.

Solo tras obtener autorización y completar la prueba, añade la propiedad AUTORIZAR_EXTERNOS con el valor SI. Ejecuta habilitarDocentesVerificados una vez. Esto habilita a cualquier cuenta de Firebase con correo verificado para enviar a terceros. El interruptor de ejecución es correoAjustes/estado en Firestore. Para detener el envío ejecuta pausarEnvios. Para volver a la prueba privada ejecuta configurarPrueba. Cambiar solo la propiedad no cambia el modo ya activado.

Cada envío admite un solo destinatario. El servidor reserva hasta 20 intentos por UID y 300 en conjunto por día de Guayaquil. Las reservas cuentan incluso si después falla el envío. Las cuotas reales de Brevo y Apps Script pueden ser menores. El docente debe esperar un minuto entre solicitudes. Los contadores privados por fecha contienen UID y número de intentos. Elimina periódicamente los documentos antiguos de correoCuotas según tu política de conservación, sin borrar el día en curso. La cola elimina el contenido de cada solicitud al finalizar el proceso. Si se detiene el activador, revisa las solicitudes pendientes. El PDF usa el contenido suministrado por el docente. No certifica la autenticidad académica del contenido.

## Instalación nueva

Usa el proyecto de Firebase proyectaec, Auth por correo y Firestore. Crea un proyecto privado en Apps Script con permisos IAM de lectura y escritura en esa base. Copia [appsscript.json](./appsscript.json) y configura las propiedades de script BREVO_API_KEY y REMITENTE. La clave de Brevo debe admitir envío transaccional. Sigue el proceso de prueba anterior.

Pruebas locales desde la raíz con `node correo/pruebas.cjs`. Simulan transporte, base y PDF. No sustituyen las pruebas en Firebase, Brevo y Apps Script.
