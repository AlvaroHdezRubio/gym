import sys; sys.path.insert(0,'.')
from cuerpo import *
from escena import *
V0,F,B,W=cargar(); OR=orden(B); N=len(V0)
WM={k:(np.array([i for i,_ in v if i<N]),np.array([x for i,x in v if i<N])) for k,v in W.items()}
u=lambda v:np.asarray(v,float)/np.linalg.norm(v)
v3=lambda *a:np.array(a,float)
def marco(d,n):
    d=u(d); n=np.asarray(n,float); n=u(n-d*(n@d)); return np.stack([d,n,np.cross(d,n)],1)
def giro(eje,g):
    e=u(eje); a=math.radians(g); K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def swing(a,b):
    a,b=u(a),u(b); c=np.cross(a,b); s=np.linalg.norm(c)
    return (np.eye(3) if a@b>0 else giro(np.cross(a,v3(1,0,0) if abs(a[0])<.9 else v3(0,1,0)),180)) if s<1e-8 else giro(c,math.degrees(math.atan2(s,a@b)))
def mezcla(A,C,t):
    from mathutils import Matrix
    return np.array(Matrix(A.tolist()).to_quaternion().slerp(Matrix(C.tolist()).to_quaternion(),t).to_matrix())
H=lambda b:B[b]['h']; T=lambda b:B[b]['t']
def ik(a,b,l1,l2,polo):
    d=b-a; L=np.linalg.norm(d); L2=min(L,(l1+l2)*.998); d=d/L; x=(l1*l1-l2*l2+L2*L2)/(2*L2); h=math.sqrt(max(0,l1*l1-x*x))
    p=np.asarray(polo,float)-a; p=u(p-d*(p@d)); m=a+d*x+p*h; return m,a+d*L2
PULGAR=42
def pose(raiz,R0,brazos,piernas,esp=(),cuello=0,clav=(0,0),dedos=1,cadera=0):
    """raiz: dónde va la cadera; R0: giro del tronco; brazos/piernas: dict por lado. esp: grados de flexión de cada tramo de columna"""
    R={};P={}
    es=dict(zip(['spine05','spine04','spine03','spine02','spine01'],esp))
    def pon(k,rot):
        p=B[k]['p']; R[k]=rot; P[k]=np.asarray(raiz,float) if p is None else P[p]+R[p]@(H(k)-H(p))
    for k in OR:
        p=B[k]['p']
        if p is None: pon(k,R0); continue
        if k in R: continue
        r=R[p]
        if k in es:
            q=es[k] if isinstance(es[k],tuple) else (es[k],0,0)
            r=r@giro((1,0,0),q[0])@giro((0,0,1),q[1])@giro((0,1,0),q[2])
        if k in('neck01','neck02','neck03','head'): r=r@giro((1,0,0),cuello/4)
        s=1 if k.endswith('.L') else -1
        if k.startswith('clavicle'): cl=clav.get(s,(0,0)) if isinstance(clav,dict) else clav; r=r@giro((0,0,1),s*cl[0])@giro((0,1,0),-s*cl[1])
        b,l=k[:-2],k[-2:]
        if b=='upperarm01':
            a=brazos[s]; pon(k,r); sh=P[k]; h0,e0,m0=H('upperarm01'+l),H('lowerarm01'+l),H('wrist'+l)
            hd,pn=u(a['mano']),u(a['palma']); mu=np.asarray(a['agarre'],float)-hd*.098-pn*.034
            e,m=ik(sh,mu,np.linalg.norm(e0-h0),np.linalg.norm(m0-e0),a['codo'])
            n0=np.cross(e0-h0,m0-e0); n=np.cross(e-sh,m-e); M0=marco(e0-h0,n0); M=marco(e-sh,n); RU=M@M0.T
            sw=swing(r@(e0-h0),e-sh)@r
            R[k]=mezcla(sw,RU,.5); q='upperarm02'+l; P[q]=sh+(e-sh)*(np.linalg.norm(H(q)-h0)/np.linalg.norm(e0-h0)); R[q]=RU
            RF=marco(m-e,n)@marco(m0-e0,n0).T; k5,k2=H('finger5-1'+l),H('finger2-1'+l)
            d0=u(H('finger3-1'+l)-m0); p0=s*np.cross(k5-k2,d0); p0=-p0 if p0@v3(-s,-1,0)<0 else p0
            RM=marco(hd,pn)@marco(d0,p0).T
            f='lowerarm01'+l; P[f]=e; R[f]=RF
            g='lowerarm02'+l; P[g]=e+(m-e)*.5; tw=marco(m-e,RM@RF.T@n if abs(u(RM@RF.T@n)@u(m-e))<.9 else n)@marco(m0-e0,n0).T; R[g]=mezcla(RF,tw,.5)
            w='wrist'+l; P[w]=m; R[w]=RM
            eje=u(np.cross(d0,p0))
            for i in range(1,6):
                for j in range(1,4):
                    c=f'finger{i}-{j}{l}'
                    if c in B: B[c]['g']=(eje,a.get('dedos',dedos)*([0,35,25,35] if i==1 else [0,50,80,50])[j])
            B['finger1-1'+l]['g']=(d0,s*PULGAR*a.get('dedos',dedos))
            continue
        if b=='upperleg01':
            a=piernas[s]; pon(k,r); h=P[k]; h0,k0,t0=H(k),H('lowerleg01'+l),H('foot'+l)
            kn,t=ik(h,np.asarray(a['tobillo'],float),np.linalg.norm(k0-h0),np.linalg.norm(t0-k0),a['rodilla'])
            n=np.cross(kn-h,t-kn); n0=v3(1,0,0); RU=marco(kn-h,n)@marco(k0-h0,n0).T
            sw=swing(r@(k0-h0),kn-h)@r
            R[k]=mezcla(sw,RU,.5); q='upperleg02'+l; P[q]=h+(kn-h)*(np.linalg.norm(H(q)-h0)/np.linalg.norm(k0-h0)); R[q]=RU
            RS=marco(t-kn,n)@marco(t0-k0,n0).T
            for z,x in(('lowerleg01',0),('lowerleg02',.5)): P[z+l]=kn+(t-kn)*x; R[z+l]=RS
            P['foot'+l]=t; pd=u(a.get('pie',(0,0,1))); R['foot'+l]=marco(pd,a.get('suelo',(0,1,0)))@marco((0,0,1),(0,1,0)).T@giro((0,1,0),0)
            continue
        if 'g' in B[k] and b.startswith('finger'): r=r@giro(*B[k]['g'])
        pon(k,r)
    O=np.zeros((N,3)); S=np.zeros(N)
    for k,(i,x) in WM.items():
        if len(i)==0: continue
        O[i]+=x[:,None]*((V0[i]-H(k))@R[k].T+P[k]); S[i]+=x
    return O/S[:,None],P,R
