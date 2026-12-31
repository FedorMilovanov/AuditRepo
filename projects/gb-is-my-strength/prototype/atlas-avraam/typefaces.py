"""Use unmodified Fontsource files and carry the original licenses offline."""
from pathlib import Path
import re,base64,hashlib,json,shutil
faces={'alegreya':['400','500-italic','600','700'],'cormorant-garamond':['700'],'lora':['600','500-italic'],'pt-serif':['700'],'pt-sans':['400','700']}
def prepare():
    root=Path('fonts')
    root.mkdir(exist_ok=True)
    for family,styles in faces.items():
        src=Path('node_modules/@fontsource')/family
        shutil.copyfile(src/'LICENSE',root/(family+'.txt'))
        for style in styles:
            blocks=(src/(style+'.css')).read_text().split('/* ')[1:]
            for b in blocks:
                if not any(b.startswith(family+'-'+lang+'-') for lang in ['cyrillic','latin']) or '-ext-' in b:continue
                file=re.search(r'files/(.*?woff2)',b)[1]
                shutil.copyfile(src/'files'/file,root/file)
    stamp={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(root.iterdir())}
    path=Path('fonts.lock.json')
    if path.exists() and json.loads(path.read_text())!=stamp:raise ValueError('Font inputs changed')
    path.write_text(json.dumps(stamp,indent=2)+'\n')
def css(proof=False):
    css=''
    for file,digest in json.loads(Path('fonts.lock.json').read_text()).items():
        raw=(Path('fonts')/file).read_bytes()
        assert hashlib.sha256(raw).hexdigest()==digest
        family=next(k for k in faces if file.startswith(k+'-') or file==k+'.txt')
        if not proof and family=='pt-serif':continue
        if file.endswith('.txt'):
            css+='/* '+raw.decode().replace('*/','* /')+' */\n'
            continue
        _,lang,w,style=file[:-6].rsplit('-',3)
        chars='U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116' if lang=='cyrillic' else 'U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212'
        enc=base64.b64encode(raw).decode()
        css+=f'@font-face{{font-family:{family};font-weight:{w};font-style:{style};font-display:swap;unicode-range:{chars};src:url(data:font/woff2;base64,{enc}) format("woff2")}}\n'
    return css
if __name__=='__main__':prepare()
