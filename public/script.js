/* ═══════════════════════════════════════════════════════════════
   SIG-747 · Lab N°5 – script.js
   Autor: Laboratorio GIS
   Descripción: lógica del mapa interactivo con Leaflet
   ═══════════════════════════════════════════════════════════════ */

/* ── 1. INICIALIZACIÓN DEL MAPA ─────────────────────────────────
   L.map("mapa") crea un objeto mapa dentro del <div id="mapa">.
   .setView([lat, lng], zoom) centra el mapa en La Paz, Bolivia
   con nivel de zoom 13 (nivel de ciudad).
   ──────────────────────────────────────────────────────────────── */
const mapa = L.map("mapa").setView([-16.4897, -68.1193], 13);

/* ── 2. CAPA BASE (TILE LAYER) ──────────────────────────────────
   L.tileLayer() agrega el mapa base de OpenStreetMap.
   El patrón {z}/{x}/{y}.png indica que Leaflet descarga las
   imágenes ("tiles") según el nivel de zoom y posición.
   maxZoom: 19 → nivel máximo de acercamiento permitido.
   attribution: crédito visible en la esquina inferior derecha.
   .addTo(mapa) → adjunta la capa al mapa creado arriba.
   ──────────────────────────────────────────────────────────────── */
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
}).addTo(mapa);

/* ── 3. ARREGLO GLOBAL DE COORDENADAS ───────────────────────────
   Almacena todas las coordenadas capturadas durante la sesión.
   Cada entrada es un objeto { id, lat, lng, fechaHora }.
   Este arreglo se usa para la lista (ejercicio a),
   guardar en BD (ejercicio b) y generar el PDF (ejercicio c).
   ──────────────────────────────────────────────────────────────── */
const coordenadas = [];

/* ── 4. REFERENCIAS A ELEMENTOS DEL DOM ─────────────────────────
   Obtenemos referencias a los elementos HTML que vamos a
   manipular dinámicamente (lista, contador, toast).
   ──────────────────────────────────────────────────────────────── */
const listaEl    = document.getElementById("lista-coords");
const contadorEl = document.getElementById("contador-num");
const toastEl    = document.getElementById("toast");

/* ── 5. EVENTO CLICK EN EL MAPA ─────────────────────────────────
   mapa.on("click", fn) escucha cada vez que el usuario
   hace clic sobre el mapa.
   El objeto de evento "e" contiene:
     e.latlng.lat → latitud del punto clicado
     e.latlng.lng → longitud del punto clicado
   ──────────────────────────────────────────────────────────────── */
mapa.on("click", function (e) {
  const lat = e.latlng.lat;          // latitud  (eje Norte-Sur)
  const lng = e.latlng.lng;          // longitud (eje Este-Oeste)
  const id  = coordenadas.length + 1;// número secuencial
  const ahora = new Date();

  /* ── 5a. Guardar en el arreglo interno ── */
  const entrada = {
    id,
    lat: lat.toFixed(6),
    lng: lng.toFixed(6),
    fechaHora: ahora.toLocaleString("es-BO")
  };
  coordenadas.push(entrada);

  /* ── 5b. Crear marcador en el mapa ─────────────────────────────
     L.marker([lat, lng]) coloca un pin en las coordenadas.
     .addTo(mapa) lo agrega al mapa.
     .bindPopup(html) asocia un globo emergente con información.
     .openPopup() abre automáticamente ese globo.
     ──────────────────────────────────────────────────────────────── */
  L.marker([lat, lng])
    .addTo(mapa)
    .bindPopup(
      `<strong>#${id}</strong><br>
       Lat: ${lat.toFixed(6)}<br>
       Lng: ${lng.toFixed(6)}<br>
       <small>${entrada.fechaHora}</small>`
    )
    .openPopup();

  /* ── 5c. EJERCICIO a): Agregar a la lista HTML ──────────────────
     Se elimina el mensaje "ninguna coordenada" si existe,
     luego se crea un <li> con los datos de la coordenada
     y se inserta al inicio de la lista para mostrar la más
     reciente arriba.
     ──────────────────────────────────────────────────────────────── */
  const vacia = listaEl.querySelector(".lista-vacia");
  if (vacia) vacia.remove();         // quitar mensaje vacío

  // Crear el elemento de lista
  const li = document.createElement("li");
  li.className = "coord-item";
  li.innerHTML = `
    <span class="coord-num">#${id}</span>
    <span class="coord-data">
      <strong>Lat:</strong> ${entrada.lat}<br>
      <strong>Lng:</strong> ${entrada.lng}
    </span>`;

  // Insertar al principio de la lista (el más reciente arriba)
  listaEl.insertBefore(li, listaEl.firstChild);

  /* ── 5d. Actualizar el contador ── */
  contadorEl.textContent = coordenadas.length;
});

