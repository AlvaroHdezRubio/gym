from lib3d import *
def esterilla(z0=-1.0,z1=1.0): caja((0,.012,(z0+z1)/2),(.62,.024,z1-z0),MT['acol'],.01)
@ej('rueda-abdominal','abdomen oblicuo','hombro',AMBAR,62,16)
def f(t):
    r=v3(0,L(.485,.40,t),L(-.06,.14,t)); a=L(64,92,t); g=v3(0,.085,L(.50,1.12,t)); esterilla(-.75,.35); disco(g,X1,.085,.05)
    for s in(1,-1): mango(g+X1*s*.10,X1,.12); 
    cil(g-X1*.1,g+X1*.1,.012,MT['metal'])
    return pose(r,inc(a),manos(lambda s:dict(agarre=g+X1*s*.10,mano=L((0,-.75,.5),(0,-.25,1),t),palma=L((0,-.5,-.75),(0,-1,-.25),t),codo=(s*.6,.35,g[2]-.5))),manos(lambda s:dict(tobillo=(s*.10,.085,-.53),rodilla=(s*.1,-1,.3),pie=(0,-.1,-1),suelo=(0,-1,.1))),esp=(L(4,1,t),)*4+(0,),cuello=L(-10,-14,t),clav=(L(0,16,t),0))
@ej('elevacion-piernas','abdomen','',AMBAR,68,18)
def f(t):
    a=math.radians(L(8,84,t)); esterilla(-.95,1.0); r=v3(0,.075,.05); d=v3(0,math.sin(a),math.cos(a)); h=r+v3(0,.05,.01)
    return pose(r,inc(-90),manos(lambda s:dict(agarre=(s*.27,.045,.09),mano=(s*.05,-.05,1),palma=(0,-1,0),codo=(s*.6,.1,-.2),dedos=.1)),manos(lambda s:dict(tobillo=h+d*.84+v3(s*.06,0,0),rodilla=h+d*.4+v3(s*.1,math.cos(a),-math.sin(a)),pie=u(v3(0,math.cos(a),-math.sin(a))+d*.55),suelo=u(-d+v3(0,math.cos(a),-math.sin(a))*.55))),cuello=8)
@ej('crunch','abdomen','',AMBAR,62,18)
def f(t):
    esterilla(-.95,.45); r=v3(0,.075,.0); e=L(0,11,t); br={}
    caja((0,.43,.66),(.50,.08,.42),MT['acol'],.025); [viga((s*.2,0,.66),(s*.2,.40,.66)) for s in(1,-1)]; [viga((s*.2,.03,.48),(s*.2,.03,.84)) for s in(1,-1)]
    # las manos siguen a la cabeza
    R=inc(-90)
    c=r+R@(H('spine04')-H('root')); tot=0
    for i,k_ in enumerate(('spine04','spine03','spine02','spine01')):
        tot+=e; nx={'spine04':'spine03','spine03':'spine02','spine02':'spine01','spine01':'head'}[k_]; c=c+inc(-90+tot)@(H(nx)-H(k_))
    Rc=inc(-90+tot+14); o=lambda s:c+Rc@v3(s*.095,.04,-.03)
    return pose(r,R,manos(lambda s:dict(agarre=o(s),mano=Rc@v3(-s*.55,.55,-.45),palma=Rc@v3(-s*.8,0,.5),codo=c+Rc@v3(s*.6,.1,.12),dedos=.25)),manos(lambda s:dict(tobillo=(s*.10,.545,.72),rodilla=(s*.12,2,.3),pie=(0,1,.25),suelo=(0,.25,-1))),esp=(0,e,e,e,e),cuello=14,clav=(14,0))
