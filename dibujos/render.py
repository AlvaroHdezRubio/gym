import sys,importlib,argparse,time,os
p=argparse.ArgumentParser(); p.add_argument('ids'); p.add_argument('--fr',default=''); p.add_argument('--prev',action='store_true'); p.add_argument('--out',default='o'); p.add_argument('--az',type=float); a=p.parse_args()
from lib3d import *
for m in('push3d','pull3d','pierna3d','resto3d'):
    if os.path.exists(m+'.py'): importlib.import_module(m)
from mathutils import Vector
NF=12
def fase(e,n): return n/NF if e['ciclo'] else (1-math.cos(math.pi*n/(NF-1)))/2
def dirc(az,el): z,l=math.radians(az),math.radians(el); return v3(math.sin(z)*math.cos(l),math.sin(l),math.cos(z)*math.cos(l))
ORD=open('orden.txt').read().split() # alterna hombre y mujer
def monta(e,t):
    sexo(ORD.index(e['id'])%2==1)
    limpia(); mats(); V,P,R=e['f'](t); figura(V,e['p'],e['s'],e['c'],e['lado']); ojos(P,R)
def encuadre(e,d):
    right=u(np.cross(v3(0,1,0),d)); up=np.cross(d,right); lo=np.full(2,9.); hi=-lo
    for t in((0,.25,.5,.75) if e['ciclo'] else (0,.5,1)):
        monta(e,t); bpy.context.view_layer.update()
        for o in bpy.context.scene.objects:
            if o.type!='MESH': continue
            q=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',q); q=q.reshape(-1,3); M4=np.array(o.matrix_world); q=q@M4[:3,:3].T+M4[:3,3]; q=np.stack([q[:,0],q[:,2],-q[:,1]],1)
            pr=np.stack([q@right,q@up],1); lo=np.minimum(lo,pr.min(0)); hi=np.maximum(hi,pr.max(0))
    c=(lo+hi)/2; return right*c[0]+up*c[1],max(hi-lo)*1.07/e['zoom']
for i in a.ids.split(','):
    try:
        e=EJ[i]; az=e['az'] if a.az is None else a.az; d=dirc(az,e['el']); ca,es=encuadre(e,d)
        for n in ([0,11] if not e['ciclo'] else [0,6]) if a.prev and not a.fr else [int(x) for x in a.fr.split(',')] if a.fr else range(NF):
            fo=f"{a.out}/{i}_{n:02d}.png"
            if not a.prev and os.path.exists(fo): continue
            monta(e,fase(e,n))
            if not a.prev:
                o=malla('suelo',[(-30,0,-30),(30,0,-30),(30,0,30),(-30,0,30)],[[0,3,2,1]],smooth=False); o.is_shadow_catcher=True
            mundo((1,1,1),.55); cx=d*4; c0=ca*[1,0,1]; B_=lambda q:(q[0]+c0[0],-(q[2]+c0[2]))
            q=giro((0,1,0),-38)@(cx*[1,0,1]); q=u(q)*4; luz((*B_(q),4.2),(c0[0],-c0[2],.8),190,2.2); q=u(giro((0,1,0),65)@(cx*[1,0,1]))*4; luz((*B_(q),2.4),(c0[0],-c0[2],.9),60,2.5); q=-u(cx*[1,0,1])*4; luz((*B_(q),3.5),(c0[0],-c0[2],1),110,1.5)
            cp=ca+d*8; camara((cp[0],-cp[2],cp[1]),(ca[0],-ca[2],ca[1]),es)
            s=ajustes(*((300,300,4) if a.prev else (480,480,10))); s.render.film_transparent=True; s.render.threads_mode='FIXED'; s.render.threads=1
            s.render.filepath=os.path.abspath(fo); bpy.ops.render.render(write_still=True)
    except Exception as x:
        import traceback; print('FALLO',i); traceback.print_exc(limit=-2)
