import test from 'node:test';
import assert from 'node:assert/strict';
import {planoSVG} from '../js/plano.js';
import {habitaciones,estado,contarActivos,reiniciarDispositivos,cambiarDispositivo} from '../js/dispositivos.js';
import {comandos,traducirComando} from '../js/comandos.js';
test('el plano contiene las ocho zonas y sus 19 artefactos',()=>{
 const svg=planoSVG(); const zonas=[...svg.matchAll(/data-room="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(zonas.length,8);assert.deepEqual(zonas.sort(),Object.keys(habitaciones).sort());
 assert.equal(Object.values(estado).reduce((n,r)=>n+Object.keys(r).length,0),19);
 for(const [id,r] of Object.entries(habitaciones)){const bloque=svg.split(`data-room="${id}"`)[1].split('data-room=')[0];for(const d of Object.keys(r.dispositivos))assert.ok(bloque.includes(`data-device="${d}"`),`${id}/${d}`);}
});
test('cada ambiente permite encender su luz sin cambiar los demás y tiene un mapa de comandos válido',()=>{
 for(const id of Object.keys(habitaciones)){reiniciarDispositivos();const c=traducirComando(id,'aplauso_1');assert.equal(c.ambiente,id);cambiarDispositivo(c.ambiente,c.dispositivo,c.accion);assert.equal(contarActivos(),1);assert.equal(estado[id].luz,true);for(const [d,a] of Object.values(comandos[id]))assert.ok(Object.hasOwn(estado[id],d),`${id}/${a}`);}
 reiniciarDispositivos();
});
