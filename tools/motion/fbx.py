"""A small reader for binary FBX: nodes, properties, connections. Data only: nothing in the file is run."""
import struct,zlib
def load(path):
    b=open(path,'rb').read(); assert b[:18]==b'Kaydara FBX Binary'; ver=struct.unpack_from('<I',b,23)[0]; big=ver>=7500; hs=25 if big else 13
    def props(o,n):
        P=[]
        for _ in range(n):
            t=chr(b[o]); o+=1
            if t in 'YCIFDL': f={'Y':'<h','C':'<?','I':'<i','F':'<f','D':'<d','L':'<q'}[t]; P.append(struct.unpack_from(f,b,o)[0]); o+=struct.calcsize(f)
            elif t in 'fdlib':
                n2,enc,cl=struct.unpack_from('<III',b,o); o+=12; f={'f':'f','d':'d','l':'q','i':'i','b':'b'}[t]; raw=b[o:o+(cl if enc else n2*struct.calcsize(f))]; o+=len(raw)
                if enc: raw=zlib.decompressobj().decompress(raw,n2*struct.calcsize(f)+16)
                P.append(list(struct.unpack('<%d%s'%(n2,f),raw[:n2*struct.calcsize(f)])))
            elif t in 'SR': n2=struct.unpack_from('<I',b,o)[0]; o+=4; P.append(b[o:o+n2]); o+=n2
            else: raise ValueError(t)
        return P
    def node(o):
        end,np,pl=struct.unpack_from('<QQQ' if big else '<III',b,o); nl=b[o+hs-1]; 
        if end==0: return None,o+hs
        nm=b[o+hs:o+hs+nl].decode('latin1'); q=o+hs+nl; P=props(q,np); q+=pl; K=[]
        while q<end:
            c,q=node(q)
            if c is None: break
            K.append(c)
        return (nm,P,K),end
    o=27; T=[]
    while o<len(b)-200:
        n,o=node(o)
        if n is None: break
        T.append(n)
    return ver,T
