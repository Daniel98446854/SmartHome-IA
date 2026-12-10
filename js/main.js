// Integrante 3: integración. Los módulos de IA deben llamar recibirComando().
import {habitaciones,cambiarDispositivo,reiniciarDispositivos} from './dispositivos.js';
import {dibujarCasa} from './casa.js';
import {comandos,traducirComando} from './comandos.js';
import {iniciarCamara,detenerCamara} from './gestos.js';
import {iniciarAudio,detenerAudio} from './audio.js';
import {registrar,renderizarHistorial,limpiarHistorial} from './historial.js';
let ambiente='sala';
const $=s=>document.querySelector(s);
function actualizar(){dibujarCasa(ambiente,seleccionar,ejecutarComando);}
function seleccionar(id){if(!Object.hasOwn(habitaciones,id))return;ambiente=id;actualizar();renderComandos();$('#command-message').textContent=`Ambiente seleccionado: ${habitaciones[id].nombre}`;}
export function ejecutarComando(room,device,action,source='Manual'){
  cambiarDispositivo(room,device,action);const r=habitaciones[room];registrar(r.nombre,r.dispositivos[device],action,source);$('#last-command').textContent=`${r.dispositivos[device]} · ${action}`;$('#last-source').textContent=`${r.nombre} / ${source}`;$('#command-message').textContent=`${r.nombre}: ${action} ${r.dispositivos[device].toLowerCase()}.`;actualizar();
}
export function recibirComando(comando,source){const c=traducirComando(ambiente,comando);if(!c){$('#command-message').textContent='Comando no asignado a este ambiente.';return false;}ejecutarComando(c.ambiente,c.dispositivo,c.accion,source);return true;}
function renderComandos(){const el=$('#commands');el.replaceChildren();for(const [key,values] of Object.entries(comandos[ambiente])){const b=document.createElement('button');b.className='command';b.textContent=values[2];b.addEventListener('click',()=>recibirComando(key,'Simulación'));el.append(b);}}
$('#zone-select').addEventListener('change',e=>seleccionar(e.target.value));
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b)seleccionar(b.dataset.room);});
$('#reset').addEventListener('click',()=>{reiniciarDispositivos();registrar('Casa','Todos','Restablecer','Manual');$('#last-command').textContent='Casa restablecida';$('#last-source').textContent='Manual';$('#command-message').textContent='Todos los dispositivos están inactivos.';actualizar();});
$('#clear-history').addEventListener('click',limpiarHistorial);
let cameraOn=false,audioOn=false;
const video=$('#camera'),canvas=$('#hand-canvas');
function mostrarPrediccion(pred,nombre,modo,origen){$('#prediction-confidence').textContent=pred?`${(pred.confianza*100).toFixed(1)}%`:'—';$('#prediction-bar').style.width=pred?`${pred.confianza*100}%`:'0%';$('#prediction-detail').textContent=pred?`${nombre} · ${pred.aceptado?'aceptado':'por debajo del umbral'} · ${origen}`:`${modo} · ${origen}`;}

function cameraUI(active){cameraOn=active;if(!active){$('#model-status').textContent='Modelo en espera';mostrarPrediccion(null,null,'—','Sin cámara');}$('#camera-placeholder').hidden=active;$('#camera-btn').textContent=active?'Desactivar cámara':'Activar cámara';}
function cameraStatus(message,hands=0,gesture='Sin gesto',failed=false){$('#camera-status').textContent=message;$('#hand-count').textContent=`${hands} ${hands===1?'mano':'manos'} · ${hands*21} puntos`;$('#gesture-label').textContent=gesture;if(failed)cameraUI(false);}
$('#camera-btn').addEventListener('click',async()=>{const b=$('#camera-btn');b.disabled=true;try{if(cameraOn){await detenerCamara(video,canvas);cameraUI(false);cameraStatus('Cámara desactivada.');}else{await iniciarCamara(video,{canvas,onCommand:recibirComando,onStatus:cameraStatus,getRoom:()=>ambiente,getMode:()=>$('#gesture-mode').value,onModelStatus:s=>$('#model-status').textContent=s,onPrediction:mostrarPrediccion});cameraUI(true);}}catch(e){cameraUI(false);cameraStatus(`No se pudo activar: ${e.message}`);}finally{b.disabled=false;}});
const sensitivity=$('#audio-sensitivity');sensitivity.addEventListener('input',()=>{$('#sensitivity-value').textContent=`${sensitivity.value}%`;});
$('#audio-btn').addEventListener('click',async()=>{const b=$('#audio-btn');b.disabled=true;const level=n=>{$('#audio-level').style.width=`${n}%`;$('#audio-value').textContent=`Nivel: ${n}%`;};const status=s=>{$('#audio-status').textContent=s;};try{if(audioOn){await detenerAudio();audioOn=false;level(0);status('Micrófono desactivado.');}else{await iniciarAudio(level,{onCommand:recibirComando,onStatus:status,getSensitivity:()=>Number(sensitivity.value),getRoom:()=>ambiente});audioOn=true;}b.textContent=audioOn?'Desactivar micrófono':'Activar micrófono';}catch(e){audioOn=false;b.textContent='Activar micrófono';status(`No se pudo activar: ${e.message}`);}finally{b.disabled=false;}});
window.addEventListener('pagehide',()=>{detenerCamara(video,canvas);detenerAudio().catch(()=>{});});
actualizar();renderComandos();renderizarHistorial();
