import {crearDetectorAplausos} from './audio-logica.js';
let stream=null,context=null,node=null,detector=null;
export async function iniciarAudio(onLevel,{onCommand,onStatus,getSensitivity,getRoom}){
 if(stream)return;if(!navigator.mediaDevices?.getUserMedia)throw Error('Usa localhost o HTTPS');
 // Crear/resumir contexto desde el clic del usuario.
 context=new AudioContext();try{await context.resume();stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});await context.audioWorklet.addModule(new URL('./audio-worklet.js',import.meta.url));const source=context.createMediaStreamSource(stream);node=new AudioWorkletNode(context,'clap-features');const silencio=context.createGain();silencio.gain.value=0;source.connect(node);node.connect(silencio).connect(context.destination);
 detector=crearDetectorAplausos({onCommand:n=>emitirAplausos(n,onCommand),onStatus});let inicio=null,cuarto=getRoom(),lastUI=-Infinity,nivel=0;onStatus('Calibrando ruido ambiente: guarda silencio un segundo.');
 node.port.onmessage=({data})=>{if(!stream)return;const {rms,pico,t}=data;if(inicio===null)inicio=t;if(cuarto!==getRoom()){cuarto=getRoom();detector.reset();inicio=t;onStatus('Calibrando en el nuevo ambiente…');}nivel=Math.max(pico,nivel*.86);if(t-lastUI>=65){onLevel(Math.min(100,Math.round(nivel*180)));lastUI=t;}if(t-inicio>=750&&t-inicio<800)onStatus('Escuchando aplausos…');detector.procesar(data,getSensitivity());};
 }catch(e){await detenerAudio();throw e;}
}
export async function detenerAudio(){if(node){node.port.onmessage=null;node.disconnect();node=null;}detector=null;stream?.getTracks().forEach(t=>t.stop());stream=null;if(context){const anterior=context;context=null;await anterior.close().catch(()=>{});}}
export function emitirAplausos(cantidad,callback){if(cantidad===1||cantidad===2)callback(`aplauso_${cantidad}`,'Audio');}
