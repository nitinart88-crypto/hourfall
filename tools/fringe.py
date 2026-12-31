# ลบหมอกจางรอบตัว และขอบขาวจากการลบพื้นหลัง: พิกเซลริมสุดใช้สีเข้มที่สุดที่อยู่ติดกัน
from PIL import Image;import numpy as np
from scipy import ndimage as N
U='/mnt/user-data/uploads/'
def fix(f,out,lo=90,hi=225,it=3):
    c=np.asarray(Image.open(U+f+'-image.png').convert('RGBA')).copy();a=np.clip((c[...,3].astype(float)-lo)/(hi-lo),0,1);m=a>.02;ring=m&~N.binary_erosion(a>.5,np.ones((3,3)),iterations=it)
    L=c[...,:3].sum(2).astype(int);L[~m]=9999;best=L.copy();src=np.dstack(np.mgrid[0:m.shape[0],0:m.shape[1]]);B=src.copy()
    for dy in range(-3,4):
        for dx in range(-3,4):
            if dx*dx+dy*dy>10:continue
            S=np.roll(L,(dy,dx),(0,1));q=S<best;best[q]=S[q];P=np.roll(src,(dy,dx),(0,1));B[q]=P[q]
    c[ring,:3]=c[B[ring][:,0],B[ring][:,1],:3];c[...,3]=(a*255).astype(np.uint8);Image.fromarray(c).save(U+out+'-image.png');return out
