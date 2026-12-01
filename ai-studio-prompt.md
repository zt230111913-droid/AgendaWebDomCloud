# Práctica 12 · Bitácora de prompts

## Prompt v1 preparado y enviado en AI Studio

> Actúa como desarrollador frontend y crea una aplicación web completa llamada **AgendaWeb IA**. La interfaz debe estar en español y servir para administrar eventos personales desde el navegador.
>
> Usa HTML, CSS y JavaScript del navegador, sin framework, compilación, servidor, PHP, API, base de datos ni servicios externos. La aplicación debe poder publicarse como archivos estáticos dentro de una subcarpeta y guardar eventos exclusivamente en `localStorage`, bajo la clave `agendaWebIA.events.v1`.
>
> Cada evento tendrá identificador, título obligatorio de hasta 120 caracteres, fecha, hora opcional, categoría, ubicación opcional y descripción opcional de hasta 500 caracteres. Las categorías serán Trabajo, Personal, Estudio y Ocio / Deporte.
>
> Incluye CRUD, calendario mensual de lunes a domingo, lista ordenada por fecha y hora, búsqueda y filtro por categoría, validación, mensajes accesibles y tratamiento visible de almacenamiento corrupto. Presenta todo dato de usuario con `textContent` y nodos creados con `createElement`; no uses `innerHTML`. No incluyas cuentas, analítica, credenciales ni datos de demostración. Entrega los archivos completos, explica cómo funcionan y verifica las funciones principales.

## Corrección enviada a AI Studio

> Corrige el proyecto existente sin quitar las funciones que ya trabajan. Conserva solo las categorías Trabajo, Personal, Estudio y Ocio / Deporte; haz opcionales ubicación y descripción; agrega el calendario mensual; usa `agendaWebIA.events.v1`; conserva CRUD, búsqueda, filtro, validación y manejo visible de datos corruptos. Prepara recursos relativos para publicar bajo `/agenda-ia/`, con `npm run build` produciendo `dist/`, y no envíes los datos a servicios externos.

AI Studio mostró un error 403 durante la corrección. No se pudo confirmar que el cambio se aplicara ni descargar el código. Por tanto, estos prompts no deben presentarse como prueba de que AI Studio entregó la versión final.

## Prompt final alineado con la guía

Este prompt quedó preparado para una posible nueva generación, pero **no se envió**: por la limitación anterior, se continuó con la alternativa local acordada.

```text
# ROL
Actúa como desarrollador(a) frontend y tutor(a) de un estudiante de 5.º semestre. Escribe código claro, fácil de explicar y con mensajes en español de México.

# CONTEXTO
Estoy reconstruyendo AgendaWeb para comparar una versión PHP + MySQL con otra personal que solo usa el navegador.

# OBJETIVO
Construye AgendaWeb como una aplicación de una sola página que guarda eventos en localStorage.

# TECNOLOGÍA
Usa solo HTML, CSS y JavaScript vanilla, sin npm, framework, compilación, PHP, API ni base de datos. Entrega exactamente index.html, css/estilos.css y js/app.js. Usa rutas relativas para funcionar en /agenda-ia/.

# MODELO DE DATOS
Usa la clave agendaweb.eventos. Cada objeto contiene exactamente: id (crypto.randomUUID()), titulo (obligatorio, máximo 120), fecha (AAAA-MM-DD), hora (HH:MM o cadena vacía), categoria (Trabajo, Personal, Estudio u Ocio / Deporte), descripcion (máximo 500) y creadoEn (ISO 8601).

# FUNCIONALIDADES
Muestra eventos en tarjetas ordenadas por fecha y hora; permite crear, editar y borrar con confirmación; muestra errores junto a los campos; busca sin distinguir mayúsculas ni acentos con debounce de 300 ms; filtra por categoría; diferencia lista vacía y búsqueda sin resultados; muestra contadores con singular y plural; exporta todos los eventos a agendaweb-eventos.json; importa JSON solo si el arreglo completo es válido y confirma antes de reemplazar.

# SEGURIDAD
Muestra todo texto de usuario con textContent y createElement, nunca innerHTML. Centraliza todas las lecturas y escrituras de localStorage en cargarEventos() y guardarEventos(eventos). Si los datos están corruptos, informa sin reemplazarlos; solo permite sobrescribirlos tras una confirmación explícita de importación.

# DISEÑO
Interfaz accesible y adaptable desde 360 px. Conserva el color de marca #3658d4; usa Fredoka para títulos y Nunito Sans para texto, con fuentes de sistema como alternativa. No agregues funcionalidades fuera de las solicitadas.

# CRITERIOS DE ACEPTACIÓN
Comprueba alta de tres eventos y persistencia al recargar; edición y borrado con confirmación; texto <b>hola</b> mostrado literalmente; búsqueda sin acentos y categoría; validación; exportación e importación válida; rechazo de JSON inválido sin cambiar los datos.

# AL TERMINAR
Explica qué hace cada archivo, cómo se usa localStorage y cómo se relacionan las funciones con AgendaWeb PHP + MySQL. No afirmes pruebas que no hayas ejecutado.
```

## Bitácora

| Iteración | Resumen | Resultado |
|---|---|---|
| 1 · Prompt inicial | Se pidió una agenda estática con CRUD, calendario, ubicación y clave `agendaWebIA.events.v1`. | AI Studio produjo un prototipo React/TypeScript con Vite; en la revisión visual se detectaron diferencias con la petición. El prompt inicial tampoco seguía fielmente la estructura y el modelo de la guía completa. |
| 2 · Corrección | Se solicitaron las categorías y campos correctos, el calendario y rutas de publicación. | AI Studio mostró un error 403; no se verificó la corrección ni la descarga. |
| 3 · Alternativa local | Se reconstruyó la especificación de la guía y se implementó una versión vanilla local con la clave `agendaweb.eventos`, importación/exportación y solo tres archivos de aplicación. | La versión local es una alternativa de trabajo, no una exportación de AI Studio. |
