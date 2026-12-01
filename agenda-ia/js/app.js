'use strict';

const CLAVE_EVENTOS = 'agendaweb.eventos';
const CATEGORIAS = ['Trabajo', 'Personal', 'Estudio', 'Ocio / Deporte'];
const CAMPOS = ['titulo', 'fecha', 'hora', 'categoria', 'descripcion'];
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HORA_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const formulario = document.querySelector('#event-form');
const idField = document.querySelector('#event-id');
const tituloField = document.querySelector('#titulo');
const fechaField = document.querySelector('#fecha');
const horaField = document.querySelector('#hora');
const categoriaField = document.querySelector('#categoria');
const descripcionField = document.querySelector('#descripcion');
const descripcionCount = document.querySelector('#descripcion-count');
const formTitle = document.querySelector('#form-title');
const formMessage = document.querySelector('#form-message');
const saveButton = document.querySelector('#save-event');
const cancelEditButton = document.querySelector('#cancel-edit');
const searchField = document.querySelector('#buscar');
const categoryFilter = document.querySelector('#filtro-categoria');
const eventCount = document.querySelector('#event-count');
const listMessage = document.querySelector('#list-message');
const eventList = document.querySelector('#event-list');
const appMessage = document.querySelector('#app-message');
const importFile = document.querySelector('#import-file');
const exportButton = document.querySelector('#export-json');

let eventos = [];
let almacenamientoDisponible = true;
let searchTimer;

function mostrarMensaje(elemento, mensaje, tipo = 'error') {
    elemento.textContent = mensaje;
    elemento.classList.toggle('is-success', tipo === 'success');
    elemento.hidden = false;
}

function ocultarMensaje(elemento) {
    elemento.textContent = '';
    elemento.classList.remove('is-success');
    elemento.hidden = true;
}

function mostrarErrorAlmacenamiento(mensaje) {
    almacenamientoDisponible = false;
    mostrarMensaje(appMessage, mensaje);
    renderEventList();
}

function fechaValida(valor) {
    const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
    if (!coincidencia) {
        return false;
    }

    const anio = Number(coincidencia[1]);
    const mes = Number(coincidencia[2]);
    const dia = Number(coincidencia[3]);
    const fecha = new Date(0);
    fecha.setUTCFullYear(anio, mes - 1, dia);
    fecha.setUTCHours(0, 0, 0, 0);

    return fecha.getUTCFullYear() === anio
        && fecha.getUTCMonth() === mes - 1
        && fecha.getUTCDate() === dia;
}

function fechaHoraIsoValida(valor) {
    return typeof valor === 'string'
        && ISO_PATTERN.test(valor)
        && !Number.isNaN(Date.parse(valor))
        && new Date(valor).toISOString() === valor;
}

function eventoValido(evento) {
    if (evento === null || typeof evento !== 'object' || Array.isArray(evento)) {
        return false;
    }

    const claves = Object.keys(evento).sort();
    const clavesEsperadas = ['categoria', 'creadoEn', 'descripcion', 'fecha', 'hora', 'id', 'titulo'];
    if (claves.length !== clavesEsperadas.length
        || !claves.every((clave, indice) => clave === clavesEsperadas[indice])) {
        return false;
    }

    return typeof evento.id === 'string'
        && UUID_PATTERN.test(evento.id)
        && typeof evento.titulo === 'string'
        && evento.titulo.trim() !== ''
        && evento.titulo.length <= 120
        && typeof evento.fecha === 'string'
        && fechaValida(evento.fecha)
        && typeof evento.hora === 'string'
        && (evento.hora === '' || HORA_PATTERN.test(evento.hora))
        && typeof evento.categoria === 'string'
        && CATEGORIAS.includes(evento.categoria)
        && typeof evento.descripcion === 'string'
        && evento.descripcion.length <= 500
        && fechaHoraIsoValida(evento.creadoEn);
}

function listaEventosValida(lista) {
    if (!Array.isArray(lista) || !lista.every(eventoValido)) {
        return false;
    }

    const ids = new Set(lista.map((evento) => evento.id));
    return ids.size === lista.length;
}

