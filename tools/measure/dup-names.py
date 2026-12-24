"""Two functions of one name at the top level of a page: the later one quietly replaces the first. It took the goalkeepers' saves out of hockey and soccer for
   two rounds (24 December 2026). python3 tools/measure/dup-names.py <page>...   prints each clash; exit 1 if there is one."""
import re,sys,collections
bad=0
for p in sys.argv[1:]:
    s=open(p,encoding='utf8').read(); C=collections.Counter(re.findall(r'^(?:async )?function\*? ([A-Za-z_$][\w$]*)\(',s,re.M)); D=[k for k,n in C.items() if n>1]
    print(p.split('/')[-1],len(C),'functions, clashes:',D or 'none'); bad|=bool(D)
sys.exit(bad)
