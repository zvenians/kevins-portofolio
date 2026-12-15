"""Encode reviewed captures only. Run from the repository root with Pillow."""
import json, hashlib, re, sys
from pathlib import Path
from io import BytesIO
from PIL import Image

def encode(source, width):
    with Image.open(source) as im:
        if im.format not in ['PNG','WEBP','JPEG'] or im.width*im.height>16000000:
            raise ValueError(source)
        frame=im.convert('RGB')
        frame.thumbnail((width,2400), Image.Resampling.LANCZOS)
        frame.info.clear()
        buf=BytesIO()
        frame.save(buf,'WEBP',quality=82,method=4)
        return buf.getvalue(),frame.size

def publish(rows):
    output={}
    for row in rows:
        slug=row['slug']
        if not re.fullmatch('[a-z0-9-]+',slug) or row['visibility']!='public' or row['role']!='public':
            raise ValueError(slug)
        original=Path(row['file'])
        if original.stat().st_size>10000000: raise ValueError(original)
        variants=[]
        for width in [320,640,960,1440]:
            data,(w,h)=encode(original,width)
            digest=hashlib.sha256(data).hexdigest()[:16]
            name=f'{slug}-{digest}.webp'
            Path('vercel-site/controlled-shots',name).write_bytes(data)
            variants.append(dict(file=name,w=w,h=h,bytes=len(data)))
            if w<width: break
        output.setdefault(slug,[]).append(dict(label=row['label'],date=row['date'],route=row['route'],role='public',variants=variants))
    Path('vercel-site/curated/edition/media.json').write_text(json.dumps(output,indent=2)+'\n')
if __name__=='__main__':
    publish(json.loads(Path(sys.argv[1]).read_text('utf8')))
