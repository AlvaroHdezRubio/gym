from lib3d import *
PE='hombro triceps'
def banco_plano(s=.46,z0=-.73,z1=.49):
    caja((0,s-.035,(z0+z1)/2),(.30,.07,z1-z0),MT['acol'],.025); viga((0,s-.1,z0+.1),(0,s-.1,z1-.1))
    for z in(z0+.15,z1-.12): viga((0,.03,z),(0,s-.1,z)); viga((-.25,.03,z),(.25,.03,z))
TUMB=inc(-90)
def tumbado(br,clav=(-4,-8)): 
    return pose((0,.505,.42),TUMB,br,pies(.30,.80,rx=.45,ry=1.3,rz=1.3,ang=.25),esp=(0,0,-3,-3,0),cuello=6,clav=clav)
@ej('press-banca','pecho',PE,ROJO,50,42)
def f(t):
    y=L(1.165,.70,t); z=L(-.05,.03,t)-.02*math.sin(math.pi*t); V=tumbado(manos(lambda s:dict(agarre=(s*.40,y,z),mano=(s*.05,1,-.12),palma=(0,.12,1),codo=(s*1.1,.1,.45)))); barra((0,y,z)); banco_plano()
    for s in(1,-1): viga((s*.55,.0,-.42),(s*.55,1.04,-.42)); caja((s*.55,1.05,-.385),(.05,.03,.11),MT['negro'],.01); viga((s*.55,.03,-.6),(s*.55,.03,0))
    viga((-.55,.22,-.42),(.55,.22,-.42)); return V
@ej('plano-mancuernas','pecho',PE,ROJO,50,42)
def f(t):
    y=L(1.15,.74,t); x=L(.20,.46,t); z=L(-.05,.03,t)
    V=tumbado(manos(lambda s:dict(agarre=(s*x,y,z),mano=(s*.05,1,-.08),palma=(0,.08,1),codo=(s*1.1,.1,.35)))); banco_plano(); [manc((s*x,y,z)) for s in(1,-1)]; return V
@ej('convergente-plano','pecho',PE,ROJO,50,38)
def f(t):
    y=L(1.12,.74,t); x=L(.24,.42,t); z=L(-.02,.05,t); V=tumbado(manos(lambda s:dict(agarre=(s*x,y,z),mano=(s*.05,1,-.1),palma=(0,.1,1),codo=(s*1.1,.1,.4)))); banco_plano()
    for s in(1,-1):
        p=v3(s*.5,.86,-.95); g=v3(s*x,y,z); q=g+v3(s*.12,0,0); tubo([p,L(p,q,.9)+v3(0,.05,0),q,g-v3(s*.06,0,0)],.02); mango(g,X1); disco(L(p,q,.42)+v3(s*.06,.03,0),X1,.17,.04); cil(p-v3(.05,0,0),p+v3(.05,0,0),.04,MT['metal'])
        viga((s*.5,0,-.95),(s*.5,.92,-.95)); viga((s*.5,.03,-1.1),(s*.5,.03,-.3))
    viga((-.5,.9,-.95),(.5,.9,-.95)); viga((-.5,.03,-.95),(.5,.03,-.95)); return V
def inclinado(br,a=52,clav=(0,-8)):
    R0=inc(-a); r=v3(0,.545,.10); V=pose(r,R0,br,pies(.28,.60,rx=.45,ry=1.4,rz=1.6,ang=.25),esp=(3,0,-3,-3,0),cuello=14,clav=clav)
    respaldo(r,R0,.06,.78); asiento(r,-.02,.27); viga((0,.03,-.45),(0,.03,.3)); viga((0,0,.15),(0,.38,.15)); p=tr(r,R0,(0,.5,-.2)); viga(p,(0,.03,-.4)); viga((-.25,.03,-.42),(.25,.03,-.42)); viga((-.25,.03,.28),(.25,.03,.28)); return V,r,R0
SUP='pecho_sup',
@ej('inclinado-mancuernas','pecho_sup',PE,ROJO,45,25)
def f(t):
    y=L(1.43,1.03,t); x=L(.19,.44,t); z=L(-.10,.05,t); [manc((s*x,y,z)) for s in(1,-1)]
    return inclinado(manos(lambda s:dict(agarre=(s*x,y,z),mano=(s*.05,1,-.05),palma=(0,.05,1),codo=(s*1.0,.2,.1))))[0]
