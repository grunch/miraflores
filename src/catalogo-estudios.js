import {CATALOGO_PATRIMONIO,ANIOS_PATRIMONIO,estadoPatrimonio} from './patrimonio-prioritario-datos.js';
import {CATALOGO_PUENTES} from './puentes-guaire-datos.js';
// Entradas directas: cada enlace abre una época con geometría, no un solar ausente.
const estudio=(id,nombre,grupo,url,descripcion)=>({id,nombre,grupo,url,descripcion});
export const ESTUDIOS=Object.freeze([
 estudio('miraflores','Palacio de Miraflores','Palacios y edificios','palacio-miraflores.html?edificio=miraflores&anio=1911','Palacio presidencial, patios y galerías · ca. 1911'),
 estudio('panteon','Santísima Trinidad / Panteón Nacional','Iglesias y patrimonio','palacio-miraflores.html?edificio=panteon&anio=1936','Obras, ruinas y reformas de fachada · 1772–1936'),
 estudio('casa-amarilla','Casa Amarilla','Palacios y edificios','casa-amarilla.html?anio=1889','Del cabildo colonial al palacio de gobierno · 1772–1936'),
 estudio('capitolio','Congreso Nacional / Capitolio','Palacios y edificios','capitolio.html?anio=1911','Palacio Federal Legislativo y Convento de las Concepciones · 1772–1958'),
 estudio('arzobispal','Palacio Arzobispal','Palacios y edificios','palacio-arzobispal.html?anio=1889','Fachadas, patios y comparación moderna · 1772–2025'),
 estudio('san-francisco','Iglesia de San Francisco','Iglesias y patrimonio','san-francisco.html?anio=1889','Portada barroca, reforma y ceiba · 1772–1936'),
 estudio('teatro','Teatro Municipal','Palacios y edificios','teatro-municipal.html?anio=1889','Pórtico semicircular y sala histórica · 1881–1936'),
 estudio('arco-federacion','Arco de la Federación','Plazas y ciudad','arco-federacion.html?anio=1936','Arco de El Calvario · estudio Sculta · 1911–1946'),
 estudio('plaza-venezolano','Plaza de San Jacinto / El Venezolano','Plazas y ciudad','plaza-venezolano.html?anio=1936','Reloj de sol, estatua y mercado al aire libre · seis épocas 1772–1946'),
 estudio('plaza-bolivar','Plaza Mayor / Plaza Bolívar','Plazas y ciudad','plaza-bolivar.html?anio=1889','Mercado colonial y jardín con monumento ecuestre · 1772–1936'),
 estudio('el-silencio','Reurbanización El Silencio','Plazas y ciudad','el-silencio.html','Siete bloques de Villanueva y sus plazas · 1945'),
 estudio('manzanas','Generador de manzanas coloniales','Plazas y ciudad','manzana-colonial.html','Casas, patios y solares · geometría configurable'),
 ...Object.entries(CATALOGO_PATRIMONIO).map(([id,f])=>{
  const anio=ANIOS_PATRIMONIO.find(a=>a>=1911&&estadoPatrimonio(id,a).presente===true)??ANIOS_PATRIMONIO.find(a=>estadoPatrimonio(id,a).presente===true);
  return estudio(id,f.nombre,id==='concordia'?'Plazas y ciudad':'Iglesias y patrimonio',`prioridades.html?edificio=${id}&anio=${anio}&detalle=ciudad`,`Estudio por épocas · abre en ${anio}`);
 }),
 ...Object.entries(CATALOGO_PUENTES).map(([id,f])=>estudio(`puente-${id}`,f.nombre,'Puentes del Guaire',`puentes-guaire.html?edificio=${id}&anio=${f.anioVista}&detalle=ciudad`,`Estructura histórica · abre en ${f.anioVista}`)),
]);
