import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {ESTUDIOS} from '../src/catalogo-estudios.js';
const base=process.env.VISOR_URL||'http://localhost:5184/';
const salida='docs/capturas/catalogo';await mkdir(salida,{recursive:true});
const navegador=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const pagina=await navegador.newPage({viewport:{width:1440,height:950}}),errores=[],resultados=[];
 pagina.setDefaultTimeout(90000);pagina.on('pageerror',e=>errores.push(e.message));
 await pagina.goto(base);await pagina.waitForSelector('.tarjeta');assert.equal(await pagina.locator('.tarjeta').count(),ESTUDIOS.length);
 await pagina.screenshot({path:`${salida}/portada.png`,fullPage:true,timeout:90000});
 await pagina.locator('#buscar').fill('congreso');assert.equal(await pagina.locator('.tarjeta:visible').count(),1);
 await pagina.locator('.tarjeta:visible').click();await pagina.waitForFunction(()=>window.estudioCapitolio?.edificio);assert.equal(await pagina.evaluate(()=>window.estudioCapitolio.etapa.anio),1911);
 await pagina.screenshot({path:`${salida}/congreso.png`,timeout:90000});
 for(const e of ESTUDIOS){
  // Volver a portada y hacer clic real detecta overlays y pointer-events rotos.
  await pagina.goto(base);await pagina.locator(`[data-estudio="${e.id}"]`).click();
  await pagina.waitForFunction(()=>Object.keys(window).some(k=>/^estudio/.test(k)&&window[k]?.render));
  const r=await pagina.evaluate(()=>{const key=Object.keys(window).find(k=>/^estudio/.test(k)&&window[k]?.render);const e=window[key];const o=e.edificio||e.palacio||e.plaza||e.manzana||e.grupo;let mallas=0;(o||e.escena).traverse(x=>{if(x.isMesh)mallas++;});const c=document.querySelector('canvas');return {key,mallas,triangulos:e.render.info.render.triangles,ancho:c.width,alto:c.height,ausente:document.querySelector('#ausencia')?!document.querySelector('#ausencia').hidden:false};});
  assert.ok(r.mallas>0&&r.triangulos>0&&r.ancho>0&&r.alto>0,e.id);assert.equal(r.ausente,false,e.id);
  if(e.id==='rotunda'||e.id==='cementerio-sur')await pagina.screenshot({path:`${salida}/${e.id}.png`,timeout:90000});
  resultados.push({id:e.id,url:pagina.url(),...r});console.log('OK',e.id);
  await pagina.getByRole('link',{name:/Estudios de Caracas|Todos los estudios|Volver/}).first().click();await pagina.waitForSelector('.tarjeta');
 }
 await pagina.goto(base);await pagina.setViewportSize({width:390,height:844});await pagina.waitForSelector('.tarjeta');assert.equal(await pagina.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await pagina.screenshot({path:`${salida}/movil.png`,fullPage:true,timeout:90000});
 await pagina.locator('#buscar').fill('rotunda');await pagina.locator('.tarjeta:visible').click();await pagina.waitForFunction(()=>window.estudioPrioridades?.etapa?.id==='rotunda');assert.equal(await pagina.locator('#ausencia').isVisible(),false);
 assert.deepEqual(errores,[]);await writeFile(`${salida}/validacion.json`,JSON.stringify({errores,resultados},null,2));console.log(`${resultados.length} accesos con modelo, regreso y búsqueda móvil verificados`);
}finally{await navegador.close();}
