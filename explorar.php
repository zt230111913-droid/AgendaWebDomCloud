<?php
require_once __DIR__ . '/partes/sesion.php';

$usuarioAutenticado = isset($_SESSION['uid'])
    && is_int($_SESSION['uid'])
    && $_SESSION['uid'] > 0;

$categorias = [];
if ($usuarioAutenticado) {
    require_once __DIR__ . '/conexion.php';
    $categorias = $pdo->query(
        'SELECT id, nombre FROM categorias ORDER BY nombre'
    )->fetchAll();
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Explorar eventos - AgendaWeb</title>
    <link rel="stylesheet" href="css/estilos.css?v=11">
    <script src="js/explorar.js?v=2" defer></script>
</head>
<body>
<header class="barra-superior">
    <div class="barra-contenido">
        <a href="index.php" class="logo">
            <span class="logo-icono">▣</span>
            <span>Agenda<span>Web</span></span>
        </a>

        <nav class="navegacion" aria-label="Navegación principal">
            <a href="index.php">
                <span>⌂</span>
                Mis eventos
            </a>
            <a href="explorar.php" class="nav-activo" aria-current="page">
                <span>⌕</span>
                Explorar
            </a>
            <?php if ($usuarioAutenticado): ?>
                <a href="registrar.php">
                    <span>＋</span>
                    Nuevo evento
                </a>
                <a href="logout.php">
                    Cerrar sesión (<?= htmlspecialchars((string) ($_SESSION['nombre'] ?? ''), ENT_QUOTES, 'UTF-8') ?>)
                </a>
            <?php else: ?>
                <a href="login.php">Iniciar sesión</a>
            <?php endif; ?>
        </nav>

        <div class="usuario-icono" aria-hidden="true">◯</div>
    </div>
</header>

<main class="contenedor">
    <section class="encabezado-pagina">
        <div>
            <h1>Explorar mis eventos</h1>
            <p>Busca en tus eventos sin recargar la página.</p>
        </div>
    </section>

    <section class="tarjeta explorar-panel" aria-label="Buscar y explorar eventos">
        <form id="formulario-explorar" class="explorar-busqueda" role="search">
            <label for="buscar-eventos">Buscar en título o descripción</label>
            <input
                class="form-input"
                type="search"
                id="buscar-eventos"
                name="q"
                maxlength="60"
                autocomplete="off"
                placeholder="Por ejemplo: examen o reunión"
                aria-describedby="ayuda-busqueda"
            >
            <p id="ayuda-busqueda" class="explorar-ayuda">
                Los resultados se actualizan mientras escribes.
            </p>
            <label for="categoria">Filtrar por categoría</label>
            <select class="form-select" id="categoria" name="categoria">
                <option value="0">Todas las categorías</option>
                <?php foreach ($categorias as $categoria): ?>
                    <option value="<?= (int) $categoria['id'] ?>">
                        <?= htmlspecialchars(
                            $categoria['nombre'],
                            ENT_QUOTES,
                            'UTF-8'
                        ) ?>
                    </option>
                <?php endforeach; ?>
            </select>
        </form>

        <div id="explorar-mensaje" class="explorar-mensaje" role="status" aria-live="polite">
            Cargando tus eventos…
        </div>
        <p id="explorar-total" class="contador-eventos" aria-live="polite"></p>
        <div id="explorar-resultados" class="explorar-resultados"></div>
    </section>
</main>

<footer class="pie">
    <p>AgendaWeb &copy; <?= date('Y') ?></p>
</footer>
</body>
</html>
