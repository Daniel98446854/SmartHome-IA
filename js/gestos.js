// Módulo Visión Artificial: MediaPipe Hands + TensorFlow.js (Teachable Machine)
const RUTA_MODELO_TM = "./modelos/modelo-gestos/";
let modeloTM = null;
let hayManoVisible = false;

let gestoCandidato = "";
let framesEstables = 0;
const FRAMES_CONFIRMACION = 18;
let ultimoGestoEjecutado = "";

const ACCIONES_POR_AMBIENTE = {
  entrada: {
    Dos_Dedos: { id: "entrada-puerta", encender: true },
    Palma_Abierta: { id: "entrada-puerta", encender: false }
  },
  sala: {
    Pulgar_Arriba: { id: "sala-tv", encender: true },
    Pulgar_Abajo: { id: "sala-tv", encender: false },
    Palma_Abierta: { id: "sala-ventilador", encender: true },
    Puno_Cerrado: { id: "sala-ventilador", encender: false }
  },
  comedor: {
    Mano_Derecha: { id: "comedor-cortinas", encender: true },
    Mano_Izquierda: { id: "comedor-cortinas", encender: false }
  },
  cocina: {
    Gesto_OK: { id: "cocina-microondas", encender: true },
    Puno_Cerrado: { id: "cocina-microondas", encender: false },
    Dos_Dedos: { id: "cocina-puerta", encender: true },
    Palma_Abierta: { id: "cocina-puerta", encender: false }
  },
  dormitorio: {
    Mano_Derecha: { id: "dormitorio-cortinas", encender: true },
    Mano_Izquierda: { id: "dormitorio-cortinas", encender: false },
    Pulgar_Arriba: { id: "dormitorio-ventilador", encender: true },
    Pulgar_Abajo: { id: "dormitorio-ventilador", encender: false }
  },
  bano: {
    Palma_Abierta: { id: "bano-extractor", encender: true },
    Puno_Cerrado: { id: "bano-extractor", encender: false }
  },
  garaje: {
    Dos_Dedos: { id: "garaje-porton", encender: true },
    Palma_Abierta: { id: "garaje-porton", encender: false }
  },
  jardin: {
    Gesto_OK: { id: "jardin-riego", encender: true },
    Puno_Cerrado: { id: "jardin-riego", encender: false }
  }
};

function actualizarEstadoGestoUI(texto) {
  const visor = document.getElementById("estado-gesto");
  if (visor) visor.textContent = texto;
}

async function inicializarReconocimientoGestos() {
  try {
    if (window.tmImage) {
      modeloTM = await tmImage.load(
        RUTA_MODELO_TM + "model.json",
        RUTA_MODELO_TM + "metadata.json"
      );
      actualizarEstadoGestoUI("✅ Modelo TM cargado • Buscando mano...");
    }
  } catch (err) {
    actualizarEstadoGestoUI("⚠️ Cámara lista (coloca model.json en modelos/modelo-gestos/)");
  }

  const videoEl = document.getElementById("webcam");
  const canvasEl = document.getElementById("canvas-manos");
  if (!videoEl || !canvasEl || !window.Hands || !window.Camera) return;

  const ctx = canvasEl.getContext("2d");

  const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
  });

  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
  });

  hands.onResults(async (results) => {
    ctx.save();
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    ctx.drawImage(results.image, 0, 0, canvasEl.width, canvasEl.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      hayManoVisible = true;
      for (const landmarks of results.multiHandLandmarks) {
        drawConnectors(ctx, landmarks, HAND_CONNECTIONS, { color: "#38bdf8", lineWidth: 2.5 });
        drawLandmarks(ctx, landmarks, { color: "#facc15", lineWidth: 1, radius: 3 });
      }
      if (modeloTM) {
        await clasificarConTeachableMachine(videoEl);
      } else {
        actualizarEstadoGestoUI("🖐️ Mano detectada • Esperando modelo TM");
      }
    } else {
      hayManoVisible = false;
      framesEstables = 0;
      ultimoGestoEjecutado = "";
      if (modeloTM) actualizarEstadoGestoUI("👀 Muestra tu mano a la cámara");
    }
    ctx.restore();
  });

  try {
    const camera = new Camera(videoEl, {
      onFrame: async () => {
        await hands.send({ image: videoEl });
      },
      width: 320,
      height: 185
    });
    await camera.start();
  } catch (camErr) {
    actualizarEstadoGestoUI("❌ No se pudo acceder a la cámara web");
  }
}

async function clasificarConTeachableMachine(videoEl) {
  if (!modeloTM || !hayManoVisible) return;

  const predicciones = await modeloTM.predict(videoEl);
  const mejor = predicciones.reduce((a, b) => (b.probability > a.probability ? b : a));
  const confianza = Math.round(mejor.probability * 100);

  if (mejor.className === "Neutro" || mejor.probability < 0.85) {
    framesEstables = 0;
    actualizarEstadoGestoUI(`🖐️ Mano en espera (${mejor.className} ${confianza}%)`);
    return;
  }

  actualizarEstadoGestoUI(`🎯 ${mejor.className} (${confianza}%)`);

  if (mejor.className === gestoCandidato) {
    framesEstables++;
    if (framesEstables === FRAMES_CONFIRMACION && gestoCandidato !== ultimoGestoEjecutado) {
      ultimoGestoEjecutado = gestoCandidato;
      ejecutarComandoPorGesto(gestoCandidato);
    }
  } else {
    gestoCandidato = mejor.className;
    framesEstables = 1;
  }
}

function ejecutarComandoPorGesto(claseGesto) {
  const ambiente = document.getElementById("ambiente-activo")?.value || "sala";
  const mapaCuarto = ACCIONES_POR_AMBIENTE[ambiente];
  const accion = mapaCuarto ? mapaCuarto[claseGesto] : null;

  if (accion) {
    controlarDispositivo(accion.id, accion.encender, `Gesto: ${claseGesto}`);
  } else {
    const toast = document.getElementById("notificacion-accion");
    if (toast) toast.textContent = `⚠️ Gesto "${claseGesto}" no aplica en ${ambiente.toUpperCase()}`;
  }
}
