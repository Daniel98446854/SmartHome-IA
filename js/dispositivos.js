// Catálogo y control centralizado de artefactos de la vivienda
const DISPOSITIVOS = {
  "entrada-luz": { nombre: "Luz Recibidor", ambiente: "entrada", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "entrada-puerta": { nombre: "Puerta Principal", ambiente: "entrada", tipo: "puerta", senaOn: "✌️ Dos dedos", senaOff: "✋ Palma abierta" },

  "sala-luz": { nombre: "Luz Sala", ambiente: "sala", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "sala-tv": { nombre: "Televisor Sala", ambiente: "sala", tipo: "tv", senaOn: "👍 Pulgar arriba", senaOff: "👎 Pulgar abajo" },
  "sala-ventilador": { nombre: "Ventilador Sala", ambiente: "sala", tipo: "ventilador", senaOn: "✋ Palma abierta", senaOff: "✊ Puño cerrado" },

  "comedor-luz": { nombre: "Luz Comedor", ambiente: "comedor", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "comedor-cortinas": { nombre: "Cortinas Mampara", ambiente: "comedor", tipo: "cortina", senaOn: "👉 Mano derecha", senaOff: "👈 Mano izquierda" },

  "cocina-luz": { nombre: "Luz Cocina", ambiente: "cocina", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "cocina-microondas": { nombre: "Microondas", ambiente: "cocina", tipo: "microondas", senaOn: "👌 Gesto OK", senaOff: "✊ Puño cerrado" },
  "cocina-puerta": { nombre: "Puerta Cocina", ambiente: "cocina", tipo: "puerta", senaOn: "✌️ Dos dedos", senaOff: "✋ Palma abierta" },

  "dormitorio-luz": { nombre: "Luz Dormitorio", ambiente: "dormitorio", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "dormitorio-cortinas": { nombre: "Cortinas Dormitorio", ambiente: "dormitorio", tipo: "cortina", senaOn: "👉 Mano derecha", senaOff: "👈 Mano izquierda" },
  "dormitorio-ventilador": { nombre: "Ventilador Dormitorio", ambiente: "dormitorio", tipo: "ventilador", senaOn: "👍 Pulgar arriba", senaOff: "👎 Pulgar abajo" },

  "bano-luz": { nombre: "Luz Baño", ambiente: "bano", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "bano-extractor": { nombre: "Extractor Baño", ambiente: "bano", tipo: "ventilador", senaOn: "✋ Palma abierta", senaOff: "✊ Puño cerrado" },

  "garaje-luz": { nombre: "Luz Garaje", ambiente: "garaje", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "garaje-porton": { nombre: "Portón Garaje", ambiente: "garaje", tipo: "porton", senaOn: "✌️ Dos dedos", senaOff: "✋ Palma abierta" },

  "jardin-luz": { nombre: "Luces Jardín", ambiente: "jardin", tipo: "luz", senaOn: "👏 1 aplauso", senaOff: "👏👏 2 aplausos" },
  "jardin-riego": { nombre: "Riego Automático", ambiente: "jardin", tipo: "riego", senaOn: "👌 Gesto OK", senaOff: "✊ Puño cerrado" }
};

function controlarDispositivo(id, encender, origen = "Sistema") {
  const elemento = document.getElementById(id);
  const info = DISPOSITIVOS[id];
  if (!elemento || !info) return;

  const estadoNuevo = encender ? "on" : "off";
  elemento.setAttribute("data-estado", estadoNuevo);

  const habitacionEl = document.getElementById(`hab-${info.ambiente}`);
  if (habitacionEl) {
    if (info.tipo === "luz") {
      habitacionEl.classList.toggle("luz-encendida", encender);
    } else if (info.tipo === "cortina") {
      habitacionEl.classList.toggle("cortinas-abiertas", encender);
    } else if (info.tipo === "porton") {
      habitacionEl.classList.toggle("porton-abierto", encender);
    }
  }

  const verbo = encender ? "Encendido / Abierto" : "Apagado / Cerrado";
  const toast = document.getElementById("notificacion-accion");
  if (toast) {
    toast.textContent = `${encender ? "🟢" : "⚪"} ${info.nombre}: ${verbo}`;
  }

  registrarHistorial(`${info.nombre} → ${verbo}`, origen);

  if (typeof renderizarCuadroIndicaciones === "function") {
    renderizarCuadroIndicaciones();
  }
}

function alternarDispositivo(id, origen = "Clic en plano") {
  const elemento = document.getElementById(id);
  if (!elemento) return;
  const estaEncendido = elemento.getAttribute("data-estado") === "on";
  controlarDispositivo(id, !estaEncendido, origen);
}

function apagarTodaLaCasa(origen = "Salir de Casa") {
  Object.keys(DISPOSITIVOS).forEach((id) => {
    controlarDispositivo(id, false, origen);
  });
  const toast = document.getElementById("notificacion-accion");
  if (toast) toast.textContent = "🌙 Modo Salir de Casa: Luces apagadas y accesos cerrados";
}
