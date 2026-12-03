"""Export web delivery files; preserve every source PNG, dimensions and alpha."""
from pathlib import Path
from PIL import Image
import numpy as np
import hashlib,json,math
root=Path(__file__).resolve().parent.parent
sources={name:root/'art-source/skins'/f'{name}-v1.png' for name in ['cat','monkey','pig','dog','crab','turtle','hamster','guineaPig']}
sources['cat']=root/'art-source/skins/cat-v2.png'
sources['guineaPig']=root/'art-source/skins/guineaPig-v2.png'
sources['rabbitCombat']=root/'art-source/skins/rabbit-combat-v1.png'
sources['mouseCombat']=root/'art-source/skins/mouse-combat-v1.png'
sources['mouseBase']=root/'bunny-run/dist/assets/mouse-remake-v1.png'
report={}
for name,source in sources.items():
    image=Image.open(source).convert('RGBA');dest=root/'bunny-run/dist/assets'/f'{name}-illustrated-v1.webp'
    image.save(dest,'WEBP',quality=98,method=6,exact=True)
    a=np.asarray(image);b=np.asarray(Image.open(dest).convert('RGBA'))
    assert a.shape==b.shape and np.array_equal(a[:,:,3],b[:,:,3]),name+' alpha changed'
    mask=a[:,:,3]>=128;delta=a[:,:,:3].astype(float)-b[:,:,:3].astype(float)
    mse=float((delta[mask]**2).mean());psnr=round(10*math.log10(255**2/mse),2) if mse else 999
    assert psnr>=35,name+' delivery quality below threshold'
    report[name]={'source':str(source.relative_to(root)).replace('\\','/'),'asset':'/assets/'+dest.name,'width':image.width,'height':image.height,'alphaExact':True,'quality':98,'visibleRGB_PSNR':psnr,'sourceBytes':source.stat().st_size,'webBytes':dest.stat().st_size,'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest()}
    print(name,dest.stat().st_size,'bytes',psnr,'dB alpha exact')
(root/'reports/skin-web-delivery.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