@ej('inclinado-multipower','pecho_sup',PE,ROJO,42,24)
def f(t):
    y=L(1.43,1.01,t); z=-.02; barra((0,y,z),1.75,((.19,.04),),.60)
    for s in(1,-1): cil((s*.54,.05,z),(s*.54,1.85,z),.016,MT['metal']); caja((s*.54,y,z),(.05,.11,.07),MT['negro'],.01); viga((s*.54,.03,-.5),(s*.54,.03,.45)); viga((s*.54,0,z-.1),(s*.54,1.88,z-.1))
    viga((-.54,1.88,z-.05),(.54,1.88,z-.05))
    return inclinado(manos(lambda s:dict(agarre=(s*.38,y,z),mano=(s*.05,1,-.05),palma=(0,.05,1),codo=(s*1.0,.2,.1))))[0]
@ej('convergente-inclinado','pecho_sup',PE,ROJO,48,22)
def f(t):
    g0=lambda s:v3(s*L(.22,.40,t),L(1.42,1.06,t),L(.0,.07,t))
    for s in(1,-1):
        p=v3(s*.5,1.28,-.75); g=g0(s); q=g+v3(s*.12,0,0); tubo([p,L(p,q,.9)+v3(0,.06,0),q,g-v3(s*.06,0,0)],.02); mango(g,X1); disco(L(p,q,.42)+v3(s*.06,.03,0),X1,.17,.04); cil(p-v3(.05,0,0),p+v3(.05,0,0),.04,MT['metal'])
        viga((s*.5,0,-.75),(s*.5,1.33,-.75)); viga((s*.5,.03,-.9),(s*.5,.03,.1))
    viga((-.5,1.31,-.75),(.5,1.31,-.75)); viga((-.5,.03,-.75),(.5,.03,-.75))
    return inclinado(manos(lambda s:dict(agarre=g0(s),mano=(s*.05,1,-.1),palma=(0,.1,1),codo=(s*1.0,.2,.1))))[0]
def sentado(br,a=6,clav=(0,0),y=.56,resp=True,piesz=.44,cuello=3,esp=(2,1,-1,-1,0),y1=.74,px=.2):
    R0=inc(-a); r=v3(0,y,0); V=pose(r,R0,br,pies(px,piesz),esp=esp,cuello=cuello,clav=clav)
    if resp: respaldo(r,R0,.06,y1); viga((0,.03,-.3),tr(r,R0,(0,y1-.1,-.2)))
    asiento(r); viga((0,0,.05),(0,y-.17,.05)); viga((0,.03,-.34),(0,.03,.34)); viga((-.25,.03,.3),(.25,.03,.3)); viga((-.25,.03,-.32),(.25,.03,-.32)); return V
@ej('press-banca-maquina','pecho',PE,ROJO,48,18)
def f(t):
    g=lambda s:v3(s*L(.36,.27,t),L(.93,.98,t),L(.19,.56,t))
    for s in(1,-1): p=v3(s*.44,1.62,-.14); q=g(s)+v3(s*.10,0,0); tubo([p,v3(s*.46,q[1]+.12,q[2]-.02),q,g(s)-v3(s*.07,0,0)],.02); mango(g(s),X1); cil(p-v3(.05,0,0),p+v3(.05,0,0),.035,MT['metal']); viga((s*.44,1.64,-.14),(s*.2,1.64,-.5))
    pila((0,-.5),X1,.22*t,alto=1.68)
    return sentado(manos(lambda s:dict(agarre=g(s),mano=(s*.05,1,.05),palma=(0,-.05,1),codo=(s*1.0,.55,-.4))),8,(0,L(-10,6,t)))
