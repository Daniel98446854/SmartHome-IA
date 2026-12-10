// Integrante 1: estado y acciones de los dispositivos virtuales.
export const habitaciones = {
  entrada: { nombre:'Entrada', dispositivos:{luz:'Luz',puerta:'Puerta principal'} },
  sala: { nombre:'Sala', dispositivos:{luz:'Luz',televisor:'Televisor',ventilador:'Ventilador'} },
  comedor: { nombre:'Comedor', dispositivos:{luz:'Luz',cortinas:'Cortinas'} },
  cocina: { nombre:'Cocina', dispositivos:{luz:'Luz',microondas:'Microondas',puerta:'Puerta'} },
  dormitorio: { nombre:'Dormitorio', dispositivos:{luz:'Luz',cortinas:'Cortinas',ventilador:'Ventilador'} },
  bano: { nombre:'Baño', dispositivos:{luz:'Luz',extractor:'Extractor'} },
  garaje: { nombre:'Garaje', dispositivos:{luz:'Luz',puerta:'Portón'} },
  jardin: { nombre:'Jardín', dispositivos:{luz:'Luz exterior',riego:'Riego automático'} },
  estudio: { nombre:'Estudio', dispositivos:{luz:'Luz',computadora:'Computadora',aire:'Aire acondicionado'} }
};
export const estado = Object.fromEntries(Object.entries(habitaciones).map(([r,v])=>[r,Object.fromEntries(Object.keys(v.dispositivos).map(d=>[d,false]))]));
export function cambiarDispositivo(ambiente,dispositivo,accion){
  if(!Object.hasOwn(estado,ambiente)||!Object.hasOwn(estado[ambiente],dispositivo)) throw Error('Dispositivo desconocido');
  const abrir = ['puerta','cortinas'].includes(dispositivo);
  const permitidas=abrir?['abrir','cerrar']:['encender','apagar'];
  if(!permitidas.includes(accion)) throw Error('Acción incompatible');
  estado[ambiente][dispositivo]=accion===permitidas[0];
  return estado[ambiente][dispositivo];
}
export function contarActivos(){return Object.values(estado).flatMap(Object.values).filter(Boolean).length;}
export function reiniciarDispositivos(){for(const room of Object.values(estado))for(const d of Object.keys(room))room[d]=false;}

export function guardarEstado(){try{localStorage.setItem('smarthome-adventure-state-v1',JSON.stringify(estado));}catch{}}
export function cargarEstado(){try{const raw=localStorage.getItem('smarthome-adventure-state-v1');if(!raw){estado.sala.luz=estado.comedor.luz=estado.cocina.luz=true;return;}const data=JSON.parse(raw);for(const [r,ds] of Object.entries(estado))for(const d of Object.keys(ds))if(typeof data[r]?.[d]==='boolean')ds[d]=data[r][d];}catch{}}
