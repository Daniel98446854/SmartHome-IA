// Contrato compartido: cada comando se traduce según el ambiente activo.
const luz={aplauso_1:['luz','encender','👏 Un aplauso'],aplauso_2:['luz','apagar','👏👏 Dos aplausos']};
const puerta={dos_dedos:['puerta','abrir','✌ Dos dedos'],palma_abierta:['puerta','cerrar','✋ Palma abierta']};
const ventilador={palma_abierta:['ventilador','encender','✋ Palma abierta'],puno_cerrado:['ventilador','apagar','✊ Puño cerrado']};
export const comandos={
 entrada:{...luz,...puerta},
 comedor:{...luz,derecha:['cortinas','abrir','→ Mano a la derecha'],izquierda:['cortinas','cerrar','← Mano a la izquierda']},
 bano:{...luz,palma_abierta:['extractor','encender','✋ Palma abierta'],puno_cerrado:['extractor','apagar','✊ Puño cerrado']},
 garaje:{...luz,...puerta},
 jardin:{...luz,ok:['riego','encender','👌 Gesto OK'],puno_cerrado:['riego','apagar','✊ Puño cerrado']},
 estudio:{...luz,pulgar_arriba:['computadora','encender','👍 Pulgar arriba'],pulgar_abajo:['computadora','apagar','👎 Pulgar abajo'],palma_abierta:['aire','encender','✋ Palma abierta'],puno_cerrado:['aire','apagar','✊ Puño cerrado']},
 sala:{...luz,pulgar_arriba:['televisor','encender','👍 Pulgar arriba'],pulgar_abajo:['televisor','apagar','👎 Pulgar abajo'],palma_abierta:['ventilador','encender','✋ Palma abierta'],puno_cerrado:['ventilador','apagar','✊ Puño cerrado']},
 cocina:{...luz,ok:['microondas','encender','👌 Gesto OK'],puno_cerrado:['microondas','apagar','✊ Puño cerrado'],dos_dedos:['puerta','abrir','✌ Dos dedos'],palma_abierta:['puerta','cerrar','✋ Palma abierta']},
 dormitorio:{...luz,derecha:['cortinas','abrir','→ Mano a la derecha'],izquierda:['cortinas','cerrar','← Mano a la izquierda'],pulgar_arriba:['ventilador','encender','👍 Pulgar arriba'],pulgar_abajo:['ventilador','apagar','👎 Pulgar abajo']}
};
export function traducirComando(ambiente,comando){if(!Object.hasOwn(comandos,ambiente)||!Object.hasOwn(comandos[ambiente],comando))return null;const [dispositivo,accion]=comandos[ambiente][comando];return {ambiente,dispositivo,accion};}
