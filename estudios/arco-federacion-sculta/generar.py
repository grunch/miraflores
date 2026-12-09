"""Genera una receta Sculta reproducible; dimensiones interpretativas en metros."""
from pathlib import Path
p=Path(__file__).with_name('arco.sculta')
s=['units("m")']
def part(n,g,c=(.84,.79,.66)):
 s.append(f'{n} = {g} | mat("{n}", color=({c[0]},{c[1]},{c[2]}), roughness=0.88)')
def box(n,w,d,h,x,y,z,c=(.84,.79,.66)):
 part(n,f'box({w},{d},{h}, at=({x},{y},{z}))',c)
# Un solo cuerpo portante con un paso abierto hasta el suelo.
part('mamposteria','box(16,4,15.6,z0=0) | cut(cyl(4.1,6,axis=y,at=(0,0,8.5),segs=64)) | cut(box(8.2,6,8.6,z0=-0.05))')
for sign in [-1,1]:
 x=sign*6.05; tag='izq' if sign<0 else 'der'
 box('zocalo_'+tag,4.2,4.5,.65,x,0,.325,(.36,.39,.38))
 box('base_'+tag,4.1,4.35,.25,x,0,.78)
 # Almohadillas: juntas reales entre piezas, adheridas al cuerpo.
 for row in range(11):
  for col in range(2):
   xx=x+(col-.5)*1.91
   box(f'sillar_{tag}_{row}_{col}',1.87,4.12,.62,xx,0,1.25+row*.665)
 for i,(w,d,h,z) in enumerate([(4.35,4.5,.20,8.35),(4.65,4.85,.25,8.58),(4.45,4.65,.18,8.8)]):box(f'imposta_{tag}_{i}',w,d,h,x,0,z)
 # Pilastras superiores y paneles en ambas caras.
 for face in [-1,1]:
  y=face*2.12; f='frente' if face<0 else 'dorso'
  box(f'pilastra_{tag}_{f}',3.0,.25,5.3,x,y,11.65)
  box(f'panel_{tag}_{f}',2.55,.15,3.65,x,face*2.29,11.55,(.77,.72,.61))
  part(f'escudo_{tag}_{f}',f'extrude2d([(-.8,1.1),(.8,1.1),(.8,-.65),(0,-1.15),(-.8,-.65)],0,.16) | rot(90,0,0) | move({x},{face*2.48},11.25)',(.89,.85,.75))
  # Trofeos geométricos que sugieren haces de banderas.
  for k in range(5):
   part(f'asta_{tag}_{f}_{k}',f'cyl(.045,2.6,segs=8) | rot(0,{(k-2)*12},0) | move({x+(k-2)*.22},{face*2.4},13.0)')
 # Pedestales y figuras alegóricas simplificadas.
 box(f'pedestal_{tag}',2.25,1.1,1.9,x,-2.55,1.55)
 box(f'mensula_{tag}',2.55,1.4,.25,x,-2.55,2.60)
 part(f'ropaje_{tag}',f'cone(.65,.32,2.05) | scale(1,.6,1) | move({x},-2.7,3.75)')
 part(f'torso_{tag}',f'sphere(.48,segs=16) | scale(.8,.65,1.25) | move({x},-2.7,4.83)')
 part(f'cabeza_{tag}',f'sphere(.28,segs=16) | scale(.85,.85,1.2) | move({x},-2.7,5.55)')
 part(f'brazo_{tag}',f'tube([({x-.25},-2.7,5.05),({x-.7},-2.75,5.6),({x-.9},-2.7,6.05)],r=.12)')
# Dovelas individualizadas sobre el arco.
import math
for face in [-1,1]:
 for i in range(21):
  a=i*math.pi/21+.007;b=(i+1)*math.pi/21-.007
  poly=[(r*math.cos(t),8.5+r*math.sin(t)) for r,t in [(4.12,a),(4.95,a),(4.95,b),(4.12,b)]]
  part(f'dovela_{face+1}_{i}',f'extrude2d({poly},0,.20) | rot(90,0,0) | move(0,{face*2.14},0)')
