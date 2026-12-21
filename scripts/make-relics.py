"""Desenha os tesouros em uma grade de 32 pixels e grava SVGs sem dependências."""
from pathlib import Path
from itertools import groupby

OUT = Path(__file__).resolve().parents[1] / 'public/assets/relics'
gold = '673522 ad5828 e49337 ffce67 fff4b4'.split()
steel = '29243b 504964 898ba4 c0d4dd f3ffff'.split()
ruby = '5b1331 ab1636 f2333e ff8754 fff5a2'.split()
jade = '114650 137575 20c694 94f671 eeffae'.split()
ice = '252971 3956b4 329be4 60efff f2ffff'.split()
violet = '431865 7135a4 ad59e6 f99afa ffeaff'.split()
ink = '100c1c'
grid = {}
def rect(c,x,y,w=1,h=1):
    for i in range(x,x+w):
        for j in range(y,y+h):
            grid[i,j]=c

def poly(c,*pts):
    for y in range(32):
        xs=[]
        for (a,b),(u,v) in zip(pts,pts[1:]+pts[:1]):
            if min(b,v)<=y<max(b,v):
                xs.append(round(a+(u-a)*(y+.5-b)/(v-b)))
        xs.sort()
        for l,r in zip(xs[::2],xs[1::2]):
            rect(c,l,y,r-l)

def disk(x,y,r,p,inside=0):
    for i in range(-r,r+1):
        for j in range(-r,r+1):
            d=i*i+j*j
            if inside**2<=d<=(r+.35)**2:
                tone=0 if d>(r-.5)**2 else (3 if i+j<0 else 1) if d>(r-1.5)**2 else (4 if i+j<-r else 2 if i+j<2 else 1)
                rect(p[tone],x+i,y+j)

def gem(x,y,r,p):
    for j in range(-r,r+1):
        for i in range(abs(j)-r,r-abs(j)+1):
            k=0 if abs(i)+abs(j)==r else (3 if i<0 else 2) if j<0 else (1 if i<0 else 2)
            rect(p[k],x+i,y+j)
    rect(p[4],x-1,y-1)

def bar(x,y,w,h,p=gold):
    rect(p[0],x,y,w,h)
    rect(p[2],x,y,w-1,h-1)
    rect(p[3],x,y,w-1)
    rect(p[4],x+1,y,min(2,w-1))

def save(name):
    pixels=grid.copy()
    for x,y in grid:
        for i,j in ((1,0),(0,1),(-1,0),(0,-1),(0,2)):
            pixels.setdefault((x+i,y+j),ink)
    paths={}
    for y in range(32):
        x=0
        for c,run in groupby(pixels.get((i,y)) for i in range(32)):
            n=len(list(run))
            if c:
                paths.setdefault(c,[]).append(f'M{x} {y}h{n}v1h-{n}z')
            x+=n
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">']
    for c,runs in paths.items():
        svg.append(f'  <path fill="#{c}" d="{"".join(runs)}"/>')
    (OUT/f'{name}.svg').write_bytes(('\n'.join(svg+['</svg>',''])).encode())
    grid.clear()

# Fogo e carvão
poly(ruby[1],(6,22),(4,13),(10,17),(11,9),(17,1),(17,8),(22,13),(25,9),(27,19),(23,25),(12,28))
poly('fb4b17',(8,22),(7,17),(12,19),(13,11),(16,6),(16,12),(21,17),(25,14),(23,23),(17,27))
poly('ffaf21',(10,23),(15,14),(17,18),(20,13),(21,21),(18,26))
poly('fff3a4',(13,24),(17,18),(18,25))
for x,y in [(5,24),(19,24),(12,26)]:
    bar(x,y,7,3,steel)
    rect(ruby[2],x+2,y,3)
for x,y in [(6,9),(21,4),(26,6)]: rect(gold[3],x,y,1,2)
save('burning-embers')

for i in range(15):
    rect(gold[0],4+i,25-i,4,4)
    rect(gold[3],4+i,25-i,3,2)
    rect(gold[4],4+i,25-i)
for x,y in [(7,25),(11,21),(16,16)]:
    for j in range(4): rect(gold[2],x+j,y+j,3,2)
    rect(gold[4],x+3,y+3,2)
disk(21,10,8,gold,5)
for x,y in [(21,4),(27,10),(15,10),(21,16)]: gem(x,y,2,gold)
gem(21,10,4,ice)
save('key')

