import re
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); T=' '.join('_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()).split()
def num(n): return U[n] if n<20 else T[n//10]+(' '+U[n%10] if n%10 else '') if n<100 else 'one '+('hundred' if n==100 else 'o '+U[n-100] if n<110 else num(n-100)) if n<200 else str(n)
def norm(s):
    s=s.lower().replace('\u2019',"'")
    for a,b in (("won't",'will not'),("can't",'cannot'),('can not','cannot'),("n't",' not'),("'re",' are'),("'ll",' will'),("'ve",' have'),("i'm",'i am'),("that's",'that is'),("it's",'it is'),("there's",'there is'),("what's",'what is'),("here's",'here is'),("he's",'he is')): s=s.replace(a,b)
    s=re.sub(r'\d+',lambda m:' '+num(int(m[0]))+' ',s.lower()); s=re.sub(r'[^a-z ]','',re.sub(r'-',' ',s).replace("'s",'s'))
    for a,b in (('alright','all right'),('oh','o'),('too','to'),('for','four'),('one hundred and ','one '),('a hundred','one hundred'),('threes','three s'),('sax','sacks')): s=re.sub(r'\b'+a+r'\b',b,s)
    return s.split()
