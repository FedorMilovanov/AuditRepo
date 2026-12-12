from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(844,390),(568,320)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.set_default_timeout(3900)
  errors=[]
  p.on('pageerror',lambda e: print(e) or errors.append(str(e)))
  p.goto(Path('Abraham.html').resolve().as_uri());p.wait_for_timeout(650)
  p.select_option('#sites','versions')
  p.click('#twoSites');p.wait_for_timeout(300)
  assert p.evaluate("""()=>{const d=document.querySelector('#duet'),r=d.getBoundingClientRect();return ['.terrain','#altitude','input','output'].every(s=>{const box=d.querySelector(s).getBoundingClientRect();return box.top>=r.top && box.bottom<=r.bottom+1})}""")
  p.screenshot(path=f'duet{w}.png')
  p.keyboard.press('Escape')
  p.select_option('#target','sodom');p.click('#twoSites')
  p.locator('#duet select').nth(1).select_option(index=2)
  p.wait_for_timeout(200)
  p.screenshot(path=f'sea{w}.png')
  p.keyboard.press('Escape')
  result=p.evaluate("""()=>{
    let inside=0,n=0,problems=[]
    const d=document.querySelector('#duet'),[a,b]=d.querySelectorAll('select')
    for(const place of alternatives){
     compare(place.id);document.querySelector('#twoSites').click()
     const r=d.querySelector('input'),s=d.querySelector('.terrain svg')
     function markers(i,j){
      const [u,v]=Array.from(s.querySelectorAll('.endpoint'),e=>e.getBoundingClientRect())
      const box=s.getBoundingClientRect()
      if(u.right>v.left&&v.right>u.left&&u.bottom>v.top&&v.bottom>u.top)problems.push(['overlap',place.id,i,j])
      for(const q of [u,v])if(q.left<box.left||q.right>box.right||q.top<box.top||q.bottom>box.bottom)problems.push(['edge',place.id,i,j])
     }
     for(let i=0;i<a.length;i++)for(let j=i+1;j<b.length;j++){
      a.selectedIndex=i;b.selectedIndex=j;b.onchange();markers(i,j);n++
      if(d.querySelector('#precision').dataset.inside==='true')inside++
      for(const field of d.querySelectorAll(".fullChoice"))if(field.offsetWidth&&(field.scrollWidth>field.clientWidth+1||field.textContent!==field.previousElementSibling.selectedOptions[0].textContent))problems.push(["label",place.id,i,j])
      if(d.scrollWidth>d.clientWidth+1)problems.push('overflow')
      for(const v of [0,128,256]){
       r.value=v;r.oninput()
       const dot=d.querySelector('#probe'),rect=s.getBoundingClientRect(),pt=dot.getBoundingClientRect()
       if(pt.x<rect.left||pt.right>rect.right||pt.top<rect.top||pt.bottom>rect.bottom)problems.push([place.id,i,j,v])
      }
      const text=d.querySelector('.distance').textContent
      a.selectedIndex=j;b.selectedIndex=i;b.onchange();markers(j,i)
      if(text!==d.querySelector('.distance').textContent)problems.push('reverse')
     }
     d.close()
    }
    return [n,problems,inside]
  }""")
  print(w,result[0],result[1][:10],errors)
  assert result[0]==56 and result[2]==7,result[2]
  assert not result[1] and not errors
  p.close()
