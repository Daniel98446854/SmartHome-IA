// Integrante 1: estado y acciones de los dispositivos virtuales.
export const habitaciones = {
  entrada: { nombre:'Entrada', dispositivos:{luz:'Luz',puerta:'Puerta principal'} },
  sala: { nombre:'Sala', dispositivos:{luz:'Luz',televisor:'Televisor',ventilador:'Ventilador'} },
  comedor: { nombre:'Comedor', dispositivos:{luz:'Luz',ventilador:'Ventilador'} },
  cocina: { nombre:'Cocina', dispositivos:{luz:'Luz',microondas:'Microondas',puerta:'Puerta'} },
  dormitorio: { nombre:'Dormitorio', dispositivos:{luz:'Luz',cortinas:'Cortinas',ventilador:'Ventilador'} },
  bano: { nombre:'Baño', dispositivos:{luz:'Luz',extractor:'Extractor'} },
  garaje: { nombre:'Garaje', dispositivos:{luz:'Luz',puerta:'Portón'} },
  jardin: { nombre:'Jardín', dispositivos:{luz:'Luz exterior',fuente:'Fuente'} }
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
