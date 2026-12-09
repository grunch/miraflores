"""Compila receta literal + CSG/texto del GLB a JS; sin WASM en producción.
Primitivas y transformaciones se conservan como parámetros. Solo los resultados
CSG y letras se guardan como mallas, evitando duplicar 231 geometrías.
"""
from pathlib import Path
import ast,json,struct,hashlib
root=Path(__file__).resolve().parents[2];b=(root/'entregables/arco-federacion-sculta/arco.glb').read_bytes()
n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);binary=b[28+n:]
def read(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];size={'VEC3':3,'SCALAR':1}[a['type']];fmt={5126:'f',5123:'H',5125:'I'}[a['componentType']]
 return struct.unpack_from('<'+fmt*(a['count']*size),binary,v.get('byteOffset',0)+a.get('byteOffset',0))
special={}
for node in g['nodes']:
 if node['name'] not in ['mamposteria','inscripcion']:continue
 p=g['meshes'][node['mesh']]['primitives'][0];raw=read(p['attributes']['POSITION']);idx=read(p['indices']);seen={};verts=[];indices=[]
 for i in idx:
  v=tuple(round(x,5) for x in raw[i*3:i*3+3])
  if v not in seen:seen[v]=len(verts)//3;verts.extend(v)
  indices.append(seen[v])
 special[node['name']]=[verts,indices,g['materials'][p['material']]['pbrMetallicRoughness']['baseColorFactor'][:3]]
def value(n):return n.id if isinstance(n,ast.Name) else ast.literal_eval(n)
parts=[]
for line in (Path(__file__).with_name('arco.sculta')).read_text().splitlines():
 if ' = ' not in line:continue
 name,expr=line.split(' = ',1)
 if name in special:continue
 ops=[]
 for piece in expr.split(' | '):
  n=ast.parse(piece,mode='eval').body
  assert isinstance(n,ast.Call) and isinstance(n.func,ast.Name)
  ops.append([n.func.id,[value(a) for a in n.args],{k.arg:value(k.value) for k in n.keywords}])
 parts.append([name,ops])
s='// Generado por estudios/arco-federacion-sculta/compilar.py. Sculta 0.4.6.\n'
s+='// Parámetros Z-up; las dos mallas evaluadas del GLB están en Y-up.\n'
s+='export const PIEZAS = '+json.dumps(parts,separators=(',',':'))+';\n'
s+='export const ESPECIALES = '+json.dumps(special,separators=(',',':'))+';\n'
s+='export const HUELLA_SCULTA = "'+hashlib.sha256(b).hexdigest()+'";\n'
(root/'src/arco-federacion-malla.js').write_text(s)
import gzip
print(len(parts)+len(special),'piezas,',len(s),'bytes JS,',len(gzip.compress(s.encode())),'gzip')