# --- músculos: campo positivo dentro, sobre la postura de reposo ---
def normales(V):
    n=np.zeros_like(V)
    for f in F:
        a=np.cross(V[f[2]]-V[f[0]],V[f[-1]]-V[f[1]])
        for i in f: n[i]+=a
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
NR=normales(V0); X=np.abs(V0[:,0]); Y=V0[:,1]; Z=V0[:,2]; NX=NR[:,0]*np.sign(V0[:,0]); NZ=NR[:,2]; NY=NR[:,1]
peso=lambda *ks:sum((np.bincount(WM[k+l][0],WM[k+l][1],N) for k in ks for l in('.L','.R')),np.zeros(N))
def eje(a,b):
    a,b=np.array(a),np.array(b); Q=np.stack([X,Y,Z],1)-a; d=b-a; return Q@d/(d@d)
def poli(px,py,pts):
    """distancia con signo (metros) a un polígono: positiva dentro"""
    pts=np.array(pts,float); d=np.full(len(px),9.); ins=np.zeros(len(px),bool); m=len(pts)
    for i in range(m):
        a,b=pts[i],pts[(i+1)%m]; e=b-a; t=np.clip(((px-a[0])*e[0]+(py-a[1])*e[1])/(e@e),0,1)
        d=np.minimum(d,np.hypot(px-a[0]-t*e[0],py-a[1]-t*e[1]))
        c=((a[1]>py)!=(b[1]>py)); xx=(b[0]-a[0])*(py-a[1])/np.where(b[1]==a[1],1,b[1]-a[1])+a[0]; ins^=c&(px<xx)
    return np.where(ins,d,-d)
