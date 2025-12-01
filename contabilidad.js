// ====================================
// MÓDULO DE CONTABILIDAD
// ====================================

let contabilidadData = {
  transacciones: [],
  semana: 1,
};

// ====================================
// NAVEGACIÓN ENTRE SECCIONES
// ====================================

function showSection(section) {
  // Ocultar todas las secciones
  document.getElementById("menu-section").style.display = "none";
  document.getElementById("contabilidad-section").style.display = "none";

  // Mostrar la sección seleccionada
  if (section === "menu") {
    document.getElementById("menu-section").style.display = "block";
  } else if (section === "contabilidad") {
    document.getElementById("contabilidad-section").style.display = "block";
    loadContabilidadFromFirebase();
  }

  // Actualizar navegación activa
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.remove("active");
  });
  event.target.closest(".nav-link").classList.add("active");

  // Cerrar el menú móvil si está abierto
  const navbarCollapse = document.querySelector(".navbar-collapse");
  if (navbarCollapse.classList.contains("show")) {
    navbarCollapse.classList.remove("show");
  }
}

// ====================================
// GESTIÓN DE TRANSACCIONES
// ====================================

function addTransaccion() {
  const fecha = document.getElementById("transaccionFecha").value;
  const concepto = document.getElementById("transaccionConcepto").value.trim();
  const cantidad = parseFloat(
    document.getElementById("transaccionCantidad").value
  );
  const costo = parseFloat(document.getElementById("transaccionCosto").value);

  // Validaciones
  if (!fecha) {
    alert("⚠️ Por favor selecciona una fecha");
    return;
  }

  if (!concepto) {
    alert("⚠️ Por favor ingresa un concepto");
    return;
  }

  if (isNaN(cantidad) || cantidad <= 0) {
    alert("⚠️ Por favor ingresa una cantidad válida");
    return;
  }

  if (isNaN(costo) || costo <= 0) {
    alert("⚠️ Por favor ingresa un costo válido");
    return;
  }

  // Crear transacción
  const transaccion = {
    id: Date.now(),
    fecha: fecha,
    concepto: concepto,
    cantidad: cantidad,
    costoUnitario: costo,
    total: cantidad * costo,
  };

  // Agregar a la lista
  contabilidadData.transacciones.push(transaccion);

  // Limpiar formulario
  document.getElementById("transaccionFecha").value = "";
  document.getElementById("transaccionConcepto").value = "";
  document.getElementById("transaccionCantidad").value = "";
  document.getElementById("transaccionCosto").value = "";

  // Actualizar vista
  renderTransacciones();
  updateFinancialSummary();

  // Guardar automáticamente
  saveContabilidadToFirebase();
}

function deleteTransaccion(id) {
  if (confirm("¿Estás seguro de eliminar esta transacción?")) {
    contabilidadData.transacciones = contabilidadData.transacciones.filter(
      (t) => t.id !== id
    );
    renderTransacciones();
    updateFinancialSummary();
    saveContabilidadToFirebase();
  }
}

function renderTransacciones() {
  const tbody = document.getElementById("transaccionesTableBody");

  if (contabilidadData.transacciones.length === 0) {
    tbody.innerHTML = `
      <tr class="no-data">
        <td colspan="6" class="text-center">
          <i class="bi bi-inbox"></i> No hay transacciones registradas
        </td>
      </tr>
    `;
    return;
  }

  // Ordenar por fecha (más reciente primero)
  const transaccionesOrdenadas = [...contabilidadData.transacciones].sort(
    (a, b) => {
      return new Date(b.fecha) - new Date(a.fecha);
    }
  );

  tbody.innerHTML = transaccionesOrdenadas
    .map(
      (t) => `
    <tr>
      <td>${formatFecha(t.fecha)}</td>
      <td style="text-align: left;">${t.concepto}</td>
      <td>${t.cantidad}</td>
      <td>$${t.costoUnitario.toFixed(2)}</td>
      <td><strong>$${t.total.toFixed(2)}</strong></td>
      <td>
        <button class="btn-delete-transaction" onclick="deleteTransaccion(${
          t.id
        })">
          <i class="bi bi-trash"></i> Eliminar
        </button>
      </td>
    </tr>
  `
    )
    .join("");
}

function formatFecha(fechaStr) {
  const fecha = new Date(fechaStr + "T00:00:00");
  const dia = fecha.getDate();
  const mes = fecha.toLocaleDateString("es-ES", { month: "short" });
  return `${dia} ${mes}`;
}

// ====================================
// RESUMEN FINANCIERO
// ====================================