@ej('aperturas-maquina','pecho','hombro',ROJO,32,20)
def f(t):
    th=math.radians(L(84,6,t)); d=lambda s:v3(s*math.sin(th),0,math.cos(th)); sh=lambda s:v3(s*.17,1.0,-.0); g=lambda s:sh(s)+d(s)*.57+v3(-s*.06*t,-.02,0)
    for s in(1,-1):
        G=g(s); p=v3(s*.10,1.72,-.08); tubo([p,v3(*(G*[1,0,1]))+v3(0,1.72,0),G+v3(0,-.08,0)],.02); mango(G,(0,1,0),.15); cil(p-v3(0,.05,0),p+v3(0,.05,0),.035,MT['metal'])
    viga((0,1.72,-.5),(0,1.72,-.05)); pila((0,-.5),X1,.22*t,alto=1.72)
    return sentado(manos(lambda s:dict(agarre=g(s),mano=d(s),palma=(-s*math.cos(th),0,math.sin(th)),codo=sh(s)+v3(s*.6,-.5,-.35))),4,(0,L(-14,14,t)))
@ej('aperturas-polea','pecho','hombro',ROJO,22,14)
def f(t):
    th=math.radians(L(78,-4,t)); d=lambda s:u(v3(s*math.sin(th),L(.12,-.75,t),math.cos(th)*L(1,.9,t))); R0=inc(14); r=v3(0,.885,-.08); sh=lambda s:tr(r,R0,(s*.17,.56,.03)); g=lambda s:sh(s)+d(s)*.585+v3(-s*.05*t,0,0)
    for s in(1,-1):
        P=v3(s*1.05,1.86,-.12); pila((s*1.15,-.12),(0,0,1),.3*t,alto=1.95); polea(P,(0,0,1)); cable(P,g(s)); mango(g(s),np.cross(d(s),(-s*math.cos(th),0,math.sin(th))))
    viga((-1.15,1.98,-.12),(1.15,1.98,-.12),.05)
    return pose(r,R0,manos(lambda s:dict(agarre=g(s),mano=d(s),palma=(-s*math.cos(th),-.1,math.sin(th)),codo=sh(s)+v3(s*.6,-.2,-.4))),{1:dict(tobillo=(.12,.073,.16),rodilla=(.2,.6,2),pie=(.1,0,1)),-1:dict(tobillo=(-.12,.10,-.34),rodilla=(-.2,.6,2),pie=(-.15,-.1,1))},esp=(2,2,2,2,0),cuello=-6,clav=(0,L(-14,14,t)))
def palanca_hombro(t,y0,y1,zp=-.55):
    g=lambda s:v3(s*L(.38,.27,t),L(y0,y1,t),L(.05,.0,t))
    for s in(1,-1):
        p=v3(s*.47,(y0+y1)/2,zp); q=g(s)+v3(s*.10,0,0); tubo([p,v3(s*.48,q[1],q[2]-.06),q,g(s)-v3(s*.07,0,0)],.02); mango(g(s),X1); cil(p-v3(.05,0,0),p+v3(.05,0,0),.04,MT['metal'])
        disco(L(p,v3(s*.48,q[1],q[2]),.35)+v3(s*.06,0,0),X1,.16,.04); viga((s*.47,0,zp),(s*.47,(y0+y1)/2+.06,zp)); viga((s*.47,.03,zp-.2),(s*.47,.03,.2))
    viga((-.47,.03,zp),(.47,.03,zp)); viga((-.47,(y0+y1)/2+.04,zp),(.47,(y0+y1)/2+.04,zp)); return manos(lambda s:dict(agarre=g(s),mano=(0,1,-.05),palma=(0,.05,1),codo=(s*.9,y0-.6,.25)))
@ej('press-hombro-maquina','hombro','triceps trapecio',ROJO,38,14)
def f(t): return sentado(palanca_hombro(t,1.12,1.58),5,(L(4,20,t),0))
@ej('press-hombro-pie','hombro','triceps trapecio',ROJO,38,12)
def f(t):
    br=palanca_hombro(t,1.47,1.93); r=v3(0,.90,0); R0=inc(-2); V=pose(r,R0,br,pies(.17,-.01,rx=.3,ry=.5),clav=(L(4,20,t),0),cuello=-2); respaldo(r,R0,.12,.74); viga((0,0,-.55),(0,1.3,-.55)); viga(tr(r,R0,(0,.45,-.18)),(0,1.3,-.55)); return V
