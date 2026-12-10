# SmartHome IA — v0.4 — HomePlan interactivo

Prototipo local para el proyecto integrador de tres integrantes. HTML5, CSS3, JavaScript modular y Web Audio API. No requiere backend de aplicación, base de datos ni dependencias instaladas. MediaPipe Hands se descarga desde jsDelivr al activar la cámara (requiere internet).

## Ejecutar en Windows / VS Code

1. Extrae el ZIP y abre la carpeta `SmartHome-IA` en VS Code.
2. Abre una terminal en esa carpeta. Comprueba que tienes Node.js 18 o superior (`node -v`).
3. Ejecuta `npm start` y abre http://localhost:8000 en Chrome o Edge.
4. Para detener el servidor pulsa Ctrl+C. Si el puerto está ocupado, en PowerShell ejecuta `$env:PORT=8001; npm start` y abre http://localhost:8001.

Alternativa: desde esa carpeta, `python -m http.server 8000 --bind 127.0.0.1` si tienes Python instalado. No abras index.html directamente mediante file://: los módulos ES y permisos de cámara pueden fallar.

## Qué funciona

- Plano SVG interactivo de ocho ambientes: entrada, sala, comedor, cocina, dormitorio, baño, garaje y jardín, con pasillo central decorativo. 19 dispositivos virtuales. Selección por clic en el plano, teclado, botones o selector superior. El panel cambia según la zona.
- Interruptores manuales y botones que simulan los comandos del enunciado. Los estados se reflejan en el plano.
- Contador de dispositivos activos (incluye puertas y cortinas abiertas), último comando, historial de sesión y reinicio.
- MediaPipe Hands detecta hasta dos manos, dibuja 21 puntos por mano, clasifica cinco posturas mediante el modelo supervisado de Daniel (TensorFlow.js), conserva las reglas geométricas como alternativa y para OK y reconoce desplazamientos laterales en el dormitorio.
- Web Audio API y AudioWorklet detectan transitorios compatibles con aplausos y distinguen un aplauso de dos. Sensibilidad ajustable. No se graba ni envía audio o video desde el código de la aplicación.
- Pruebas unitarias de estados y traducción de comandos: `npm test`.

## Nuevos comandos en v0.4

Todas las zonas: un aplauso enciende su luz; dos aplausos la apagan.

| Zona | Dispositivo adicional | Activar / abrir | Desactivar / cerrar |
| --- | --- | --- | --- |
| Entrada | Puerta principal | Dos dedos | Palma abierta |
| Comedor | Ventilador | Palma abierta | Puño cerrado |
| Baño | Extractor | Pulgar arriba | Pulgar abajo |
| Garaje | Portón | Dos dedos | Palma abierta |
| Jardín | Fuente | Pulgar arriba | Pulgar abajo |

Los comandos de sala, cocina y dormitorio se mantienen. El pasillo es decorativo y no tiene dispositivos. No se acciona ningún dispositivo físico. Los pesos y el dataset originales se mantienen intactos.

## Probar sensores reales

1. Abre Chrome o Edge en localhost. Selecciona Sala, activa cámara y permite el acceso. Espera a que cargue el modelo y aparezcan los puntos. Mantén el pulgar arriba unos 0.4 segundos para encender el televisor y el pulgar abajo para apagarlo. Palma abierta y puño cerrado controlan el ventilador. Retira la mano entre repeticiones.
2. En Cocina usa OK y puño para el microondas, dos dedos y palma abierta para la puerta. En Dormitorio usa pulgar arriba/abajo para el ventilador y desplaza la palma abierta a derecha/izquierda según la imagen espejo para las cortinas.
3. Activa el micrófono y guarda silencio durante el primer segundo. Un aplauso enciende la luz (espera 560 ms); dos aplausos separados aproximadamente 200–400 ms la apagan. Ajusta sensibilidad desde 65% si no detecta o si se activa con ruido. Cambiar de ambiente reinicia la secuencia de aplausos.
4. Revisa el historial para confirmar que el origen es IA · TensorFlow.js, Gesto geométrico, Gesto · movimiento o Audio, no Simulación.

