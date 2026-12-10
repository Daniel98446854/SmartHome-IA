# SmartHome IA Adventure — Immersive Edition v1.0

Proyecto independiente de HomePlan. Simulación domótica local con plano superior, personaje y escenas interiores SVG (perspectiva 2.5D, no un motor 3D).

## Inicio en Windows
1. Extraer la carpeta SmartHome-IA-Adventure en D:\.
2. Abrir la carpeta en VS Code y la terminal integrada.
3. Con Node.js 18 o superior, ejecutar `npm start`.
4. Abrir http://localhost:8010 en Chrome o Edge. No requiere npm install.
5. `npm test` ejecuta pruebas de lógica sin cámara ni micrófono.

Si el puerto está ocupado, en PowerShell ejecutar `$env:PORT=8011; npm start` y abrir el nuevo puerto. No abrir directamente index.html mediante file://. MediaPipe y TensorFlow.js se descargan de CDN: los sensores de visión necesitan internet y permiso de cámara. El micrófono necesita permiso y localhost (o HTTPS).

## Cómo jugar
- Haz clic en una habitación en el mapa o el selector de destino. El personaje recorre una ruta A* por las puertas, evita muros y muebles. Las flechas o WASD permiten caminar manualmente (fuera de campos de texto/selector).
- Al cruzar a otro ambiente, aparece «¿Entrar a ...?». Sí abre la escena interior y cancela la ruta restante; No permite continuar la ruta. También puedes usar Entrar a habitación o Enter en la vista superior.
- En primera persona, pulsa un artefacto o su interruptor en el panel lateral. Puedes usar los botones de simulación para verificar los comandos, independientemente de los sensores.
- Activa cámara y micrófono con sus botones; solo la vista interior acepta órdenes de dispositivos. Mantén el gesto aproximadamente 400 ms, retira la mano para rearmar. Mueve la palma abierta lateralmente para las cortinas. Aplaude una o dos veces consecutivas; ajusta sensibilidad si es necesario.
- Volver al plano conserva la posición y estado de luces y demás aparatos. Los estados y los últimos 100 registros se guardan localmente. No se almacenan imágenes ni audio.
- Escenas globales: noche (luz dormitorio), bienvenida (entrada y sala), ahorro (solo luz de zona actual), salir de casa (todo desactivado). Consumo energético estimado en W/Wh, no medición real; se reinicia al recargar.

## Ambientes y comandos
Todos: un aplauso enciende luz, dos apagan.
| Ambiente | Otros artefactos y gestos |
|---|---|
| Sala | TV: pulgar arriba/abajo; ventilador: palma/puño |
| Comedor | Cortinas: desplazamiento derecha/izquierda |
| Cocina | Microondas: OK/puño; puerta: dos dedos/palma |
| Dormitorio | Cortinas: derecha/izquierda; ventilador: pulgar arriba/abajo |
| Baño | Extractor: palma/puño |
| Estudio | Computadora: pulgar arriba/abajo; aire: palma/puño |
| Entrada | Puerta: dos dedos/palma |
| Garaje | Portón: dos dedos/palma |
| Jardín | Riego: OK/puño |

## Arquitectura
- `js/pathfinding.js`: cuadrícula, colisiones, puertas, búsqueda A*; `js/navegacion.js`: desplazamiento y confirmación.
- `js/mapa.js`: mapa SVG y personaje; `escenas/interiores.svg` y `js/primera-persona.js`: escenas y clics.
- `js/dispositivos.js`: fuente única de estados; `js/comandos.js`: mapeo de gestos/sonidos; `js/main.js`: integración.
- `js/gestos.js`, `js/gestos-logica.js`, `js/clasificador.js`: 21 puntos por mano, predicción supervisada y reglas. El modelo de Daniel tiene cinco clases y 63 entradas. Se conservan sus pesos originales. El gesto OK y desplazamientos se resuelven con reglas. No hay clase neutra; puede haber falsos positivos. Usa el modo geométrico si el clasificador no generaliza bien.
- `js/audio.js`, `audio-worklet.js`, `audio-logica.js`: detector acústico heurístico. No es un clasificador de sonido entrenado; puede confundirse con ruidos impulsivos.
- `js/historial.js`, `energia.js`: registro local y cálculo ilustrativo de energía.
- `datos_gestos.csv`, `modelos/`, recolector y entrenamiento: aporte de Daniel conservado.

## Validación y límites
17 pruebas automatizadas de lógica, incluyendo las rutas entre cada par de ambientes, comandos, pesos y detector de aplausos con señales sintéticas. La evaluación sobre el dataset del modelo es sobre muestras de entrenamiento y no mide la generalización. Cámara, micrófono y revisión visual en el navegador requieren pruebas en el equipo final. Las puertas de la escena representan artefactos virtuales y no bloquean las puertas de navegación A*.

Esta carpeta no contiene un repositorio Git ni altera SmartHome-IA-Hanz. El puerto por defecto es 8010 para no interferir con HomePlan (8000).
