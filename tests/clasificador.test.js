import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepararEntrada,interpretarPrediccion,resolverGesto} from '../js/clasificador.js';
const base=new URL('../modelos/modelo-gestos/',import.meta.url);
const meta=JSON.parse(readFileSync(new URL('metadata.json',base)));
const json=JSON.parse(readFileSync(new URL('modelo-gestos.json',base)));
const bin=readFileSync(new URL('modelo-gestos.weights.bin',base));
test('prepara 63 coordenadas originales sin modificar su orden',()=>{
 const mano=Array.from({length:21},(_,i)=>({x:i/100,y:i/200,z:-i/300}));
 assert.deepEqual(prepararEntrada(mano),mano.flatMap(p=>[p.x,p.y,p.z]));assert.equal(prepararEntrada([]),null);assert.equal(prepararEntrada(mano.map(p=>({...p,z:NaN}))),null);
});
test('aplica el umbral y el orden de etiquetas',()=>{
 assert.deepEqual(interpretarPrediccion([.01,.02,.9,.03,.04],meta.etiquetas),{gesto:'palma_abierta',confianza:.9,aceptado:true});
 assert.equal(interpretarPrediccion([.3,.3,.2,.1,.1],meta.etiquetas).aceptado,false);
});
test('conserva OK y el modo geométrico; rechaza predicciones de baja confianza',()=>{
 assert.equal(resolverGesto({geometrico:'ok',prediccion:{gesto:'palma_abierta',aceptado:true},modo:'IA',ambiente:'cocina'}).gesto,'ok');
 assert.equal(resolverGesto({geometrico:'pulgar_arriba',prediccion:{gesto:'pulgar_abajo',aceptado:true},modo:'IA',ambiente:'sala'}).gesto,'pulgar_abajo');
 assert.equal(resolverGesto({geometrico:'pulgar_arriba',prediccion:{gesto:'pulgar_abajo',aceptado:false},modo:'IA',ambiente:'sala'}).gesto,null);
 assert.equal(resolverGesto({geometrico:'pulgar_arriba',modo:'Reglas',ambiente:'sala'}).gesto,'pulgar_arriba');
});
test('valida los pesos originales y reproduce 252 predicciones sobre el dataset de entrenamiento',()=>{
 let offset=0;const tensors=json.weightsManifest[0].weights.map(({shape})=>Array.from({length:shape.reduce((a,b)=>a*b,1)},()=>{const v=bin.readFloatLE(offset);offset+=4;return v;}));assert.equal(offset,bin.length);
 function infer(x){for(const [layer,n] of [64,32,5].entries()){const [w,b]=tensors.slice(layer*2,layer*2+2);x=Array.from({length:n},(_,j)=>{let z=b[j];for(let i=0;i<x.length;i++)z+=x[i]*w[i*n+j];return layer<2?Math.max(0,z):z;});}const e=x.map(z=>Math.exp(z-Math.max(...x))),sum=e.reduce((a,b)=>a+b,0);return e.map(v=>v/sum);}
 const rows=readFileSync(new URL('../datos_gestos.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1);assert.equal(rows.length,252);
 for(const row of rows){const [label,...vals]=row.split(',');const pred=interpretarPrediccion(infer(vals.map(Number)),meta.etiquetas);assert.equal(pred.gesto,label);assert.equal(pred.aceptado,true);}
});