brazo=eje(H('upperarm01.L'),H('lowerarm01.L')); ab=u(H('lowerarm01.L')-H('upperarm01.L'))
NNp=np.stack([NX,NY,NZ],1); atras=u(np.cross(ab,v3(1,1,0)))
k=lambda *a:np.minimum.reduce(a)
esBrazo=peso('upperarm01','upperarm02')
M=dict(
 pecho=k(poli(X,Y,[(.006,.575),(.05,.595),(.12,.585),(.175,.555),(.205,.515),(.165,.47),(.12,.437),(.06,.43),(.008,.45)]),(NZ-.05)*.08,(.75-peso('upperarm02'))*.1),
 hombro=k(np.minimum((brazo+.28)*.25,(.6-brazo)*.25),(.055-np.hypot(0,0)+0*X),(X-.135)*1.,(NNp@u(v3(.6,.75,.1))+.3)*.08,(peso('upperarm01','upperarm02','shoulder01')-.5)*.1),
 triceps=k((brazo-.3)*.25,(.97-brazo)*.25,(-NZ+.2)*.05,(esBrazo-.75)*.1),
 biceps=k((brazo-.35)*.25,(.95-brazo)*.25,(NZ+.05)*.05,(esBrazo-.75)*.1),
 dorsal=k(poli(X,Y,[(.022,.43),(.1,.455),(.19,.475),(.2,.44),(.165,.36),(.125,.28),(.06,.2),(.022,.18)]),(.35-NZ)*.06,(.6-esBrazo)*.1),
 trapecio=k(poli(X,Y,[(-.01,.72),(.05,.68),(.11,.625),(.15,.59),(.09,.53),(.03,.4),(-.01,.36)]),(.1-NZ)*.06,(.5-esBrazo)*.1),
 cuadriceps=k(poli(X,Y,[(.075,.02),(.15,.05),(.2,-.02),(.2,-.18),(.185,-.27),(.155,-.3),(.115,-.27),(.09,-.15)]),(NZ+.1)*.06),
 gluteo=k(poli(X,Y,[(.012,.17),(.07,.2),(.15,.17),(.19,.08),(.16,.0),(.08,-.02),(.012,.0)]),(-NZ+.05)*.06),
 isquios=k(poli(X,Y,[(.045,-.03),(.17,-.03),(.19,-.15),(.19,-.28),(.1,-.28),(.06,-.15)]),(-NZ+.25)*.06),
 abdomen=k(poli(X,Y,[(-.01,.425),(.05,.42),(.082,.38),(.078,.25),(.06,.17),(-.01,.13)]),(NZ-.1)*.06),
 oblicuo=k(poli(X,Y,[(.088,.4),(.17,.38),(.17,.3),(.19,.2),(.12,.17),(.085,.23)]),(NZ+.45)*.06,(.3-esBrazo)*.1),
 lumbar=k(poli(X,Y,[(.008,.36),(.05,.36),(.07,.27),(.06,.19),(.008,.18)]),(-NZ)*.06),
 aductor=k(poli(X,Y,[(.0,.05),(.05,.03),(.085,-.05),(.11,-.2),(.07,-.24),(.04,-.1),(.0,.0)]),(.35-NX)*.06),
 abductor=k(poli(X,Y,[(.085,.19),(.25,.2),(.25,-.02),(.15,-.03),(.11,.08)]),(NX+.05)*.05),
 gemelo=k(poli(X,Y,[(.11,-.37),(.2,-.37),(.24,-.45),(.225,-.57),(.18,-.63),(.135,-.57),(.11,-.46)]),(.1-NZ)*.06),
)
M['pecho_sup']=k(M['pecho'],(Y-.505)*1.)
M['hombro_post']=k(M['hombro'],(-NZ+.05)*.05)
M['hombro_lat']=k(M['hombro'],(.75-np.abs(NZ))*.05)
pant=k(.215-Y,Y+.15,(.32-X)*1.)
# suaviza las esquinas
_A=np.array([(f[i],f[i-1]) for f in F for i in range(len(f))]); _g=np.bincount(_A.ravel(),minlength=N)
def suaviza(c,n=6):
    for _ in range(n): c=.5*c+.5*(np.bincount(_A[:,0],c[_A[:,1]],N)+np.bincount(_A[:,1],c[_A[:,0]],N))/np.maximum(_g,1)
    return c
M={q:suaviza(np.clip(c,-.03,.03)) for q,c in M.items()}
EX=H('eye.L')
# --- cuerpos: misma malla, así que los músculos valen para los dos
top=k(.66-Y,Y-.415,(.22-X)*1.,np.maximum(.535-Y,.024-np.abs(X-.088)),.5*(.55-esBrazo))
top=suaviza(np.clip(top,-.03,.03),3)
cab=peso('head','neck03')if 0 else np.bincount(WM['head'][0],WM['head'][1],N)
pelo=suaviza(np.clip(k(np.maximum(Y-.865,np.maximum((.045-Z)*1.,-1)),(Y-.745),(Y-.80)+(.035-Z)*.9),-.03,.03),4)
_h=(V0,B)
def alisa(V,campo,n):
    w=np.clip(campo/.012,0,1)[:,None]
    for _ in range(n):
        q=np.stack([np.bincount(_A[:,0],V[_A[:,1],i],N)+np.bincount(_A[:,1],V[_A[:,0],i],N) for i in range(3)],1)/np.maximum(_g,1)[:,None]; V=V+w*.6*(q-V)
    return V
