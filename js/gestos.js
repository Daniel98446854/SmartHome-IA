import {cargarModelo,predecirGesto,resolverGesto} from './clasificador.js';
import {CONEXIONES,clasificarGesto,crearEstabilizador,crearDetectorMovimiento} from './gestos-logica.js';
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';
let stream=null,modelo=null,frame=0,pendiente=null,carga=null,generacion=0;
const etiquetas={pulgar_arriba:'👍 Pulgar arriba',pulgar_abajo:'👎 Pulgar abajo',palma_abierta:'✋ Palma abierta',puno_cerrado:'✊ Puño cerrado',ok:'👌 Gesto OK',dos_dedos:'✌ Dos dedos',derecha:'→ Mano a la derecha',izquierda:'← Mano a la izquierda'};
function cargar(){if(window.Hands)return Promise.resolve();if(carga)return carga;carga=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=CDN+'hands.js';let timer;const fallar=()=>{clearTimeout(timer);s.remove();reject(Error('No se pudo cargar MediaPipe. Comprueba tu conexión a internet.'));};s.onload=()=>{clearTimeout(timer);window.Hands?resolve():fallar();};s.onerror=fallar;timer=setTimeout(fallar,25000);document.head.append(s);}).catch(e=>{carga=null;throw e;});return carga;}
function dibujar(canvas,results){const ctx=canvas.getContext('2d');const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(results.image,0,0,w,h);for(const mano of results.multiHandLandmarks||[]){ctx.strokeStyle='#44f0c0';ctx.lineWidth=3;for(const [a,b] of CONEXIONES){ctx.beginPath();ctx.moveTo(mano[a].x*w,mano[a].y*h);ctx.lineTo(mano[b].x*w,mano[b].y*h);ctx.stroke();}for(const [i,p] of mano.entries()){ctx.beginPath();ctx.arc(p.x*w,p.y*h,[4,8,12,16,20].includes(i)?5:3.5,0,Math.PI*2);ctx.fillStyle='#ffda79';ctx.fill();ctx.strokeStyle='#13352f';ctx.lineWidth=1;ctx.stroke();}}ctx.restore();if(document.querySelector('#show-points')?.checked){for(const mano of results.multiHandLandmarks||[]){ctx.font='bold 12px Arial';for(const [i,p] of mano.entries()){ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.strokeText(i,(1-p.x)*w+6,p.y*h-5);ctx.fillStyle='#fff';ctx.fillText(i,(1-p.x)*w+6,p.y*h-5);}}}}
export async function iniciarCamara(video,{canvas,onCommand,onStatus,getRoom,getMode=()=>'ia',onModelStatus=()=>{},onPrediction=()=>{}}){
 if(stream)return;if(!navigator.mediaDevices?.getUserMedia)throw Error('Usa localhost o HTTPS');const id=++generacion;const estable=crearEstabilizador(),movimiento=crearDetectorMovimiento();let cuarto=null,ultimaMano=null,iaLista=false,modoPrevio=null;
 onStatus('Cargando modelo de MediaPipe…');
 onModelStatus('Cargando modelo de Daniel…');
 cargarModelo().then(()=>{if(id===generacion){iaLista=true;onModelStatus('Modelo de Daniel listo · 5 clases');}}).catch(e=>{if(id===generacion)onModelStatus('IA no disponible: '+e.message+' · respaldo geométrico');});
 try{await cargar();if(id!==generacion)return;stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false});video.srcObject=stream;video.hidden=false;await video.play();canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;canvas.hidden=false;
 modelo=new window.Hands({locateFile:file=>CDN+file});modelo.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:.6,minTrackingConfidence:.6});
 modelo.onResults(results=>{if(id!==generacion||!stream)return;dibujar(canvas,results);const manos=results.multiHandLandmarks||[],t=performance.now(),actual=getRoom();if(cuarto!==actual){cuarto=actual;estable.reset();movimiento.reset();ultimaMano=null;}
 if(!manos.length){estable.actualizar(null,t);movimiento.actualizar(0,0,t,false);ultimaMano=null;onPrediction(null,null,iaLista&&getMode()==='ia'?'IA':'Reglas','Sin mano');onStatus('Buscando manos… muestra un gesto frente a la cámara.',0,'Sin gesto');return;}
 // Dibuja ambas manos, pero usa una mano de control para evitar órdenes simultáneas.
 const orden=manos.slice().sort((a,b)=>ultimaMano?Math.hypot(a[0].x-ultimaMano.x,a[0].y-ultimaMano.y)-Math.hypot(b[0].x-ultimaMano.x,b[0].y-ultimaMano.y):Math.hypot(b[0].x-b[9].x,b[0].y-b[9].y)-Math.hypot(a[0].x-a[9].x,a[0].y-a[9].y));const mano=orden[0];if(ultimaMano&&Math.hypot(mano[0].x-ultimaMano.x,mano[0].y-ultimaMano.y)>.3){estable.reset();movimiento.reset();}ultimaMano=mano[0];
 const geometrico=clasificarGesto(mano,canvas.width/canvas.height);let modo=iaLista&&getMode()==='ia'?'IA':'Reglas';let pred=null;
 if(modo==='IA'){try{pred=predecirGesto(mano);}catch(e){iaLista=false;modo='Reglas';onModelStatus('Error de inferencia: '+e.message+' · respaldo geométrico');}}
 if(modo!==modoPrevio){estable.reset();movimiento.reset();modoPrevio=modo;}
 const {gesto,origen}=resolverGesto({geometrico,prediccion:pred,modo,ambiente:actual});
 const palma=geometrico==='palma_abierta'||gesto==='palma_abierta';
 const swipe=movimiento.actualizar(1-mano[9].x,mano[9].y,t,['dormitorio','comedor'].includes(actual)&&palma);
 const statico=estable.actualizar(['dormitorio','comedor'].includes(actual)&&palma?null:gesto,t);const comando=swipe||statico;
 onPrediction(pred,etiquetas[pred?.gesto],modo,swipe?'Movimiento lateral':origen);
 onStatus(comando?'Comando reconocido.':gesto?'Mantén el gesto unos instantes.':pred?'Confianza insuficiente.':'Coloca la mano de frente.',manos.length,etiquetas[swipe||gesto]||'Gesto no identificado');if(comando)onCommand(comando,swipe?'Gesto · movimiento':origen);});
 await modelo.initialize();if(id!==generacion)return;
 const loop=async()=>{if(id!==generacion||!stream)return;try{pendiente=modelo.send({image:video});await pendiente;pendiente=null;if(id===generacion)frame=requestAnimationFrame(loop);}catch(e){pendiente=null;if(id===generacion){await detenerCamara(video,canvas);onStatus('Error de reconocimiento: '+e.message,0,'Sin gesto',true);}}};frame=requestAnimationFrame(loop);
 }catch(e){await detenerCamara(video,canvas);throw e;}
}
export async function detenerCamara(video,canvas){generacion++;cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.hidden=true;if(canvas){canvas.hidden=true;canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);}const viejo=modelo;modelo=null;try{await pendiente;}catch{}if(viejo)try{await viejo.close();}catch{}pendiente=null;}
export function emitirGesto(gesto,callback){callback(gesto,'Gesto');}