@ej('crunch-polea','abdomen oblicuo','',AMBAR,78,10)
def f(t):
    e=L(1,14,t); a=L(6,26,t); r=v3(0,.50,-.10-.05*t); R=inc(a); esterilla(-.75,.35); c=r+R@(H('spine04')-H('root')); tot=0
    for k_,nx in(('spine04','spine03'),('spine03','spine02'),('spine02','spine01'),('spine01','head')): tot+=e; c=c+inc(a+tot)@(H(nx)-H(k_))
    Rc=inc(a+tot); g=lambda s:c+Rc@v3(s*.085,.06,.17); P=v3(0,1.85,.50); m=(g(1)+g(-1))/2; n=m+u(P-m)*.20; cable(P,n); polea(P); pila((0,.78),X1,.24*t,alto=1.9); viga((0,1.9,.78),(0,1.9,.50),.05)
    for s in(1,-1): d=u(g(s)-n); cil(n,g(s)+d*.05,.013,MT['acol']); cil(g(s)+d*.05,g(s)+d*.09,.024,MT['negro'])
    return pose(r,R,manos(lambda s:dict(agarre=g(s),mano=u(n-g(s))+v3(0,0,0),palma=Rc@v3(-s*.9,0,-.3),codo=c+Rc@v3(s*.35,-.5,.35))),manos(lambda s:dict(tobillo=(s*.11,.085,-.56),rodilla=(s*.12,-1,.5),pie=(0,-.1,-1),suelo=(0,-1,.1))),esp=(0,e,e,e,e),cuello=8,clav=(8,8))
@ej('oblicuos-banco','oblicuo','abdomen',AMBAR,28,14)
def f(t):
    # de lado: la cadera apoyada, el tronco baja y sube
    A=40; lat=L(-15,5,t); R0=giro((0,0,1),A); r=v3(0,.86,0); ax=R0@v3(0,1,0); dn=-ax; nn=R0@v3(1,0,0)
    Rc=giro((0,0,1),A-4*lat*-1 if 0 else A+4*lat); ca=r+R0@(H('spine04')-H('root')); tot=0
    for k_,nx in(('spine04','spine03'),('spine03','spine02'),('spine02','spine01'),('spine01','head')): tot+=lat; ca=ca+giro((0,0,1),A+tot)@(H(nx)-H(k_))
    Rh=giro((0,0,1),A+tot); ft=lambda s:r+dn*.80+nn*(.10*s)+v3(0,0,.05 if s>0 else -.05)
    pad=r+R0@v3(.0,-.04,0)-nn*(.0)
    o=lambda s:ca+Rh@v3(s*.09,.03,.03)
    caja(r+R0@v3(-.215,-.03,0),(.08,.20,.34),MT['acol'],.03,R0); q=r+R0@v3(-.27,-.03,0); b=r+dn*.86; viga(q,b-nn*.27,.05); viga((q[0],0.03,0),q); viga((b[0]+.1,.03,0),(q[0]-.25,.03,0)); viga((q[0]-.2,.03,-.25),(q[0]-.2,.03,.25)); viga((b[0],.03,-.25),(b[0],.03,.25))
    caja(b-nn*.02,(.50,.03,.34),MT['negro'],.01,R0)
    return pose(r,R0,manos(lambda s:dict(agarre=o(s),mano=Rh@v3(-s*.5,.5,-.6),palma=Rh@v3(-s*.9,0,.2),codo=ca+Rh@v3(s*.7,.15,.05),dedos=.25)),manos(lambda s:dict(tobillo=ft(s),rodilla=r+dn*.4+v3(0,0,1),pie=(0,0,1),suelo=ax)),esp=((0,0,0),(0,lat,0),(0,lat,0),(0,lat,0),(0,lat,0)),clav=(14,0))
