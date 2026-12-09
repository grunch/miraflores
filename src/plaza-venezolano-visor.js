import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {crearPlazaVenezolano} from './plaza-venezolano.js';
import {ANIOS_PLAZA,FUENTES_PLAZA} from './plaza-venezolano.js';
import './plaza-bolivar.css';
const $=s=>document.querySelector(s),contenedor=$('#visor');
const escena=new THREE.Scene();escena.background=new THREE.Color('#dedbd1');
const render=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
render.setPixelRatio(Math.min(devicePixelRatio,2));render.shadowMap.enabled=true;render.shadowMap.type=THREE.PCFSoftShadowMap;render.toneMapping=THREE.ACESFilmicToneMapping;render.toneMappingExposure=1.05;contenedor.append(render.domElement);
const camara=new THREE.PerspectiveCamera(36,1,.1,700);
const control=new OrbitControls(camara,render.domElement);control.maxPolarAngle=Math.PI/2-.03;control.minDistance=12;control.maxDistance=300;
escena.add(new THREE.HemisphereLight(0xf5f3eb,0x87745d,2.5));
const sol=new THREE.DirectionalLight(0xfff1d8,3);sol.position.set(30,70,48);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-50,right:50,top:50,bottom:-50,near:1,far:180});sol.shadow.normalBias=.025;sol.shadow.bias=-.0002;escena.add(sol);
const suelo=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000),new THREE.MeshStandardMaterial({color:0xdedbd1,roughness:1}));suelo.rotation.x=-Math.PI/2;suelo.position.y=-.72;suelo.receiveShadow=true;escena.add(suelo);
const dibujar=()=>render.render(escena,camara);
control.addEventListener('change',dibujar);
let modelo;
function cambiar(anio){
  const mismaEpoca=modelo?.etapa.anio===anio;
  if(modelo){escena.remove(modelo.plaza);const geos=new Set(),mats=new Set();modelo.plaza.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material);});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());}
  modelo=crearPlazaVenezolano({anio,nivelDetalle:$('#detalle').value,estatua1889:$('#estatua1889').checked});escena.add(modelo.plaza);modelo.capas.mercado.visible=$('#mercado').checked;
  $('#estatua1889').disabled=anio!==1889;const e=modelo.etapa;for(const key of ['nombre','subtitulo','historia','certeza'])$('#'+key).textContent=e[key];$('#fecha').textContent=anio;
  document.querySelectorAll('[data-anio]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.anio)===anio)));
  document.title=`${e.nombre} · ${anio} · Estudio de Caracas`;
  history.replaceState(null,'',`?anio=${anio}`);if(mismaEpoca)dibujar();else vista('perspectiva');
  window.estudioPlaza={...modelo,render,escena,camara,vista};
}
for(const anio of ANIOS_PLAZA){const b=document.createElement('button');b.dataset.anio=anio;b.innerHTML=`${anio}<small>${anio===2025?'ACTUAL':'MAPA'}</small>`;b.onclick=()=>cambiar(anio);$('#epocas').append(b);}
for(const f of FUENTES_PLAZA){const li=document.createElement('li'),a=document.createElement('a');a.href=f.url;a.textContent=f.titulo;a.target='_blank';a.rel='noopener noreferrer';li.append(a);$('#fuentes').append(li);}
const vistas={perspectiva:[-48,65,68],frente:[0,15,65],planta:[0,110,.01],patio:[55,55,-70],portada:[-9,9,1]};
function vista(id){
 const caja=new THREE.Box3().setFromObject(modelo.plaza),centro=caja.getCenter(new THREE.Vector3()),radio=caja.getSize(new THREE.Vector3()).length()/2;
 const objetivo=id==='portada'?new THREE.Box3().setFromObject(modelo.capas.monumento.children.length?modelo.capas.monumento:modelo.capas.reloj.children.length?modelo.capas.reloj:modelo.capas.suelo).getCenter(new THREE.Vector3()):centro;
 const offset=new THREE.Vector3(...vistas[id]).multiplyScalar(id==='portada'?1:radio/30);
 camara.position.copy(objetivo).add(offset);control.target.copy(objetivo);control.update();dibujar();
}
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>vista(b.dataset.vista));
$('#detalle').onchange=()=>cambiar(modelo.etapa.anio);
$('#mercado').onchange=e=>{modelo.capas.mercado.visible=e.target.checked;dibujar();};
$('#estatua1889').onchange=()=>cambiar(modelo.etapa.anio);
$('#exportar').onclick=async()=>{const b=$('#exportar'),{plaza,etapa:{anio}}=modelo;b.disabled=true;try{const data=await new GLTFExporter().parseAsync(plaza,{binary:true,onlyVisible:true});const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));const a=document.createElement('a');a.href=url;a.download=`plaza-venezolano-${anio}.glb`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){b.textContent='Error al exportar; vuelve a intentar';console.error(e);}finally{b.disabled=false;}};
function ajustar(){const {width,height}=contenedor.getBoundingClientRect();render.setSize(width,height);camara.aspect=width/height;camara.zoom=Math.min(1,camara.aspect/1.05);camara.updateProjectionMatrix();dibujar();}
new ResizeObserver(ajustar).observe(contenedor);
const pedido=Number(new URLSearchParams(location.search).get('anio'));cambiar(ANIOS_PLAZA.includes(pedido)?pedido:1936);vista('perspectiva');ajustar();
