# Every changed line in a screens dump must differ only by the rivalry line.
# Pairs the diff's lines, strips the longest common prefix and suffix, and requires the base
# remainder to be an old series/head-to-head line (or nothing) and the new remainder to be a
# rivalry line (or nothing). A flattened dump moves text onto neighbouring lines, so a line that
# merely gained the rivalry line in front of what it already said must not read as a change.
import re,subprocess,sys,glob,os
D=sys.argv[1]
NEWSHAPE=re.compile(r'^(.+?) &middot; (head-to-head: (you lead|you trail|level) \d+-\d+(, \d+ drawn)?|your first meeting)( &middot; [^&]*?)*$')
OLDSHAPE=re.compile(r'^(\d+-\d+(-\d+)? against them in your games( &middot; last time (you won|they won|a draw), [\d-]+( \(\d+\))?)?|\d+-\d+(-\d+)? in the series( &middot; .*)?)$')
bad=0
for lg in ['cfb','nfl','ncaab','nba','nhl','epl','mlb']:
    b=glob.glob(os.path.join(D,'bscr-'+lg,'*.txt')); n=glob.glob(os.path.join(D,'nscr-'+lg,'*.txt'))
    if not b or not n: print('%-6s MISSING dump'%lg); bad+=1; continue
    out=subprocess.run(['diff',b[0],n[0]],capture_output=True,text=True).stdout.splitlines()
    pairs=[]; cur=None
    for l in out:
        if re.match(r'^\d',l): cur={'old':[],'new':[]}; pairs.append(cur)
        elif l.startswith('< ') and cur is not None: cur['old'].append(l[2:])
        elif l.startswith('> ') and cur is not None: cur['new'].append(l[2:])
    changed=sum(len(p['old'])+len(p['new']) for p in pairs)
    resid=[]
    for p in pairs:
        # a pure insertion: the base card drew no series line at all (a first meeting, where
        # h2hWith returns null), so the new rivalry line is added with nothing replaced
        if not p['old']:
            for nw in p['new']:
                if not NEWSHAPE.match(nw.strip()): resid.append(('(inserted)',nw))
            continue
        if not p['new']:
            for o in p['old']:
                if not OLDSHAPE.match(o.strip()): resid.append((o,'(removed)'))
            continue
        if len(p['old'])!=len(p['new']): resid.append(('unpaired',str(p))); continue
        for o,nw in zip(p['old'],p['new']):
            i=0
            while i<min(len(o),len(nw)) and o[i]==nw[i]: i+=1
            j=0
            while j<min(len(o),len(nw))-i and o[len(o)-1-j]==nw[len(nw)-1-j]: j+=1
            ro,rn=o[i:len(o)-j].strip(),nw[i:len(nw)-j].strip()
            # the remainders must be exactly the line this change replaces
            okold = ro=='' or OLDSHAPE.match(ro) or ' &middot; ' in ro and OLDSHAPE.match(ro)
            oknew = rn=='' or NEWSHAPE.match(rn)
            if not (okold and oknew): resid.append((ro,rn))
    print('%-6s changed lines %4d   residue %d'%(lg,changed,len(resid)))
    for r in resid[:3]: print('   RESIDUE base=%r new=%r'%(r[0],r[1]))
    bad+=len(resid)
print('\n'+('FAIL: %d changed lines are not the rivalry line'%bad if bad else
  'MATCH: every changed line in all seven screens dumps differs only by the rivalry line'))
sys.exit(1 if bad else 0)
