"""Original compact SVG drawings. Canvas 160 × 112. Symbolic, never survey geometry."""
import math
ink='#4b2c1f';earth='#cb7c46';gold='#efb95e';stone='#f6d692';cream='#ffefbc';shade='#86432e';teal='#285c57';blue='#185374'
def path(d,f='none',s=ink,w=1.6):
 return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}"/>'
def group(s,t):return f'<g transform="{t}">{s}</g>'
def oval(x,y,a,b,f,s=ink,w=1.5):return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" stroke="{s}" stroke-width="{w}"/>'
def ground():
 return path('M7 91 L32 83 63 84 92 76 129 82 155 94 118 103 66 105 27 99Z','#a97443','none')+path('M6 94L36 91M24 99L49 98M131 98L154 95M93 105L123 103M16 87L37 84',ink,ink,1)
def palm(x,y,k=1):
 t=path('M-3 0 Q3 -20 -1 -43 L3 -43 Q7 -22 3 0Z',earth)
 t+=''.join(path(f'M-1 {-i}l5 -2',w=1) for i in range(3,40,4))
 for sign in (-1,1):
  for deg in [-50,-17,12,43]:
   t+=group(path('M0 0 Q14 -17 29 -2L21 -5 22 -2 14 -6 15 -3 8 -4Z',teal,ink,1)+path('M2 -1Q13 -10 23 -6',s='#bdc478',w=.9),f'translate(1 -41) scale({sign} 1) rotate({deg})')
 return group(t,f'translate({x} {y}) scale({k})')
def block(x,y,w,h,depth=13,wall=earth):
 a=w*.69;b=w-a
 s=path(f'M0 0L{a} {depth}v{-h}L0 {-h}Z',wall)+path(f'M{a} {depth}L{w} 0v{-h}L{a} {depth-h}Z',shade)
 s+=path(f'M0 {-h}l{b} {-depth} {a} {depth} {-b} {depth}Z',stone)
 for i in range(4,h,5):
  s+=path(f'M1 {-i}l{a-1} {depth} {b-1} {-depth}',s='#643521',w=.65)
  for j in range(5+i%2*5,int(a)-2,11):s+=path(f'M{j} {j*depth/a-i}v-4',w=.55)
 for j in range(3,int(b),4):s+=path(f'M{a+j} {depth*(1-j/b)-1}v{2-h}',s='#542b24',w=.9)
 return group(s,f'translate({x} {y})')
def ur():
 s=ground()+palm(17,85,.81)+block(17,85,125,22,14)+block(31,60,95,16,11,'#da9554')+block(44,40,66,12,8)
 s+=path('M17 86L70 50 85 51 142 84 134 88 83 61 74 61 25 90Z',gold)
 s+=path('M68 55L83 57 59 106 31 101Z',cream)
 for i in range(1,13):
  u=i/13
  s+=path(f'M{68-u*37} {55+u*46}l{15+13*u} {2+3*u}',s=shade,w=1.9)
 s+=path('M66 54L30 101 24 99 62 50ZM84 54L60 106 66 104 89 56Z',earth)
 s+=path('M66 52V39L77 36 88 41V55L81 53V44L74 43V53Z',gold)
 return s+palm(138,92,.57)
def dan():
 s=ground()+block(8,89,43,47,7)+block(107,88,44,47,7)
 s+=path('M38 92V23L111 21 117 91Z',earth)+path('M38 23L51 14 122 15 111 21Z',cream)
 for i in range(26,90,5):
  s+=path(f'M40 {i}h70',s=shade,w=.95)
  for j in range(42+i%2*6,110,12):s+=path(f'M{j} {i}v4',s=shade,w=.8)
 for r,col in [(31,stone),(26,earth),(21,ink)]:
  s+=path(f'M{76-r} 93V62a{r} {r} 0 0 1 {r*2} 0V93Z',col)
 for i in range(15):
  a=i*math.pi/14
  s+=path(f'M{76+22*math.cos(a)} {62-22*math.sin(a)}l{9*math.cos(a)} {-9*math.sin(a)}',w=1)
 return s+path('M64 93V63Q66 39 85 49Q71 46 69 67V93Z',shade)+path('M55 92L97 91 120 102 37 105Z',stone)+path('M52 96h52M46 100h66')
def well():
 s=ground()+palm(121,85,1.1)+palm(34,90,.7)
 s+=path('M36 58V86C37 108 115 108 116 86V58Z',earth)
 for y in (58,68,78):s+=path(f'M36 {y}c0 21 80 21 80 0',w=1.3)
 for i in range(8):
  a=i*math.pi/7
  s+=path(f'M{76+39*math.cos(a)} {59+16*math.sin(a)}v27',w=1)
 s+=oval(76,58,41,17,stone)+oval(76,58,30,11,ink)+path('M50 62Q78 50 102 62Q76 74 50 62Z',blue)+path('M62 62h11m6 -2h11',s=cream)
 return s+path('M101 69q18 5 10 20t-15 3q-2 -12 12 -5',s=cream,w=3)