function cargarEventos() {
    let contenido;
    try {
        contenido = localStorage.getItem(CLAVE_EVENTOS);
    } catch (error) {
        mostrarErrorAlmacenamiento('El navegador no permitió leer localStorage. Tus datos no se modificarán.');
        return [];
    }

    if (contenido === null) {
        return [];
    }

    let datos;
    try {
        datos = JSON.parse(contenido);
    } catch (error) {
        mostrarErrorAlmacenamiento('Los datos guardados no son JSON válido. Importa una copia válida para recuperarlos.');
        return [];
    }

    if (!listaEventosValida(datos)) {
        mostrarErrorAlmacenamiento('Los datos guardados no cumplen el formato de AgendaWeb. Importa una copia válida para recuperarlos.');
        return [];
    }

    return datos;
}

function guardarEventos(nuevosEventos) {
    if (!listaEventosValida(nuevosEventos)) {
        mostrarMensaje(appMessage, 'No se guardaron los cambios porque los eventos no cumplen el formato requerido.');
        return false;
    }

    try {
        localStorage.setItem(CLAVE_EVENTOS, JSON.stringify(nuevosEventos));
    } catch (error) {
        mostrarMensaje(appMessage, 'El navegador no pudo guardar los cambios en localStorage.');
        return false;
    }

    return true;
}

