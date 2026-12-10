// Orquestador principal SmartHome IA
document.addEventListener("DOMContentLoaded", () => {
  if (typeof inicializarPlanoCasa === "function") {
    inicializarPlanoCasa();
  }
  if (typeof inicializarReconocimientoGestos === "function") {
    inicializarReconocimientoGestos();
  }
  if (typeof inicializarSensorAcustico === "function") {
    inicializarSensorAcustico();
  }
  registrarHistorial("Sistema SmartHome IA iniciado", "Sistema");
});
