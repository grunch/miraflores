import {ESTUDIOS} from './catalogo-estudios.js';
import './catalogo.css';
const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const host=document.querySelector('#grupos');
const grupos=[...new Set(ESTUDIOS.map(e=>e.grupo))];
for(const [i,grupo] of grupos.entries()){
 const seccion=document.createElement('section');const titulo=document.createElement('h3');titulo.textContent=grupo;titulo.id=`grupo-${i}`;seccion.setAttribute('aria-labelledby',titulo.id);seccion.append(titulo);
 const lista=document.createElement('div');lista.className='tarjetas';
 for(const estudio of ESTUDIOS.filter(e=>e.grupo===grupo)){
  const a=document.createElement('a');a.className='tarjeta';a.href=estudio.url;a.dataset.estudio=estudio.id;a.dataset.buscar=normalizar(`${estudio.nombre} ${estudio.descripcion} ${grupo}`);
  const numero=document.createElement('span');numero.className='numero';numero.textContent=String(ESTUDIOS.indexOf(estudio)+1).padStart(2,'0');
  const h=document.createElement('h4');h.textContent=estudio.nombre;const p=document.createElement('p');p.textContent=estudio.descripcion;
  const abrir=document.createElement('span');abrir.className='abrir';abrir.textContent='Explorar modelo ↗';a.append(numero,h,p,abrir);lista.append(a);
 }
 seccion.append(lista);host.append(seccion);
}
document.querySelector('#total').textContent=ESTUDIOS.length;
const tarjetas=[...document.querySelectorAll('.tarjeta')];
function filtrar(){const consulta=normalizar(document.querySelector('#buscar').value.trim());let visibles=0;for(const a of tarjetas){a.hidden=!a.dataset.buscar.includes(consulta);if(!a.hidden)visibles++;}for(const s of host.children)s.hidden=![...s.querySelectorAll('.tarjeta')].some(a=>!a.hidden);document.querySelector('#resultado').textContent=`${visibles} de ${ESTUDIOS.length} estudios`;document.querySelector('#vacio').hidden=visibles>0;}
document.querySelector('#buscar').addEventListener('input',filtrar);filtrar();
// Los enlaces antiguos a la portada con selección conservan su destino.
const params=new URLSearchParams(location.search);
if(['panteon','miraflores'].includes(params.get('edificio')))location.replace(`palacio-miraflores.html?${params}`);
