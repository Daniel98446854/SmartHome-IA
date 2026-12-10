// js/clasificador.js - Integrante 4

let modeloIA = null;
let etiquetas = ["pulgar_arriba", "pulgar_abajo", "palma_abierta", "puno_cerrado", "dos_dedos"]; // Asegúrate de que coincidan con tus botones

// Función para cargar el modelo
export async function cargarModelo() {
    try {
        // Le decimos a TensorFlow que busque el modelo en tu carpeta
        modeloIA = await tf.loadLayersModel('../../modelos/modelo-gestos/modelo-gestos.json');
        console.log("[clasificador] ¡Modelo de IA cargado exitosamente!");
    } catch (error) {
        console.error("Error cargando el modelo. ¿Ya pusiste los archivos en modelos/modelo-gestos/?", error);
    }
}

// Función que recibe los 63 puntos de la mano y devuelve el gesto
export function predecirGesto(landmarks) {
    if (!modeloIA) return null;

    // Convertimos los puntos (x,y,z) a un formato que TensorFlow entienda
    let puntosPlanos = [];
    landmarks.forEach(p => puntosPlanos.push(p.x, p.y, p.z));

    // Hacemos la predicción usando tf.tidy para no consumir memoria
    return tf.tidy(() => {
        const tensorEntrada = tf.tensor2d([puntosPlanos]);
        const prediccion = modeloIA.predict(tensorEntrada);
        const probabilidades = prediccion.dataSync(); // Arreglo con las probabilidades de cada gesto
        
        // Buscamos cuál es el gesto con mayor probabilidad
        let indiceMaximo = 0;
        let probabilidadMaxima = 0;
        
        for (let i = 0; i < probabilidades.length; i++) {
            if (probabilidades[i] > probabilidadMaxima) {
                probabilidadMaxima = probabilidades[i];
                indiceMaximo = i;
            }
        }

        // Si la IA está muy segura (ej. más del 80%), devolvemos el gesto
        if (probabilidadMaxima > 0.8) {
            return etiquetas[indiceMaximo];
        }
        return null; // Si está dudando, no devolvemos nada
    });
}