# Entablamento escalonado y ático.
for n,w,d,h,z in [('arquitrabe',16.3,4.35,.24,14.3),('friso',16.2,4.15,.85,14.85),('cornisa_baja',16.7,4.65,.22,15.4),('cornisa_vuelo',17,5,.28,15.65),('atico',16.1,4.05,2.65,17.1),('moldura_alta',16.55,4.5,.18,18.5),('corona',17,4.85,.28,18.75)]:box(n,w,d,h,0,0,z)
for x in [-6.05,6.05]:
 box('resalto_'+str(x).replace('-','m').replace('.','_'),3.1,.3,2.2,x,-2.15,17.15)
for i in range(29):box(f'denticulo_{i}',.24,.3,.28,-7.7+i*.55,-2.30,15.2)
part('inscripcion','text3d("FEDERACION",height=.59,depth=.10) | rot(90,0,0) | align(x,center,0) | move(0,-2.18,14.55)',(.59,.55,.46))
part('escudo_superior','sphere(1,segs=24) | scale(.72,.18,.95) | move(0,-2.2,17.15)',(.9,.85,.71))
for side in [-1,1]:
 for i in range(8):
  x=side*(.6+i*.3);z=16.35+.10*i+.013*i*i
  part(f'laurel_{side+1}_{i}',f'sphere(.22,segs=10) | scale(1.5,.38,.6) | rot(0,{-side*35},0) | move({x},-2.28,{z})')
box('plinto_grupo',6.4,2.2,.3,0,0,19.03)
part('figura_central_ropa','cone(.7,.36,2.0) | scale(1,.65,1) | move(0,0,20.1)')
part('figura_central_torso','sphere(.5,segs=20) | scale(.85,.65,1.2) | move(0,0,21.2)')
part('figura_central_cabeza','sphere(.29,segs=16) | scale(.9,.9,1.2) | move(0,0,21.94)')
part('estandarte','cyl(.055,3.3,segs=12,at=(-.92,0,21))')
part('bandera','extrude2d([(-.9,22.5),(-.4,22.15),(-.7,21.5),(-.95,21.7)],-.08,.08) | rot(90,0,0)')
for side in [-1,1]:
 part(f'figura_reclinada_{side+1}',f'sphere(.6,segs=16) | scale(1.8,.65,.6) | move({side*1.9},0,19.55)')
 part(f'busto_reclinado_{side+1}',f'sphere(.45,segs=16) | scale(.8,.65,1.3) | move({side*1.35},0,20.05)')
 part(f'cabeza_reclinada_{side+1}',f'sphere(.26,segs=16) | move({side*1.3},0,20.8)')
# Relieves alados de las enjutas y pliegues esquemáticos de las túnicas.
for side in [-1,1]:
 part(f'relieve_cuerpo_{side+1}',f'sphere(.55,segs=16) | scale(.65,.25,1.7) | rot(0,{side*25},0) | move({side*3.65},-2.26,13.25)')
 part(f'relieve_cabeza_{side+1}',f'sphere(.24,segs=16) | scale(1,.65,1.1) | move({side*3.35},-2.35,14.0)')
 for j in range(5):
  part(f'pluma_{side+1}_{j}',f'tube([({side*3.8},-2.3,13.6),({side*(4.2+j*.12)},-2.3,{14.0-j*.16}),({side*(4.85+j*.05)},-2.3,{13.8-j*.21})],r=.07)')
 for j in range(4):
  part(f'pliegue_{side+1}_{j}',f'tube([({side*6.05+(j-1.5)*.16},-2.98,4.5),({side*6.05+(j-1.5)*.24},-3.03,3.3),({side*6.05+(j-1.5)*.3},-2.99,2.8)],r=.045)')
p.write_text('\n'.join(s)+'\n')
print(f'{len(s)-1} piezas; {p}')
