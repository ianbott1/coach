# pages where every basketball shot is a dunk (pro) or a euro step, hook or step-back (college), and every pro drive has a spin: to look at the moves, never for the site
# python3 tools/measure/bb-moves-force.py <dist> <outdir>
import os,sys
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
for f in ('basketball-coach-pro','basketball-coach'):
    pro=f.endswith('pro'); s=open('%s/%s.html'%(src,f)).read()
    def r(a,b):
        global s
        assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
    r('sty=sgOK&&(SQ.sty||SQ.mv||SQ.deep)?SQ.sty||null:styN','sty=go&&!o.trans?(o.kind==="rim"?'+('null' if pro else '["euro","hook","step"][(o.seed>>>9)%3]')+':["hook","step"][(o.seed>>>7)%2]):styN')
    r('m3Hint({dk:WD.dunk?1:-1})','m3Hint({dk:%d})'%(1 if pro else -1))
    if pro: r('(pbWds.get(plan)||{})[pi+"|0"]&&pbWds.get(plan)[pi+"|0"].mv==="s"','true')
    open('%s/%s.html'%(out,f),'w').write(s)
