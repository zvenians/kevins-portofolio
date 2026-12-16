from pathlib import Path
from PIL import Image, ImageDraw
import json, hashlib, sys
site=Path("vercel-site")
media=json.loads((site/"curated/edition/media.json").read_text())
files=set()
groups=sum(map(len,media.values()))
sheet=Image.new("RGB",(4*360,((groups+3)//4)*235),"#101714")
draw=ImageDraw.Draw(sheet)
i=total=0
for slug, gallery in media.items():
    for row in gallery:
        assert row['role']=='public'
        if slug=='ypab-academic':
            assert row['captureRole']=='student-demo' and row['source']=='local-demo'
        for v in row['variants']:
            path=site/'controlled-shots'/v['file']
            data=path.read_bytes()
            digest=hashlib.sha256(data).hexdigest()
            assert path.name==slug+'-'+digest[:16]+'.webp'
            assert v.get('sha256',digest)==digest and len(data)==v['bytes']
            with Image.open(path) as img:
                assert img.size==(v['w'],v['h'])
                img.verify()
            if path not in files: total+=len(data)
            files.add(path)
        with Image.open(path) as img:
            img.thumbnail((346,200))
            x=i%4*360
            y=i//4*235
            sheet.paste(img,(x+7,y))
            draw.text((x+8,y+205),slug+" / "+row['label'],fill="white")
        i+=1
if len(sys.argv)>1:sheet.save(sys.argv[1],quality=92)
print(len(media),groups,len(files),total)
