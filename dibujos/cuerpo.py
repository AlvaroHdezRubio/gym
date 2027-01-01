# Cuerpo base (MakeHuman, CC0) con esqueleto; en metros, X izquierda de la figura, Y arriba, Z hacia delante
import json, numpy as np, os
D=os.path.dirname(os.path.abspath(__file__))+'/mh/makehuman/data/'
def cargar(g0='male'):
    V=[];F=[];g=None
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f ') and g=='body': F.append([int(x.split('/')[0])-1 for x in l.split()[1:]])
    V=np.array(V)
    def t(n,k):
        for l in open(D+'targets/macrodetails/'+n+'.target'):
            if l[0]=='#' or not l.strip(): continue
            a=l.split(); V[int(a[0])]+=k*np.array([float(x) for x in a[1:4]])
    for r in('african','asian','caucasian'): t(r+'-'+g0+'-young',1/3)
    mu=dict(male=(1.3,-.3),female=(.9,.1))[g0]
    t(f'universal-{g0}-young-maxmuscle-averageweight',mu[0]); t(f'universal-{g0}-young-averagemuscle-averageweight',mu[1])
    V*=.1
    s=json.load(open(D+'rigs/default.mhskel')); w=json.load(open(D+'rigs/default_weights.mhw'))['weights']
    J={k:V[v].mean(0) for k,v in s['joints'].items()}
    B={k:dict(p=b['parent'],h=J[b['head']],t=J[b['tail']]) for k,b in s['bones'].items()}
    n=max(max(f) for f in F)+1
    return V[:n].copy(),F,B,w
def orden(B):
    o=[]
    def v(k):
        o.append(k)
        for c in B:
            if B[c]['p']==k: v(c)
    for k in B:
        if B[k]['p'] is None: v(k)
    return o
