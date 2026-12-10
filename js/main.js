// Integrante 3: integración. Los módulos de IA deben llamar recibirComando().
import {habitaciones,estado,cambiarDispositivo,reiniciarDispositivos,guardarEstado,cargarEstado} from './dispositivos.js';
import {dibujarCasa} from './casa.js';
import {comandos,traducirComando} from './comandos.js';
import {iniciarCamara,detenerCamara} from './gestos.js';
import {iniciarAudio,detenerAudio} from './audio.js';
import {registrar,renderizarHistorial,limpiarHistorial} from './historial.js';
import {initMap,renderMap} from './mapa.js';
import {crearNavegacion} from './navegacion.js';
import {cargarInterior,renderInterior} from './primera-persona.js';
import {crearMedidor,potencia} from './energia.js';
let ambiente='sala',pos=null,ruta=[];
cargarEstado();const medidor=crearMedidor();

const $=s=>document.querySelector(s);
const nav=crearNavegacion({onChange:(room,p,route)=>{const cambio=ambiente!==room;ambiente=room;pos=p;ruta=route;renderMap(room,p,route);$('#position-label').textContent='Ubicación: '+habitaciones[room].nombre;if(cambio){actualizar();renderComandos();}},onArrival:room=>{$('#entry-title').textContent='¿Entrar a '+habitaciones[room].nombre+'?';$('#entry-dialog').hidden=false;$('#entry-yes').focus();},onStatus:s=>$('#navigation-status').textContent=s});
function actualizar(){dibujarCasa(ambiente,seleccionar,ejecutarComando);document.querySelectorAll('#devices button').forEach(b=>b.disabled=!nav.isInside());if(pos)renderMap(ambiente,pos,ruta);renderInterior(ambiente);actualizarEnergia();}
function seleccionar(id){if(!Object.hasOwn(habitaciones,id))return;if(nav.isInside()||nav.isPaused()){$('#zone-select').value=ambiente;return;}nav.go(id);$('#zone-select').value=ambiente;}
function toggle(r,d){if(!nav.isInside()||r!==ambiente)return;const opening=['puerta','cortinas'].includes(d);ejecutarComando(r,d,estado[r][d]?(opening?'cerrar':'apagar'):(opening?'abrir':'encender'),'Clic en escena');}
function cerrarDialogo(){$('#entry-dialog').hidden=true;}
$('#entry-no').addEventListener('click',()=>{cerrarDialogo();nav.decline();$('#enter-room').focus();});
$('#entry-yes').addEventListener('click',async()=>{const b=$('#entry-yes');b.disabled=true;$('#entry-no').disabled=true;try{await cargarInterior(toggle);nav.enter();cerrarDialogo();$('#floorplan').hidden=true;$('#interior').hidden=false;$('#exit-room').hidden=false;$('#enter-room').hidden=true;$('#zone-select').disabled=true;document.querySelectorAll('nav button').forEach(el=>el.disabled=true);$('#navigation-status').textContent='Primera persona · Control inteligente habilitado';renderInterior(ambiente);actualizar();renderComandos();$('#exit-room').focus();}catch(e){$('#navigation-status').textContent=e.message;}finally{b.disabled=false;$('#entry-no').disabled=false;}});
$('#exit-room').addEventListener('click',()=>{nav.exit();$('#floorplan').hidden=false;$('#interior').hidden=true;$('#exit-room').hidden=true;$('#enter-room').hidden=false;$('#zone-select').disabled=false;document.querySelectorAll('nav button').forEach(el=>el.disabled=false);actualizar();renderComandos();$('#enter-room').focus();});
$('#enter-room').addEventListener('click',()=>nav.ask());
const dirs={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(nav.isPaused()||nav.isInside())return;const d=dirs[e.key]||dirs[e.key.toLowerCase()];if(d){e.preventDefault();nav.step(...d);}else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();nav.ask();}});
function actualizarEnergia(){const watts=potencia(estado);const wh=medidor.update(watts);$('#energy').textContent=`Potencia estimada: ${watts} W · Consumo de sesión: ${wh.toFixed(2)} Wh`;}
setInterval(actualizarEnergia,1000);
for(const b of document.querySelectorAll('[data-scene]'))b.addEventListener('click',()=>{actualizarEnergia();const scene=b.dataset.scene;reiniciarDispositivos();if(scene==='night'){estado.dormitorio.luz=true;}if(scene==='welcome'){estado.entrada.luz=true;estado.sala.luz=true;}if(scene==='eco'){estado[ambiente].luz=true;}guardarEstado();registrar('Casa','Escena',b.textContent,'Automatización');$('#last-command').textContent=b.textContent;$('#last-source').textContent='Automatización';actualizar();});
initMap(seleccionar);nav.start();
export function ejecutarComando(room,device,action,source='Manual'){
  if(!nav.isInside()){ $('#command-message').textContent='Entra a la habitación para controlar sus artefactos.';return false;}
  actualizarEnergia();cambiarDispositivo(room,device,action);guardarEstado();const r=habitaciones[room];registrar(r.nombre,r.dispositivos[device],action,source);$('#last-command').textContent=`${r.dispositivos[device]} · ${action}`;$('#last-source').textContent=`${r.nombre} / ${source}`;$('#command-message').textContent=`${r.nombre}: ${action} ${r.dispositivos[device].toLowerCase()}.`;actualizar();
}
export function recibirComando(comando,source){if(!nav.isInside()){ $('#command-message').textContent='Entra a la habitación para usar los comandos.';return false;}const c=traducirComando(ambiente,comando);if(!c){$('#command-message').textContent='Comando no asignado a este ambiente.';return false;}ejecutarComando(c.ambiente,c.dispositivo,c.accion,source);return true;}
function renderComandos(){const el=$('#commands');el.replaceChildren();for(const [key,values] of Object.entries(comandos[ambiente])){const b=document.createElement('button');b.className='command';b.disabled=!nav.isInside();b.textContent=values[2];b.addEventListener('click',()=>recibirComando(key,'Simulación'));el.append(b);}}
$('#zone-select').addEventListener('change',e=>seleccionar(e.target.value));
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b)seleccionar(b.dataset.room);});
$('#reset').addEventListener('click',()=>{actualizarEnergia();reiniciarDispositivos();guardarEstado();registrar('Casa','Todos','Restablecer','Manual');$('#last-command').textContent='Casa restablecida';$('#last-source').textContent='Manual';$('#command-message').textContent='Todos los dispositivos están inactivos.';actualizar();});
$('#clear-history').addEventListener('click',limpiarHistorial);
let cameraOn=false,audioOn=false;
const video=$('#camera'),canvas=$('#hand-canvas');
function mostrarPrediccion(pred,nombre,modo,origen){$('#prediction-confidence').textContent=pred?`${(pred.confianza*100).toFixed(1)}%`:'—';$('#prediction-bar').style.width=pred?`${pred.confianza*100}%`:'0%';$('#prediction-detail').textContent=pred?`${nombre} · ${pred.aceptado?'aceptado':'por debajo del umbral'} · ${origen}`:`${modo} · ${origen}`;}

