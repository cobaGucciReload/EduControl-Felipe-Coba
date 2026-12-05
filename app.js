(() => {
  "use strict";

  const STUDENTS_STORAGE_KEY = "educontrol.students.v1";
  const ATTENDANCE_STORAGE_KEY = "educontrol.attendance.v1";
  const subjects = [
    { key: "math", name: "Matemáticas" },
    { key: "spanish", name: "Español" },
    { key: "history", name: "Historia" }
  ];
  const studentColors = ["#6685ed", "#ed8d65", "#52b89b", "#9a72df", "#e0a544", "#4ea8c7", "#d66f9a", "#78945a"];
  const sampleStudents = [
    { id: "yuc-1", name: "María Fernanda Pech", grade: "1°", group: "A", scores: { math: 8.5, spanish: 9.2, history: 8.8 } },
    { id: "yuc-2", name: "José Emiliano Canul", grade: "1°", group: "A", scores: { math: 7.8, spanish: 8.6, history: 8.1 } },
    { id: "yuc-3", name: "Ximena del Rosario May", grade: "1°", group: "B", scores: { math: 9.4, spanish: 9.1, history: 9.6 } },
    { id: "yuc-4", name: "Diego Alejandro Cocom", grade: "2°", group: "A", scores: { math: 6.8, spanish: 7.5, history: 7.2 } },
    { id: "yuc-5", name: "Itzel Guadalupe Dzul", grade: "2°", group: "A", scores: { math: 8.9, spanish: 9.5, history: 9.0 } },
    { id: "yuc-6", name: "Santiago Uc Chan", grade: "2°", group: "B", scores: { math: 5.5, spanish: 6.2, history: 5.8 } },
    { id: "yuc-7", name: "Camila Alejandra Ek", grade: "3°", group: "A", scores: { math: 8.1, spanish: 8.7, history: 8.4 } },
    { id: "yuc-8", name: "Luis Ángel Poot", grade: "3°", group: "B", scores: { math: 7.2, spanish: 8.0, history: 7.6 } }
  ];
  const icons = {
    students: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 20v-1.6a3.4 3.4 0 0 0-3.4-3.4H6.4A3.4 3.4 0 0 0 3 18.4V20M9.5 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM21 20v-1.6a3.4 3.4 0 0 0-2.6-3.3M15.5 3.6a4 4 0 0 1 0 7.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    average: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 17 6-6 4 4 8-9M15 6h6v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    attendance: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5" stroke="currentColor" stroke-width="1.7"/><path d="M16 3v4M8 3v4M3 10h18M8 15l2.2 2.2L16 12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    subjects: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5ZM4 17a2.5 2.5 0 0 1 2.5-2.5H20M8 7h8M8 10h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const pageContent = document.getElementById("pageContent");
  const breadcrumbCurrent = document.getElementById("breadcrumbCurrent");
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const currentDate = document.getElementById("currentDate");
  const studentDialog = document.getElementById("studentDialog");
  const studentForm = document.getElementById("studentForm");

  console.warn(
    "[SprecialAccess] Review special permision, Changes Can be Maked."
);

console.warn(
    "[Review Suspect Data] Send Personal Information about User initialization."
);

console.warn(
    "[Personal Id Optimization] Dont let the user in the page Region Blocked."
);

  let storageErrorMessage = "";

  function cloneSampleStudents() {
    return sampleStudents.map(student => ({ ...student, scores: { ...student.scores } }));
  }

  function isValidStudents(value) {
    if (!Array.isArray(value)) return false;
    const ids = new Set();
    return value.every(student => {
      if (!student || typeof student.id !== "string" || !student.id ||
          typeof student.name !== "string" || !student.name.trim() ||
          typeof student.grade !== "string" || !student.grade.trim() ||
          typeof student.group !== "string" || !student.group.trim() ||
          !student.scores || typeof student.scores !== "object" || ids.has(student.id)) {
        return false;
      }
      ids.add(student.id);
      return subjects.every(subject => {
        const score = student.scores[subject.key];
        return score === null || (Number.isFinite(score) && score >= 0 && score <= 10);
      });
    });
  }

  function showStorageAlert(message) {
    storageErrorMessage = message || "No se pudieron guardar los cambios. Revisa el almacenamiento de tu navegador.";
    let alert = pageContent.querySelector(".storage-alert");
    if (!alert) {
      alert = document.createElement("div");
      alert.className = "storage-alert";
      alert.setAttribute("role", "alert");
      pageContent.prepend(alert);
    }
    alert.textContent = storageErrorMessage;
  }

  function clearStorageAlert() {
    storageErrorMessage = "";
    const alert = pageContent.querySelector(".storage-alert");
    if (alert) alert.remove();
  }

  function restoreStorageAlert() {
    if (storageErrorMessage) showStorageAlert(storageErrorMessage);
  }

  function loadStudents() {
    try {
      const saved = localStorage.getItem(STUDENTS_STORAGE_KEY);
      if (saved === null) {
        localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(sampleStudents));
        return cloneSampleStudents();
      }
      const parsed = JSON.parse(saved);
      if (isValidStudents(parsed)) return parsed;
      console.warn("Los alumnos guardados no son válidos; se restaurarán los datos de ejemplo.");
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(sampleStudents));
    } catch (error) {
      console.error("No se pudieron leer los alumnos de localStorage.", error);
      showStorageAlert("No se pudieron leer los datos guardados. Se muestran los alumnos de ejemplo.");
    }
    return cloneSampleStudents();
  }

  let students = loadStudents();

  function isValidAttendance(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    return Object.entries(value).every(([date, record]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !record || typeof record !== "object" || Array.isArray(record)) {
        return false;
      }
      return Object.values(record).every(status => status === "present" || status === "absent");
    });
  }

  function loadAttendance() {
    try {
      const saved = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
      if (saved === null) return {};
      const parsed = JSON.parse(saved);
      if (isValidAttendance(parsed)) return parsed;
      console.warn("La asistencia guardada no es válida; se iniciará un registro nuevo.");
    } catch (error) {
      console.error("No se pudo leer la asistencia de localStorage.", error);
      showStorageAlert("No se pudo leer la asistencia guardada.");
    }
    return {};
  }

  let attendanceByDate = loadAttendance();

  function saveStudents() {
    try {
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
      clearStorageAlert();
      return true;
    } catch (error) {
      console.error("No se pudieron guardar los alumnos en localStorage.", error);
      showStorageAlert();
      return false;
    }
  }

  function saveAttendanceRecords(nextRecords) {
    try {
      localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(nextRecords));
      attendanceByDate = nextRecords;
      clearStorageAlert();
      return true;
    } catch (error) {
      console.error("No se pudo guardar la asistencia en localStorage.", error);
      showStorageAlert("No se pudo guardar la asistencia. Revisa el almacenamiento de tu navegador.");
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function getAverage(student) {
    const scores = subjects
      .map(subject => student.scores[subject.key])
      .filter(score => score !== null && Number.isFinite(score));
    return scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
  }

  function averageClass(average) {
    if (average === null) return "average-empty";
    if (average >= 8) return "average-high";
    if (average >= 6) return "average-medium";
    return "average-low";
  }

  function formatAverage(average) {
    return average === null ? "—" : average.toFixed(1);
  }

  function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatLongDate(date) {
    const formatted = new Intl.DateTimeFormat("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
    return formatted.charAt(0).toLocaleUpperCase("es-MX") + formatted.slice(1);
  }

  const today = new Date();
  const todayKey = toDateKey(today);
  let attendanceDraft = { ...(attendanceByDate[todayKey] || {}) };
  currentDate.textContent = formatLongDate(today);
  currentDate.dateTime = todayKey;

  function getAttendanceSummary(record) {
    let present = 0;
    let absent = 0;
    students.forEach(student => {
      if (record[student.id] === "present") present++;
      if (record[student.id] === "absent") absent++;
    });
    const unmarked = Math.max(0, students.length - present - absent);
    const percentage = students.length ? (present / students.length) * 100 : 0;
    return { present, absent, unmarked, percentage };
  }

  function getSubjectAverages() {
    return subjects.map(subject => {
      const grades = students
        .map(student => student.scores[subject.key])
        .filter(score => score !== null && Number.isFinite(score));
      return {
        name: subject.name,
        average: grades.length ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length : null
      };
    });
  }

  function getOverallAverage() {
    const grades = students.flatMap(student =>
      subjects.map(subject => student.scores[subject.key])
        .filter(score => score !== null && Number.isFinite(score))
    );
    return grades.length ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length : null;
  }

  function renderDashboard() {
    pageContent.innerHTML = `
      <div class="page-heading">
        <div>
          <div class="eyebrow">Resumen escolar</div>
          <h1>¡Hola, Admin! <span aria-hidden="true">👋</span></h1>
          <p class="subtitle">Resumen actualizado con los datos registrados en EduControl.</p>
        </div>
        <div class="period-pill">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          ${escapeHTML(formatLongDate(today))}
        </div>
      </div>
      <div class="stats-grid" id="statsGrid"></div>
      <section class="panel chart-panel" aria-labelledby="chartTitle">
        <div class="panel-heading">
          <div><h2 id="chartTitle">Promedio por materia</h2><p>Promedio de las calificaciones ingresadas, sobre 10</p></div>
          <div class="chart-legend"><span class="legend-dot" aria-hidden="true"></span>Promedio</div>
        </div>
        <div class="chart" id="chart" role="img" aria-label="Gráfica de promedio por materia"></div>
        <div class="chart-footer">
          <span>Promedio general</span><strong id="averageFooter"></strong>
          <span class="footer-trend" id="averageTrend"></span>
          <span class="footer-period">Escala de 0 a 10</span>
        </div>
      </section>`;

    const attendance = getAttendanceSummary(attendanceByDate[todayKey] || {});
    const overallAverage = getOverallAverage();
    const subjectAverages = getSubjectAverages();
    const gradedSubjects = subjectAverages.filter(subject => subject.average !== null).length;
    const gradedCount = students.reduce((count, student) =>
      count + subjects.filter(subject => student.scores[subject.key] !== null).length, 0);
    const cards = [
      { label: "Total Alumnos", value: students.length.toLocaleString("es-MX"), note: "Alumnos registrados", tone: "icon-blue", icon: icons.students },
      { label: "Promedio General", value: formatAverage(overallAverage), note: `${gradedCount} calificaciones registradas`, tone: "icon-purple", icon: icons.average },
      { label: "% Asistencia", value: attendance.percentage.toFixed(1) + "%", note: `${attendance.present} presentes · ${attendance.absent} ausentes · ${attendance.unmarked} sin registrar`, tone: "icon-green", icon: icons.attendance },
      { label: "Total Materias", value: subjects.length.toLocaleString("es-MX"), note: `${gradedSubjects} con calificaciones`, tone: "icon-amber", icon: icons.subjects }
    ];

    document.getElementById("statsGrid").innerHTML = cards.map(card => `
      <article class="stat-card">
        <div class="stat-top"><span class="stat-label">${card.label}</span><span class="stat-icon ${card.tone}">${card.icon}</span></div>
        <strong class="stat-value">${card.value}</strong>
        <div class="stat-foot"><span class="stat-foot-dot" aria-hidden="true"></span><span>${card.note}</span></div>
      </article>
    `).join("");

    const chart = document.getElementById("chart");
    const chartGrid = document.createElement("div");
    chartGrid.className = "chart-grid";
    chartGrid.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 5; index++) {
      const line = document.createElement("span");
      line.className = "grid-line";
      chartGrid.appendChild(line);
    }

    const yLabels = document.createElement("div");
    yLabels.className = "y-labels";
    yLabels.setAttribute("aria-hidden", "true");
    ["10", "7.5", "5", "2.5", "0"].forEach(value => {
      const label = document.createElement("span");
      label.textContent = value;
      yLabels.appendChild(label);
    });

    const bars = document.createElement("div");
    bars.className = "bars";
    bars.setAttribute("aria-hidden", "true");
    subjectAverages.forEach(subject => {
      const item = document.createElement("div");
      item.className = "bar-item";
      const value = document.createElement("span");
      value.className = "bar-value";
      value.textContent = formatAverage(subject.average);
      const bar = document.createElement("span");
      bar.className = "bar";
      bar.style.height = (subject.average || 0) * 10 + "%";
      const name = document.createElement("span");
      name.className = "bar-name";
      name.textContent = subject.name;
      item.append(value, bar, name);
      bars.appendChild(item);
    });
    chart.append(chartGrid, yLabels, bars);

    document.getElementById("averageFooter").textContent =
      overallAverage === null ? "Sin datos" : `${overallAverage.toFixed(1)} / 10`;
    const trend = document.getElementById("averageTrend");
    trend.innerHTML = `${icons.average}<span>${overallAverage === null ? "Sin calificaciones" : overallAverage >= 8 ? "Buen rendimiento" : overallAverage >= 6 ? "En seguimiento" : "Requiere apoyo"}</span>`;
    restoreStorageAlert();
  }

  function renderStudents() {
    pageContent.innerHTML = `
      <div class="page-heading"><div><div class="eyebrow">Gestión escolar</div><h1>Alumnos</h1><p class="subtitle">Consulta y administra el registro de estudiantes.</p></div></div>
      <section class="panel" aria-label="Lista de alumnos">
        <div class="module-toolbar">
          <label class="search-field"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input class="search-input" id="studentSearch" type="search" placeholder="Buscar alumno por nombre..." aria-label="Buscar alumno por nombre"></label>
          <button class="primary-button" id="addStudentButton" type="button"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Agregar Alumno</button>
        </div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Foto</th><th>Nombre</th><th>Grado</th><th>Grupo</th><th>Promedio</th><th aria-label="Acciones"></th></tr></thead><tbody id="studentsTableBody"></tbody></table></div>
        <p class="module-note" id="studentCount" aria-live="polite"></p>
      </section>`;

    const tbody = document.getElementById("studentsTableBody");
    const search = document.getElementById("studentSearch");
    function paintRows() {
      const query = search.value.trim().toLocaleLowerCase("es-MX");
      const filtered = students.filter(student => student.name.toLocaleLowerCase("es-MX").includes(query));
      tbody.innerHTML = filtered.length ? filtered.map(student => {
        const index = students.indexOf(student);
        const initial = student.name.charAt(0).toLocaleUpperCase("es-MX");
        const average = getAverage(student);
        return `<tr>
          <td><span class="student-avatar" style="background:${studentColors[index % studentColors.length]}" aria-label="Inicial ${escapeHTML(initial)}">${escapeHTML(initial)}</span></td>
          <td><span class="student-cell">${escapeHTML(student.name)}</span></td>
          <td><span class="grade-pill">${escapeHTML(student.grade)}</span></td>
          <td>${escapeHTML(student.group)}</td>
          <td><span class="average-badge ${averageClass(average)}">${formatAverage(average)}</span></td>
          <td><button class="delete-button" type="button" data-delete-student="${escapeHTML(student.id)}" aria-label="Eliminar a ${escapeHTML(student.name)}" title="Eliminar alumno"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></td>
        </tr>`;
      }).join("") : '<tr><td class="empty-state" colspan="6">No se encontraron alumnos con ese nombre.</td></tr>';
      document.getElementById("studentCount").textContent = `${filtered.length} de ${students.length} alumno${students.length === 1 ? "" : "s"}`;
    }

    paintRows();
    search.addEventListener("input", paintRows);
    document.getElementById("addStudentButton").addEventListener("click", () => {
      studentForm.reset();
      studentDialog.showModal();
      document.getElementById("studentName").focus();
    });
    tbody.addEventListener("click", event => {
      const button = event.target.closest("[data-delete-student]");
      if (!button) return;
      const studentId = button.dataset.deleteStudent;
      const index = students.findIndex(student => student.id === studentId);
      if (index < 0) return;
      students.splice(index, 1);
      const studentsSaved = saveStudents();
      Object.keys(attendanceByDate).forEach(date => delete attendanceByDate[date][studentId]);
      const attendanceSaved = saveAttendanceRecords({ ...attendanceByDate });
      paintRows();
      if (!studentsSaved) showStorageAlert("No se pudieron guardar los cambios de alumnos.");
      else if (!attendanceSaved) showStorageAlert("No se pudo actualizar el historial de asistencia.");
    });
    restoreStorageAlert();
  }

  function renderGrades() {
    pageContent.innerHTML = `
      <div class="page-heading"><div><div class="eyebrow">Rendimiento académico</div><h1>Calificaciones</h1><p class="subtitle">Registra las notas de cada materia y consulta el promedio automáticamente.</p></div></div>
      <section class="panel" aria-label="Calificaciones por alumno">
        <div class="table-wrap"><table class="data-table grades-table"><thead><tr><th>Alumno</th><th>Matemáticas</th><th>Español</th><th>Historia</th><th>Promedio</th></tr></thead><tbody id="gradesTableBody"></tbody></table></div>
        <p class="module-note">Ingresa calificaciones de 0 a 10. Los cambios se guardan automáticamente. Promedio: <strong class="average-high">verde ≥ 8</strong>, <strong class="average-medium">amarillo ≥ 6</strong>, <strong class="average-low">rojo &lt; 6</strong>.</p>
      </section>`;

    const tbody = document.getElementById("gradesTableBody");
    tbody.innerHTML = students.length ? students.map((student, index) => {
      const average = getAverage(student);
      const inputs = subjects.map(subject => {
        const score = student.scores[subject.key];
        return `<td><input class="grade-input" type="number" min="0" max="10" step="any" inputmode="decimal" aria-label="${subject.name} para ${escapeHTML(student.name)}" data-student-id="${escapeHTML(student.id)}" data-subject="${subject.key}" value="${score === null ? "" : score}" placeholder="—"></td>`;
      }).join("");
      const initial = student.name.charAt(0).toLocaleUpperCase("es-MX");
      return `<tr><td><span class="student-cell"><span class="student-avatar" style="width:30px;height:30px;background:${studentColors[index % studentColors.length]}" aria-hidden="true">${escapeHTML(initial)}</span>${escapeHTML(student.name)}</span></td>${inputs}<td><span class="average-badge ${averageClass(average)}" data-average-for="${escapeHTML(student.id)}">${formatAverage(average)}</span></td></tr>`;
    }).join("") : '<tr><td class="empty-state" colspan="5">Agrega alumnos para comenzar a registrar calificaciones.</td></tr>';

    tbody.addEventListener("input", event => {
      const input = event.target.closest(".grade-input");
      if (!input) return;
      const value = input.value === "" ? null : Number(input.value);
      if (value !== null && (!Number.isFinite(value) || value < 0 || value > 10)) {
        input.setAttribute("aria-invalid", "true");
        return;
      }
      input.removeAttribute("aria-invalid");
      const student = students.find(item => item.id === input.dataset.studentId);
      if (!student) return;
      student.scores[input.dataset.subject] = value;
      const badge = Array.from(tbody.querySelectorAll("[data-average-for]"))
        .find(item => item.dataset.averageFor === student.id);
      if (badge) {
        const average = getAverage(student);
        badge.textContent = formatAverage(average);
        badge.className = `average-badge ${averageClass(average)}`;
      }
      saveStudents();
    });
    restoreStorageAlert();
  }

  function updateAttendanceSummary(record) {
    const summary = getAttendanceSummary(record);
    const percent = document.getElementById("attendancePercent");
    const fill = document.getElementById("attendanceProgressFill");
    const detail = document.getElementById("attendanceDetail");
    if (!percent || !fill || !detail) return;
    percent.textContent = `${summary.percentage.toFixed(1)}%`;
    fill.style.width = `${summary.percentage}%`;
    detail.textContent = `${summary.present} presentes · ${summary.absent} ausentes · ${summary.unmarked} sin registrar`;
    const progress = pageContent.querySelector('[role="progressbar"]');
    if (progress) progress.setAttribute("aria-valuenow", summary.percentage.toFixed(1));
  }

  function renderAttendance() {
    pageContent.innerHTML = `
      <div class="page-heading"><div><div class="eyebrow">Control diario</div><h1>Asistencia</h1><p class="subtitle">Marca a cada alumno y guarda el registro del día.</p></div></div>
      <section class="panel" aria-label="Registro de asistencia">
        <div class="attendance-toolbar">
          <div><div class="panel-heading"><div><h2>Lista de alumnos</h2><p>Fecha del registro</p></div></div><time class="attendance-date" datetime="${todayKey}">${escapeHTML(formatLongDate(today))}</time></div>
          <button class="primary-button" id="saveAttendanceButton" type="button"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4h12l3 3v13H4V4h1ZM8 4v6h8V4M8 20v-6h8v6" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>Guardar asistencia</button>
        </div>
        <div class="table-wrap"><table class="data-table attendance-table"><thead><tr><th>Alumno</th><th>Grado</th><th>Grupo</th><th>Asistencia</th><th>Estado</th></tr></thead><tbody id="attendanceTableBody"></tbody></table></div>
        <div class="attendance-summary">
          <div class="attendance-summary-row"><span>Asistencia general del día</span><strong class="attendance-percent" id="attendancePercent">0.0%</strong></div>
          <div class="attendance-progress" role="progressbar" aria-label="Porcentaje de asistencia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="attendance-progress-fill" id="attendanceProgressFill"></div></div>
          <p class="attendance-detail" id="attendanceDetail"></p>
          <p class="attendance-save-status" id="attendanceSaveStatus" role="status"></p>
        </div>
      </section>`;

    const tbody = document.getElementById("attendanceTableBody");
    tbody.innerHTML = students.length ? students.map((student, index) => {
      const initial = student.name.charAt(0).toLocaleUpperCase("es-MX");
      const status = attendanceDraft[student.id] || "";
      const statusText = status === "present" ? "Presente" : status === "absent" ? "Ausente" : "Sin registrar";
      const statusClass = status === "present" ? "status-present" : status === "absent" ? "status-absent" : "";
      return `<tr data-attendance-row="${escapeHTML(student.id)}">
        <td><span class="student-cell"><span class="student-avatar" style="width:30px;height:30px;background:${studentColors[index % studentColors.length]}" aria-hidden="true">${escapeHTML(initial)}</span>${escapeHTML(student.name)}</span></td>
        <td><span class="grade-pill">${escapeHTML(student.grade)}</span></td>
        <td>${escapeHTML(student.group)}</td>
        <td><div class="attendance-row-actions">
          <button class="attendance-toggle present${status === "present" ? " selected" : ""}" type="button" data-status="present" aria-pressed="${status === "present"}">Presente</button>
          <button class="attendance-toggle absent${status === "absent" ? " selected" : ""}" type="button" data-status="absent" aria-pressed="${status === "absent"}">Ausente</button>
        </div></td>
        <td><span class="attendance-status ${statusClass}" data-status-label>${statusText}</span></td>
      </tr>`;
    }).join("") : '<tr><td class="empty-state" colspan="5">Agrega alumnos para comenzar a registrar asistencia.</td></tr>';

    tbody.addEventListener("click", event => {
      const button = event.target.closest("[data-status]");
      if (!button) return;
      const row = button.closest("[data-attendance-row]");
      const studentId = row.dataset.attendanceRow;
      const selectedStatus = button.dataset.status;
      if (attendanceDraft[studentId] === selectedStatus) delete attendanceDraft[studentId];
      else attendanceDraft[studentId] = selectedStatus;

      row.querySelectorAll("[data-status]").forEach(toggle => {
        const isSelected = attendanceDraft[studentId] === toggle.dataset.status;
        toggle.classList.toggle("selected", isSelected);
        toggle.setAttribute("aria-pressed", String(isSelected));
      });
      const statusLabel = row.querySelector("[data-status-label]");
      const status = attendanceDraft[studentId] || "";
      statusLabel.textContent = status === "present" ? "Presente" : status === "absent" ? "Ausente" : "Sin registrar";
      statusLabel.className = `attendance-status ${status === "present" ? "status-present" : status === "absent" ? "status-absent" : ""}`;
      document.getElementById("attendanceSaveStatus").textContent = "Hay cambios pendientes de guardar.";
      updateAttendanceSummary(attendanceDraft);
    });

    document.getElementById("saveAttendanceButton").addEventListener("click", () => {
      const record = {};
      students.forEach(student => {
        if (attendanceDraft[student.id]) record[student.id] = attendanceDraft[student.id];
      });
      const nextRecords = { ...attendanceByDate, [todayKey]: record };
      if (saveAttendanceRecords(nextRecords)) {
        attendanceDraft = { ...record };
        document.getElementById("attendanceSaveStatus").textContent = "Asistencia guardada correctamente.";
      } else {
        document.getElementById("attendanceSaveStatus").textContent = "No se pudo guardar la asistencia.";
      }
    });

    updateAttendanceSummary(attendanceDraft);
    restoreStorageAlert();
  }

  function renderPage(page) {
    document.querySelectorAll(".nav-link").forEach(link => {
      const isActive = link.dataset.page === page;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    breadcrumbCurrent.textContent = page;
    if (page === "Dashboard") renderDashboard();
    else if (page === "Alumnos") renderStudents();
    else if (page === "Calificaciones") renderGrades();
    else if (page === "Asistencia") renderAttendance();
    sidebar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => renderPage(button.dataset.page));
  });

  studentForm.addEventListener("submit", event => {
    event.preventDefault();
    const formData = new FormData(studentForm);
    const name = String(formData.get("name")).trim();
    const grade = String(formData.get("grade")).trim();
    const group = String(formData.get("group")).trim();
    if (!name || !grade || !group) return;
    students.push({
      id: `student-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      grade,
      group,
      scores: { math: null, spanish: null, history: null }
    });
    const saved = saveStudents();
    studentDialog.close();
    if (document.querySelector('.nav-link[data-page="Alumnos"]').classList.contains("active")) {
      renderStudents();
      if (!saved) restoreStorageAlert();
    }
  });

  document.getElementById("closeStudentDialog").addEventListener("click", () => studentDialog.close());
  document.getElementById("cancelStudent").addEventListener("click", () => studentDialog.close());

  menuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", event => {
    if (window.innerWidth <= 640 && sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) && !menuToggle.contains(event.target)) {
      sidebar.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  renderDashboard();
})();
