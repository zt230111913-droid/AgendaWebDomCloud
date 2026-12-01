'use strict';

const formulario = document.querySelector('#formulario-explorar');
const campoBusqueda = document.querySelector('#buscar-eventos');
const campoCategoria = document.querySelector('#categoria');
const mensaje = document.querySelector('#explorar-mensaje');
const total = document.querySelector('#explorar-total');
const resultados = document.querySelector('#explorar-resultados');

let controladorActual = null;
let espera;

function mostrarMensaje(texto, tipo = 'status') {
    mensaje.replaceChildren();
    mensaje.className = tipo === 'error'
        ? 'explorar-mensaje alert alert--error'
        : 'explorar-mensaje';
    mensaje.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    mensaje.textContent = texto;
}

function mostrarErrorSesion() {
    mostrarMensaje('Tu sesión no está iniciada o expiró. ', 'error');
    const enlace = document.createElement('a');
    enlace.href = 'login.php';
    enlace.textContent = 'Inicia sesión para consultar tus eventos.';
    mensaje.append(enlace);
}

function fechaLegible(fecha) {
    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
    if (!partes) {
        return fecha;
    }

    const fechaLocal = new Date(
        Number(partes[1]),
        Number(partes[2]) - 1,
        Number(partes[3])
    );
    return new Intl.DateTimeFormat('es', { dateStyle: 'long' }).format(fechaLocal);
}

function agregarDetalle(contenedor, etiqueta, valor) {
    const detalle = document.createElement('p');
    detalle.className = 'explorar-detalle';

    const nombre = document.createElement('strong');
    nombre.textContent = `${etiqueta}: `;
    detalle.append(nombre, document.createTextNode(valor));
    contenedor.append(detalle);
}

function crearTarjeta(evento) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'explorar-evento tarjeta';

    const titulo = document.createElement('h2');
    titulo.textContent = typeof evento.titulo === 'string' ? evento.titulo : 'Evento sin título';
    tarjeta.append(titulo);

    const detalles = document.createElement('div');
    detalles.className = 'explorar-detalles';
    agregarDetalle(
        detalles,
        'Fecha',
        typeof evento.fecha === 'string' ? fechaLegible(evento.fecha) : 'Sin fecha'
    );
    agregarDetalle(
        detalles,
        'Hora',
        typeof evento.hora === 'string' && evento.hora !== '' ? evento.hora : 'Sin hora'
    );
    agregarDetalle(
        detalles,
        'Categoría',
        typeof evento.categoria === 'string' ? evento.categoria : 'Sin categoría'
    );
    tarjeta.append(detalles);

    if (typeof evento.descripcion === 'string' && evento.descripcion.trim() !== '') {
        const descripcion = document.createElement('p');
        descripcion.className = 'explorar-descripcion';
        descripcion.textContent = evento.descripcion;
        tarjeta.append(descripcion);
    }

    return tarjeta;
}

function pintarEventos(datos) {
    resultados.replaceChildren();
    const eventos = datos.eventos;
    const buscando = datos.filtros.q !== '' || Number(datos.filtros.categoria) !== 0;

    if (eventos.length === 0) {
        total.textContent = '';
        mostrarMensaje(
            buscando
                ? 'Sin resultados para tu búsqueda.'
                : 'Aún no tienes eventos registrados.'
        );
        return;
    }

    mostrarMensaje('');
    const tarjetas = eventos.map(crearTarjeta);
    resultados.append(...tarjetas);
    const sufijo = datos.total === 1 ? '' : 's';
    total.textContent = `${datos.total} evento${sufijo} `
        + (buscando ? `encontrado${sufijo}` : `registrado${sufijo}`);
}

async function cargarEventos() {
    if (controladorActual) {
        controladorActual.abort();
    }

    const controlador = new AbortController();
    controladorActual = controlador;
    const url = new URL('api.php', window.location.href);
    const parametros = new URLSearchParams({
        q: campoBusqueda.value.trim(),
        categoria: campoCategoria.value
    });
    url.search = parametros.toString();

    mostrarMensaje('Cargando tus eventos…');
    total.textContent = '';

    try {
        const respuesta = await fetch(url, {
            headers: { Accept: 'application/json' },
            signal: controlador.signal
        });

        if (respuesta.status === 401) {
            resultados.replaceChildren();
            total.textContent = '';
            mostrarErrorSesion();
            return;
        }

        if (!respuesta.ok) {
            throw new Error(`La API respondió HTTP ${respuesta.status}.`);
        }

        let datos;
        try {
            datos = await respuesta.json();
        } catch (error) {
            if (error.name === 'AbortError') {
                throw error;
            }
            throw new Error('El servidor devolvió una respuesta que no es JSON válida.');
        }

        if (
            !datos
            || !Array.isArray(datos.eventos)
            || !Number.isInteger(datos.total)
            || !datos.filtros
            || typeof datos.filtros.q !== 'string'
            || !Number.isInteger(Number(datos.filtros.categoria))
        ) {
            throw new Error('La respuesta de la API no tiene el formato esperado.');
        }

        pintarEventos(datos);
    } catch (error) {
        if (error.name === 'AbortError') {
            return;
        }

        resultados.replaceChildren();
        total.textContent = '';
        mostrarMensaje(
            error instanceof TypeError
                ? 'No se pudo conectar con la API. Revisa tu conexión e inténtalo de nuevo.'
                : error.message,
            'error'
        );
    }
}

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    clearTimeout(espera);
    cargarEventos();
});

campoBusqueda.addEventListener('input', () => {
    clearTimeout(espera);
    espera = setTimeout(cargarEventos, 300);
});

campoCategoria.addEventListener('change', () => {
    clearTimeout(espera);
    cargarEventos();
});

cargarEventos();
