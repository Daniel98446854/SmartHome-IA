// Integrante 1: interfaz. El plano solo selecciona zonas; los controles ejecutan acciones.
import {habitaciones,estado,contarActivos} from './dispositivos.js';
import {comandos} from './comandos.js';
import {planoSVG} from './plano.js';
const glyphs={luz:'☀',televisor:'▣',ventilador:'✣',microondas:'▤',puerta:'▯',cortinas:'▥',extractor:'✣',fuente:'≋'};
export function dibujarCasa(activo,seleccionar,ejecutar){
 const plan=document.querySelector('#floorplan');
 if(!plan.children.length){plan.innerHTML=planoSVG();for(const el of plan.querySelectorAll('[data-room]')){el.addEventListener('click',()=>seleccionar(el.dataset.room));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();seleccionar(el.dataset.room);}});}}
 for(const el of plan.querySelectorAll('[data-room]')){const id=el.dataset.room,room=estado[id];el.classList.toggle('selected',id===activo);el.setAttribute('aria-pressed',String(id===activo));el.classList.toggle('lit',room.luz);for(const item of el.querySelectorAll('[data-device]')){const d=item.dataset.device;item.classList.toggle(['puerta','cortinas'].includes(d)?'open':'on',room[d]);}el.querySelector('.room-status').textContent=`${Object.values(room).filter(Boolean).length}/${Object.keys(room).length}`;}
 document.querySelectorAll('nav [data-room]').forEach(b=>{b.classList.toggle('active',b.dataset.room===activo);b.setAttribute('aria-pressed',String(b.dataset.room===activo));});
 document.querySelector('#zone-select').value=activo;
 document.querySelector('#active-count').textContent=`${contarActivos()} / ${Object.values(estado).reduce((n,r)=>n+Object.keys(r).length,0)}`;
 document.querySelector('#room-title').textContent=habitaciones[activo].nombre;
 const devices=document.querySelector('#devices');devices.replaceChildren();
 for(const [d,nombre] of Object.entries(habitaciones[activo].dispositivos)){
  const on=estado[activo][d],opening=['puerta','cortinas'].includes(d),estadoTexto=opening?(on?'Abierto':'Cerrado'):(on?'Encendido':'Apagado');
  const el=document.createElement('div');el.className='device';const indicaciones=Object.values(comandos[activo]).filter(v=>v[0]===d).map(v=>`<span class="instruction ${['encender','abrir'].includes(v[1])?'positive':'negative'}">${v[1]==='encender'?'ON':v[1]==='apagar'?'OFF':v[1]==='abrir'?'ABRIR':'CERRAR'} · ${v[2]}</span>`).join('');
  el.innerHTML=`<div class="device-row"><span class="glyph">${glyphs[d]}</span><div class="device-info"><strong>${nombre}</strong><small class="${on?'on':''}">${estadoTexto}</small></div><button class="switch" role="switch" aria-checked="${on}" aria-label="${nombre}"><span></span></button></div><div class="instructions">${indicaciones}</div>`;
  el.querySelector('button').addEventListener('click',()=>{ejecutar(activo,d,opening?(on?'cerrar':'abrir'):(on?'apagar':'encender'),'Manual');devices.querySelector(`[aria-label="${nombre}"]`)?.focus();});devices.append(el);
 }
}
