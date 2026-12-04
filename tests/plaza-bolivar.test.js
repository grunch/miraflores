import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from 'three';
import {crearPlazaBolivar,ANIOS_PLAZA} from '../src/plaza-bolivar.js';
for(const anio of ANIOS_PLAZA)for(const nivelDetalle of ['estudio','ciudad'])test(`Plaza ${anio} / ${nivelDetalle}`,()=>{
 const {plaza,capas,etapa}=crearPlazaBolivar({anio,nivelDetalle});
 assert.equal(capas.monumento.children.length>0,anio>=1889);
 assert.equal(capas.mercado.children.length>0,anio<=1843);
 assert.equal(capas.jardines.children.length>0,anio>=1889);
 assert.equal(etapa.damero,anio>=1911);
 const bounds=new Box3().setFromObject(plaza);assert.ok(bounds.min.y>=-.701);assert.ok(bounds.max.y<16);assert.ok(bounds.max.x<45);assert.ok(bounds.min.x> -45);
 let meshes=0;plaza.traverse(o=>{if(!o.isMesh)return;meshes++;for(const v of o.geometry.attributes.position.array)assert.ok(Number.isFinite(v));o.geometry.dispose();o.material.dispose();});assert.ok(meshes<100,`draw calls: ${meshes}`);
});
test('rechaza épocas y niveles no documentados',()=>{assert.throws(()=>crearPlazaBolivar({anio:1578}),RangeError);assert.throws(()=>crearPlazaBolivar({nivelDetalle:'otro'}),RangeError);});
