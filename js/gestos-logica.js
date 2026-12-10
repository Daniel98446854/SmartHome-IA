// Clasificación geométrica sobre los 21 landmarks de MediaPipe.
export const CONEXIONES=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function ang(a,b,c){const u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z];const den=Math.hypot(...u)*Math.hypot(...v);return den?Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*v[i],0)/den)))*180/Math.PI:0;}
export function clasificarGesto(landmarks,aspect=4/3){
 if(landmarks?.length!==21)return null;
 const p=landmarks.map(q=>({x:q.x*aspect,y:q.y,z:(q.z||0)*aspect*.65}));
 const escala=Math.max(dist(p[0],p[9]),dist(p[5],p[17]),.001);
 const dedos=[5,9,13,17].map(i=>({extendido:ang(p[i],p[i+1],p[i+2])>148&&ang(p[i+1],p[i+2],p[i+3])>140&&dist(p[i+3],p[0])>dist(p[i+1],p[0])*1.12,cerrado:ang(p[i],p[i+1],p[i+2])<145||dist(p[i+3],p[0])<dist(p[i+1],p[0])*1.05}));
 const [i,m,a,k]=dedos, todos=dedos.every(d=>d.extendido), cerrados=dedos.every(d=>d.cerrado);
 const thumbStraight=ang(p[2],p[3],p[4])>145;
 const dx=p[4].x-p[2].x,dy=p[4].y-p[2].y;
 if(cerrados&&thumbStraight&&Math.abs(dy)>Math.abs(dx)*.9&&Math.abs(dy)>escala*.27&&dist(p[4],p[5])>escala*.55)return dy<0?'pulgar_arriba':'pulgar_abajo';
 if(m.extendido&&a.extendido&&k.extendido&&dist(p[4],p[8])<escala*.32&&!i.extendido)return 'ok';
 if(i.extendido&&m.extendido&&a.cerrado&&k.cerrado)return 'dos_dedos';
 if(todos&&dist(p[4],p[5])>escala*.37)return 'palma_abierta';
 if(cerrados)return 'puno_cerrado';
 return null;
}
export function crearEstabilizador({duracion=400,rearme=250}={}){
 let candidato=null,desde=0,emitido=null,neutroDesde=null;
 return {actualizar(gesto,t){
 if(!gesto){candidato=null;if(neutroDesde===null)neutroDesde=t;if(t-neutroDesde>=rearme)emitido=null;return null;}
 neutroDesde=null;if(gesto!==candidato){candidato=gesto;desde=t;return null;}
 if(t-desde>=duracion&&emitido!==gesto){emitido=gesto;return gesto;}return null;
 },reset(){candidato=null;emitido=null;neutroDesde=null;desde=0;}};
}
export function crearDetectorMovimiento(){
 let muestras=[],ultimo=-Infinity;
 return {actualizar(x,y,t,abierta){if(!abierta){muestras=[];return null;}muestras.push({x,y,t});muestras=muestras.filter(m=>t-m.t<=650);if(t-ultimo<950)return null;
 for(const m of muestras){const dx=x-m.x,dy=y-m.y;if(t-m.t>=100&&Math.abs(dx)>.17&&Math.abs(dx)>Math.abs(dy)*1.6){ultimo=t;muestras=[];return dx>0?'derecha':'izquierda';}}return null;},reset(){muestras=[];ultimo=-Infinity;}};
}