function cameraUI(active){cameraOn=active;if(!active){$('#model-status').textContent='Modelo en espera';mostrarPrediccion(null,null,'—','Sin cámara');}$('#camera-placeholder').hidden=active;$('#camera-btn').textContent=active?'Desactivar cámara':'Activar cámara';}
function cameraStatus(message,hands=0,gesture='Sin gesto',failed=false){$('#camera-status').textContent=message;$('#hand-count').textContent=`${hands} ${hands===1?'mano':'manos'} · ${hands*21} puntos`;$('#gesture-label').textContent=gesture;if(failed)cameraUI(false);}
$('#camera-btn').addEventListener('click',async()=>{const b=$('#camera-btn');b.disabled=true;try{if(cameraOn){await detenerCamara(video,canvas);cameraUI(false);cameraStatus('Cámara desactivada.');}else{await iniciarCamara(video,{canvas,onCommand:recibirComando,onStatus:cameraStatus,getRoom:()=>nav.isInside()?ambiente:null,getMode:()=>$('#gesture-mode').value,onModelStatus:s=>$('#model-status').textContent=s,onPrediction:mostrarPrediccion});cameraUI(true);}}catch(e){cameraUI(false);cameraStatus(`No se pudo activar: ${e.message}`);}finally{b.disabled=false;}});
const sensitivity=$('#audio-sensitivity');sensitivity.addEventListener('input',()=>{$('#sensitivity-value').textContent=`${sensitivity.value}%`;});
$('#audio-btn').addEventListener('click',async()=>{const b=$('#audio-btn');b.disabled=true;const level=n=>{$('#audio-level').style.width=`${n}%`;$('#audio-value').textContent=`Nivel: ${n}%`;};const status=s=>{$('#audio-status').textContent=s;};try{if(audioOn){await detenerAudio();audioOn=false;level(0);status('Micrófono desactivado.');}else{await iniciarAudio(level,{onCommand:recibirComando,onStatus:status,getSensitivity:()=>Number(sensitivity.value),getRoom:()=>nav.isInside()?ambiente:null});audioOn=true;}b.textContent=audioOn?'Desactivar micrófono':'Activar micrófono';}catch(e){audioOn=false;b.textContent='Activar micrófono';status(`No se pudo activar: ${e.message}`);}finally{b.disabled=false;}});
window.addEventListener('pagehide',()=>{detenerCamara(video,canvas);detenerAudio().catch(()=>{});});
actualizar();renderComandos();renderizarHistorial();$('#command-message').textContent='Entra a una habitación para activar los controles.';
