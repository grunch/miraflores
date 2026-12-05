import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const destino = process.argv[2] || 'docs/capturas/capitolio-aereas/despues';
const browser = await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist']});
try {
 const page=await browser.newPage({viewport:{width:1540,height:1040}}), errores=[];
 page.on('pageerror',e=>errores.push(e.message));
 await page.goto('http://localhost:5185/capitolio.html?anio=1958');
 await page.waitForFunction(()=>window.estudioCapitolio?.etapa.anio===1958);
 await mkdir(destino,{recursive:true});
 for(const [vista,pos] of [['planta',[0,235,.01]],['noreste',[110,100,-130]],['noroeste',[-110,100,-130]],['sur',[40,65,150]]]){
  await page.evaluate(pos=>{const {camara,control}=window.estudioCapitolio;camara.position.set(...pos);control.target.set(0,4,0);control.update()},pos);
  await page.screenshot({path:`${destino}/${vista}.png`});
 }
 if(await page.locator('#acabado-cubierta').count()){
  await page.selectOption('#acabado-cubierta','roja');
  assert.equal(await page.evaluate(()=>window.estudioCapitolio.edificio.userData.cubiertaModerna),'roja');
  await page.click('[data-vista="perspectiva"]');
  await page.screenshot({path:`${destino}/cubiertas-rojas.png`});
  for(const anio of [1772,1843,1889,1911,1936,1958]){
   await page.click(`[data-anio="${anio}"]`);
   assert.equal(await page.evaluate(()=>window.estudioCapitolio.etapa.anio),anio);
  }
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth);
  await page.screenshot({path:`${destino}/movil.png`});
 }
 assert.deepEqual(errores,[]);
 console.log('Vistas aéreas, planta y opciones disponibles sin errores.');
}finally{await browser.close()}
