"""A celestial spindle: carved crystal inside three interlocked armillary rings.
Original mesh, directional illumination, orthographic depth and ordered dithering.
Runs offline only. The browser receives one static, cacheable SVG path.
"""
from math import sin,cos,pi,sqrt,floor,ceil
from pathlib import Path
W,H=360,400
zbuf=[-1e9]*(W*H);tone=[1.]*(W*H)
def project(p):
 x,y,z=p
 x,z=x*cos(-.48)+z*sin(-.48),-x*sin(-.48)+z*cos(-.48)
 y,z=y*cos(.35)-z*sin(.35),y*sin(.35)+z*cos(.35)
 x,y=x*cos(-.18)-y*sin(-.18),x*sin(-.18)+y*cos(-.18)
 return W/2+x*122,H/2-y*122,z*122
def tri(aa,bb,cc,material=.8):
 a,b,c=map(project,(aa,bb,cc));ax,ay,az=a;bx,by,bz=b;cx,cy,cz=c
 den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
 if abs(den)<1e-6:return
 u=(bx-ax,by-ay,bz-az);v=(cx-ax,cy-ay,cz-az)
 nx,ny,nz=u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]
 length=sqrt(nx*nx+ny*ny+nz*nz)
 if nz<0:nx,ny,nz=-nx,-ny,-nz
 light=.10+material*max(0,(-.48*nx-.64*ny+.60*nz)/length)
 ink=max(.10,min(.94,1-light))
 for y in range(max(0,floor(min(ay,by,cy))),min(H,ceil(max(ay,by,cy)))):
  for x in range(max(0,floor(min(ax,bx,cx))),min(W,ceil(max(ax,bx,cx)))):
   p=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/den
   q=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/den;r=1-p-q
   if min(p,q,r)<0:continue
   z=p*az+q*bz+r*cz;i=y*W+x
   if z>zbuf[i]:zbuf[i]=z;tone[i]=ink
def quad(a,b,c,d,material=.8):tri(a,b,c,material);tri(a,c,d,material)
def rotate(p,angles):
 x,y,z=p;ax,ay,az=angles
 y,z=y*cos(ax)-z*sin(ax),y*sin(ax)+z*cos(ax)
 x,z=x*cos(ay)+z*sin(ay),-x*sin(ay)+z*cos(ay)
 return x*cos(az)-y*sin(az),x*sin(az)+y*cos(az),z
def ring(radius,angles,width=.046,segments=96,teeth=False):
 # A square-beveled band rather than a thin orbital line.
 for i in range(segments):
  def cross(k):
   u=2*pi*k/segments
   r=radius+(0.045 if teeth and k%8==0 else 0)
   return [rotate(((r+v)*cos(u),(r+v)*sin(u),z),angles) for v,z in [(-width,-width),(-width,width),(width,width),(width,-width)]]
  a,b=cross(i),cross(i+1)
  for j in range(4):quad(a[j],b[j],b[(j+1)%4],a[(j+1)%4],.88)
def crystal(cx,cy,cz,radius,height,rotation=0):
 n=8;points=[(cx+radius*cos(i*2*pi/n+rotation),cy,cz+radius*sin(i*2*pi/n+rotation)) for i in range(n)]
 top=(cx,cy+height,cz);bottom=(cx,cy-height,cz)
 for i in range(n):tri(points[i],points[(i+1)%n],top,.92);tri(points[(i+1)%n],points[i],bottom,.72)
def collar(y,radius,height):
 n=24
 for i in range(n):
  a=2*pi*i/n;b=2*pi*(i+1)/n
  quad((radius*cos(a),y-height,radius*sin(a)),(radius*cos(b),y-height,radius*sin(b)),(radius*cos(b),y+height,radius*sin(b)),(radius*cos(a),y+height,radius*sin(a)),.82)
# The core is intentionally stretched and carved, with mirrored terminal points.
crystal(0,0,0,.31,1.43,pi/8)
collar(0,.38,.08);collar(.67,.20,.034);collar(-.67,.20,.034)
ring(1.15,(.36,.70,.16),.037,96,True)
ring(1.02,(-.50,-.70,-.12),.044,96)
ring(.88,(1.23,.10,.4),.035,96)
# Four spear-shaped satellites form the cardinal points of the outer mechanism.
for angle in [0,pi/2,pi,3*pi/2]:
 x,y,z=rotate((1.15*cos(angle),1.15*sin(angle),0),(.36,.70,.16))
 crystal(x,y,z,.065,.18,pi/8)
# Engraved steps around each terminal make the silhouette specific to this relic.
for sign in [-1,1]:
 for j in range(3):collar(sign*(.88+j*.095),.125-j*.025,.018)
 for i in range(4):
  a=pi/4+i*pi/2
  crystal(.27*cos(a),sign*.75,.27*sin(a),.085,.33,a)
bayer=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
paths=[]
for y in range(H):
 x=0
 def ink(x):
  i=y*W+x
  return zbuf[i]>-1e8 and tone[i]>(bayer[y%4][x%4]+.5)/16
 while x<W:
  if not ink(x):x+=1;continue
  start=x
  while x<W and ink(x):x+=1
  paths.append(f'M{start} {y+.5:g}h{x-start}')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" fill="none" stroke="#333338" stroke-width="1" shape-rendering="crispEdges"><path d="{"".join(paths)}"/></svg>'
Path('public/artwork/celestial-spindle.svg').write_text(svg)
import gzip
print('Celestial spindle:',len(svg),'bytes;',len(gzip.compress(svg.encode())),'gzip')
