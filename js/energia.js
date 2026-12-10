// Watts illustrative only, no physical measurements.
const W={luz:10,televisor:90,ventilador:50,microondas:1000,extractor:25,computadora:150,aire:900,riego:40,puerta:0,cortinas:0};
export function potencia(estado){return Object.values(estado).reduce((n,room)=>n+Object.entries(room).reduce((a,[d,on])=>a+(on?(W[d]||0):0),0),0);}
export function crearMedidor(clock=()=>Date.now()){let last=clock(),watts=0,wh=0;return {update(next){const now=clock();wh+=watts*Math.max(0,now-last)/3600000;last=now;watts=next;return wh;}};}
