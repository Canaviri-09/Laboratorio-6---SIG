-- ═══════════════════════════════════════════════════════════════
--   SIG-747 · Lab N°5 – Base de Datos MySQL
--   Archivo : sig747_lab5.sql
--   Guardar en : carpeta del proyecto  C:\lab5\sig747_lab5.sql
--   Ejecutar en: MySQL Workbench  →  File > Open SQL Script
-- ═══════════════════════════════════════════════════════════════


-- ── PASO 1: CREAR Y SELECCIONAR LA BASE DE DATOS ─────────────────
-- CREATE DATABASE crea el contenedor principal de tablas.
-- IF NOT EXISTS evita error si ya existe.
-- CHARACTER SET utf8mb4 permite guardar tildes y caracteres especiales.
-- COLLATE utf8mb4_unicode_ci define el orden alfabético (español incluido).

CREATE DATABASE IF NOT EXISTS sig747_lab5
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- USE indica a MySQL que todas las instrucciones siguientes
-- se ejecutarán dentro de esta base de datos.
USE sig747_lab5;


-- ── PASO 2: CREAR USUARIO DE CONEXIÓN ────────────────────────────
-- Se crea un usuario específico para la aplicación web.
-- Nunca se usa el usuario root en producción.
-- '%' significa que puede conectarse desde cualquier host (localhost o red).
-- Si solo usarás desde este PC cambia '%' por 'localhost'.

CREATE USER IF NOT EXISTS 'sig_user'@'localhost' IDENTIFIED BY 'sig_pass';

-- GRANT otorga permisos. Solo damos lo necesario (principio de mínimo privilegio):
--   SELECT  → leer coordenadas
--   INSERT  → guardar nuevas coordenadas
--   UPDATE  → modificar si fuera necesario
--   DELETE  → eliminar registros
GRANT SELECT, INSERT, UPDATE, DELETE
  ON sig747_lab5.*
  TO 'sig_user'@'localhost';

-- Recargar los privilegios para que tomen efecto de inmediato.
FLUSH PRIVILEGES;


-- ── PASO 3: CREAR LA TABLA DE COORDENADAS ────────────────────────
-- DROP TABLE IF EXISTS elimina la tabla si ya existía,
-- para poder ejecutar este script varias veces sin error.

DROP TABLE IF EXISTS coordenadas;

-- CREATE TABLE define la estructura de almacenamiento.
CREATE TABLE coordenadas (

  -- id: clave primaria autoincremental.
  -- AUTO_INCREMENT genera 1, 2, 3... automáticamente en cada INSERT.
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,

  -- latitud y longitud: números decimales con 10 dígitos en total
  -- y 8 decimales (ej: -16.48970000). Cubre todo el globo terráqueo.
  latitud     DECIMAL(11, 8)  NOT NULL
                COMMENT 'Coordenada latitud  (positivo=Norte, negativo=Sur)',

  longitud    DECIMAL(11, 8)  NOT NULL
                COMMENT 'Coordenada longitud (positivo=Este,  negativo=Oeste)',

  -- descripcion: campo opcional para que el usuario anote algo.
  descripcion VARCHAR(255)    NULL
                DEFAULT NULL
                COMMENT 'Nota opcional sobre el punto',

  -- fecha_hora: se llena sola con la fecha/hora del servidor MySQL
  -- en el momento exacto del INSERT. No se necesita enviar desde JS.
  fecha_hora  DATETIME        NOT NULL
                DEFAULT CURRENT_TIMESTAMP
                COMMENT 'Momento en que se guardó el registro',

  -- PRIMARY KEY: identifica cada fila de forma única.
  PRIMARY KEY (id)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Coordenadas capturadas desde el mapa web SIG-747 Lab5';


-- ── PASO 4: DATOS DE PRUEBA ───────────────────────────────────────
-- Insertar 3 coordenadas de ejemplo para verificar que la tabla funciona.
-- Estas filas no las enviará el servidor; son solo para pruebas manuales.

INSERT INTO coordenadas (latitud, longitud, descripcion) VALUES
  (-16.50000000, -68.15000000, 'Centro de La Paz'),
  (-16.48970000, -68.11930000, 'Plaza Murillo'),
  (-16.52300000, -68.09800000, 'Zona Sur');


-- ── PASO 5: VERIFICAR LA TABLA ────────────────────────────────────
-- Muestra todos los registros para confirmar que el script funcionó.

SELECT * FROM coordenadas;
