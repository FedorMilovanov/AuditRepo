"""Deliberately damage copies only. Never rewrite the trusted manifest."""
from integrity import verify_terrain
from pathlib import Path
from tempfile import TemporaryDirectory
import json,shutil,os
from PIL import Image
verify_terrain()
base=Path.cwd()
with TemporaryDirectory() as d:
    for f in ['terrain.lock.json',*json.loads(Path('terrain.lock.json').read_text())]:
        shutil.copyfile(f,Path(d)/f)
    try:
        os.chdir(d)
        for f in ['all.png','local-mask.png','all7.webp','local7.webp']:
            if f.endswith('.png'):
                im=Image.open(f)
                im.load()
                im.putpixel((8,8),int(im.getpixel((8,8)))^1)
                im.save(f)
            else:
                shutil.copyfile(f.replace('7','6'),f)
            try:verify_terrain()
            except ValueError as e:
                assert f in str(e)
                print('rejected',f)
            else:raise AssertionError(f)
            shutil.copyfile(base/f,f)
        verify_terrain()
    finally:os.chdir(base)