def wall():
 s=ground()+block(9,83,132,27,11)+block(10,84,38,53,8,stone)+block(103,88,43,61,9)+block(55,70,42,29,6)
 for i in range(3):s+=path(f'M{61+11*i} {44+2*i}v13',s=ink,w=4)
 return s+path('M12 89L56 80 78 87 111 91 125 101 43 103Z','#c28c57')+path('M13 95l35 -6 11 4 21 -3 33 8M28 99l29 -2 19 3 15 -3',s=shade,w=1)
def stoneText(s,x,y,n,width):
 for row in range(n):
  at=y+row*5.4
  for i in range(width):
   u=x+6*i
   s+=path(f'M{u} {at}l4 1 -2 1 -1 2Z' if (row+i*i)%3 else f'M{u} {at}h4l-2 4Z',ink,ink,.5)
 return s
def tablet():
 s=path('M23 27L30 18 123 10 137 19 133 85 119 95 31 99 21 91Z',shade)
 s+=path('M23 27Q25 12 38 14L114 8Q129 6 128 20L124 78Q123 89 111 87L34 94Q20 95 21 83Z','#dc9958')
 s+=group(stoneText('',31,25,10,15)+path('M28 47h92M28 48h92M28 81h88',s=shade,w=1),'rotate(-4 78 50)')
 return s+path('M29 22L37 18 109 13M26 29L25 77',s=cream,w=2)+path('M123 39L112 47 115 51 107 57M83 11L80 18 84 22',s=shade,w=2)
def stela():
 s=ground()+palm(31,88,.78)+palm(127,87,.66)
 s+=path('M48 95L47 33A32 27 0 0 1 111 33V91L103 98Z',shade)+path('M48 95V34A28 26 0 0 1 104 34V98Z',stone)
 s+=path('M58 31Q77 50 94 31Q75 61 58 31Z',teal)
 return stoneText(s,55,53,7,7)+oval(76,25,6,6,gold)
def mural():
 s=path('M18 90L11 37 22 17 42 17 51 10 99 13 106 20 130 15 145 38 141 87 126 100 59 94 41 100Z','#a84b35')
 s+=path('M23 24H134V87H23Z',teal,stone,3)+path('M30 29H127V82H30Z',stone)
 for x in (45,112):s+=palm(x,81,.67)
 s+=path('M65 47Q80 49 95 47L89 56Q103 73 84 77H76Q57 73 71 56Z',earth)
 s+=path('M68 58H91M67 64H93M68 70H92',s=cream,w=2)
 for sign in [1,-1]:
  s+=group(path('M78 47C75 17 48 32 59 46S54 66 52 75M82 48C82 19 57 31 63 43S60 64 58 75',s=blue,w=2.3),f'translate({80-sign*80} 0) scale({sign} 1)')
 return s
def oak():
 s=ground()+path('M55 97Q73 87 71 66L41 40 77 57 76 32 85 53 116 37 90 65Q83 90 101 97L78 94Z',shade)
 for i,(x,y,r) in enumerate([(41,49,22),(55,32,19),(81,26,22),(106,32,19),(119,49,22),(67,49,17),(95,48,13)]):
  foliage=[teal,'#466446','#7d874d'][i%3]
  def edge(j):
   a=math.pi*j/10
   f=r*(1+.09*math.sin(11*a+i)+.06*math.cos(7*a))
   return f'{x+f*math.cos(a):.2f} {y+f*.79*math.sin(a):.2f}'
  s+=path('M'+edge(0)+''.join('Q'+edge(j)+' '+edge(j+1) for j in range(1,20,2))+'Z',foliage)
  for j in range(7):
   s+=path(f'M{x-r*.65+j*r*.18} {y+r*.24+2*math.cos(j)}l4 -2',s='#1c4233',w=1.5)
  for j in range(5):s+=path(f'M{x-r*.66+j*r*.23} {y-r*.32+3*(j%2)}l4 -3',s='#ced080',w=1.4)
 return s+path('M82 100L114 64 151 94 119 100Z',cream)+path('M114 64L119 100 98 99Z',earth)+path('M114 74L115 100 104 100Z',ink)
def fort():return ground()+palm(29,78,.97)+block(35,79,106,28,12,stone)+block(38,89,30,44,6)+block(97,91,31,44,5)+path('M74 95V77H87V97Z',ink)+path('M12 98Q42 84 67 103Q33 110 12 98Z',teal)
def urn():
 s=ground()+path('M51 18L102 18 95 29Q139 62 91 94L90 99H63L62 94Q17 62 59 29Z',earth)
 s+=path('M53 33Q26 26 30 47Q31 60 43 64M98 33Q129 26 125 47Q124 60 111 64',s=ink,w=5)
 return s+oval(76,17,26,6,stone)+oval(76,17,19,3,ink)+path('M45 47Q77 59 108 47M45 51Q77 63 108 51M45 69Q77 80 109 69',s=shade,w=3)+path('M53 43Q66 31 64 29M51 58Q48 76 68 90',s=cream,w=3)
def pictures():
 return {k:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 112" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+v()+'</svg>' for k,v in dict(ur=ur,dan=dan,beersheba=well,shechem=wall,babylon=tablet,harran=stela,mari=mural,hebron=oak,kadesh=fort,gerar=urn).items()}