**Limitaciones:** el modelo de Daniel se entrenó con 252 muestras de cinco clases, sin conjunto de validación independiente ni clase neutra. Puede producir falsas activaciones con posturas desconocidas. La confianza no garantiza exactitud. El recolector original usa MediaPipe Tasks 0.10.9; esta aplicación conserva MediaPipe Hands 0.4 y sus coordenadas originales sin espejo, por lo que se debe validar la compatibilidad con la cámara real. El modelo y el detector requieren internet para cargar las librerías CDN. El detector acústico usa reglas de señal, no un modelo entrenado y puede confundir sonidos impulsivos. Las pruebas unitarias usan datos sintéticos; la cámara y el micrófono requieren validación en el equipo real. El estado y el historial se reinician al recargar.

## Estructura y responsables

| Rama | Archivos a trabajar |
| --- | --- |
| feature/interfaz-casa | index.html, css/style.css, js/casa.js, js/plano.js, js/dispositivos.js, recursos/ |
| feature/control-gestos | js/gestos.js, js/gestos-logica.js, modelos/modelo-gestos/ |
| feature/control-audio | js/audio.js, js/audio-logica.js, js/audio-worklet.js, js/main.js, js/historial.js |

`js/comandos.js` define el contrato común: modificarlo por acuerdo del equipo. Los cambios a los IDs de HTML deben coordinarse con integración. `server.js` solo sirve archivos locales. `documentacion/INTEGRACION.md` explica la comunicación y las tareas pendientes.

## Subir el proyecto base

Crea un repositorio vacío en GitHub (sin README inicial) e invita a los otros integrantes en Settings > Collaborators. En la carpeta extraída:

```bash
git init
git add .
git commit -m "chore: estructura inicial SmartHome IA"
git branch -M main
git remote add origin URL_DEL_REPOSITORIO
git push -u origin main
```

Cada integrante clona el repositorio, entra a la carpeta y crea solamente su rama:

```bash
git clone URL_DEL_REPOSITORIO
cd SmartHome-IA
git switch -c feature/interfaz-casa
```

Sustituye la rama por la asignada. Si el dueño ya tiene la carpeta inicial, no necesita clonarla otra vez; puede crear su rama directamente. Al terminar, ejecuta `git add .`, `git commit -m "feat: módulo asignado"` y `git push -u origin NOMBRE_DE_TU_RAMA`. Crea un Pull Request hacia main y revisa con el equipo antes de fusionar.

## Aporte de Daniel (v0.3)

Se conservan sin modificar `modelo-gestos.json`, `modelo-gestos.weights.bin` y `datos_gestos.csv`. La red 63 → 64 → 32 → 5 (6,341 parámetros) se ejecuta en el navegador con TensorFlow.js 4.22.0. `metadata.json` registra las clases en orden de primera aparición del CSV. No normalizar, espejar ni reordenar los puntos antes de inferir.

En el panel de cámara, espera a que indique «Modelo de Daniel listo». El modo TensorFlow.js utiliza sus cinco clases a partir de 80% de confianza; OK en cocina y movimientos laterales en dormitorio conservan reglas geométricas. Puedes elegir el modo geométrico para comparar o continuar si falla la carga del modelo. El historial distingue los orígenes. Los aplausos no se modificaron.

Herramientas originales de Daniel: `js/recolector-datos.html` y `js/entrenamiento.html` (también en el menú lateral). Si vuelves a entrenar, exporta también metadata.json y sustituye juntos los tres archivos del modelo; valida que las etiquetas y dimensiones coincidan. Cierra la cámara principal antes de abrir el recolector.

La automatización nocturna original se conserva en `documentacion/aporte-daniel/automatizacion.js` como referencia, pero no se ejecuta: la casa no dispone de pasillo. El clasificador original también se conserva en esa carpeta. El ZIP no incluye .git ni modifica GitHub.

Pruebas: `npm test` incluye una reproducción independiente de las operaciones densas y softmax usando los pesos originales; 252/252 muestras de entrenamiento clasificadas correctamente, no una métrica de generalización.