/* ── 6. EJERCICIO b): GUARDAR EN BASE DE DATOS ──────────────────
   Esta función envía TODAS las coordenadas capturadas al
   servidor back-end mediante una petición HTTP POST con
   el formato JSON.

   IMPORTANTE: en producción, la URL apuntaría al servidor
   (ej. http://localhost:3000/guardar o una API REST real).
   Aquí se simula la respuesta para el entorno de laboratorio.

   El back-end (Node/PHP/Python) recibiría el JSON y lo
   insertaría en la base de datos (MySQL, PostgreSQL, etc.)
   ──────────────────────────────────────────────────────────────── */
async function guardarCoordenadas() {
  if (coordenadas.length === 0) {
    mostrarToast("⚠️ No hay coordenadas para guardar.", "err");
    return;
  }

  mostrarToast("⏳ Guardando coordenadas…");

  try {
    /* ── Petición POST al servidor back-end ──────────────────────
       fetch(url, opciones) es la API nativa del navegador para
       hacer peticiones HTTP de forma asíncrona (sin recargar).
         method: "POST"    → tipo de petición
         headers           → indicamos que enviamos JSON
         body              → convertimos el arreglo a texto JSON
       ──────────────────────────────────────────────────────────── */
    const respuesta = await fetch("http://localhost:3000/guardar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coordenadas })
    });

    // Leer la respuesta del servidor como JSON
    const datos = await respuesta.json();

    if (respuesta.ok) {
      mostrarToast(`✅ ${coordenadas.length} coordenada(s) guardadas en la BD.`, "ok");
    } else {
      mostrarToast(`❌ Error del servidor: ${datos.mensaje}`, "err");
    }

  } catch (error) {
    /* El catch captura errores de red (servidor apagado, etc.).
       En el laboratorio sin servidor real, siempre llegará aquí;
       mostramos un mensaje educativo en lugar de un error crudo. */
    mostrarToast(
      `⚠️ Sin conexión al servidor. (Simulación: ${coordenadas.length} registros listos para enviar)`,
      "err"
    );
    /* En consola se puede ver el payload que se enviaría: */
    console.info("Payload JSON que se enviaría al servidor:",
      JSON.stringify({ coordenadas }, null, 2));
  }
}

/* ── 7. EJERCICIO c): GENERAR REPORTE PDF ────────────────────────
   Utiliza la librería jsPDF (cargada en index.html) para
   construir un documento PDF en el cliente (sin servidor)
   y luego descargarlo automáticamente.

   jsPDF funciona en sistema de coordenadas de puntos (pt)
   donde el origen (0,0) está en la esquina superior-izquierda.
   ──────────────────────────────────────────────────────────────── */
