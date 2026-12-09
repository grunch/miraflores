import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Vector3} from 'three';
import {crearArcoFederacion,ANIOS_ARCO} from '../src/arco-federacion.js';
test('el modelo Sculta conserva sus 231 piezas y sus dimensiones en las tres épocas posteriores a 1895',()=>{
 for(const anio of ANIOS_ARCO){
  const {arco,capas}=crearArcoFederacion({anio});let piezas=0,triangulos=0;
  arco.traverse(o=>{if(o.isMesh){piezas++;triangulos+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite));}});
  assert.equal(piezas,231);assert.ok(triangulos>=15000&&triangulos<25000);
  const size=new Box3().setFromObject(arco).getSize(new Vector3());assert.ok(Math.abs(size.x-17)<.001);assert.ok(size.y>22&&size.y<23);
  assert.ok(capas.esculturas.children.length>0);assert.ok(capas.ornamento.children.length>0);
 }
 assert.throws(()=>crearArcoFederacion({anio:1889}),RangeError);
});

test('detalle ciudad reduce geometría conservando envolvente y piezas',()=>{
 const estudios=['estudio','ciudad'].map(nivelDetalle=>crearArcoFederacion({nivelDetalle}).arco);
 const cuenta=g=>{let n=0;g.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});return n;};
 assert.ok(cuenta(estudios[1])<cuenta(estudios[0])*.6);
 const cajas=estudios.map(g=>new Box3().setFromObject(g));assert.ok(cajas[0].min.distanceTo(cajas[1].min)<.01);assert.ok(cajas[0].max.distanceTo(cajas[1].max)<.01);
});
