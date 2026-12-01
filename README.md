# AgendaWeb

AgendaWeb permite crear una cuenta y administrar eventos personales: registrarlos, consultarlos, editarlos, eliminarlos y buscarlos por texto o categoría. Cada usuario ve sus propios eventos.

El proyecto también conserva la práctica estática de IA en [`agenda-ia/`](agenda-ia/). Esa versión independiente guarda sus datos en el `localStorage` del navegador; la aplicación principal usa PHP y MySQL.

## Tecnologías

- PHP y PDO
- MySQL
- HTML, CSS y JavaScript
- DomCloud

## Cómo correrla

Requisitos: PHP con las extensiones PDO y `pdo_mysql`, MySQL y un servidor web como Apache.

1. Crea la base de datos y sus tablas ejecutando [`db.sql`](db.sql) en MySQL.
2. Copia [`conexion.ejemplo.php`](conexion.ejemplo.php) como `conexion.php` y configura las variables de entorno `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`. Para XAMPP, los valores predeterminados son `127.0.0.1`, `3306`, `agendaweb`, `root` y contraseña vacía.
3. Mantén `conexion.php` fuera de Git; está ignorado por [.gitignore](.gitignore).
4. Coloca el proyecto en el directorio público del servidor local y abre `http://localhost/<ruta-del-proyecto>/`; por ejemplo, `http://localhost/aweb/agenda-web/` en este entorno.
5. Regístrate desde `registro.php`, inicia sesión y crea tus eventos.

La configuración privada también puede guardarse en `conexion.local.php`, usando el formato de [`conexion.local.php.example`](conexion.local.php.example). No publiques contraseñas ni archivos de configuración privados.

## URL en vivo

- Aplicación: https://agendageraweb.mnz.dom.my.id/
- Repositorio: https://github.com/zt230111913-droid/AgendaWebDomCloud
- API JSON: https://agendageraweb.mnz.dom.my.id/api.php (requiere iniciar sesión)

## Estructura principal

- `registro.php` y `login.php`: creación de cuenta e inicio de sesión.
- `index.php`: calendario, lista de eventos y filtros.
- `registrar.php`, `editar.php` y `borrar.php`: operaciones CRUD.
- `explorar.php`: búsqueda de eventos.
- `api.php`: respuesta JSON de los eventos del usuario autenticado.
- `db.sql`: esquema inicial de la base de datos.
- `agenda-ia/`: prototipo estático independiente de la práctica complementaria.
