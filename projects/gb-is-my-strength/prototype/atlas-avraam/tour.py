"""Record a local Chromium walkthrough. Preserve the actual frame timestamps."""
import base64,os,subprocess,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1360,height=860),reduced_motion='no-preference')
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.evaluate('document.fonts.ready');p.wait_for_timeout(1450)
 p.set_default_timeout(5000)
 d=p.context.new_cdp_session(p)
 frames=[]
 def capture(f):
  d.send('Page.screencastFrameAck',dict(sessionId=f['sessionId']))
  path=Path(tmp)/('%06d.jpg'%len(frames))
  path.write_bytes(base64.b64decode(f['data']))
  frames.append((path,f['metadata']['timestamp']))
 d.on('Page.screencastFrame',capture)
 d.send('Page.startScreencast',dict(format='jpeg',quality=91,everyNthFrame=1))
 p.wait_for_timeout(1800)
 for sel in ['#begin','#next','#next','#museum','#cabinet button:first-child','#reveal','#restoreFrame']:
  p.click(sel);p.mouse.move(22,14)
  p.wait_for_timeout(2900 if sel in ['#reveal','#begin','#next'] else 2050)
 p.keyboard.press('Escape');p.select_option('#area',index=0);p.wait_for_timeout(1450)
 assert p.evaluate("camera.viewBox.baseVal.width>=1899"),p.evaluate("camera.getAttribute('viewBox')")
 p.select_option('#artwork',index=5);p.wait_for_timeout(1700)
 d.send('Page.stopScreencast')
 script=Path(tmp)/'frames.txt'
 script.write_text(''.join(f"file '{path}'\nduration {max(.001,t2-t):.4f}\n" for (path,t),(_,t2) in zip(frames,frames[1:]+[(None,frames[-1][1]+1.5)]))+f"file '{frames[-1][0]}'\n")
 print(len(frames),frames[-1][1]-frames[0][1])
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(script),'-vf','fps=25,format=yuv420p','-c:v','libx264','-threads','2','-crf','18','-preset','veryfast','-movflags','+faststart','../Abraham-W08.mp4'],check=True)