function generarPDF() {
  if (coordenadas.length === 0) {
    mostrarToast("⚠️ No hay coordenadas para el reporte.", "err");
    return;
  }

  /* ── Crear instancia de jsPDF ───────────────────────────────────
     "p" = orientación portrait (vertical)
     "mm" = unidad milímetros
     "a4" = tamaño de hoja A4 (210 × 297 mm)
     ──────────────────────────────────────────────────────────────── */
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  const margen    = 20;   // margen izquierdo en mm
  const anchoUtil = 170;  // ancho útil (210 - 2*20)
  let   y         = 25;   // posición vertical actual (cursor Y)

  /* ── Encabezado ── */
  doc.setFillColor(13, 17, 23);           // fondo oscuro
  doc.rect(0, 0, 210, 40, "F");

  doc.setTextColor(88, 166, 255);         // texto azul claro
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("SIG-747 · Lab N°5 – Reporte de Coordenadas", margen, y);

  y += 8;
  doc.setTextColor(139, 148, 158);        // gris
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Generado: ${new Date().toLocaleString("es-BO")} | Universidad Pública de El Alto`,
    margen, y
  );

  y = 52;

  /* ── Resumen ── */
  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`Total de coordenadas capturadas: ${coordenadas.length}`, margen, y);
  y += 10;

  /* ── Encabezados de la tabla ──────────────────────────────────
     Dibujamos una tabla manual usando rect() para el fondo y
     text() para el contenido de cada celda.
     ──────────────────────────────────────────────────────────── */
  const colW = [15, 50, 50, 65];          // anchos de columna (mm)
  const cols = ["#", "Latitud", "Longitud", "Fecha y Hora"];
  const altoFila = 9;

  // Fondo de fila de encabezado
  doc.setFillColor(21, 35, 60);
  doc.rect(margen, y - 6, anchoUtil, altoFila, "F");

  doc.setTextColor(88, 166, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);

  let cx = margen + 3;
  cols.forEach((col, i) => {
    doc.text(col, cx, y);
    cx += colW[i];
  });

  y += altoFila - 2;

  /* ── Filas de datos ── */
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  coordenadas.forEach((coord, idx) => {
    // Fondo alternado para mejor legibilidad (zebra-stripe)
    if (idx % 2 === 0) {
      doc.setFillColor(240, 244, 248);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(margen, y - 6, anchoUtil, altoFila, "F");

    doc.setTextColor(30, 30, 30);
    cx = margen + 3;

    [coord.id, coord.lat, coord.lng, coord.fechaHora].forEach((val, i) => {
      doc.text(String(val), cx, y);
      cx += colW[i];
    });

    y += altoFila - 2;

    // Si se llena la página, agregar una nueva
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  /* ── Pie de página ── */
  y += 8;
  doc.setDrawColor(200, 200, 200);
  doc.line(margen, y, 210 - margen, y);
  y += 6;
  doc.setTextColor(139, 148, 158);
  doc.setFontSize(8);
  doc.text(
    "Carrera de Ingeniería de Sistemas – Sistemas de Información Geográfica",
    margen, y
  );

  /* ── Descargar el PDF ───────────────────────────────────────────
     doc.save(nombre) genera el archivo y lo descarga en el
     navegador del usuario automáticamente.
     ──────────────────────────────────────────────────────────────── */
  doc.save(`coordenadas_sig747_${Date.now()}.pdf`);
  mostrarToast("✅ Reporte PDF descargado correctamente.", "ok");
}

/* ── 8. LIMPIAR MAPA ─────────────────────────────────────────────
   Elimina todos los marcadores del mapa y vacía el arreglo
   y la lista HTML.
   ──────────────────────────────────────────────────────────────── */
function limpiarMapa() {
  // Eliminar cada capa (marcadores) del mapa
  mapa.eachLayer(function (layer) {
    if (layer instanceof L.Marker) {
      mapa.removeLayer(layer);
    }
  });

  // Vaciar el arreglo en memoria
  coordenadas.length = 0;

  // Restaurar mensaje vacío en la lista HTML
  listaEl.innerHTML =
    '<li class="lista-vacia">Ninguna coordenada aún.<br>Haz clic en el mapa.</li>';

  // Reiniciar contador
  contadorEl.textContent = "0";
  mostrarToast("🗑️ Mapa limpiado correctamente.", "ok");
}

/* ── 9. FUNCIÓN AUXILIAR: mostrarToast ───────────────────────────
   Muestra un mensaje informativo temporal en el panel.
   tipo: "ok" (verde) | "err" (rojo) | vacío (neutro)
   ──────────────────────────────────────────────────────────────── */
function mostrarToast(mensaje, tipo = "") {
  toastEl.textContent  = mensaje;
  toastEl.className    = `toast ${tipo}`;     // aplica clase CSS

  // Ocultar automáticamente después de 4 segundos
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => {
    toastEl.className = "toast hidden";
  }, 4000);
}