CAR='cuadriceps gluteo'; S2='isquios gemelo'
def cic(t,f=0): return 2*math.pi*(t+f)
def consola(p,az=0): caja(p,(.34,.24,.05),MT['negro'],.02,inc(-25)); caja(np.array(p)+inc(-25)@v3(0,.01,-.028),(.26,.15,.008),MT['panel'],.003,inc(-25))
@ej('cinta',CAR,S2,AMBAR,62,12,True)
def f(t):
    caja((0,.09,.0),(.62,.12,1.60),MT['marco'],.03); caja((0,.155,-.02),(.46,.012,1.50),MT['negro'],.004)
    for i in range(6): z=.72-((i/6+t/1.0*(2/6))%1)*1.45; caja((0,.162,z),(.44,.004,.02),MT['marco'],.001)
    for s in(1,-1): viga((s*.29,.1,.68),(s*.29,1.05,.78),.05); tubo([v3(s*.29,1.02,.78),v3(s*.29,1.0,.35)],.018); caja((s*.28,.16,-.02),(.07,.03,1.5),MT['marco'],.01)
    viga((-.29,1.05,.78),(.29,1.05,.78),.05); consola((0,1.17,.78)); piso=.16
    # pisada: curva cerrada con apoyo plano
    K=[(0,.30,0,0),(.12,.14,0,0),(.25,-.10,0,0),(.36,-.34,.05,-35),(.48,-.44,.24,-75),(.60,-.20,.40,-70),(.74,.16,.30,-25),(.88,.38,.12,12),(1,.30,0,0)]
    def paso(x):
        x%=1; P_=[K[i%8] for i in range(8)]; 
        for i in range(8):
            a,b=K[i],K[i+1]
            if a[0]<=x<=b[0]:
                q=(x-a[0])/(b[0]-a[0]); p0=K[i-1] if i else (K[7][0]-1,)+K[7][1:]; p3=K[i+2] if i<7 else (1+K[1][0],)+K[1][1:]; out=[]
                for j in(1,2,3):
                    m1=(b[j]-p0[j])/(b[0]-p0[0])*(b[0]-a[0]); m2=(p3[j]-a[j])/(p3[0]-a[0])*(b[0]-a[0]); out.append((2*q**3-3*q*q+1)*a[j]+(q**3-2*q*q+q)*m1+(-2*q**3+3*q*q)*b[j]+(q**3-q*q)*m2)
                return out
    r=v3(0,piso+.845+.025*math.cos(2*cic(t,-.12)),0); pi={}
    for s in(1,-1):
        z,y,g=paso(t+(0 if s>0 else .5)); gr=math.radians(g); pi[s]=dict(tobillo=(s*.075,piso+.073+max(y,0)*1.0,z-.05),rodilla=(s*.1,.8,3),pie=(0,math.sin(gr),math.cos(gr)),suelo=(0,math.cos(gr),-math.sin(gr)))
    w=6*math.cos(cic(t)); R0=inc(7); br={}
    for s in(1,-1):
        c=-s*math.cos(cic(t,-.02)); sh=tr(r,R0,(s*.19,.555,0)); e=sh+u(v3(s*.25,-1,.10+.75*c))*.25; d=u(v3(-s*.25,.25+.45*c,1)); br[s]=dict(agarre=e+d*.345,mano=d,palma=(-s,0,0),codo=e+v3(s*.2,-.3,-.6),dedos=1)
    return pose(r,R0,br,pi,esp=((0,0,w/3),(0,0,w/3),(0,0,w/3),0,0),cuello=-5)
@ej('bicicleta',CAR,S2,AMBAR,66,12,True)
def f(t):
    bb=v3(0,.36,.14); cr=.165; r=v3(0,.94,-.14); R0=inc(24); pi={}; ge=v3(0,.36,.62)
    for s in(1,-1):
        a=cic(t,0 if s>0 else .5); p=bb+v3(s*.12,math.cos(a)*cr,math.sin(a)*cr); gr=-10-10*math.sin(a-.6); q=math.radians(gr); pie=v3(0,math.sin(q),math.cos(q)); su=v3(0,math.cos(q),-math.sin(q)); pi[s]=dict(tobillo=p-pie*.10+su*.095,rodilla=(s*.13,1.1,3),pie=pie,suelo=su); caja(p,(.10,.025,.09),MT['negro'],.008,inc(-gr)); cil(bb+v3(s*.06,0,0),p-v3(s*.055,0,0),.014,MT['metal'])
    cil(bb-X1*.07,bb+X1*.07,.03,MT['metal']); cil(ge-X1*.04,ge+X1*.04,.25,MT['negro'],64); cil(ge-X1*.045,ge+X1*.045,.19,MT['marco'],56); cil(bb-X1*.035,bb+X1*.035,.11,MT['marco'],40)
    viga((0,.05,-.45),(0,.05,.80)); viga((-.25,.03,-.45),(.25,.03,-.45)); viga((-.25,.03,.80),(.25,.03,.80)); viga(bb,(0,.80,-.19)); viga(bb,(0,.05,.05)); caja((0,.835,-.17),(.20,.06,.28),MT['acol'],.028); viga((0,.30,.50),(0,1.10,.48)); viga((0,.05,.6),ge,.05)
    hz=v3(0,1.13,.44)
    for s in(1,-1): tubo([hz,hz+v3(s*.21,0,0),hz+v3(s*.21,.02,-.0)],.016); mango(hz+v3(s*.19,0,0),X1)
    consola((0,1.24,.55)); return pose(r,R0,manos(lambda s:dict(agarre=hz+v3(s*.19,0,0),mano=(0,-.15,1),palma=(0,-1,-.15),codo=(s*.6,.7,-.2))),pi,esp=(3,3,2,2,0),cuello=-16,clav=(0,8))
