import {chromium} from 'playwright';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=new URL('../entregables/arco-federacion-sculta/',import.meta.url).pathname;
await mkdir(dir,{recursive:true});const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1500,height:1000}}),errores=[];page.on('pageerror',e=>errores.push(e.message));
 const base=process.env.VISOR_URL||'http://localhost:5188';
 await page.goto(base);await page.getByRole('link').filter({hasText:'Arco de la Federación'}).click();await page.waitForFunction(()=>window.estudioArco);
 for(const anio of [1911,1936,1946]){
  await page.locator(`[data-anio="${anio}"]`).click();assert.equal(await page.evaluate(()=>window.estudioArco.anio),anio);
 }
 await page.screenshot({path:dir+'visor.png'});
 for(const vista of ['frente','planta','patio','portada']){await page.locator(`[data-vista="${vista}"]`).click();await page.screenshot({path:dir+`visor-${vista}.png`});}
 for(const capa of ['ornamento','esculturas']){await page.locator('#'+capa).uncheck();assert.equal(await page.evaluate(c=>window.estudioArco.capas[c].visible,capa),false);await page.locator('#'+capa).check();}
 const download=page.waitForEvent('download');await page.locator('#exportar').click();await(await download).saveAs(dir+'visor.glb');const glb=await readFile(dir+'visor.glb');assert.equal(glb.toString('ascii',0,4),'glTF');assert.equal(glb.readUInt32LE(8),glb.length);
 await page.locator('[data-vista="perspectiva"]').click();await page.setViewportSize({width:390,height:844});await page.screenshot({path:dir+'visor-movil.png',fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.deepEqual(errores,[]);await writeFile(dir+'visor-validacion.json',JSON.stringify({errores,epocas:[1911,1936,1946],capas:true,exportacion:true,movil:true},null,2));console.log('Visor: catálogo, épocas, cinco vistas, capas, exportación y móvil OK');
}finally{await browser.close();}
