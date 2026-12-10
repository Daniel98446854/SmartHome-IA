// Interacción con el plano arquitectónico y el cuadro de indicaciones
const NOMBRES_AMBIENTES = {
  entrada: "01. Entrada / Recibidor",
  sala: "02. Sala de Estar",
  comedor: "03. Comedor",
  cocina: "04. Cocina",
  dormitorio: "05. Dormitorio",
  bano: "06. Baño",
  garaje: "07. Garaje",
  jardin: "08. Jardín Trasero"
};

function seleccionarAmbiente(ambiente) {
  const select = document.getElementById("ambiente-activo");
  if (select && select.value !== ambiente) {
    select.value = ambiente;
  }

  document.querySelectorAll(".habitacion-svg").forEach((hab) => {
    hab.classList.toggle("activa", hab.dataset.ambiente === ambiente);
  });

  const titulo = document.getElementById("titulo-guia-zona");
  if (titulo) {
    titulo.textContent = NOMBRES_AMBIENTES[ambiente] || ambiente;
  }

  renderizarCuadroIndicaciones();
}

function renderizarCuadroIndicaciones() {
  const contenedor = document.getElementById("lista-indicaciones");
  const ambiente = document.getElementById("ambiente-activo")?.value || "sala";
  if (!contenedor) return;

  contenedor.innerHTML = "";

  Object.entries(DISPOSITIVOS).forEach(([id, info]) => {
    if (info.ambiente !== ambiente) return;

    const el = document.getElementById(id);
    const activo = el?.getAttribute("data-estado") === "on";

    const fila = document.createElement("div");
    fila.className = "fila-indicacion";
    fila.innerHTML = `
      <div>
        <strong>${info.nombre}</strong>
        <div style="color:#94a3b8;font-size:0.72rem;margin-top:2px;">
          ON: ${info.senaOn} • OFF: ${info.senaOff}
        </div>
      </div>
      <span class="badge-estado ${activo ? "on" : ""}">${activo ? "ON" : "OFF"}</span>
    `;
    fila.addEventListener("click", () => alternarDispositivo(id, "Panel Guía"));
    contenedor.appendChild(fila);
  });
}

function inicializarPlanoCasa() {
  const select = document.getElementById("ambiente-activo");
  if (select) {
    select.addEventListener("change", (e) => seleccionarAmbiente(e.target.value));
  }

  // Clic en una habitación la activa
  document.querySelectorAll(".habitacion-svg").forEach((hab) => {
    hab.addEventListener("click", () => {
      const amb = hab.dataset.ambiente;
      if (amb) seleccionarAmbiente(amb);
    });
  });

  // Clic directo en un artefacto del plano lo enciende/apaga
  document.querySelectorAll(".objeto-svg").forEach((obj) => {
    obj.addEventListener("click", (e) => {
      e.stopPropagation();
      const info = DISPOSITIVOS[obj.id];
      if (info) seleccionarAmbiente(info.ambiente);
      alternarDispositivo(obj.id, "Clic directo");
    });
  });

  const btnSalir = document.getElementById("btn-apagar-todo");
  if (btnSalir) {
    btnSalir.addEventListener("click", () => apagarTodaLaCasa("Botón Salir de Casa"));
  }

  seleccionarAmbiente(select?.value || "sala");
}
