"""Every canvas resize and every gap from 95 ms in profiler recordings: recorded.py "DIR/*.json" """
import json,glob,sys,statistics as st
from collections import Counter
allint=[];rz=[];gaps=[]
for f in sorted(glob.glob(sys.argv[1])):
    if 'conditions' in f: continue
    d=json.load(open(f))
    if 'runs' not in d: continue
    for ri,r in enumerate(d['runs']):
        c=r['columns']; R=[dict(zip(c,x)) for x in r['rows']]
        for i in range(1,len(R)):
            a,b=R[i-1],R[i]
            ch=(a['width'],a['height'])!=(b['width'],b['height'])
            nxt=R[i+1]['interval'] if i+1<len(R) else None
            win=[R[j]['interval'] or 0 for j in range(i,min(i+4,len(R)))]
            rec=dict(f=f.split('/')[-1],run=ri,time=r['time'],i=i,t=b['t'],stage=r['stageNames'][b['stage']],a=a['scale'],b=b['scale'],w=b['width'],cpu=b['cpu'],gpu=b['gpu'],int=b['interval'],nxt=nxt,win=max(win[1:] or [0]),cpus=[R[j]['cpu'] for j in range(i-1,min(i+3,len(R)))],ints=[R[j]['interval'] for j in range(i-1,min(i+4,len(R)))],waits=[R[j]['wait'] for j in range(i-1,min(i+4,len(R)))],ch=ch)
            allint.append(rec)
            if ch: rz.append(rec)
            if (b['interval'] or 0)>=95: gaps.append((rec,[k for k in range(-6,7) if 0<i+k<len(R) and R[i+k]['width']!=R[i+k-1]['width']]))
print('frames',len(allint),'resizes',len(rz))
for r in rz: print(r['f'],r['run'],r['time'],r['t'],r['stage'],r['a'],'->',r['b'],r['w'],'ints',r['ints'],'cpu',r['cpus'],'wait',r['waits'])
print('GAPS>=95')
for r,k in gaps: print(r['f'],r['run'],r['time'],r['t'],r['stage'],r['int'],'resize at offsets',k,'cpus',r['cpus'],'scale',r['a'],r['b'])
nr=[x['win'] for x in rz]; o=[x['win'] for x in allint if not x['ch']]
for n,v in('resize',nr),('other',o):
    if v: print(n,len(v),'>=45: %.3f'%(sum(x>=45 for x in v)/len(v)),'>=95: %.5f'%(sum(x>=95 for x in v)/len(v)),'median',st.median(v))
