"""Long-exposure look: the subject stays, light drags off it. usage: pull.py SRC_DIR OUT_DIR name[:fx,fy,mode,dir,amount] ..."""
import sys,os,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
LEN=.85  # trail length, 1 = the first strong version
KEEP=.55 # how much of the sharp design stays on top of the trails
def lin(a):return (a.astype(np.float32)/255)**2.2
def drag(a,L,d):
    """one-sided smear along x, brightest near the subject"""
    n=max(3,int(L));k=np.exp(-np.linspace(0,2.6,n)).astype(np.float32);k/=k.sum();K=np.zeros((1,2*n-1),np.float32)
    if d>0:K[0,n-1:]=k
    else:K[0,:n]=k[::-1]
    return cv2.filter2D(a,-1,K,borderType=cv2.BORDER_REFLECT_101)
def pull(a,c,s):
    """zoom towards the viewer"""
    h,w=a.shape[:2];o=np.zeros_like(a);n=64;t=0
    for i in range(n):
        z=1+s*i/(n-1);W=np.exp(-1.7*i/(n-1));M=np.float32([[z,0,c[0]*(1-z)],[0,z,c[1]*(1-z)]]);o+=W*cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101);t+=W
    return o/t
def run(j):
    src,out,spec=j;n,_,o=spec.partition(':');o=(o.split(',')+['']*5)[:5]
    fx,fy=float(o[0] or .5),float(o[1] or .45);mode=o[2] or 'd';d=int(o[3] or 1);amt=float(o[4] or 1)*LEN
    im=cv2.imread(os.path.join(src,n+'.jpg'));h,w=im.shape[:2];q=1100/max(h,w)
    if q<1:im=cv2.resize(im,None,fx=q,fy=q,interpolation=cv2.INTER_AREA)
    h,w=im.shape[:2];S=min(w,h*1.25);a=lin(im);y,x=np.mgrid[0:h,0:w].astype(np.float32)
    # slight bend so trails look handheld, not mechanical
    bend=np.sin(y/h*3.1+fx*6)*.012*S
    X=(x-fx*w)/S;Y=(y-fy*h)/S;r=np.sqrt(X**2+(Y*.8)**2)
    side=np.clip(X*d*1.6,-.35,.6) if mode=='d' else 0
    m=np.clip((r+side-.2)/.45,0,1);m=(m*m*(3-2*m))[...,None]
    lum=a.mean(2,keepdims=True);flat=cv2.GaussianBlur(a,(0,0),S*.05).mean(2,keepdims=True);hi=a*(1+1.3*np.clip(lum-flat-.12,0,.6))
    if mode=='p':b1,b2=pull(hi,(fx*w,fy*h),.13*amt),pull(hi,(fx*w,fy*h),.42*amt)
    else:
        hw=cv2.GaussianBlur(cv2.remap(hi,x+bend.astype(np.float32),y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101),(0,0),sigmaX=.1,sigmaY=S*.0045);b1,b2=drag(hw,.11*S*amt,d),drag(hw,.36*S*amt,d)
    soft=cv2.GaussianBlur(a,(0,0),S*.0008)
    t=m*2;o_=np.where(t<1,soft*(1-t)+b1*t,b1*(2-t)+b2*(t-1))
    o_=o_*(1-KEEP*np.clip(t,0,1))+soft*(KEEP*np.clip(t,0,1))
    # ghost of the subject, a step ahead of itself
    g=drag(np.roll(a,int(d*.055*S*amt),1),.06*S,d) if mode=='d' else pull(a,(fx*w,fy*h),.2)
    o_=o_*.9+np.maximum(o_,g)*.1
    bloom=cv2.GaussianBlur(np.clip(o_-.5,0,.5),(0,0),S*.03);o_=o_+bloom*.5*np.clip(1-o_,0,1)
    o_=np.clip(o_,0,1)**(1/2.2);o_=o_*np.float32([.965,.995,1.025])
    L=o_.mean(2,keepdims=True);o_=L+(o_-L)*1.04
    rng=np.random.default_rng(7);gr=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),.7)[...,None];o_+=gr*.032*(1-.5*L)
    os.makedirs(out,exist_ok=True);cv2.imwrite(os.path.join(out,os.path.basename(n)+'.jpg'),(np.clip(o_,0,1)*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,80]);return n
if __name__=='__main__':
    with ProcessPoolExecutor(6) as p:print(len(list(p.map(run,[(sys.argv[1],sys.argv[2],s) for s in sys.argv[3:]]))),'done')