disk(16,13,11,violet)
disk(16,13,9,ice)
poly(ink,(7,14),(12,10),(19,9),(25,13),(20,17),(14,18))
poly(ice[4],(8,14),(15,11),(19,11),(24,13),(17,16),(13,16))
disk(16,13,3,violet)
rect(ink,16,11,1,5)
rect('ffffff',14,11,2)
rect('ffffff',10,7,3)
for x,y,w in [(6,21,21),(10,24,13),(7,27,19)]: bar(x,y,w,3)
gem(16,23,3,violet)
save('crystal-ball')

disk(10,11,7,ruby)
disk(21,11,7,ruby)
poly(ruby[1],(3,12),(28,12),(26,18),(16,29),(5,18))
poly(ruby[2],(5,12),(20,12),(16,26),(6,17))
rect(ruby[4],7,7,4,2)
for i in range(6):
    disk(4+i*4,9+i*2,3,steel,2)
    disk(7+i*4,20-i*2,3,steel,2)
disk(16,15,5,gold)
gem(16,15,3,ruby)
save('chained-heart')

disk(16,18,10,steel,6)
for x in [7,22]:
    bar(x,12,4,7)
    rect(gold[4],x,19,3)
gem(16,9,8,gold)
gem(16,9,6,jade)
save('ring')

bar(5,4,22,25,steel)
bar(6,23,20,5,gold)
rect('ffe8ae',8,24,17,2)
rect(ink,5,3,22,21)
rect(violet[0],6,3,20,20)
rect(violet[1],9,4,15,17)
bar(5,3,5,23)
for y in [4,19]:
    bar(4,y,7,3)
    bar(22,y,5,3)
rect(ruby[2],19,24,3,6)
gem(17,13,7,gold)
gem(17,13,5,violet)
rect(gold[4],14,13,7)
rect(gold[4],17,9,1,9)
save('spell-book')

for y in [7,10,13,18,21,24]:
    bar(3,y,26,3,['351725','57303b','934335','cd7142','ffba69'])
bar(5,5,22,3)
for x in [5,23]:
    bar(x,6,4,21)
    for y in [9,22]: rect(ink,x+1,y,2,2)
bar(2,15,28,3)
bar(3,26,26,2)
bar(12,13,8,9)
rect(ink,14,15,4,3)
rect(ink,15,18,2,2)
rect(gold[4],10,15,3)
save('locked-chest')

for name,p,b in [('black-blade',ruby,3),('venom-greatsword',jade,5)]:
    for i in range(9): rect(steel[1],3+i,26-i,3,3)
    for i in range(15):
        x,y=11+i,19-i
        w=min(b,16-i)
        for j in range(-w,w+1):
            c=steel[3] if j==-w else steel[2] if j==w else p[2] if j==0 else steel[0] if j>0 else steel[1]
            rect(c,x+j,y+j,2,1)
    poly(p[3],(22,4),(30,1),(27,9),(25,6))
    for i in range(-6,7):
        rect(gold[0],10+i,20+i,3,3)
        rect(gold[3],10+i,20+i,3)
    gem(11,21,4,gold)
    gem(11,21,3,p)
    gem(4,27,2,gold)
    if b>3:
        for x,y in [(26,16),(22,19),(13,7)]:rect(p[3],x,y,1,3)
    save(name)

for side in (0,1):
    def wing(c,*pts):poly(c,*[(32-x if side else x,y) for x,y in pts])
    wing(gold[1],(11,14),(4,9),(2,1),(7,6),(15,8))
    wing(gold[3],(3,3),(6,8),(13,10),(6,6))
    wing(ruby[0],(16,6),(8,10),(2,9),(6,15),(2,18),(9,21),(12,28),(16,29))
    wing(ruby[2],(16,7),(9,10),(5,12),(11,14),(8,18),(13,22),(16,27))
    wing(ink,(6,12),(15,16),(14,20),(9,17))
    wing(gold[4],(8,14),(14,16),(13,18))
    wing(gold[3],(5,18),(10,19),(11,24))
    wing(steel[4],(11,24),(14,25),(13,29))
gem(16,10,5,gold)
gem(16,10,3,ruby)
bar(12,21,8,4,ruby)
rect(ink,13,22,2)
rect(ink,17,22,2)
save('dragon-head')

poly(gold[1],(3,7),(10,14),(16,3),(22,14),(29,7),(26,25),(6,25))
poly(gold[3],(4,9),(11,16),(16,5),(21,16),(28,9),(24,21),(8,21))
for x,y in [(4,7),(16,4),(28,7)]:gem(x,y,2,ruby)
bar(5,21,22,5)
for x in [9,23]:gem(x,21,2,ice)
gem(16,18,6,gold)
gem(16,18,4,ruby)
save('crown')
