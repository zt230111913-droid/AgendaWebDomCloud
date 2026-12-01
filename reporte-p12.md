# Práctica 12 · AgendaWeb

## Entregable

- Prototipo inicial en [Google AI Studio](https://aistudio.google.com/apps/52362739-9313-4cfa-ac77-8e2531829524).
- Prompt y bitácora: [ai-studio-prompt.md](./ai-studio-prompt.md).
- Versión estática local: [agenda-ia/](./agenda-ia/), con exactamente `index.html`, `css/estilos.css` y `js/app.js`.
- Publicación en DomCloud bajo `/agenda-ia/`: pendiente.

**Limitación que debe declararse:** AI Studio generó un prototipo React/TypeScript, pero la corrección mostró un error 403 y no se consiguió confirmar la descarga. La versión estática actual se reconstruyó localmente con la especificación de la guía; no es una exportación de AI Studio. El proyecto de AI Studio y esta carpeta no deben presentarse como si fueran el mismo código.

La app usa el modelo solicitado y `localStorage` con la clave `agendaweb.eventos`. El nombre personal del pie de página no se incluyó porque no se proporcionó uno; el color de marca se tomó de la AgendaWeb existente (`#3658d4`).

## Pruebas de aceptación

Registra aquí el resultado real de cada prueba. Las interacciones que escriben o borran datos deben hacerse con eventos de prueba y verificarse en el navegador; una revisión de código por sí sola no cuenta como prueba funcional.

| # | Prueba | Resultado esperado | Estado |
|---|---|---|---|
| 1 | Abrir por primera vez | Lista vacía y mensaje “Aún no tienes eventos registrados.” | ✓ Harness aislado |
| 2 | Crear tres eventos de categorías distintas | Tarjetas ordenadas por fecha/hora y contador correcto | ✓ Harness aislado |
| 3 | Recargar | Los tres eventos permanecen en `localStorage` | ✓ Reinicialización con almacenamiento simulado |
| 4 | Editar uno y borrar otro | Formulario precargado; se ejecutó el flujo de borrado con `confirm()` simulado | ✓ Harness aislado; diálogo real pendiente |
| 5 | Título `<b>hola</b>` | Se muestra literalmente, sin interpretar etiquetas | ✓ Se verificó el texto del nodo en el harness |
| 6 | Buscar texto, `zzz` y filtrar categoría | Búsqueda sin acentos; mensaje distinto cuando no hay coincidencias | ✓ Harness aislado |
| 7 | Guardar con un título de 121 caracteres | Error junto al campo y ningún evento guardado | ✓ Harness aislado |
| 8 | Exportar JSON | Descarga `agendaweb-eventos.json` como arreglo JSON legible | ✓ Se verificó contenido y tipo del Blob; descarga real pendiente |

Comprobaciones técnicas realizadas: `node --check` terminó correctamente; el servidor local respondió HTTP 200 para la página y los tres recursos; un harness aislado ejecutó los flujos principales con DOM y almacenamiento simulados, incluida importación inválida y recuperación de datos corruptos. No se usaron ni cambiaron eventos del navegador de la cuenta. Falta repetir las pruebas en un navegador real, especialmente el diálogo de confirmación y la descarga de archivo.

## Experimentos A–E: ¿dónde viven los datos?

Los siguientes son resultados esperados según el código; las inspecciones en DevTools y en incógnito todavía deben realizarse y anotarse como observaciones propias.

| Experimento | Respuesta / resultado esperado | Estado |
|---|---|---|
| A · Application → Local Storage → `agendaweb.eventos` | Se guarda un arreglo JSON con los campos del modelo de evento. `JSON.stringify` lo serializa para almacenarlo. | Pendiente de inspección en DevTools |
| B · Editar allí el título y recargar | El cambio debe aparecer, porque `localStorage` pertenece al navegador y el usuario puede modificarlo desde DevTools. No es un almacenamiento protegido. | Pendiente |
| C · Abrir incógnito u otro navegador | La app empieza vacía: el almacenamiento es por origen y perfil. La versión PHP puede recuperar los datos desde MySQL después de iniciar sesión. | Pendiente |
| D · Importar el JSON en esa ventana | La app valida y, tras confirmar el reemplazo, vuelve a guardar el arreglo importado. Es serialización/deserialización de JSON. | Pendiente |
| E · Importar texto inválido con extensión `.json` | Debe mostrar error y conservar los eventos actuales. | Pendiente de prueba funcional |

## Auditoría del código

- Clave: `agendaweb.eventos`.
- Lectura en `cargarEventos()` ([agenda-ia/js/app.js:118](./agenda-ia/js/app.js)); escritura y serialización con `localStorage.setItem` y `JSON.stringify` en `guardarEventos(eventos)` ([agenda-ia/js/app.js:151](./agenda-ia/js/app.js)).
- `JSON.parse` se usa en `cargarEventos()` para convertir el texto guardado en un arreglo, y al importar para leer el archivo seleccionado.
- El renderizado crea nodos y asigna texto con `textContent`; no se usa `innerHTML`.
- Conteo de líneas: `agenda-ia/js/app.js`, 572; `js/explorar.js` de P11, 172.

## Comparación: AgendaWeb PHP + MySQL vs. AgendaWeb estática

| Aspecto | AgendaWeb PHP + MySQL | AgendaWeb de P12 |
|---|---|---|
| Lenguajes | PHP, JavaScript, HTML y CSS | HTML, CSS y JavaScript vanilla |
| Dónde viven los datos | Base de datos MySQL en el servidor | `localStorage` del navegador |
| Quién puede ver o cambiar los datos | Usuarios autenticados, con control del servidor | Quien tenga acceso a ese navegador/perfil; también se pueden editar desde DevTools |
| Usuarios y login | Cuenta y sesión | Sin cuenta ni inicio de sesión |
| Cambio de computadora | Los datos siguen disponibles al iniciar sesión | El almacenamiento no se sincroniza; se puede transferir un JSON |
| Búsqueda | Solicitud al servidor/API | Filtrado local del arreglo en memoria |
| Requiere servidor PHP y MySQL | Sí | No; DomCloud solo sirve archivos estáticos |
| Tiempo invertido | Completar con el tiempo real de P1–P11 | Completar con el tiempo real de esta práctica |
| ¿Puedo explicar cada archivo? | Completar con una respuesta personal | Completar con una respuesta personal |

## Reflexión · borrador para revisar

En esta práctica, la IA ayudó a producir una primera interfaz rápidamente, pero el resultado no se debe aceptar sin compararlo con la especificación. El prototipo de AI Studio usó React y TypeScript y no se pudo corregir ni descargar de forma verificable después de un error 403. Por eso continué con una alternativa estática local y dejé explícita esa diferencia, en vez de afirmar que el código final salió de AI Studio. Al revisar la aplicación entendí que `localStorage` es adecuado para una agenda personal pequeña y funciona sin una API, pero sus datos pertenecen al navegador: no hay sincronización entre dispositivos y pueden cambiarse desde DevTools. PHP y MySQL requieren más infraestructura, pero centralizan la información y permiten asociarla a una cuenta. Usaría la versión local para prototipos, ejercicios o herramientas individuales; elegiría el servidor para una agenda compartida o datos que deban estar disponibles al iniciar sesión desde varios equipos. La parte más importante no fue generar código, sino verificar el modelo de datos, la seguridad del renderizado, la importación y las limitaciones reales antes de publicar.

> Ajusta este borrador con tus observaciones y tiempos reales antes de entregarlo.
