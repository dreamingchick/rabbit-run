"""Deliver new world artwork without changing source PNGs or alpha/dimensions."""
from pathlib import Path
from PIL import Image
import numpy as np
import hashlib,json,math
root=Path(__file__).resolve().parent.parent
report={}
for name in ['slime','zombie','poop','props']:
    source=root/'art-source/world'/f'{name}-v1.png'
    image=Image.open(source).convert('RGBA');dest=root/'bunny-run/dist/assets'/f'world-{name}-v1.webp'
    image.save(dest,'WEBP',quality=98,method=4,exact=True)
    a=np.asarray(image);b=np.asarray(Image.open(dest).convert('RGBA'))
    assert a.shape==b.shape and np.array_equal(a[:,:,3],b[:,:,3]),name+' alpha changed'
    mask=a[:,:,3]>=128;diff=a[:,:,:3].astype(float)-b[:,:,:3].astype(float)
    mse=float((diff[mask]**2).mean());psnr=round(10*math.log10(255**2/mse),2) if mse else 999
    assert psnr>=35,name+' delivery quality'
    report[name]={'source':str(source.relative_to(root)).replace('\\','/'),'asset':'/assets/'+dest.name,'width':image.width,'height':image.height,'alphaExact':True,'quality':98,'visibleRGB_PSNR':psnr,'sourceBytes':source.stat().st_size,'webBytes':dest.stat().st_size,'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest()}
    print(name,dest.stat().st_size,psnr,'dB; alpha unchanged',flush=True)
(root/'reports/world-art-delivery.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
