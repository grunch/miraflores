import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
try {
  const page=await browser.newPage();
  const errores=[];page.on('pageerror',e=>errores.push(e.message));
  // Retener la lectura asíncrona hace reproducible el cambio de época durante la exportación.
  await page.addInitScript(()=>{
    const leer=FileReader.prototype.readAsArrayBuffer;
    FileReader.prototype.readAsArrayBuffer=function(blob){
      FileReader.prototype.readAsArrayBuffer=leer;
      window.continuarExportacion=()=>leer.call(this,blob);
    };
  });
  await page.goto(`${process.env.VISOR_URL||'http://localhost:5187'}/plaza-venezolano.html?anio=1889`);
  await page.waitForFunction(()=>window.estudioPlaza?.plaza);
  const camara=()=>page.evaluate(()=>{
    const c=window.estudioPlaza.camara;
    return {posicion:c.position.toArray(),rotacion:c.quaternion.toArray(),zoom:c.zoom};
  });
  await page.getByRole('button',{name:'Planta',exact:true}).click();
  const planta=await camara();
  await page.locator('#estatua1889').check();
  assert.deepEqual(await camara(),planta,'activar estatua conserva cámara');
  await page.selectOption('#detalle','ciudad');
  assert.deepEqual(await camara(),planta,'cambiar detalle conserva cámara');
  await page.locator('[data-anio="1936"]').click();
  assert.notDeepEqual(await camara(),planta,'otra época aplica encuadre por defecto');
  const descarga=page.waitForEvent('download');
  await page.locator('#exportar').click();
  await page.waitForFunction(()=>window.continuarExportacion);
  await page.locator('[data-anio="1946"]').click();
  await page.evaluate(()=>window.continuarExportacion());
  const archivo=await descarga;
  assert.equal(archivo.suggestedFilename(),'plaza-venezolano-1936.glb');
  const glb=await readFile(await archivo.path());
  const json=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  assert.ok(json.nodes.some(n=>n.name==='Plaza El Venezolano 1936'));
  assert.deepEqual(errores,[]);
  console.log('Cámara conservada, cambio de época y exportación concurrente: aprobados');
} finally {await browser.close();}