def de_pie(br,clav=(0,0),a=2,x=.15,cuello=0,esp=(),r=(0,.895,0),z=0): return pose(r,inc(a),br,pies(x,z,rx=.3,ry=.5,ang=.25),esp=esp,cuello=cuello,clav=clav)
def lateral(s,t,a0=10,a1=86,zf=.10):
    a=math.radians(L(a0,a1,t)); d=v3(s*math.sin(a),-math.cos(a),zf+.1); sh=v3(s*.19,1.365+.03*t,.0); g=sh+u(d)*.60; return dict(agarre=g,mano=u(d),palma=(-s*math.cos(a),-math.sin(a),0),codo=sh+v3(s*.5,-.2,-.9)),g
@ej('laterales-mancuernas','hombro','trapecio',ROJO,26,22)
def f(t):
    br={s:lateral(s,t) for s in(1,-1)}; [manc(br[s][1],(0,.05,1)) for s in br]; return de_pie({s:br[s][0] for s in br},(L(0,12,t),0))
@ej('laterales-polea','hombro','trapecio',ROJO,20,18,lado=1)
def f(t):
    a,g=lateral(1,t,-12,86,.16); P=v3(-.68,.16,.12); pila((-.8,.0),(0,0,1),.3*t,alto=1.75); polea(P,(0,0,1)); cable(P,g); mango(g,(0,0,1))
    return de_pie({1:a,-1:dict(agarre=(-.185,1.0,.06),mano=(.5,-.6,.6),palma=(.8,.2,-.35),codo=(-.9,1.1,-.2),dedos=.3)},{1:(L(0,12,t),0),-1:(0,0)})
@ej('laterales-maquina','hombro_lat hombro','trapecio',ROJO,30,16)
def f(t):
    # de pie, cada mano coge el mango que sale de su palanca; sin almohadillas
    a=math.radians(L(13,86,t)); r=v3(0,.89,.02); R0=inc(3); br={}; pz=-.36
    for s in(1,-1):
        sh=tr(r,R0,(s*.19,.555,0)); d=v3(s*math.sin(a),-math.cos(a),0); g=sh+d*.585+v3(0,0,.05); br[s]=dict(agarre=g,mano=u(d+v3(0,0,.08)),palma=v3(-s*math.cos(a),-math.sin(a),0),codo=sh+d*.3+v3(0,0,-1))
        p=v3(s*.19,sh[1],pz); q=p+d*.585; tubo([p,q,g-v3(0,0,.07)],.02); mango(g,(0,0,1),.16); cil(p-v3(0,0,.07),p+v3(0,0,.05),.045,MT['metal']); tubo([p,p-d*.16],.02); disco(p-d*.16,(0,0,1),.05,.05)
    y=tr(r,R0,(0,.555,0))[1]; viga((-.24,y,pz-.07),(.24,y,pz-.07)); viga((0,y,pz-.07),(0,y,-.62)); pila((0,-.64),X1,.24*t,alto=1.72); viga((-.38,.03,-.5),(.38,.03,-.5)); viga((0,.03,-.5),(0,.03,-.1)); caja((0,.03,.05),(.62,.06,.50),MT['negro'],.01)
    for s in(1,-1): viga((s*.22,.03,-.45),(s*.22,y,pz-.07),.05)
    return pose(r+v3(0,.055,0),R0,{s:dict(br[s],agarre=br[s]['agarre']) for s in(1,-1)},pies(.14,.03,y=.133,rx=.25,ry=.7),clav=(L(0,12,t),0))
