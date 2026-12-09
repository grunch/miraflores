import * as T from 'three';
import {optimizarPanteon} from './optimizar-panteon.js';
import {etapaPlaza} from './plaza-venezolano-datos.js';
import implantacion from './plaza-venezolano-implantacion.json' with {type:'json'};
import {piezasJaula} from './plaza-venezolano-jaulas.js';
export {ANIOS_PLAZA,FUENTES_PLAZA} from './plaza-venezolano-datos.js';

/** Planta compatible con Caracas, sin pendiente: +X este y +Z sur de la cuadra.
 * Las coordenadas no son un nuevo levantamiento: ver implantacion.procedencia.
 */
export function crearPlazaVenezolano({anio=1936,nivelDetalle='estudio',estatua1889=false}={}){
 if(!['ciudad','estudio'].includes(nivelDetalle))throw new RangeError('Detalle inválido');
 const etapa=etapaPlaza(anio,{estatua1889}),plaza=new T.Group(),capas={};
 for(const nombre of ['suelo','reloj','monumento','pila','baranda','mercado']){capas[nombre]=new T.Group();capas[nombre].name=nombre;plaza.add(capas[nombre]);}
 const materiales={};
 const mat=(color)=>materiales[color]??(materiales[color]=new T.MeshStandardMaterial({color,roughness:.85}));
 const piedra=mat('#bdb6a6'),marmol=mat('#e6e1d6'),bronce=mat('#4d4a36'),hierro=mat('#343b39'),madera=mat('#74553d'),cana=mat('#cdb98c');
 const pasos=nivelDetalle==='ciudad'?10:20;
 const malla=(g,geo,x,y,z,material)=>{const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const caja=(g,x,y,z,w,h,d,m)=>malla(g,new T.BoxGeometry(w,h,d),x,y+h/2,z,m);
 const cilindro=(g,x,y,z,r,h,m,arriba=r)=>malla(g,new T.CylinderGeometry(arriba,r,h,pasos),x,y+h/2,z,m);
 const elipse=(g,x,y,z,rx,ry,rz,m)=>{const o=malla(g,new T.SphereGeometry(1,pasos,8),x,y,z,m);o.scale.set(rx,ry,rz);return o;};
 function barra(g,a,b,r,material){const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);const o=malla(g,new T.CylinderGeometry(r,r,d.length(),6),...v.addScaledVector(d,.5).toArray(),material);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
 function suelo(puntos,material){const forma=new T.Shape(puntos.map(([x,z])=>new T.Vector2(x,-z)));const o=malla(capas.suelo,new T.ExtrudeGeometry(forma,{depth:.18,bevelEnabled:false}),0,-.18,0,material);o.rotation.x=-Math.PI/2;}
 const poligonos=anio<1889?[implantacion.temprana]:anio===1889?[implantacion.mestre]:implantacion.moderna;
 for(const p of poligonos)suelo(p,mat(etapa.pavimento?'#cbc3b0':'#b39a72'));
 if(anio===1889)for(const p of implantacion.pasaje)suelo(p,mat('#b39a72'));
 const centro=p=>p.reduce((a,v)=>[a[0]+v[0]/p.length,a[1]+v[1]/p.length],[0,0]);
 const [mx,mz]=anio===1889?centro(implantacion.mestre):implantacion.pedestal;
 if(anio===1889&&!etapa.estatua)caja(capas.monumento,mx,0,mz,3,.08,3,piedra);
 if(etapa.estatua){
  const g=capas.monumento,s=implantacion.estatua;let h=0;
  for(const [lado,alto] of s.gradas){caja(g,mx,h,mz,lado,alto,lado,piedra);h+=alto;}
  const geo=new T.CylinderGeometry(s.basa.arriba/Math.SQRT2,s.basa.abajo/Math.SQRT2,s.basa.alto,4);geo.rotateY(Math.PI/4);malla(g,geo,mx,h+s.basa.alto/2,mz,piedra);h+=s.basa.alto;
  caja(g,mx,h,mz,s.dado.lado,s.dado.alto,s.dado.lado,piedra);
  for(const sign of [-1,1]){caja(g,mx,h+.3,mz+sign*.755,.9,.7,.025,bronce);caja(g,mx+sign*.755,h+.3,mz,.025,.7,.9,bronce);}
  h+=s.dado.alto;caja(g,mx,h,mz,1.8,s.cornisa,1.8,piedra);h+=s.cornisa;caja(g,mx,h,mz,1.1,s.plinto.alto,1.1,piedra);h+=s.plinto.alto;
  // Figura de pie, levita, libro y papel: silueta, no retrato escultórico.
  for(const sign of [-1,1]){barra(g,[mx+sign*.12,h+.07,mz],[mx+sign*.12,h+.92,mz],.085,bronce);elipse(g,mx+sign*.12,h+.06,mz-.08,.09,.06,.17,bronce);}
  cilindro(g,mx,h+.55,mz,.29,.65,bronce,.22);elipse(g,mx,h+1.32,mz,.27,.31,.17,bronce);cilindro(g,mx,h+1.53,mz,.07,.18,bronce);elipse(g,mx,h+1.83,mz,.12,.17,.13,bronce);
  barra(g,[mx-.25,h+1.48,mz],[mx-.32,h+1.12,mz-.03],.07,bronce);barra(g,[mx-.32,h+1.12,mz-.03],[mx-.08,h+1.06,mz-.24],.055,bronce);caja(g,mx-.05,h+.96,mz-.25,.22,.26,.045,bronce);
  barra(g,[mx+.25,h+1.48,mz],[mx+.3,h+.88,mz-.04],.065,bronce);barra(g,[mx+.3,h+.7,mz-.1],[mx+.3,h+1,mz-.1],.035,bronce);
 }
 if(etapa.reloj){
  const epoca=[1772,1843,1889,1911,1936,1946].indexOf(anio)+1;
  const {x,z}=implantacion.relojes.find(p=>p.nace<=epoca&&(!p.muere||epoca<p.muere));const g=capas.reloj;
  cilindro(g,x,0,z,.49,.95,piedra);cilindro(g,x,.95,z,.325,1.7,marmol);cilindro(g,x,2.65,z,.37,.12,marmol);cilindro(g,x,2.77,z,.34,.25,marmol);cilindro(g,x,3.02,z,.34,.23,marmol,.6);cilindro(g,x,3.25,z,.6,.09,marmol);
  malla(g,new T.SphereGeometry(.34,pasos,8,0,Math.PI*2,0,Math.PI/2),x,3.34,z,marmol);
  const eje=new T.Vector3(0,Math.sin(10.5*Math.PI/180),-Math.cos(10.5*Math.PI/180));const centro=new T.Vector3(x,3.929,z);
  const disco=malla(g,new T.CylinderGeometry(.3,.3,.1,pasos),...centro.toArray(),marmol);disco.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),eje);
  barra(g,centro.clone().addScaledVector(eje,-.18).toArray(),centro.clone().addScaledVector(eje,.18).toArray(),.015,hierro);
 }
 if(etapa.pila){const {x,z}=implantacion.pila,g=capas.pila;cilindro(g,x,0,z,1.5,.6,marmol);cilindro(g,x,.61,z,1.32,.02,mat('#7c9d98'));cilindro(g,x,.6,z,.3,1,marmol);cilindro(g,x,1.6,z,.22,1.3,marmol,.16);elipse(g,x,3.05,z,.14,.16,.14,marmol);caja(g,x,3.15,z-.04,.32,.25,.06,marmol);caja(g,x+.08,2.1,z+.2,.1,.6,.1,marmol);}
 if(etapa.baranda){
  const puntos=implantacion.mestre;
  for(let i=0;i<puntos.length;i++){
   const a=new T.Vector3(puntos[i][0],0,puntos[i][1]),b=new T.Vector3(puntos[(i+1)%puntos.length][0],0,puntos[(i+1)%puntos.length][1]),l=a.distanceTo(b),d=b.clone().sub(a).normalize();
   for(const [lo,hi] of [[0,l/2-1.5],[l/2+1.5,l]]){
    for(const y of [.2,1.1])barra(capas.baranda,a.clone().addScaledVector(d,lo).setY(y).toArray(),a.clone().addScaledVector(d,hi).setY(y).toArray(),.035,hierro);
    for(let t=lo;t<=hi;t+=.7){const p=a.clone().addScaledVector(d,t);barra(capas.baranda,p.toArray(),p.clone().setY(1.25).toArray(),.022,hierro);}
   }
  }
 }
 if(etapa.mercado){
  for(const [x,z] of implantacion.mesones){
   caja(capas.mercado,x,0,z,.9,.8,2,madera);caja(capas.mercado,x+.7,0,z+.3,.45,.4,.6,madera);
   for(let i=0;i<8;i++)elipse(capas.mercado,x+(i%2-.5)*.35,.9,z+Math.floor(i/2)*.4-.6,.17,.13,.17,mat(i%2?'#bc8e39':'#79934c'));
  }
  for(const [x,z,pisos] of anio===1946?implantacion.jaulas1946:implantacion.jaulas1936){
   for(const {centro:[a,h,b],tamano:[w,alto,d]} of piezasJaula({pisos,detalle:nivelDetalle}))caja(capas.mercado,x+a,h-alto/2,z+b,w,alto,d,cana);
  }
 }
 plaza.name=`Plaza El Venezolano ${anio}`;
 plaza.userData={anio,nivelDetalle,interpretativo:true,estatua1889,procedencia:implantacion.procedencia};
 optimizarPanteon(plaza);
 return {plaza,capas,etapa,implantacion};
}