@ej('eliptica',CAR,S2,AMBAR,64,12,True)
def f(t):
    ge=v3(0,.42,.72); r=v3(0,1.10+.015*math.cos(2*cic(t)),-.10); R0=inc(5); pi={}; br={}
    cil(ge-X1*.05,ge+X1*.05,.30,MT['negro'],64); cil(ge-X1*.055,ge+X1*.055,.22,MT['marco'],56); viga((0,.05,-.75),(0,.05,.95)); viga((-.28,.03,-.75),(.28,.03,-.75)); viga((-.28,.03,.95),(.28,.03,.95)); viga((0,.05,.50),(0,1.25,.44)); consola((0,1.36,.44))
    for s in(1,-1):
        a=cic(t,0 if s>0 else .5); p=v3(s*.13,.26+.09*math.sin(a),-.05+.24*math.cos(a)); cp=ge+v3(s*.10,.13*math.sin(a),.13*math.cos(a)); gr=6*math.cos(a)-4; q=math.radians(gr)
        caja(p,(.15,.03,.36),MT['negro'],.01,inc(-gr)); tubo([p+v3(0,-.02,.1),cp],.018); cil(ge+v3(s*.05,0,0),cp,.012,MT['metal'])
        pv=v3(s*.25,.72,.46); hh=v3(s*.25,1.40,.27-.17*math.cos(a)*-1*-1); tubo([pv,hh],.018); mango(hh-u(hh-pv)*.03,hh-pv,.16); lo=pv-(hh-pv)*.55; tubo([pv,lo,p+v3(s*.06,-.01,.17)],.016); cil((0,.72,.47),pv,.018,MT['metal'])
        sue=v3(0,math.cos(q),-math.sin(q)); pi[s]=dict(tobillo=p+sue*.088+v3(0,0,-.07),rodilla=(s*.15,1,3),pie=(0,math.sin(q),math.cos(q)),suelo=sue); br[s]=dict(agarre=hh-u(hh-pv)*.03,mano=(0,.15,1),palma=(-s,0,0),codo=(s*.55,.9,-.5))
    return pose(r,R0,br,pi,cuello=-3)
