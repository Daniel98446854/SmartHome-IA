# Contrato de integración

Los sensores emiten identificadores neutrales, no modificarán elementos HTML directamente. El integrador conecta las detecciones a `recibirComando(comando, origen)` en main.js. Se resuelve el dispositivo según el ambiente activo en comandos.js y se actualizan el estado, plano e historial.

Ejemplo del contrato de integración:

```js
// callback suministrado al módulo de detección:
const onGesture = gesto => recibirComando(gesto, 'Gesto');
const onClaps = cantidad => recibirComando(`aplauso_${cantidad}`, 'Audio');
// La implementación actual entrega directamente comando y origen a recibirComando.
```

Identificadores válidos: `aplauso_1`, `aplauso_2`, `pulgar_arriba`, `pulgar_abajo`, `palma_abierta`, `puno_cerrado`, `ok`, `dos_dedos`, `derecha`, `izquierda`. Ver `js/comandos.js` para la matriz exacta.

## Integrante 1
Mejorar plano, dispositivos y diseño adaptable. Mantener las firmas públicas de casa.js y dispositivos.js. Añadir ambientes solo coordinando la matriz de comandos y los contadores.

## Integrante 2
MediaPipe Hands 0.4.1675469240 ya está integrado desde jsDelivr, con 21 puntos por mano, reglas geométricas, estabilidad y movimiento lateral. En v0.3 se integra el modelo supervisado de Daniel con TensorFlow.js 4.22.0 mediante `js/clasificador.js`. Usa 63 coordenadas crudas x,y,z de 21 puntos (sin normalización adicional, tal como se entrenó). Las etiquetas se encuentran en metadata.json. El umbral es 80%, estabilidad de 400 ms y el modo geométrico es seleccionable y sirve de respaldo ante fallos. OK y el movimiento lateral siguen con reglas. La siguiente mejora es recopilar una clase neutra, gestos OK, datos de diferentes personas y manos y un conjunto de prueba independiente; si cambia el preprocesamiento, debe reentrenarse el modelo. La automatización nocturna de Daniel se conserva como referencia sin activar hasta que exista un pasillo virtual.

## Integrante 3
Ya se analizan energía, pico, cresta y cambios rápidos con AudioWorklet para detectar eventos compatibles con aplausos. Calibrar umbrales con ruido ambiente y validar con pruebas. Aplicar un período refractario inicial de aproximadamente 120–180 ms y una ventana de doble aplauso de unos 450–650 ms, ajustables según resultados. Esperar el fin de esa ventana antes de emitir un aplauso simple; si llega el segundo evento, emitir únicamente el doble. No basta con medir volumen. Integrar los callbacks y revisar historial y comandos rechazados. El detector heurístico ya existe (155 ms de bloqueo y 560 ms de ventana); falta validarlo con grabaciones o pruebas reales.

## Pruebas de integración
- Probar cada botón simulado en su ambiente y comprobar historial, plano y contador.
- Al incorporar IA real: probar gestos correctos, incorrectos, mano ausente y gestos sostenidos; comprobar que no se repiten acciones.
- Probar aplausos simples y dobles, silencio, voz, golpes de mesa y ruido ambiente; registrar falsos positivos.
- Probar permisos denegados y desactivación de cámara y micrófono.
- Ejecutar npm test antes de cada Pull Request.


## Actualización v0.4

`plano.js` genera los ocho grupos SVG y sus elementos con `data-device`. `casa.js` actualiza la zona resaltada, indicadores, panel de comandos y estados visuales. `dispositivos.js` mantiene 19 estados independientes; `comandos.js` asigna los gestos y aplausos por zona. `main.js` sincroniza el selector superior con la selección del plano y botones. Se conservan los módulos de reconocimiento y los pesos originales de Daniel.
