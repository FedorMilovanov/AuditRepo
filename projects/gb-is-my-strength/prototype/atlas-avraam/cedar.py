"""Multiscale cartographic hillshade in metric coordinates, derived from elevation grids."""
from relief import color
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur,distance_transform_edt as edt
def render(name,n,s,w,e,night=False):
 z=np.asarray(Image.open(name+'.png'),dtype='f')-10000
 m=np.asarray(Image.open(name+'-mask.png'),dtype='f')/255
 H,W=z.shape
 dy=(n-s)*111195/H
 dx=(e-w)*111195/W*np.cos(np.deg2rad(np.linspace(n,s,H,dtype='f')[:,None]))
 def shade(h,ex):
  y,x=np.gradient(h)
  x*=ex/dx
  y*=ex/dy
  normal=1/np.sqrt(1+x*x+y*y)
  return ((.66*x+.50*y+.62)*normal-.62)*.83+.17*((-.6*x+.42*y+.70)*normal-.70)
 broad=blur(z,9)
 mid=blur(z,2.1)
 small=blur(z,.55)
 light=.50*shade(small,5.6)+.33*shade(mid,10)+.17*shade(broad,19)
 light+=.10*np.tanh((small-mid)*950/dy/55)+.085*np.tanh((mid-broad)*900/dy/170)
 land=color(blur(z,1.3),[(-440,[89,148,132]),(0,[130,167,135]),(75,[174,190,139]),(210,[222,210,153]),(500,[246,218,162]),(800,[238,192,132]),(1350,[207,145,98]),(2050,[180,116,85]),(2850,[200,166,139]),(3500,[241,226,201]),(4450,[255,249,231])])
 land+=np.maximum(light,0)[:,:,None]*[158,190,224]
 land+=np.minimum(light,0)[:,:,None]*[186,142,99]
 # Thin coastal key and wave bands, ornamental only.
 d=edt(m<.5).astype('f')
 land-=np.exp(-edt(m>=.5)*1.6)[:,:,None]*[65,59,45]
 ocean=color(blur(np.maximum(0,-z),2),[(0,[73,158,159]),(130,[41,127,144]),(500,[22,93,119]),(1700,[10,68,94]),(3600,[8,49,76])])
 ocean+=np.exp(-d/8)[:,:,None]*[38,40,27]
 for a,k in [(1,52),(4,17),(8,9),(13,6)]:
  ocean+=k*np.exp(-((d-a)/.68)**2)[:,:,None]
 if night=='silver':
  # Keep the lowlands quiet. Combine directional highlights and local convexity.
  land=color(mid,[(-440,[36,57,65]),(0,[42,52,61]),(120,[47,55,64]),(500,[56,62,70]),(1150,[45,49,56]),(2200,[58,63,70]),(3200,[85,93,104]),(4400,[195,204,217])])
  crest=np.tanh((small-broad)*900/dy/260)
  gleam=np.maximum(0,light+.105*crest)
  shadow=np.minimum(0,light+.06*crest)
  land+=gleam[:,:,None]*[174,183,193]+shadow[:,:,None]*[44,45,46]
  land+=np.maximum(0,crest)[:,:,None]*[17,20,24]
  ocean=color(blur(np.maximum(0,-z),2),[(0,[23,47,62]),(180,[19,38,51]),(1000,[16,31,42]),(3500,[12,25,36])])
  ocean+=np.exp(-d/11)[:,:,None]*[12,40,58]+np.exp(-d/2.1)[:,:,None]*[9,41,52]
  land+=np.exp(-edt(m>=.5)*.8)[:,:,None]*[5,45,63]
 elif night:
  land=color(blur(z,1.3),[(-440,[25,74,79]),(0,[30,85,89]),(90,[58,94,96]),(250,[82,86,94]),(570,[114,88,83]),(950,[102,77,75]),(1550,[124,88,74]),(2450,[163,120,87]),(3400,[214,174,113]),(4450,[250,224,174])])
  land+=np.maximum(light,0)[:,:,None]*[226,188,119]
  land+=np.minimum(light,0)[:,:,None]*[133,93,42]
  ocean=color(blur(np.maximum(0,-z),2),[(0,[19,81,104]),(150,[7,54,78]),(500,[8,36,59]),(2000,[7,22,44]),(4400,[5,14,32])])
  ocean+=np.exp(-d/9)[:,:,None]*[12,36,45]
  for a,k in [(1,92),(4,29),(8,18),(13,12)]:
   ocean+=k*np.exp(-((d-a)/.68)**2)[:,:,None]*[1,.9,.51]
 rgb=land*m[:,:,None]+ocean*(1-m[:,:,None])
 im=Image.fromarray(np.uint8(np.clip(rgb,0,255)))
 if name=='local':
  y,x=np.ogrid[:H,:W]
  f=np.clip(np.minimum(np.minimum(x,W-1-x),np.minimum(y,H-1-y))/125,0,1)
  im.putalpha(Image.fromarray(np.uint8(255*f*f*(3-2*f))))
 im.save(name+('7' if night=='silver' else '6' if night else '5')+'.webp',quality=92,method=5)
if __name__=='__main__':
 render('all',41.2,26.682171063302636,27,50)
 render('local',34.4,29.3,33.4,37.4)
 render('all',41.2,26.682171063302636,27,50,True)
 render('local',34.4,29.3,33.4,37.4,True)
 render('all',41.2,26.682171063302636,27,50,'silver')
 render('local',34.4,29.3,33.4,37.4,'silver')