function fechaLocalIso(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function formatearFecha(valor) {
    const [anio, mes, dia] = valor.split('-');
    return `${dia}/${mes}/${anio}`;
}

function normalizarTexto(valor) {
    return valor
        .toLocaleLowerCase('es-MX')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function limpiarErrores() {
    CAMPOS.forEach((campo) => {
        const control = document.querySelector(`#${campo}`);
        const error = document.querySelector(`#error-${campo}`);
        control.classList.remove('is-invalid');
        control.removeAttribute('aria-invalid');
        error.textContent = '';
        error.hidden = true;
    });
}

function mostrarErrorCampo(campo, mensaje) {
    const control = document.querySelector(`#${campo}`);
    const error = document.querySelector(`#error-${campo}`);
    control.classList.add('is-invalid');
    control.setAttribute('aria-invalid', 'true');
    error.textContent = mensaje;
    error.hidden = false;
}

function validarFormulario(valores) {
    limpiarErrores();
    let primerCampoInvalido = null;

    const errores = {
        titulo: valores.titulo === ''
            ? 'Escribe un título para el evento.'
            : valores.titulo.length > 120
                ? 'El título no puede superar 120 caracteres.'
                : '',
        fecha: !fechaValida(valores.fecha) ? 'Elige una fecha válida.' : '',
        hora: valores.hora !== '' && !HORA_PATTERN.test(valores.hora)
            ? 'Escribe una hora válida.'
            : '',
        categoria: !CATEGORIAS.includes(valores.categoria) ? 'Elige una categoría válida.' : '',
        descripcion: valores.descripcion.length > 500
            ? 'La descripción no puede superar 500 caracteres.'
            : ''
    };

    Object.entries(errores).forEach(([campo, mensaje]) => {
        if (mensaje !== '') {
            mostrarErrorCampo(campo, mensaje);
            primerCampoInvalido = primerCampoInvalido || campo;
        }
    });

    if (primerCampoInvalido !== null) {
        document.querySelector(`#${primerCampoInvalido}`).focus();
        return false;
    }

    return true;
}

function crearId() {
    if (typeof crypto === 'undefined' || typeof crypto.randomUUID !== 'function') {
        throw new Error('Este navegador no permite generar identificadores seguros.');
    }
    return crypto.randomUUID();
}

function obtenerVisibles() {
    const consulta = normalizarTexto(searchField.value.trim());
    const categoria = categoryFilter.value;

    return eventos
        .filter((evento) => {
            const coincideTexto = consulta === ''
                || normalizarTexto(`${evento.titulo} ${evento.descripcion}`).includes(consulta);
            const coincideCategoria = categoria === '' || evento.categoria === categoria;
            return coincideTexto && coincideCategoria;
        })
        .sort((a, b) => {
            const ordenFecha = a.fecha.localeCompare(b.fecha);
            if (ordenFecha !== 0) {
                return ordenFecha;
            }
            return (a.hora || '99:99').localeCompare(b.hora || '99:99');
        });
}

function crearElemento(tag, clase, texto) {
    const elemento = document.createElement(tag);
    if (clase !== '') {
        elemento.className = clase;
    }
    elemento.textContent = texto;
    return elemento;
}

function crearTarjeta(evento) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'event-card';

    const encabezado = document.createElement('div');
    encabezado.className = 'event-card-top';
    const titulo = crearElemento('h3', '', evento.titulo);
    const etiquetaCategoria = crearElemento('span', 'category-badge', evento.categoria);
    etiquetaCategoria.dataset.categoria = evento.categoria;
    encabezado.append(titulo, etiquetaCategoria);

    const detalles = document.createElement('div');
    detalles.className = 'event-meta';
    detalles.append(
        crearElemento('span', '', `Fecha: ${formatearFecha(evento.fecha)}`),
        crearElemento('span', '', `Hora: ${evento.hora || 'Sin hora'}`)
    );
    tarjeta.append(encabezado, detalles);

    if (evento.descripcion !== '') {
        tarjeta.append(crearElemento('p', 'event-description', evento.descripcion));
    }

    const acciones = document.createElement('div');
    acciones.className = 'event-actions';

    const editarButton = crearElemento('button', 'button button--quiet', 'Editar');
    editarButton.type = 'button';
    editarButton.setAttribute('aria-label', `Editar ${evento.titulo}`);
    editarButton.addEventListener('click', () => iniciarEdicion(evento.id));

    const eliminarButton = crearElemento('button', 'button button--danger', 'Eliminar');
    eliminarButton.type = 'button';
    eliminarButton.setAttribute('aria-label', `Eliminar ${evento.titulo}`);
    eliminarButton.addEventListener('click', () => eliminarEvento(evento.id));

    acciones.append(editarButton, eliminarButton);
    tarjeta.append(acciones);
    return tarjeta;
}

function renderEventList() {
    eventList.replaceChildren();

    if (!almacenamientoDisponible) {
        eventCount.textContent = 'No disponible';
        listMessage.textContent = 'No se pudo cargar la lista. Tus datos no se han reemplazado.';
        return;
    }

    const visibles = obtenerVisibles();
    const hayFiltros = searchField.value.trim() !== '' || categoryFilter.value !== '';
    const cantidad = hayFiltros ? visibles.length : eventos.length;
    const sustantivo = cantidad === 1 ? 'evento' : 'eventos';
    const verbo = hayFiltros
        ? (cantidad === 1 ? 'encontrado' : 'encontrados')
        : (cantidad === 1 ? 'registrado' : 'registrados');
    eventCount.textContent = `${cantidad} ${sustantivo} ${verbo}`;

    if (eventos.length === 0) {
        listMessage.textContent = 'Aún no tienes eventos registrados.';
        return;
    }

    if (visibles.length === 0) {
        listMessage.textContent = 'Sin resultados para tu búsqueda.';
        return;
    }

    listMessage.textContent = '';
    eventList.append(...visibles.map(crearTarjeta));
}

function renderAll() {
    renderEventList();
}

function limpiarFormulario() {
    formulario.reset();
    idField.value = '';
    fechaField.value = fechaLocalIso(new Date());
    formTitle.textContent = 'Nuevo evento';
    saveButton.textContent = 'Guardar evento';
    cancelEditButton.hidden = true;
    descripcionCount.textContent = '0/500';
    limpiarErrores();
    ocultarMensaje(formMessage);
}

function iniciarEdicion(id) {
    if (!almacenamientoDisponible) {
        return;
    }

    const evento = eventos.find((item) => item.id === id);
    if (!evento) {
        mostrarMensaje(appMessage, 'No se encontró ese evento. Actualiza la página e inténtalo de nuevo.');
        return;
    }

    idField.value = evento.id;
    tituloField.value = evento.titulo;
    fechaField.value = evento.fecha;
    horaField.value = evento.hora;
    categoriaField.value = evento.categoria;
    descripcionField.value = evento.descripcion;
    descripcionCount.textContent = `${evento.descripcion.length}/500`;
    formTitle.textContent = 'Editar evento';
    saveButton.textContent = 'Guardar cambios';
    cancelEditButton.hidden = false;
    limpiarErrores();
    ocultarMensaje(formMessage);
    tituloField.focus();
}

function eliminarEvento(id) {
    if (!almacenamientoDisponible) {
        return;
    }

    const evento = eventos.find((item) => item.id === id);
    if (!evento || !window.confirm(`¿Eliminar "${evento.titulo}"? Esta acción no se puede deshacer.`)) {
        return;
    }

    const nuevosEventos = eventos.filter((item) => item.id !== id);
    if (!guardarEventos(nuevosEventos)) {
        return;
    }

    eventos = nuevosEventos;
    if (idField.value === id) {
        limpiarFormulario();
    }
    renderAll();
    mostrarMensaje(appMessage, 'Evento eliminado.', 'success');
}

function descargarJson(nombre, contenido) {
    const archivo = new Blob([contenido], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.hidden = true;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importarArchivo(archivo) {
    let contenido;
    try {
        contenido = await archivo.text();
    } catch (error) {
        mostrarMensaje(appMessage, 'No se pudo leer el archivo seleccionado.');
        return;
    }

    let datos;
    try {
        datos = JSON.parse(contenido);
    } catch (error) {
        mostrarMensaje(appMessage, 'El archivo no contiene JSON válido. Tus eventos no cambiaron.');
        return;
    }

    if (!listaEventosValida(datos)) {
        mostrarMensaje(appMessage, 'El JSON debe ser un arreglo de eventos válidos. Tus eventos no cambiaron.');
        return;
    }

    if (!window.confirm(`Se reemplazarán tus ${eventos.length} eventos con los ${datos.length} del archivo. ¿Continuar?`)) {
        return;
    }

    if (!guardarEventos(datos)) {
        return;
    }

    eventos = datos;
    almacenamientoDisponible = true;
    limpiarFormulario();
    renderAll();
    ocultarMensaje(appMessage);
    mostrarMensaje(appMessage, `Se importaron ${datos.length} ${datos.length === 1 ? 'evento' : 'eventos'}.`, 'success');
}

formulario.addEventListener('submit', (envio) => {
    envio.preventDefault();
    ocultarMensaje(formMessage);
    ocultarMensaje(appMessage);

    if (!almacenamientoDisponible) {
        mostrarMensaje(formMessage, 'No se puede guardar hasta recuperar el almacenamiento. Importa un archivo JSON válido.');
        return;
    }

    const valores = {
        titulo: tituloField.value.trim(),
        fecha: fechaField.value,
        hora: horaField.value,
        categoria: categoriaField.value,
        descripcion: descripcionField.value.trim()
    };

    if (!validarFormulario(valores)) {
        return;
    }

    let id = idField.value;
    if (id === '') {
        try {
            id = crearId();
        } catch (error) {
            mostrarMensaje(formMessage, error.message);
        }
    }

    if (id === '') {
        return;
    }

    const eventoExistente = eventos.find((evento) => evento.id === id);
    if (idField.value !== '' && !eventoExistente) {
        mostrarMensaje(formMessage, 'No se encontró el evento que intentas editar. Actualiza la página.');
        return;
    }

    const nuevoEvento = {
        id,
        titulo: valores.titulo,
        fecha: valores.fecha,
        hora: valores.hora,
        categoria: valores.categoria,
        descripcion: valores.descripcion,
        creadoEn: eventoExistente ? eventoExistente.creadoEn : new Date().toISOString()
    };
    const editando = idField.value !== '';
    const nuevosEventos = editando
        ? eventos.map((evento) => evento.id === id ? nuevoEvento : evento)
        : [...eventos, nuevoEvento];

    if (!guardarEventos(nuevosEventos)) {
        return;
    }

    eventos = nuevosEventos;
    limpiarFormulario();
    renderAll();
    mostrarMensaje(formMessage, editando ? 'Cambios guardados.' : 'Evento guardado correctamente.', 'success');
});

cancelEditButton.addEventListener('click', limpiarFormulario);

descripcionField.addEventListener('input', () => {
    descripcionCount.textContent = `${descripcionField.value.length}/500`;
    const error = document.querySelector('#error-descripcion');
    if (descripcionField.value.length <= 500) {
        error.textContent = '';
        error.hidden = true;
        descripcionField.classList.remove('is-invalid');
        descripcionField.removeAttribute('aria-invalid');
    }
});

document.querySelector('#reset-form').addEventListener('click', limpiarFormulario);

searchField.addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(renderEventList, 300);
});

categoryFilter.addEventListener('change', renderEventList);

document.querySelector('#limpiar-filtros').addEventListener('click', () => {
    searchField.value = '';
    categoryFilter.value = '';
    window.clearTimeout(searchTimer);
    renderEventList();
    searchField.focus();
});

exportButton.addEventListener('click', () => {
    if (!almacenamientoDisponible) {
        mostrarMensaje(appMessage, 'No se puede exportar porque no se pudieron leer los eventos guardados.');
        return;
    }
    descargarJson('agendaweb-eventos.json', JSON.stringify(eventos, null, 2));
    mostrarMensaje(appMessage, 'Se descargó agendaweb-eventos.json.', 'success');
});

importFile.addEventListener('change', async () => {
    const archivo = importFile.files[0];
    importFile.value = '';
    if (archivo) {
        await importarArchivo(archivo);
    }
});

eventos = cargarEventos();
fechaField.value = fechaLocalIso(new Date());
renderAll();
