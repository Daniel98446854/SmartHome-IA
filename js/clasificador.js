// js/clasificador.js - Integrante 4
// Este archivo cargará el modelo de TensorFlow.js entrenado.

let modeloIA = null;

export async function cargarModelo() {
    try {
        console.log("[clasificador] Esperando a que el modelo sea entrenado...");
    } catch (error) {
        console.error("Error cargando el modelo:", error);
    }
}

export function predecirGesto(landmarks) {
    if (!modeloIA) return "Modelo no cargado";
    return "Gesto Desconocido";
}