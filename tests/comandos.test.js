import test from 'node:test';import assert from 'node:assert/strict';
import {estado,cambiarDispositivo,contarActivos,reiniciarDispositivos} from '../js/dispositivos.js';
import {comandos,traducirComando} from '../js/comandos.js';
test('todos los comandos válidos modifican el dispositivo correcto',()=>{for(const [r,cs] of Object.entries(comandos)){for(const [k,[d,a]] of Object.entries(cs)){const c=traducirComando(r,k);assert.deepEqual(c,{ambiente:r,dispositivo:d,accion:a});const expected=['encender','abrir'].includes(a);assert.equal(cambiarDispositivo(r,d,a),expected);assert.equal(estado[r][d],expected);}}});
test('los ambientes tienen estados independientes',()=>{reiniciarDispositivos();cambiarDispositivo('sala','luz','encender');assert.equal(estado.cocina.luz,false);assert.equal(contarActivos(),1);reiniciarDispositivos();assert.equal(contarActivos(),0);});
test('rechaza comandos y acciones inválidos',()=>{assert.equal(traducirComando('sala','ok'),null);assert.throws(()=>cambiarDispositivo('sala','luz','abrir'));assert.throws(()=>cambiarDispositivo('sala','falso','encender'));});
