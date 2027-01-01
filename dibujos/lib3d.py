from figura import *
ROJO=(.60,.012,.035); AZUL=(.012,.09,.50); VERDE=(.012,.24,.07); AMBAR=(.72,.36,.005)
MT={}
def mats():
    NV[0]=0
    MT.update(metal=mat('metal',(.55,.56,.58),.28,1),negro=mat('negro',(.03,.032,.037),.5),acol=mat('acol',(.06,.065,.075),.65),marco=mat('marco',(.16,.17,.19),.45),panel=mat('panel',(.02,.10,.16),.3))
def L(a,b,t): return (1-t)*np.asarray(a,float)+t*np.asarray(b,float)
X1=v3(1,0,0)
def disco(c,d,r,g):
    c=np.array(c,float); d=u(d); cil(c-d*g/2,c+d*g/2,r,MT['negro'],56); cil(c-d*(g/2+.004),c+d*(g/2+.004),r*.55,MT['marco'],40); cil(c-d*(g/2+.01),c+d*(g/2+.01),.03,MT['metal'])
def barra(c,largo=1.9,discos=((.225,.04),(.19,.03)),medio=.66):
    c=np.array(c,float); cil(c-X1*medio,c+X1*medio,.0145,MT['metal'])
    for s in(1,-1):
        cil(c+s*X1*medio,c+s*X1*largo/2,.025,MT['metal']); q=medio+.03
        for r,g in discos: disco(c+s*X1*(q+g/2),X1,r,g); q+=g+.006
def manc(c,d=(1,0,0)):
    c=np.array(c,float); d=u(d); cil(c-d*.07,c+d*.07,.0145,MT['metal'])
    for s in(1,-1): cil(c+s*d*.062,c+s*d*.145,.058,MT['negro'],10); cil(c+s*d*.145,c+s*d*.15,.03,MT['marco'])
def tubo(ps,r=.022,m='marco'):
    for a,b in zip(ps,ps[1:]): cil(a,b,r,MT[m],20)
    for p in ps[1:-1]:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r*1.02,location=(p[0],-p[2],p[1]),segments=20,ring_count=12); bpy.context.object.data.materials.append(MT[m]); bpy.ops.object.shade_smooth()
def cable(*ps): 
    for a,b in zip(ps,ps[1:]): cil(a,b,.0045,MT['negro'],8)
def polea(c,d=(1,0,0),r=.05): c=np.array(c,float); d=u(d); cil(c-d*.018,c+d*.018,r,MT['negro'],40); cil(c-d*.022,c+d*.022,.015,MT['metal'])
def mango(c,d,l=.13): c=np.array(c,float); d=u(d); cil(c-d*l/2,c+d*l/2,.0175,MT['negro'],24)
def pila(c,lat,sube=0,n=11,k=4,alto=1.9):
    """torre de placas: c=(x,z) del centro, lat: eje ancho; las k de arriba suben"""
    c=v3(c[0],0,c[1]); lat=u(lat); R=np.stack([lat,v3(0,1,0),np.cross(lat,v3(0,1,0))],1)
    for s in(1,-1): cil(c+s*lat*.1+v3(0,.06,0),c+s*lat*.1+v3(0,alto,0),.009,MT['metal'],12); caja(c+s*lat*.2+v3(0,alto/2,0),(.05,alto,.07),MT['marco'],.01,R)
    for i in range(n): caja(c+v3(0,.13+i*.05+(sube if i>=n-k else 0),0),(.3,.045,.1),MT['negro'],.006,R)
    caja(c+v3(0,alto,0),(.46,.06,.08),MT['marco'],.01,R); caja(c+v3(0,.03,0),(.5,.06,.3),MT['marco'],.01,R)
def tr(raiz,R0,p): return np.asarray(raiz,float)+R0@(np.array(p,float)-H('root'))
def manos(f): return {s:f(s) for s in(1,-1)}
def inc(a): return giro((1,0,0),a)
def respaldo(raiz,R0,y0=.02,y1=.72,ancho=.3,g=.07):
    """colchoneta pegada a la espalda"""
    caja(tr(raiz,R0,(0,(y0+y1)/2,-.098-g/2)),(ancho,y1-y0,g),MT['acol'],.025,R0)
def asiento(raiz,z0=-.16,z1=.24,ancho=.36,dy=.098,g=.07,a=0):
    R=giro((1,0,0),a); c=np.asarray(raiz,float)+v3(0,-dy-g/2,(z0+z1)/2); caja(c,(ancho,g,z1-z0),MT['acol'],.025,R)
def pies(x=.2,z=.4,y=.073,rx=.35,ry=1.5,rz=2,ang=.2): return manos(lambda s:dict(tobillo=(s*x,y,z),rodilla=(s*rx,ry,rz),pie=(s*ang,0,1)))
NV=[0]
def viga(a,b,w=.06):
    NV[0]+=1; w-=(NV[0]%7)*.0009 # que no coincidan las caras de dos vigas
    a,b=np.array(a,float),np.array(b,float); d=u(b-a); n=v3(0,1,0) if abs(d[1])<.9 else v3(0,0,1); R=marco(d,n); caja((a+b)/2,(np.linalg.norm(b-a)+w*.5,w,w),MT['marco'],.01,R)
EJ={}
def ej(id,prim,sec,color,az,el,ciclo=False,zoom=1,lado=0):
    def d(f): EJ[id]=dict(id=id,f=f,p=prim.split(),s=sec.split(),c=color,az=az,el=el,ciclo=ciclo,zoom=zoom,lado=lado); return f
    return d
