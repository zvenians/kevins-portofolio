"""Re-encode a reviewed batch. Only explicitly approved input hashes can enter production."""
from pathlib import Path
import hashlib, json, sys, runpy
encode = runpy.run_path('scripts/edition-media.py')['encode']
site = Path('vercel-site')
base = site/'curated/edition/media.json'
directory = Path(sys.argv[1])
reviews = json.loads(Path(sys.argv[2]).read_text('utf8'))
media = json.loads(base.read_text('utf8'))
digest = lambda data: hashlib.sha256(data).hexdigest()
for key, approval in reviews.items():
    src = directory/(key+'.png')
    assert digest(src.read_bytes()) == approval['sha256']
    if key.startswith('lab-'):
        dest = site/'public/demo-shots'/(key[4:]+'.webp')
        assert dest.is_file() and dest.parent == site/'public/demo-shots'
        dest.write_bytes(encode(src, 960)[0])
        continue
    meta = json.loads(src.with_suffix('.json').read_text('utf8'))
    slug, index = key.rsplit('_',1)
    assert slug in media and meta['slug']==slug and meta['status']==200
    student = slug=='ypab-academic'
    assert (meta['source']=='local-demo') == student
    variants=[]
    for width in [320,640,960,1440]:
        data,(w,h)=encode(src,width)
        file=slug+'-'+digest(data)[:16]+'.webp'
        (site/'controlled-shots'/file).write_bytes(data)
        variants.append(dict(file=file,w=w,h=h,bytes=len(data),sha256=digest(data)))
        if w>=meta['width']: break
    row=dict(label=approval['label'],date=meta['at'][:10],route=meta['route'],role='public',
        captureRole='student-demo' if student else 'public',source=meta['source'],capturedAt=meta['at'],
        viewport=[meta['width'],meta['height']],dpr=1,originalSha256=approval['sha256'],variants=variants)
    i=int(index)
    if i==len(media[slug]):media[slug].append(row)
    else:media[slug][i]=row
base.write_text(json.dumps(media,indent=2)+'\n',encoding='utf8')
