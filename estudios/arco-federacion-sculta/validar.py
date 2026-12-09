"""Regenera y mide CLI completa, incluyendo arranque npm, exportación y render."""
from pathlib import Path
import subprocess,time,json,re,struct
root=Path(__file__).resolve().parents[2]
out=root/'entregables/arco-federacion-sculta'
subprocess.run(['python3',str(Path(__file__).with_name('generar.py'))],check=True)
cmd=['npx','-y','sculta-3d@0.4.6','eval','--strict','--scene','--size','1200','--out',str(out/'arco.glb'),'--render',str(out/'cuatro-vistas.png'),'--draw',str(out/'plano.svg'),str(Path(__file__).with_name('arco.sculta'))]
t=time.perf_counter();r=subprocess.run(cmd,text=True,capture_output=True);elapsed=time.perf_counter()-t
(out/'validacion.txt').write_text(r.stdout+r.stderr)
if r.returncode:print(r.stdout+r.stderr);raise SystemExit(r.returncode)
parts=re.findall(r'^- .*WT=(\w+) NM=(\d+) B=(\d+)',r.stdout,re.M)
assert parts and all(x==('ok','0','0') for x in parts)
b=(out/'arco.glb').read_bytes();assert b[:4]==b'glTF' and struct.unpack_from('<I',b,8)[0]==len(b)
n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);triangles=sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives'])
for view in ['front','iso']:
 r2=subprocess.run(['npx','-y','sculta-3d@0.4.6','render','--scene','--size','1400','--view',view,'--out',str(out/(view+'.png')),str(Path(__file__).with_name('arco.sculta'))],capture_output=True,text=True)
 if r2.returncode:print(r2.stdout+r2.stderr);raise SystemExit(r2.returncode)
report={'version':'0.4.6 WASM','piezas':len(parts),'triangulos_glb':triangles,'bytes_glb':len(b),'evaluacion_motor_ms':float(re.search(r'OK \[([\d.]+)ms\]',r.stdout)[1]),'cli_exportacion_y_cuatro_vistas_segundos':round(elapsed,3),'strict':'WT=ok NM=0 B=0 en todas las piezas','unidades':'m','eje_glb':'Y arriba'}
(out/'validacion.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