@ej('triceps-cuerda','triceps','',ROJO,112,14)
def f(t): return triceps(t,True)
def triceps(t,cuerda):
    a=math.radians(L(118,8,t)); r=v3(0,.885,-.06); R0=inc(10); pos={}
    P=v3(0,1.98,.44); pila((0,.72),X1,.28*t,alto=2.02); viga((0,2.02,.72),(0,2.02,.44)); polea(P); br={}
    for s in(1,-1):
        sh=tr(r,R0,(s*.18,.56,.02)); e=sh+v3(s*.015,-.235,.075); x=L(.05,.13,t) if cuerda else .17
        d=v3(0,-math.cos(a),math.sin(a)); g=e+d*.345; g[0]=s*x
        pal=u(np.cross(d,X1)) # hacia abajo/atrás
        br[s]=dict(agarre=g,mano=d+v3((s*.15 if cuerda else 0),0,0),palma=((-s,0,0) if cuerda else -pal if (-pal)[1]<0 or t>.9 else pal),codo=e+v3(s*.1,-.1,-1)); pos[s]=g
    m=(pos[1]+pos[-1])/2
    if cuerda:
        n=m+u(P-m)*.16; cable(P,n)
        for s in(1,-1): d=u(pos[s]-n); tubo([n,pos[s]+d*.05],.013,'acol'); cil(pos[s]+d*.05,pos[s]+d*.09,.024,MT['negro'])
    else: cable(P,m); cil(m-X1*.26,m+X1*.26,.014,MT['metal']); [mango(m+s*X1*.17,X1,.12) for s in(1,-1)]
    return pose(r,R0,br,pies(.13,.02,rx=.25,ry=.5,ang=.2),esp=(1,1,1,1,0),cuello=-4,clav=(-3,0))
@ej('triceps-barra','triceps','',ROJO,112,14)
def f(t): return triceps(t,False)
@ej('triceps-catana','triceps','',ROJO,128,10,lado=1)
def f(t):
    # de espaldas a la polea baja, un brazo por encima de la cabeza
    r=v3(0,.885,.05); R0=inc(8); sh=tr(r,R0,(.185,.60,.02)); e=sh+u(v3(.25,1,.16))*.25; a0=u(v3(-.25,-.75,-.75)); a1=u(v3(.12,1,.1)); th=t; d=u(a0*math.cos(th*math.pi/2*1.0)+a1*math.sin(th*math.pi/2)+v3(0,0,-.55)*math.sin(math.pi*th)); g=e+d*.345
    P=v3(0,.16,-.60); pila((0,-.80),X1,.3*t,alto=1.75); polea(P); cable(P,g); ax=u(np.cross(d,X1)); mango(g,X1)
    return pose(r,R0,{1:dict(agarre=g,mano=d,palma=(ax if ax@v3(0,-1,.3)>0 and t<.5 else ax if t<.5 and False else ax),codo=e+v3(.3,.6,.5)),-1:dict(agarre=(-.185,.99,.16),mano=(.5,-.6,.6),palma=(.8,.2,-.35),codo=(-.9,1.1,-.2),dedos=.3)},{1:dict(tobillo=(.13,.073,.22),rodilla=(.2,.6,2),pie=(.1,0,1)),-1:dict(tobillo=(-.13,.10,-.26),rodilla=(-.2,.6,2),pie=(-.15,-.1,1))},cuello=-4,clav={1:(22,0),-1:(0,0)})
@ej('fondos','triceps','pecho hombro',ROJO,118,16)
def f(t):
    y=L(1.235,1.0,t); r=v3(0,y,-.03-.03*t); R0=inc(L(6,22,t))
    for s in(1,-1):
        tubo([v3(s*.30,1.10,-.45),v3(s*.30,1.10,.35)],.02,'metal'); mango((s*.30,1.10,.04),(0,0,1),.17)
        for z in(-.42,.32): viga((s*.30,0,z),(s*.30,1.09,z),.05)
        viga((s*.30,.03,-.6),(s*.30,.03,.5))
    viga((-.3,.03,-.55),(.3,.03,-.55))
    return pose(r,R0,manos(lambda s:dict(agarre=(s*.30,1.10,.04),mano=(s*.55,-.75,.25),palma=(-s*.6,-.7,0),codo=(s*.55,1.25,-1.2))),manos(lambda s:dict(tobillo=(s*.07,y-.62,-.42),rodilla=(s*.1,y-.5,1),pie=(0,-1,-.5),suelo=(0,-.3,1))),esp=(2,2,2,2,0),cuello=-8,clav=(L(-8,6,t),0))

@ej('press-hombro-mancuernas','hombro','triceps trapecio',ROJO,36,14)
def f(t):
    g=lambda s:v3(s*L(.40,.20,t),L(1.13,1.67,t),L(.05,-.02,t)); [manc(g(s)) for s in(1,-1)]
    return sentado(manos(lambda s:dict(agarre=g(s),mano=(0,1,-.03),palma=(0,.03,1),codo=(s*1.0,.3,.25))),8,(L(0,10,t),0))
