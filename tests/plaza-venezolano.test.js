import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {crearPlazaVenezolano,ANIOS_PLAZA} from '../src/plaza-venezolano.js';
import {etapaPlaza} from '../src/plaza-venezolano-datos.js';
import {piezasJaula} from '../src/plaza-venezolano-jaulas.js';
const liberar=p=>{const materiales=new Set();p.traverse(o=>{o.geometry?.dispose();if(o.material)materiales.add(o.material);});materiales.forEach(m=>m.dispose());};
test('seis épocas, sin reloj colonial ni mobiliario de 1967',()=>{
 assert.deepEqual(ANIOS_PLAZA,[1772,1843,1889,1911,1936,1946]);
 assert.equal(etapaPlaza(1772).reloj,false);assert.equal(etapaPlaza(1843).pila,false);
 assert.equal(etapaPlaza(1889).estatua,false);assert.equal(etapaPlaza(1889,{estatua1889:true}).estatua,true);
 assert.equal(etapaPlaza(1911).mercado,false);assert.equal(etapaPlaza(1946).estatua,true);
 assert.throws(()=>etapaPlaza(1967),RangeError);assert.throws(()=>crearPlazaVenezolano({nivelDetalle:'alto'}),RangeError);
});
test('todas las variantes producen geometría finita y conservan las capas por época',()=>{
 for(const anio of ANIOS_PLAZA)for(const nivelDetalle of ['ciudad','estudio']){
  const {plaza,capas,etapa}=crearPlazaVenezolano({anio,nivelDetalle});
  const caja=new Box3().setFromObject(plaza),tam=caja.getSize(new Vector3());
  assert.ok(tam.x>20&&tam.x<120);assert.ok(tam.z>35&&tam.z<90);
  assert.equal(capas.reloj.children.length>0,etapa.reloj);
  assert.equal(capas.mercado.children.length>0,etapa.mercado);
  assert.equal(capas.pila.children.length>0,etapa.pila);
  let triangulos=0;plaza.traverse(o=>{if(!o.isMesh)return;for(const n of o.geometry.attributes.position.array)assert.ok(Number.isFinite(n));triangulos+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
  assert.ok(triangulos<40000,`${anio}: ${triangulos}`);liberar(plaza);
 }
});
test('jaulas con hueco central real, dimensiones estables y detalle acotado',()=>{
 for(const pisos of [1,2,3]){
  const piezas=piezasJaula({pisos});
  // A media altura no hay una caja que cierre el centro como en el modelo anterior.
  assert.ok(!piezas.some(({centro:c,tamano:t})=>[0,.25,0].every((v,i)=>Math.abs(v-c[i])<t[i]/2)));
  for(const {centro:c,tamano:t} of piezas){assert.ok(t.every(n=>n>0));assert.ok(Math.abs(c[0])+t[0]/2<=.250001);assert.ok(Math.abs(c[2])+t[2]/2<=.180001);}
  assert.ok(piezas.length<=60);
 }
 assert.throws(()=>piezasJaula({pisos:4}),RangeError);
});
