// ====================================
// LÓGICA PRINCIPAL DE LA APLICACIÓN
// ====================================

let currentWeek = 1;
let menuData = { weeks: {} };
const defaultDays = [
  "LUNES",
  "MARTES",
  "MIÉRCOLES",
  "JUEVES",
  "VIERNES",
  "SÁBADO",
  "DOMINGO",
];

const MONTHS = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

function getWeekData() {
  if (!menuData.weeks[currentWeek]) {
    menuData.weeks[currentWeek] = { meals: [], info: {} };
  }
  return menuData.weeks[currentWeek];
}

// ====================================
// FUNCIONES DE FECHAS
// ====================================

function setWeekDates() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  document.getElementById("startDate").value = formatDateInput(monday);
  document.getElementById("endDate").value = formatDateInput(sunday);
  updateDateRange();
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr + "T00:00:00");
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} DE ${month} ${year}`;
}

function updateDateRange() {
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;
  const preview = document.getElementById("datePreview");

  if (startDate && endDate) {
    const formattedStart = formatDateDisplay(startDate);
    const formattedEnd = formatDateDisplay(endDate);
    preview.textContent = `${formattedStart} AL ${formattedEnd}`;
    preview.classList.add("active");

    const weekData = getWeekData();
    weekData.info.startDate = startDate;
    weekData.info.endDate = endDate;
    saveData();
  } else {
    preview.textContent = "Selecciona las fechas del menú";
    preview.classList.remove("active");
  }
}

// ====================================
// FUNCIONES DE COMIDAS
// ====================================

function addMeal(mealType) {
  const weekData = getWeekData();
  const mealId = Date.now();
  const newMeal = { id: mealId, name: mealType, days: [] };

  defaultDays.forEach((dayName) => {
    newMeal.days.push({ name: dayName, dishes: [""] });
  });

  weekData.meals.push(newMeal);
  renderMeals();
  saveData();
}

function deleteMeal(mealId) {
  if (confirm("¿Estás seguro de eliminar esta comida?")) {
    const weekData = getWeekData();
    weekData.meals = weekData.meals.filter((m) => m.id !== mealId);
    renderMeals();
    saveData();
  }
}

function addDish(mealId, dayIndex) {
  const weekData = getWeekData();
  const meal = weekData.meals.find((m) => m.id === mealId);
  if (meal && meal.days[dayIndex]) {
    meal.days[dayIndex].dishes.push("");
    renderMeals();
    saveData();
  }
}

function deleteDish(mealId, dayIndex, dishIndex) {
  const weekData = getWeekData();
  const meal = weekData.meals.find((m) => m.id === mealId);
  if (meal && meal.days[dayIndex] && meal.days[dayIndex].dishes.length > 1) {
    meal.days[dayIndex].dishes.splice(dishIndex, 1);
    renderMeals();
    saveData();
  }
}

function updateDish(mealId, dayIndex, dishIndex, value) {
  const weekData = getWeekData();
  const meal = weekData.meals.find((m) => m.id === mealId);
  if (meal && meal.days[dayIndex]) {
    meal.days[dayIndex].dishes[dishIndex] = value;
    saveData();
  }
}

function renderMeals() {
  const container = document.getElementById("mealsContainer");
  const weekData = getWeekData();
  container.innerHTML = "";

  weekData.meals.forEach((meal) => {
    const mealSection = document.createElement("div");
    mealSection.className = "meal-section";

    let daysHTML = "";
    meal.days.forEach((day, dayIndex) => {
      let dishesHTML = "";
      day.dishes.forEach((dish, dishIndex) => {
        const escapedDish = dish.replace(/"/g, "&quot;");
        dishesHTML += `
          <div class="dish-item">
            <div class="input-group">
              <input type="text" class="form-control" value="${escapedDish}" 
                     placeholder="Ej: Agua aromática o café"
                     onchange="updateDish(${meal.id}, ${dayIndex}, ${dishIndex}, this.value)">
              <button class="btn btn-delete" onclick="deleteDish(${meal.id}, ${dayIndex}, ${dishIndex})">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        `;
      });

      daysHTML += `
        <div class="col-lg-3 col-md-4 col-sm-6 mb-3">
          <div class="day-column">
            <div class="day-name">${day.name}</div>
            ${dishesHTML}
            <button class="add-dish-btn" onclick="addDish(${meal.id}, ${dayIndex})">
              <i class="bi bi-plus-circle"></i>
            </button>
          </div>
        </div>
      `;
    });

    mealSection.innerHTML = `
      <div class="meal-header d-flex justify-content-between align-items-center flex-wrap">
        <div class="meal-title">${meal.name}</div>
        <button class="delete-meal-btn mt-2 mt-md-0" onclick="deleteMeal(${meal.id})">
          <i class="bi bi-x-circle"></i> Eliminar
        </button>
      </div>
      <div class="row">
        ${daysHTML}
      </div>
    `;

    container.appendChild(mealSection);
  });
}

function saveData() {
  const weekData = getWeekData();
  weekData.info = {
    notes: document.getElementById("notes").value,
    startDate: document.getElementById("startDate").value,
    endDate: document.getElementById("endDate").value,
  };
}

function loadWeekData() {
  const weekData = getWeekData();
  document.getElementById("notes").value = weekData.info.notes || "";
  document.getElementById("startDate").value = weekData.info.startDate || "";
  document.getElementById("endDate").value = weekData.info.endDate || "";
  updateDateRange();
  renderMeals();
}

function nextWeek() {
  saveData();
  currentWeek++;
  document.getElementById("weekDisplay").textContent = `Semana ${currentWeek}`;
  loadWeekDataFromFirebase();
}

function previousWeek() {
  if (currentWeek > 1) {
    saveData();
    currentWeek--;
    document.getElementById(
      "weekDisplay"
    ).textContent = `Semana ${currentWeek}`;
    loadWeekDataFromFirebase();
  }
}

// ====================================
// FUNCIONES DE FIREBASE
// ====================================

async function saveMenuToFirebase() {
  try {
    if (!window.db) {
      alert("⚠️ Firebase no está inicializado. Recarga la página.");
      return;
    }

    saveData();
    const weekData = getWeekData();

    await window.setDoc(
      window.doc(window.db, "menus", `semana_${currentWeek}`),
      weekData
    );

    alert("☁️ Menú guardado en Firebase correctamente!");
  } catch (error) {
    console.error("Error al guardar en Firebase:", error);
    alert("❌ Error al guardar en Firebase: " + error.message);
  }
}

async function loadWeekDataFromFirebase() {
  try {
    if (!window.db) {
      console.log("Firebase no está listo aún, cargando datos locales...");
      loadWeekData();
      return;
    }

    const docRef = window.doc(window.db, "menus", `semana_${currentWeek}`);
    const docSnap = await window.getDoc(docRef);

    if (docSnap.exists()) {
      menuData.weeks[currentWeek] = docSnap.data();
      loadWeekData();
      console.log("✅ Datos cargados desde Firebase");
    } else {
      menuData.weeks[currentWeek] = { meals: [], info: {} };
      loadWeekData();
      console.log("📝 Semana nueva inicializada");
    }
  } catch (error) {
    console.error("Error al cargar desde Firebase:", error);
    alert("❌ Error al cargar desde Firebase: " + error.message);
  }
}

async function loadAllWeeksFromFirebase() {
  try {
    if (!window.db) {
      alert("⚠️ Firebase no está inicializado. Recarga la página.");
      return;
    }

    const querySnapshot = await window.getDocs(
      window.collection(window.db, "menus")
    );

    menuData.weeks = {};

    querySnapshot.forEach((doc) => {
      const weekNumber = doc.id.replace("semana_", "");
      menuData.weeks[weekNumber] = doc.data();
    });

    loadWeekData();
    alert("☁️ Todos los menús cargados desde Firebase!");
  } catch (error) {
    console.error("Error al cargar todos los menús:", error);
    alert("❌ Error al cargar desde Firebase: " + error.message);
  }
}

async function deleteWeekFromFirebase() {
  if (confirm("⚠️ ¿Estás seguro de eliminar esta semana de Firebase?")) {
    try {
      if (!window.db) {
        alert("⚠️ Firebase no está inicializado. Recarga la página.");
        return;
      }

      await window.deleteDoc(
        window.doc(window.db, "menus", `semana_${currentWeek}`)
      );

      menuData.weeks[currentWeek] = { meals: [], info: {} };
      loadWeekData();

      alert("🗑️ Semana eliminada de Firebase correctamente!");
    } catch (error) {
      console.error("Error al eliminar de Firebase:", error);
      alert("❌ Error al eliminar de Firebase: " + error.message);
    }
  }
}

function clearMenu() {
  if (confirm("⚠️ ¿Estás seguro de limpiar toda la semana actual?")) {
    menuData.weeks[currentWeek] = { meals: [], info: {} };
    loadWeekData();
    alert("🧹 Menú limpiado");
  }
}

// ====================================
// INICIALIZACIÓN
// ====================================

// Esperar a que el DOM esté listo
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

function initApp() {
  console.log("🚀 Inicializando aplicación...");

  // Esperar a que Firebase se inicialice
  setTimeout(() => {
    loadWeekDataFromFirebase();
  }, 500);
}

// Hacer las funciones globales
window.addMeal = addMeal;
window.deleteMeal = deleteMeal;
window.addDish = addDish;
window.deleteDish = deleteDish;
window.updateDish = updateDish;
window.saveData = saveData;
window.nextWeek = nextWeek;
window.previousWeek = previousWeek;
window.clearMenu = clearMenu;
window.setWeekDates = setWeekDates;
window.updateDateRange = updateDateRange;
window.getWeekData = getWeekData;
window.formatDateDisplay = formatDateDisplay;
window.saveMenuToFirebase = saveMenuToFirebase;
window.loadWeekDataFromFirebase = loadWeekDataFromFirebase;
window.loadAllWeeksFromFirebase = loadAllWeeksFromFirebase;
window.deleteWeekFromFirebase = deleteWeekFromFirebase;

console.log("✅ App.js cargado correctamente");
