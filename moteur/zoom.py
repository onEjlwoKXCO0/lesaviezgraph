import cv2, numpy as np, sys
def run(path):
    cap=cv2.VideoCapture(path); orb=cv2.ORB_create(1500); prev=None; sc=[]; diffs=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        g=cv2.cvtColor(cv2.resize(f,(360,640)),cv2.COLOR_BGR2GRAY)
        roi=g[110:560]  # sans la bande du titre ni la jauge
        if prev is not None:
            k1,d1=orb.detectAndCompute(prev,None); k2,d2=orb.detectAndCompute(roi,None); s=1.0
            if d1 is not None and d2 is not None and len(k1)>20 and len(k2)>20:
                m=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True).match(d1,d2)
                if len(m)>15:
                    A,_=cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in m]),np.float32([k2[x.trainIdx].pt for x in m]),method=cv2.RANSAC)
                    if A is not None: s=float(np.hypot(A[0,0],A[1,0]))
            sc.append(np.log(s)); diffs.append(np.abs(roi.astype(float)-prev).mean())
        prev=roi
    z=np.convolve(np.array(sc),np.ones(9)/9,'same')*30   # vitesse de zoom lissée (log/s)
    # pulsations : changements de sens du zoom quand la vitesse dépasse 0,08/s de part et d'autre
    st=0; rev=0; tlist=[]
    for i,v in enumerate(z):
        sgn=1 if v>0.08 else (-1 if v<-0.08 else 0)
        if sgn and st and sgn!=st: rev+=1; tlist.append(round(i/30,1))
        if sgn: st=sgn
    d=np.array(diffs); med=np.median(d)
    jumps=[round(i/30,1) for i in range(1,len(d)) if d[i]>max(12,4*med)]   # images qui « sautent »
    dur=len(sc)/30
    print(f"{path.split('/')[-1]}: {dur:.1f}s · changements de sens du zoom {rev} ({rev/dur*10:.1f}/10 s) à {tlist[:14]} · sauts d'image {len(jumps)} {jumps[:10]}")
for p in sys.argv[1:]: run(p)
