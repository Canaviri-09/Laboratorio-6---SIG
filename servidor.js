/* ═══════════════════════════════════════════════════════════════
   SIG-747 · Lab N°5 – servidor.js  (Back-end Node.js + MySQL)
   Instalación : npm install express cors mysql2
   Ejecución   : node servidor.js
   ═══════════════════════════════════════════════════════════════ */

const express = require("express");
const cors    = require("cors");
const mysql   = require("mysql2/promise");

const app  = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());

/* ── Conexión a MySQL ────────────────────────────────────────────
   Los valores coinciden exactamente con el script sig747_lab5.sql
   ──────────────────────────────────────────────────────────────── */
const pool = mysql.createPool({
  host:     "localhost",
  port:     3306,
  user:     "sig_user",
  password: "sig_pass",
  database: "sig747_lab5",
  waitForConnections: true,
  connectionLimit:    10
});

/* ── POST /guardar  →  recibe coordenadas y las inserta en MySQL ── */
app.post("/guardar", async (req, res) => {
  const { coordenadas } = req.body;

  if (!Array.isArray(coordenadas) || coordenadas.length === 0) {
    return res.status(400).json({ mensaje: "No se recibieron coordenadas válidas." });
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    for (const coord of coordenadas) {
      await conn.execute(
        "INSERT INTO coordenadas (latitud, longitud) VALUES (?, ?)",
        [parseFloat(coord.lat), parseFloat(coord.lng)]
      );
    }

    await conn.commit();
    res.json({ exito: true, mensaje: `${coordenadas.length} coordenada(s) guardadas en MySQL.` });

  } catch (error) {
    await conn.rollback();
    console.error("Error al guardar:", error.message);
    res.status(500).json({ mensaje: "Error al guardar en la base de datos." });

  } finally {
    conn.release();
  }
});

/* ── GET /coordenadas  →  consultar todos los registros ── */
app.get("/coordenadas", async (req, res) => {
  try {
    const [filas] = await pool.execute(
      "SELECT * FROM coordenadas ORDER BY fecha_hora DESC LIMIT 100"
    );
    res.json({ coordenadas: filas });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al consultar la BD." });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor SIG-747 corriendo en http://localhost:${PORT}`);
});
