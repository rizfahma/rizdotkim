"""Render a small, deterministic Bayer-dithered Mobius ribbon as SVG paths.
Build-time only: no canvas, animation loop, filters, or client dependency.
"""
from math import sin, cos, pi, sqrt, floor, ceil
from pathlib import Path
W,H=280,200
zbuf=[-1e9]*(W*H)
light=[0.0]*(W*H)
def point(u,v):
    x=(1+.42*v*cos(u/2))*cos(u)
    y=(1+.42*v*cos(u/2))*sin(u)
    z=.42*v*sin(u/2)
    # A deliberate three-quarter print, not a front-facing ring.
    y,z=y*cos(.95)-z*sin(.95),y*sin(.95)+z*cos(.95)
    x,z=x*cos(-.36)+z*sin(-.36),-x*sin(-.36)+z*cos(-.36)
    x,y=x*cos(-.28)-y*sin(-.28),x*sin(-.28)+y*cos(-.28)
    return (W/2+x*86,H/2+y*86,z)
def tri(a,b,c):
    ax,ay,az=a; bx,by,bz=b; cx,cy,cz=c
    den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
    if abs(den)<1e-6:return
    ux,uy,uz=bx-ax,by-ay,(bz-az)*86
    vx,vy,vz=cx-ax,cy-ay,(cz-az)*86
    nx,ny,nz=uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx
    n=sqrt(nx*nx+ny*ny+nz*nz)
    brightness=.15+.78*abs((nx*-.4+ny*-.55+nz*.73)/n)
    for y in range(max(0,floor(min(ay,by,cy))),min(H,ceil(max(ay,by,cy)))):
      for x in range(max(0,floor(min(ax,bx,cx))),min(W,ceil(max(ax,bx,cx)))):
        p=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/den
        q=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/den
        r=1-p-q
        if min(p,q,r)<0:continue
        z=p*az+q*bz+r*cz;i=y*W+x
        if z>zbuf[i]:zbuf[i]=z;light[i]=brightness
for i in range(220):
 for j in range(12):
    u=i*2*pi/220;uu=(i+1)*2*pi/220;v=-1+2*j/12;vv=-1+2*(j+1)/12
    a,b,c,d=point(u,v),point(uu,v),point(uu,vv),point(u,vv)
    tri(a,b,c);tri(a,c,d)
bayer=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
paths=[]
for y in range(H):
 x=0
 while x<W:
    def ink(xx):
      i=y*W+xx
      return zbuf[i]>-1e8 and (1-light[i])>(bayer[y%4][xx%4]+.5)/16
    if not ink(x):x+=1;continue
    start=x
    while x<W and ink(x):x+=1
    paths.append(f'M{start} {y}h{x-start}v1h-{x-start}z')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" fill="#343438"><path d="{"".join(paths)}"/></svg>'
Path('public/artwork').mkdir(exist_ok=True)
Path('public/artwork/mobius.svg').write_text(svg)
print(f'Dithered ribbon: {len(svg):,} bytes uncompressed')
