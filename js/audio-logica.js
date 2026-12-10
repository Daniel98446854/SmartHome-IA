// Detector de transitorios: energía, pico, factor de cresta y cambio rápido de señal.
export function crearDetectorAplausos({onCommand,onStatus=()=>{},ventana=560}={}){
 let inicio=null,ruido=.003,anterior=.003,ultimo=-Infinity,primero=null,armado=true;
 return {procesar({rms,pico,agudos,t},sensibilidad=65){
 if(inicio===null)inicio=t;
 if(t-inicio<750){ruido=.94*ruido+.06*Math.min(rms,.04);anterior=rms;return;}
 if(primero!==null&&t-primero>ventana){primero=null;onCommand(1);onStatus('👏 Un aplauso reconocido');}
 const s=Math.max(0,Math.min(100,sensibilidad))/100;
 const umbral=Math.max(.008+(1-s)*.038,ruido*(2.8+(1-s)*3.2));
 if(rms<umbral*.65){armado=true;ruido=.985*ruido+.015*rms;}
 const ataque=rms>Math.max(anterior*1.45,umbral);
 const candidato=armado&&t-ultimo>=155&&ataque&&pico>Math.max(.035+(1-s)*.08,umbral*1.6)&&pico/Math.max(rms,.0001)>1.65&&agudos>.24;
 if(candidato){armado=false;ultimo=t;if(primero!==null&&t-primero<=ventana){primero=null;onCommand(2);onStatus('👏👏 Dos aplausos reconocidos');}else{primero=t;onStatus('👏 Primer aplauso… esperando un segundo');}}
 anterior=rms;
 },reset(){inicio=null;ruido=.003;anterior=.003;ultimo=-Infinity;primero=null;armado=true;}};
}
