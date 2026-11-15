import numpy as np
from PIL import Image
from scipy import ndimage
def keyimg(path):
    im=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    mx=im.max(2);mn=im.min(2);sat=mx-mn;lum=im@np.array([.3,.59,.11],np.float32)
    a=np.clip(np.maximum((200-lum)/40,(sat-26)/26),0,1)
    m=a>.5;m=ndimage.binary_opening(m,iterations=1)
    # shrink 1px off the white sticker rim, then feather
    core=ndimage.binary_erosion(m,iterations=1)
    a=np.minimum(a,ndimage.uniform_filter(core.astype(np.float32),3)*1.0)
    W=np.array([246,243,239],np.float32);aa=np.maximum(a,1e-3)[...,None]
    rgb=np.clip((im-(1-aa)*W)/aa,0,255)
    return rgb,a
