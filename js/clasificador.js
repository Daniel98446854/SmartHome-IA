// Modelo supervisado de Daniel. Los pesos originales se mantienen intactos.
const URL_MODELO=new URL('../modelos/modelo-gestos/modelo-gestos.json',import.meta.url);
const URL_META=new URL('../modelos/modelo-gestos/metadata.json',import.meta.url);
const CDN='https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
let modelo=null, etiquetas=[], umbral=.8, carga=null;
export function prepararEntrada(mano){
 if(mano?.length!==21)return null;
 const valores=mano.flatMap(p=>[p.x,p.y,p.z]);
 return valores.every(Number.isFinite)?valores:null;
}
export function interpretarPrediccion(probs,labels,threshold=.8){
 if(!probs?.length||probs.length!==labels.length||!Array.from(probs).every(Number.isFinite))return null;
 let i=0;for(let j=1;j<probs.length;j++)if(probs[j]>probs[i])i=j;
 return {gesto:labels[i],confianza:probs[i],aceptado:probs[i]>=threshold};
}
function cargarTF(){if(globalThis.tf)return Promise.resolve();return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=CDN;const timer=setTimeout(()=>{s.remove();reject(Error('Tiempo de carga de TensorFlow.js agotado'));},20000);s.onload=()=>{clearTimeout(timer);globalThis.tf?resolve():reject(Error('TensorFlow.js no disponible'));};s.onerror=()=>{clearTimeout(timer);s.remove();reject(Error('No se pudo descargar TensorFlow.js'));};document.head.append(s);});}
export async function cargarModelo(){
 if(modelo)return true;if(carga)return carga;
 carga=(async()=>{await cargarTF();await globalThis.tf.ready();const res=await fetch(URL_META);if(!res.ok)throw Error('No se encontró metadata.json');const meta=await res.json();const red=await globalThis.tf.loadLayersModel(URL_MODELO.href);if(red.inputs[0].shape.at(-1)!==63||red.outputs[0].shape.at(-1)!==meta.etiquetas.length){red.dispose();throw Error('Dimensiones incompatibles');}etiquetas=meta.etiquetas;umbral=meta.umbral;modelo=red;return true;})().catch(e=>{carga=null;throw e;});return carga;
}
export function predecirGesto(mano){const x=prepararEntrada(mano);if(!modelo||!x)return null;const tf=globalThis.tf;return tf.tidy(()=>interpretarPrediccion(modelo.predict(tf.tensor2d([x],[1,63])).dataSync(),etiquetas,umbral));}
// OK no pertenece a las cinco clases; los desplazamientos son temporales.
export function resolverGesto({geometrico,prediccion,modo,ambiente}){
 if(modo!=='IA')return {gesto:geometrico,origen:'Gesto geométrico'};
 if(['cocina','jardin'].includes(ambiente)&&geometrico==='ok')return {gesto:'ok',origen:'Gesto geométrico'};
 return {gesto:prediccion?.aceptado?prediccion.gesto:null,origen:'IA · TensorFlow.js'};
}
