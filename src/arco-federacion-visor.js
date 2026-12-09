import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {crearArcoFederacion,ANIOS_ARCO} from './arco-federacion.js';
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
 const mismaEpoca=modelo?.anio===anio;
 if(modelo){escena.remove(modelo.arco);const mats=new Set();modelo.arco.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material);}});mats.forEach(m=>m.dispose());}
 modelo={...crearArcoFederacion({anio}),anio};escena.add(modelo.arco);
 for(const capa of ['ornamento','esculturas'])modelo.capas[capa].visible=$('#'+capa).checked;
 $('#fecha').textContent=anio;
 document.querySelectorAll('[data-anio]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.anio)===anio)));
 history.replaceState(null,'',`?anio=${anio}`);if(mismaEpoca)dibujar();else vista('perspectiva');
 window.estudioArco={...modelo,render,escena,camara,vista};
}
for(const anio of ANIOS_ARCO){const b=document.createElement('button');b.dataset.anio=anio;b.textContent=anio;b.onclick=()=>cambiar(anio);$('#epocas').append(b);}
const vistas={perspectiva:[30,17,48],frente:[0,0,58],planta:[0,68,.01],patio:[0,0,-58],portada:[10,5,20]};
function vista(id){
 const objetivo=id==='portada'?new THREE.Vector3(0,20.5,0):new THREE.Vector3(0,11,0);
 camara.position.copy(objetivo).add(new THREE.Vector3(...vistas[id]));control.target.copy(objetivo);control.update();dibujar();
}
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>vista(b.dataset.vista));
for(const capa of ['ornamento','esculturas'])$('#'+capa).onchange=e=>{modelo.capas[capa].visible=e.target.checked;dibujar();};
$('#exportar').onclick=async()=>{const b=$('#exportar'),{arco,anio}=modelo;b.disabled=true;try{const data=await new GLTFExporter().parseAsync(arco,{binary:true,onlyVisible:true});const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));const a=document.createElement('a');a.href=url;a.download=`arco-federacion-${anio}.glb`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){b.textContent='Error al exportar; vuelve a intentar';console.error(e);}finally{b.disabled=false;}};
function ajustar(){const {width,height}=contenedor.getBoundingClientRect();render.setSize(width,height);camara.aspect=width/height;camara.zoom=Math.min(1,camara.aspect/1.05);camara.updateProjectionMatrix();dibujar();}
new ResizeObserver(ajustar).observe(contenedor);
const pedido=Number(new URLSearchParams(location.search).get('anio'));cambiar(ANIOS_ARCO.includes(pedido)?pedido:1936);vista('perspectiva');ajustar();
