import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {ESTUDIOS} from '../src/catalogo-estudios.js';
import {CATALOGO_PATRIMONIO,estadoPatrimonio} from '../src/patrimonio-prioritario-datos.js';
import {CATALOGO_PUENTES,estadoPuente} from '../src/puentes-guaire-datos.js';
test('cada visor y cada elemento de los catálogos tiene un acceso directo válido',()=>{
 const paginas=new Set();assert.equal(new Set(ESTUDIOS.map(e=>e.id)).size,ESTUDIOS.length);
 for(const e of ESTUDIOS){const u=new URL(e.url,'http://localhost');paginas.add(u.pathname.slice(1));assert.ok(existsSync(new URL('..'+u.pathname,import.meta.url)),e.url);}
 for(const f of readdirSync(new URL('../',import.meta.url)).filter(f=>f.endsWith('.html')&&f!=='index.html'))assert.ok(paginas.has(f),`Visor huérfano: ${f}`);
 for(const id of Object.keys(CATALOGO_PATRIMONIO)){const e=ESTUDIOS.find(e=>e.id===id);assert.ok(e);const q=new URL(e.url,'http://localhost').searchParams;assert.equal(q.get('edificio'),id);assert.equal(estadoPatrimonio(id,+q.get('anio')).presente,true);}
 for(const id of Object.keys(CATALOGO_PUENTES)){const e=ESTUDIOS.find(e=>e.id===`puente-${id}`);assert.ok(e);const q=new URL(e.url,'http://localhost').searchParams;assert.ok(estadoPuente(id,+q.get('anio')).modelo);}
});
test('Congreso Nacional y La Rotunda no quedan escondidos tras selectores',()=>{
 assert.match(ESTUDIOS.find(e=>e.id==='capitolio').nombre,/Congreso Nacional/);
 assert.match(ESTUDIOS.find(e=>e.id==='rotunda').url,/edificio=rotunda&anio=1911/);
 const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');assert.match(css,/header a\{pointer-events:auto\}/);
});
