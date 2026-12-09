import {chromium} from 'playwright';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=new URL('../entregables/plaza-venezolano',import.meta.url).pathname;await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:1500,height:1000},deviceScaleFactor:1});const errores=[];page.on('pageerror',e=>errores.push(e.message));
 const informe=[];
 for(const anio of [1772,1843,1889,1911,1936,1946]){
  await page.goto(`${process.env.VISOR_URL||'http://localhost:5187'}/plaza-venezolano.html?anio=${anio}`);await page.waitForFunction(()=>window.estudioPlaza?.plaza);
  await page.screenshot({path:`${dir}/${anio}-perspectiva.png`});
  const stats=await page.evaluate(()=>{const e=window.estudioPlaza;return {anio:e.etapa.anio,triangulos:e.render.info.render.triangles,llamadas:e.render.info.render.calls};});assert.equal(stats.anio,anio);informe.push(stats);
  await page.getByRole('button',{name:'Planta',exact:true}).click();await page.screenshot({path:`${dir}/${anio}-planta.png`});
  const download=page.waitForEvent('download');await page.locator('#exportar').click();await (await download).saveAs(`${dir}/plaza-venezolano-${anio}.glb`);
  const glb=await readFile(`${dir}/plaza-venezolano-${anio}.glb`);assert.equal(glb.toString('ascii',0,4),'glTF');assert.equal(glb.readUInt32LE(8),glb.length);
  if(anio===1911){await page.getByRole('button',{name:'Monumento',exact:true}).click();await page.screenshot({path:`${dir}/monumento.png`});}
  await page.selectOption('#detalle','ciudad');await page.waitForFunction(()=>window.estudioPlaza.plaza.userData.nivelDetalle==='ciudad');
  stats.ciudad=await page.evaluate(()=>{let triangulos=0,mallas=0;window.estudioPlaza.plaza.traverse(o=>{if(o.isMesh){mallas++;triangulos+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {triangulos,mallas};});
 }
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:`${dir}/movil.png`,fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.deepEqual(errores,[]);await writeFile(`${dir}/validacion.json`,JSON.stringify({errores,informe},null,2));console.log(JSON.stringify(informe));
} finally {await browser.close();}
