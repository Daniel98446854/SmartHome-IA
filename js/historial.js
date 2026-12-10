// Registro cronológico de eventos en el panel lateral
function registrarHistorial(mensaje, origen = "Manual") {
  const lista = document.getElementById("lista-historial");
  if (!lista) return;

  const hora = new Date().toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const item = document.createElement("li");
  item.innerHTML = `<strong>[${hora}]</strong> ${mensaje} <span style="color:#38bdf8">(${origen})</span>`;
  lista.prepend(item);

  while (lista.children.length > 20) {
    lista.removeChild(lista.lastChild);
  }
}
