// js/automatizacion.js - Integrante 4
// Módulo que observa las acciones y toma decisiones automáticas (SmartHome).

console.log("[automatizacion] Módulo cargado y escuchando a la casa.");

document.addEventListener('comando', (evento) => {
    const { dispositivo, accion, origen } = evento.detail;
    
    // Evitamos bucles infinitos si el comando lo generó la propia automatización
    if (origen === 'automatizacion') return;

    console.log(`[automatizacion] Acción detectada: ${accion} en ${dispositivo} por ${origen}`);
    
    // REGLA 1: Si es de noche y encienden la luz de la sala, encender la del pasillo
    const hora = new Date().getHours();
    const esDeNoche = (hora >= 19 || hora < 6);

    if (esDeNoche && dispositivo === 'luz_sala' && accion === 'encender') {
        console.log("[IA] Es de noche y encendiste la sala. Encendiendo pasillo automáticamente.");
        
        setTimeout(() => {
            window.dispatchEvent(new CustomEvent('comando', {
                detail: {
                    dispositivo: 'luz_pasillo',
                    accion: 'encender',
                    origen: 'automatizacion'
                }
            }));
        }, 1000); 
    }
});