function updateFinancialSummary() {
  const totalCostos = contabilidadData.transacciones.reduce(
    (sum, t) => sum + t.total,
    0
  );

  // Por ahora, los ingresos pueden ser configurables o calculados
  // Aquí puedes agregar lógica para calcular ingresos
  const totalIngresos = 0; // Puedes hacer que esto sea editable
  const totalGanancia = totalIngresos - totalCostos;

  document.getElementById(
    "totalIngresos"
  ).textContent = `$${totalIngresos.toFixed(2)}`;
  document.getElementById("totalCostos").textContent = `$${totalCostos.toFixed(
    2
  )}`;
  document.getElementById(
    "totalGanancia"
  ).textContent = `$${totalGanancia.toFixed(2)}`;

  // Cambiar color de ganancia según sea positiva o negativa
  const gananciaElement = document.getElementById("totalGanancia");
  if (totalGanancia >= 0) {
    gananciaElement.style.color = "white";
  } else {
    gananciaElement.style.color = "#fca5a5";
  }
}

// ====================================
// EXPORTAR A EXCEL
// ====================================

function exportToExcel() {
  if (contabilidadData.transacciones.length === 0) {
    alert("⚠️ No hay transacciones para exportar");
    return;
  }

  // Preparar datos para Excel
  const datos = contabilidadData.transacciones.map((t) => ({
    Fecha: t.fecha,
    Concepto: t.concepto,
    Cantidad: t.cantidad,
    "Costo Unitario": t.costoUnitario,
    Total: t.total,
  }));

  // Agregar resumen al final
  const totalCostos = contabilidadData.transacciones.reduce(
    (sum, t) => sum + t.total,
    0
  );
  datos.push({});
  datos.push({
    Fecha: "",
    Concepto: "TOTAL COSTOS",
    Cantidad: "",
    "Costo Unitario": "",
    Total: totalCostos,
  });

  // Crear workbook y worksheet
  const ws = XLSX.utils.json_to_sheet(datos);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Contabilidad");

  // Descargar archivo
  const fecha = new Date().toISOString().split("T")[0];
  XLSX.writeFile(wb, `contabilidad-semana-${currentWeek}-${fecha}.xlsx`);

  alert("✅ Archivo Excel descargado exitosamente");
}

// ====================================
// FIREBASE - CONTABILIDAD
// ====================================

async function saveContabilidadToFirebase() {
  try {
    if (!window.db) {
      console.log("Firebase no está disponible");
      return;
    }

    contabilidadData.semana = currentWeek;

    await window.setDoc(
      window.doc(window.db, "contabilidad", `semana_${currentWeek}`),
      contabilidadData
    );

    console.log("💰 Contabilidad guardada en Firebase");
  } catch (error) {
    console.error("Error al guardar contabilidad:", error);
    alert("❌ Error al guardar contabilidad: " + error.message);
  }
}

async function loadContabilidadFromFirebase() {
  try {
    if (!window.db) {
      console.log("Firebase no está listo, usando datos locales");
      renderTransacciones();
      updateFinancialSummary();
      return;
    }

    const docRef = window.doc(
      window.db,
      "contabilidad",
      `semana_${currentWeek}`
    );
    const docSnap = await window.getDoc(docRef);

    if (docSnap.exists()) {
      contabilidadData = docSnap.data();
      renderTransacciones();
      updateFinancialSummary();
      console.log("✅ Contabilidad cargada desde Firebase");
    } else {
      contabilidadData = { transacciones: [], semana: currentWeek };
      renderTransacciones();
      updateFinancialSummary();
      console.log("📝 Nueva contabilidad inicializada");
    }
  } catch (error) {
    console.error("Error al cargar contabilidad:", error);
    alert("❌ Error al cargar contabilidad: " + error.message);
  }
}

// ====================================
// INICIALIZACIÓN
// ====================================

// Establecer fecha de hoy por defecto
function initContabilidad() {
  const hoy = new Date().toISOString().split("T")[0];
  document.getElementById("transaccionFecha").value = hoy;

  renderTransacciones();
  updateFinancialSummary();
}

// Hacer funciones globales
window.showSection = showSection;
window.addTransaccion = addTransaccion;
window.deleteTransaccion = deleteTransaccion;
window.exportToExcel = exportToExcel;
window.saveContabilidadToFirebase = saveContabilidadToFirebase;
window.loadContabilidadFromFirebase = loadContabilidadFromFirebase;

// Inicializar cuando el DOM esté listo
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initContabilidad);
} else {
  initContabilidad();
}

console.log("✅ Módulo de contabilidad cargado");