@ej('remo-ergometro','dorsal cuadriceps','gluteo isquios biceps',AMBAR,66,16,False)
def f(t):
    pr=min(1,t/.6); br_=max(0,(t-.35)/.65); z=L(.02,-.50,pr); r=v3(0,.47,z); a=L(24,-16,min(1,max(0,(t-.3)/.7))); R0=inc(a); ft=v3(0,.27,.52)
    sh=tr(r,R0,(0,.55,.0)); g=lambda s:v3(s*.17,L(.66,.74,br_),L(sh[2]+.53,sh[2]+.20,br_)); viga((0,.27,-.95),(0,.27,.95),.05); viga((-.22,.03,-.9),(.22,.03,-.9)); viga((0,.03,-.9),(0,.27,-.9)); viga((-.28,.03,.95),(.28,.03,.95)); viga((0,.03,.95),(0,.5,.95))
    caja((0,.335,z-.01),(.30,.06,.24),MT['acol'],.025); w=v3(0,.55,.98); cil(w-X1*.07,w+X1*.07,.27,MT['negro'],64); cil(w-X1*.075,w+X1*.075,.19,MT['marco'],56); viga(w+v3(0,.2,0),(0,1.0,.80),.04); consola((0,1.05,.78))
    m=(g(1)+g(-1))/2; cable(m,(0,.66,.75)); cil(m-X1*.25,m+X1*.25,.014,MT['metal']); [mango(g(s),X1,.15) for s in(1,-1)]
    for s in(1,-1): caja((s*.13,.27,.60),(.12,.30,.03),MT['negro'],.01,inc(44)); 
    viga((-.13,.27,.63),(.13,.27,.63),.04)
    return pose(r,R0,manos(lambda s:dict(agarre=g(s),mano=(0,0,1),palma=(0,-1,0),codo=(s*.5,.55,-1.5))),manos(lambda s:dict(tobillo=ft+v3(s*.13,.02,.0),rodilla=(s*.2,2,.2),pie=(0,.72,.7),suelo=(0,.7,-.72))),esp=(3,2,2,0,0),cuello=-a*.4,clav=(0,L(14,-10,br_)))
@ej('escaladora',CAR,S2,AMBAR,62,14,True)
def f(t):
    h=.20; dz=.25; av=(t*2)%2  # dos escalones por ciclo
    for i in range(-1,5):
        q=i-(av%1); y=.30+q*h; z=-.10+q*dz
        if y>.05 and q<3.4: caja((0,y-.02,z),(.50,.04,dz+.02),MT['negro'],.008); caja((0,y-.11,z+dz/2),(.48,h-.02,.02),MT['marco'],.004)
    for s in(1,-1): caja((s*.30,.13,.25),(.06,.26,1.15),MT['marco'],.03); viga((s*.30,.1,.80),(s*.30,1.72,.66),.05); tubo([v3(s*.30,1.35,.68),v3(s*.30,1.30,.05),v3(s*.30,.2,-.15)],.018); mango((s*.30,1.32,.28),(0,-.08,1),.2)
    viga((-.30,1.72,.66),(.30,1.72,.66),.05); consola((0,1.84,.66)); pi={}
    for s in(1,-1):
        x=(t+(0 if s>0 else .5))%1 # apoyado 0-.6 bajando, luego sube
        if x<.62: q=1.0-2*x; y=.30+q*h; z=-.10+q*dz; g=0 if x<.45 else -40*(x-.45)/.17
        else: k_=(x-.62)/.38; q0=1-1.24; sm=k_*k_*(3-2*k_); q=q0+(1-q0)*sm; y=.30+q*h+.13*math.sin(math.pi*k_); z=-.10+q*dz-.07*math.sin(math.pi*k_); g=-40*(1-k_)
        gr=math.radians(g); pi[s]=dict(tobillo=(s*.10,y+.073+(.06*abs(g)/40),z-.06),rodilla=(s*.13,1.2,3),pie=(0,math.sin(gr),math.cos(gr)),suelo=(0,math.cos(gr),-math.sin(gr)))
    return pose(v3(0,1.085+.012*math.cos(2*cic(t)),-.10),inc(10),manos(lambda s:dict(agarre=(s*.30,1.32,.28),mano=(0,-.35,1),palma=(0,-1,-.35),codo=(s*.6,1.0,-.6))),pi,cuello=-6)

@ej('plancha','abdomen oblicuo','hombro gluteo',AMBAR,66,14,True)
def f(t):
    # quieto: solo se nota la respiración
    o=.008*(1-math.cos(cic(t))); esterilla(-1.0,1.05); r=v3(0,.285+o,0); R0=inc(84.5); sh=tr(r,R0,(0,.555,0))
    return pose(r,R0,manos(lambda s:dict(agarre=(s*.13,.065,sh[2]+.33),mano=(-s*.12,0,1),palma=(-s,0,-.12),codo=(s*.25,-.6,sh[2]-.05),dedos=1)),manos(lambda s:dict(tobillo=(s*.09,.165,-.83),rodilla=(s*.1,-1,-.3),pie=(0,-.92,.38),suelo=(0,.38,.92))),cuello=-12)
