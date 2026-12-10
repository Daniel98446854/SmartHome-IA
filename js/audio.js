// Módulo Sensor Acústico: 1 aplauso enciende luz del cuarto activo, 2 aplausos la apagan
async function inicializarSensorAcustico() {
  const visor = document.getElementById("indicador-audio");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (visor) visor.textContent = "❌ Micrófono no soportado en este navegador";
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const fuente = audioCtx.createMediaStreamSource(stream);
    const analizador = audioCtx.createAnalyser();
    analizador.fftSize = 512;
    fuente.connect(analizador);

    const buffer = new Uint8Array(analizador.frequencyBinCount);
    let ultimoPico = 0;
    let conteoAplausos = 0;
    let temporizadorAplauso = null;
    const UMBRAL_APLAUSO = 165;

    if (visor) visor.textContent = "🎤 Escuchando aplausos (1 = ON, 2 = OFF)";

    function analizarSonido() {
      analizador.getByteFrequencyData(buffer);
      let maximo = 0;
      for (let i = 0; i < buffer.length; i++) {
        if (buffer[i] > maximo) maximo = buffer[i];
      }

      const ahora = Date.now();
      if (maximo > UMBRAL_APLAUSO && ahora - ultimoPico > 220) {
        ultimoPico = ahora;
        conteoAplausos++;
        if (visor) visor.textContent = `👏 Aplauso detectado (${conteoAplausos})...`;

        clearTimeout(temporizadorAplauso);
        temporizadorAplauso = setTimeout(() => {
          const ambiente = document.getElementById("ambiente-activo")?.value || "sala";
          const idLuz = `${ambiente}-luz`;

          if (conteoAplausos === 1) {
            controlarDispositivo(idLuz, true, "1 Aplauso");
          } else if (conteoAplausos >= 2) {
            controlarDispositivo(idLuz, false, "2 Aplausos");
          }

          conteoAplausos = 0;
          if (visor) visor.textContent = "🎤 Escuchando aplausos (1 = ON, 2 = OFF)";
        }, 420);
      }

      requestAnimationFrame(analizarSonido);
    }

    analizarSonido();
  } catch (err) {
    if (visor) visor.textContent = "⚠️ Permiso de micrófono denegado";
  }
}
