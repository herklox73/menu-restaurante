// ====================================
// LÓGICA PARA GENERAR PDF
// ====================================

function generatePDF() {
  saveData();
  const weekData = getWeekData();

  // Renderizar contenido del PDF
  renderPDFContent(weekData);

  // Configuración del PDF
  const element = document.getElementById("pdfContent");
  const opt = {
    margin: 0,
    filename: `menu-semanal-${new Date().toISOString().split("T")[0]}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 3,
      useCORS: true,
      backgroundColor: "#faf8f3",
      width: 794,
      height: 1123,
      windowWidth: 794,
      windowHeight: 1123,
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
    },
    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "portrait",
      compress: true,
    },
    pagebreak: { mode: "avoid-all" },
  };

  element.style.display = "block";

  html2pdf()
    .set(opt)
    .from(element)
    .save()
    .then(() => {
      element.style.display = "none";
      alert("✅ PDF generado exitosamente");
    });
}

function renderPDFContent(weekData) {
  const pdfMealsContainer = document.getElementById("pdfMealsContainer");
  const pdfDateRange = document.getElementById("pdfDateRange");

  pdfMealsContainer.innerHTML = "";

  // Mostrar rango de fechas si existe
  if (weekData.info.startDate && weekData.info.endDate) {
    const formattedStart = formatDateDisplay(weekData.info.startDate);
    const formattedEnd = formatDateDisplay(weekData.info.endDate);
    pdfDateRange.textContent = `${formattedStart} AL ${formattedEnd}`;
  } else {
    pdfDateRange.textContent = "";
  }

  // Generar secciones de comidas
  weekData.meals.forEach((meal) => {
    const daysHTML = generatePDFDaysHTML(meal.days);

    if (daysHTML) {
      pdfMealsContainer.innerHTML += `
        <div class="pdf-section">
          <div class="pdf-section-title">${meal.name}</div>
          <div class="pdf-days-container">
            ${daysHTML}
          </div>
        </div>
      `;
    }
  });

  // Generar sección de notas
  renderPDFNotes(weekData.info.notes);
}

function generatePDFDaysHTML(days) {
  let daysHTML = "";
  const daysToShow = [
    "LUNES",
    "MARTES",
    "MIÉRCOLES",
    "JUEVES",
    "VIERNES",
    "SÁBADO",
    "DOMINGO",
  ];

  daysToShow.forEach((dayName) => {
    const day = days.find((d) => d.name === dayName);

    if (day) {
      const dishesHTML = day.dishes
        .filter((dish) => dish.trim() !== "")
        .map((dish) => `<li>${dish}</li>`)
        .join("");

      if (dishesHTML) {
        daysHTML += `
          <div class="pdf-day-item">
            <div class="pdf-day-title">${day.name}</div>
            <ul class="pdf-dish-list">
              ${dishesHTML}
            </ul>
          </div>
        `;
      }
    }
  });

  return daysHTML;
}

function renderPDFNotes(notes) {
  const pdfNotesContainer = document.getElementById("pdfNotesContainer");

  if (notes && notes.trim()) {
    const notesLines = notes
      .split("\n")
      .map((line) => `<p>${line}</p>`)
      .join("");

    pdfNotesContainer.innerHTML = `
      <h3>Notas Importantes</h3>
      ${notesLines}
    `;
    pdfNotesContainer.style.display = "block";
  } else {
    pdfNotesContainer.style.display = "none";
  }
}