def _mujer():
    V,_,B2,_=cargar('female'); leg=lambda B:np.linalg.norm(B['upperleg01.L']['h']-B['lowerleg01.L']['h'])+np.linalg.norm(B['lowerleg01.L']['h']-B['foot.L']['h'])
    e=leg(_h[1])/leg(B2)*.99; V*=e
    for b in B2.values(): b['h']=b['h']*e; b['t']=b['t']*e
    # mismo origen de cadera que el otro cuerpo
    d=_h[1]['root']['h']-B2['root']['h']; V+=d
    for b in B2.values(): b['h']=b['h']+d; b['t']=b['t']+d
    return V,B2
_m=_mujer(); _h=(alisa(V0,pant,6),B); _m=(alisa(alisa(_m[0],top,14),pant,10),_m[1]); MUJER=False
def sexo(m):
    global V0,B,EX,MUJER
    MUJER=m; V0,B=(_m if m else _h); EX=H('eye.L')
def ojos(P,R):
    m=mat('ojo',(.36,.37,.40),.6)
    for s in(1,-1):
        c=P['head']+R['head']@(v3(s*EX[0],EX[1],EX[2])-H('head')); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0135,location=(c[0],-c[2],c[1]),segments=24,ring_count=16)
        o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if MUJER:
        c=P['head']+R['head']@v3(0,.085,-.125); bpy.ops.mesh.primitive_uv_sphere_add(radius=.046,location=(c[0],-c[2],c[1]),segments=32,ring_count=20); o=bpy.context.object; o.data.materials.append(mat('pelo',(.10,.055,.035),.6)); bpy.ops.object.shade_smooth()
def figura(V,prim,sec,color,lado=0):
    ropa=np.maximum(pant,top) if MUJER else pant; n_=normales(V)
    V=V+n_*(np.clip(ropa/.008,0,1)*.006+(np.clip(pelo/.012,0,1)*.012 if MUJER else 0))[:,None]
    o=malla('cuerpo',V,F,2); m=o.data
    for n,c in(('p',np.minimum(np.maximum.reduce([M[x] for x in prim]),lado*V0[:,0] if lado else 9)),('s',np.minimum(np.maximum.reduce([M[x] for x in sec]),lado*V0[:,0] if lado else 9) if sec else np.full(N,-1.)),('q',ropa),('h',pelo if MUJER else np.full(N,-1.))):
        m.attributes.new(n,'FLOAT','POINT').data.foreach_set('value',c.astype('f'))
    mt=mat('piel',(.36,.37,.40),.6); nt=mt.node_tree; bs=nt.nodes['Principled BSDF']; ac=None
    def capa(ant,at,c,suave):
        a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name=at
        r=nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=-suave; r.inputs['From Max'].default_value=suave; nt.links.new(a.outputs['Fac'],r.inputs['Value'])
        x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; nt.links.new(r.outputs[0],x.inputs['Factor'])
        if ant is None: x.inputs[6].default_value=(.36,.37,.40,1)
        else: nt.links.new(ant,x.inputs[6])
        x.inputs[7].default_value=(*c,1); nt.links.new(x.outputs[2],bs.inputs['Base Color']); return x.outputs[2]
    c=np.array(color); claro=tuple(c*.42+np.array((.45,.45,.47))*.58)
    a=capa(None,'q',(.045,.05,.06),.0015); a=capa(a,'s',claro,.004); a=capa(a,'p',tuple(c),.004); capa(a,'h',(.10,.055,.035),.002)
    m.materials.append(mt); return o
def cil(a,b,r,m,n=32):
    a,b=np.array(a,float),np.array(b,float); R=swing((0,0,1),b-a); L=np.linalg.norm(b-a); q=[]
    bev=min(r*.25,.006,L*.3)
    an=[(0,r-bev),(bev,r),(L-bev,r),(L,r-bev)]
    for z,rr in an:
        for i in range(n): t=2*math.pi*i/n; q.append(a+R@v3(rr*math.cos(t),rr*math.sin(t),z))
    f=[[j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i] for j in range(3) for i in range(n)]+[list(range(n))[::-1],[3*n+i for i in range(n)]]
    o=malla('cil',q,f); o.data.materials.append(m); e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=.7; return o
def caja(c,t,m,bis=.02,R=np.eye(3)):
    c=np.array(c,float); t=np.array(t,float)/2; q=[c+R@(t*v3(x,y,z)) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    o=malla('caja',q,[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]); b=o.modifiers.new('b','BEVEL'); b.width=min(bis,min(t)*.95); b.segments=5; o.data.materials.append(m); return o
