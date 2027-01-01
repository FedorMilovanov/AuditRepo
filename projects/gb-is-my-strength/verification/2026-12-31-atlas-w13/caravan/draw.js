// An original, silent marginal illustration. All distances below are paper units.
// Relief sampled from W13. The actors receive no map coordinates.
function drawJourney(canvas,t,sheet,index) {
  const theme=[
    [['#132338','#5d535d','#ce6652','#ffad60','#fcd382'],['b56950','984942','653a38','37333c'],.73,101],
    [['#1a3b50','#46737c','#c68d64','#f7c381','#fcd89b'],['b46b47','a95f40','603d35','392f34'],.32,88],
    [['#112333','#495165','#b3665d','#fb9562','#ffcf80'],['bc6551','9e4b46','653443','393241'],.66,88],
    [['#192239','#48587a','#96778e','#e59172','#ffd391'],['ab7467','795165','44415a','233448'],.64,72],
    [['#163044','#596879','#ca8568','#ffb764','#ffdf99'],['c47654','994849','6a3d46','393640'],.674,82],
    [['#332a3f','#845362','#c76c55','#f8994d','#ffcb76'],['cc7451','ad5445','723939','45313a'],.37,90],
    [['#0c182b','#203659','#5b6282','#bd7472','#ffd37d'],['a46265','75465a','443553','18293e'],.7,51],
    [['#162d42','#546175','#b77a73','#ff9860','#fccf84'],['ba715c','9c5046','55363e','323340'],.52,110]
  ][index]
  const H=216, W=H*canvas.clientWidth/canvas.clientHeight
  const dpr=Math.min(3,Math.max(1.7,devicePixelRatio))
  const scale=Math.min(2.6,dpr*canvas.clientHeight/H)
  const {sin,cos,PI,max,min,abs,pow}=Math, tau=2*PI
  const clip=x=>min(1,max(0,x)), smooth=x=>clip(x)**2*(3-2*clip(x))
  const lead=t<.12?t*t/.24:t>.88?.88-(1-t)**2/.24:t-.06
  const progress=lead/.88
  const ink='#10212a', dark='#222a2e', blue='#334c53', rust='#a44930', wheat='#edbd70', pale='#ffe8aa'
  const ground=180
  let c=canvas.getContext('2d',{alpha:false})
  const group=(x,y,k,fn,angle=0)=>{
    c.save();c.translate(x,y);c.scale(k,k);if(angle)c.rotate(angle);fn();c.restore()
  }
  function dot(x,y,rx,ry,col,angle=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fill()
  }
  function path(d,col,stroke,width=1) {
    const p=new Path2D(d)
    if(col){c.fillStyle=col;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function line(col,w,...points) {
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  function grad(y,h,stops){
    const g=c.createLinearGradient(0,y,0,y+h)
    stops.forEach(([a,b])=>g.addColorStop(a,b));return g
  }
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function set(ctx) {ctx.setTransform(scale,0,0,scale,0,0);ctx.lineJoin='round';ctx.lineCap='round'}
  const stride=64
  const distance=8*stride, shift=Math.max(120,distance-Math.min(.253*W,344))
  if(canvas.width!==Math.ceil(W*scale)||canvas.height!==Math.ceil(H*scale)||!canvas.prints||canvas.prints.index!==index) {
    canvas.width=Math.ceil(W*scale);canvas.height=Math.ceil(H*scale)
    // Cached, seeded plates keep all small marks fixed to the landscape.
    let seed=83522+81*index
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    function layer(limit,draw){
      const paper=document.createElement('canvas')
      paper.width=Math.ceil((W+limit+2)*scale);paper.height=Math.ceil(H*scale)+1
      const old=c;c=paper.getContext('2d');set(c);draw(W+limit+1);c=old
      return paper
    }
    const sky=layer(0,w=>{
      box(0,0,w,H+1,grad(0,148,theme[0].map((v,i)=>[i*.25,v])))
      const x=w*theme[2],y=theme[3]
      const halos=c.createRadialGradient(x,y,15,x,y,185)
      halos.addColorStop(0,'#ffe980cc');halos.addColorStop(.47,'#ffa34056');halos.addColorStop(1,'#ff853600')
      box(x-185,0,370,172,halos)
      if(index===6){
        dot(x,y,17,17,'#ffecbe');dot(x-6,y-4,15,15,'#505573')
      }else dot(x,y,31,31,'#fff1b7')
      for(let i=0;i<(index===6?220:70);i++){
        const a=rnd()*w,b=rnd()*51
        dot(a,b,rnd()*.85,.6,'#ffe3bd96')
      }
      for(let i=0;i<21;i++){
        let a=rnd()*(w+150)-165,b=15+rnd()*78,l=40+rnd()*175
        for(let j=0;j<20;j++){
          const dx=rnd()*l
          line(j<11?'#72374912':'#f6ce902e',.5+rnd()*.85,a+dx,b+rnd()*5,a+dx+rnd()*l*.58,b+1+rnd()*3)
        }
      }
    })
    function ridges(w,y,amp,col,phase) {
      const relief=x=>y+amp*(sin(x*.013+phase)*.61+cos(x*.0234+phase)*.22+sin(x*.047-phase)*.18+cos(x*.137+phase)*.064+sin(x*.57)*.045)
      let d='M0 216'
      for(let x=0;x<=w+3;x+=2)d+='L'+x+' '+(relief(x)+rnd()*2)
      path(d+'V217Z',col)
      for(let x=0;x<w;x+=2+rnd()*5){
        const b=relief(x)+1,h=3+rnd()*12
        if(relief(x+4)<b)line('#ffe09535',.6,x,b,x-5,b+h*.4,x-9,b+h)
      }
    }
    function grove(x,y,k,color){
      group(x,y,k,()=>{
        let clusters=[]
        function branch(x,y,len,a,girth,depth) {
          const xf=x+cos(a)*len,yf=y+sin(a)*len, bend=(rnd()-.5)*len*.6
          const a1=x*.55+xf*.45+bend,b1=y*.5+yf*.5
          line(color,girth,x,y,a1,b1,xf,yf)
          if(girth>4)line('#d5924e86',.8,x-girth*.39,y,a1-girth*.39,b1,xf-girth*.33,yf)
          if(depth>0){
            branch(xf,yf,len*(.64+rnd()*.29),a-.12-rnd()*.57,girth*.66,depth-1)
            branch(xf,yf,len*(.58+rnd()*.36),a+.14+rnd()*.68,girth*.63,depth-1)
          }else clusters.push([xf,yf])
        }
        path('M-28 1 Q-11 -3 -12 -38 L-10 -66 -2 -39 7 -71 5 -34 Q8 -3 25 0Z',color)
        for(let i=0;i<8;i++)branch(-5,-28-rnd()*19,31+29*rnd(),-2.95+i*.38,5+rnd()*6,4)
        for(const [x,y] of clusters) {
          const r=9+rnd()*12
          for(let j=0;j<18;j++){
            const b=r*rnd(),q=rnd()*tau
            dot(x+b*cos(q),y+b*.64*sin(q),2+rnd()*7,2+rnd()*4,color,q*.28)
          }
        }
        for(const [x,y] of clusters)for(let j=0;j<11;j++){
          const dx=x+(rnd()-.5)*33,dy=y-rnd()*15
          dot(dx,dy,1+rnd()*3,.8+rnd(),rnd()>.5?'#fcba6345':'#82928c42',rnd()*1.7-1)
        }
        for(let j=0;j<12;j++)line('#f9ad6138',.5,-13+rnd()*18,-1,-10+rnd()*11,-19,-10+rnd()*12,-45)
      })
    }
    // Orthographic rows of the local elevation grid, sampled north to south.
    // The projected rows overlap, so a nearby slope hides a distant one.
    // Variable vertical gain helps separate ridgelines in an illustrated view.
    const [nx,ny]=sheet.size, grid=atob(sheet.levels), delta=sheet.hi-sheet.lo
    if(grid.length!==nx*ny)throw Error('Неполная сетка высот')
    const amplitude=min(100,delta*.088+6)
    const elevated=sheet.lo<0&&sheet.hi>700
    function reliefLayer(lo,hi,depth) {
      return layer(shift*depth,w=>{
        const sx=w/(nx-1),bands=theme[1].map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)))
        const n=(x,y)=>grid.charCodeAt(x+y*nx)/255
        for(let row=lo;row<hi;row++){
          const d=row/(ny-1),tone=d*(bands.length-1)
          const b=min(bands.length-2,Math.floor(tone)),u=tone-b
          const color=bands[b].map((v,i)=>v*(1-u)+bands[b+1][i]*u)
          // Establish the skyline and vary light with the slope of each facet.
          const y=x=>125+d*62 - amplitude*(n(x,row)-(elevated?.12:0))
          const ridge=new Path2D()
          ridge.moveTo(0,H+1)
          for(let x=0;x<nx;x++)ridge.lineTo(x*sx,y(x))
          ridge.lineTo(w,H+1)
          c.fillStyle='rgb('+color.join(',')+')'
          c.fill(ridge)
          for(let x=1;x<nx-1;x++){
            const dz=(n(x-1,row)-n(x+1,row))*amplitude
            const light=(dz>0?1:-1)*min(1,abs(dz)*.34)
            if(abs(light)<.025)continue
            const k=y(x)
            c.fillStyle=light>0?'rgba(255,218,148,'+light*.43+')':'rgba(18,30,46,'+(-light*.39)+')'
            c.beginPath();c.moveTo((x-1)*sx,k);c.lineTo(x*sx,k)
            c.lineTo(x*sx+dz*.6,k+2+abs(dz)*.54);c.lineTo(x*sx-sx,k+2);c.fill()
          }
        }
      })
    }
    const far=reliefLayer(0,36,.028),middle=reliefLayer(36,71,.065),nearby=reliefLayer(71,96,.115)
    function palm(x,y,z,color) {
      group(x,y,z,()=>{
        path('M-3 1 Q1 -30 -5 -64 L-1 -65 Q5 -40 3 1Z',color)
        for(let k=0;k<16;k++){
          const a=(k+.5)*.352-2.8
          const dx=Math.sin(a)*(26+rnd()*14),dy=-Math.cos(a)*(14+rnd()*9)
          const cx=dx*.66-3,cy=-79+dy*.57-rnd()*7
          path('M-3 -63 Q'+cx+' '+cy+' '+dx+' '+(dy-59),null,color,1.3)
          for(let j=0;j<28;j++){
            const t=j/28,p=1-t,l=(3+6*sin(PI*t))*(.53+rnd()*.65)
            const u=p*p*-3+2*p*t*cx+t*t*dx,v=p*p*-64+2*p*t*cy+t*t*(dy-58)
            line(color,.86,u,v,u+dx*.101,v+l)
          }
        }
        for(let j=0;j<16;j++)line('#a877503d',.48,-1,-64+j*3,-4,-61+j*3)
      })
    }
    const scenery=layer(shift*.32,w=>{
      if([0,1,7].includes(index)) {
        const river=grad(144,26,[[0,'#556771'],[.47,'#ecc587'],[.72,'#e69b63'],[1,'#67443e']])
        box(0,146,w,27,river)
        if(index===0){
          // A stepped silhouette above the plain, part of the drawing only.
          group(W*.55,147,.73,()=>{
            for(let j=0;j<3;j++){
               const left=-48+j*12,top=-13-j*11,right=48-j*12
               path('M'+left+' '+(top+14)+' l4 -15 h'+(right-left-8)+' l4 15Z','#603536')
               path('M'+(right-4)+' '+(top-1)+' l17 -3 4 15 -17 3Z','#af6445')
               line('#efaa6a',1,left+4,top-1,right-4,top-1,right+13,top-4)
               for(let x=left+9;x<right-6;x+=8)line('#814035',1.8,x,top+2,x-1,top+12)
            }
            path('M-12 -36v-10h21v10Z','#583737');box(9,-46,6,10,'#c47645')
            path('M-25 0L-6 -26H3L15 0Z','#844035')
            line('#d58955',1.8,-25,0,-6,-26,3,-26,15,0)
            for(let j=0;j<40;j++){
              const x=rnd()*198-90,h=rnd()*10
              box(x,-h,5+rnd()*10,h,'#503136');box(x+1,-h,1,h,'#ab6854')
            }
          })
        }
        for(let i=0;i<1220;i++){
          const x=rnd()*w,y=146+23*rnd()
          line(rnd()<.48?'#ffebba99':'#61373666',.3+rnd()*.55,x,y,x+2+rnd()*21,y)
        }
        for(let i=0;i<(index===6?220:70);i++){
          const x=rnd()*w
          dot(x,146,3+13*rnd(),.8+rnd()*2,'#493739')
          if(i%3===0)palm(x,146,.07+rnd()*.14,'#483436')
        }
        for(const x of [W*.034,W*.071,W*.84+shift*.165])palm(x,166,.7+rnd()*.68,'#232a2e')
      } else {
        ridges(w,164,9,index===3?'#393644':'#744339',1.8)
        if(index!==6)for(let j=0;j<24;j++)grove(rnd()*w,165,.046+.086*rnd(),'#473338')
        if(index===4) {
          const town=W*.27
          for(let i=0;i<34;i++){
            const x=town+rnd()*114,y=149-10*sin((x-town)/114*PI)-rnd()*6,h=3+rnd()*8
            box(x,y,6+rnd()*11,h+13,'#553638');box(x,y,2+rnd()*3,h+8,'#da8851')
            line('#f8b96c',.75,x,y,x+8,y);box(x+6,y+2,1.3,2,'#432f34')
          }
        }
        if(index===2||index===4)grove(W*.055,163,.52,'#2c3032')
        if(index===3||index===5)grove(W*.97+shift*.16,169,.41,'#292d34')
      }
    })
    const road=layer(shift,w=>{
      box(0,169,w,50,grad(169,40,[[0,'#d8954e'],[.29,'#fad078'],[.36,'#9b5031'],[.82,'#392b2b'],[1,ink]]))
      for(let j=0;j<2400;j++){
        const x=rnd()*w,y=169+rnd()*37
        line(rnd()<.36?'#ffd57588':'#40242e60',.4+rnd()*1.1,x,y,x+rnd()*14,y+rnd()*.7)
      }
      const root=W*.89+shift
      if(index===4){
      grove(root+98,173,.76,'#273034')
      grove(root,176,1.18,'#15262c')
      for(let j=0;j<100;j++){
        const x=root+(rnd()-.37)*156
        dot(x,177-rnd()*6,2+rnd()*6,2+rnd()*4,'#202930')
      }
      } else if(index===2||index===5){
        grove(root+24,174,index===2?.86:.40,'#1e2b30')
      } else if([0,7].includes(index)){
        palm(root+23,175,1.68,ink)
        palm(root+42,175,1.12,'#293034')
      }
    })
    const rocks=layer(shift*1.35,w=>{
      ridges(w,204,10,ink,2.4)
      for(let j=0;j<w*.68;j++){
        const x=rnd()*w,y=196+sin(x*.04)*5+rnd()*17
        dot(x,y,rnd()*12,rnd()*5,ink,rnd()*.5-.25)
        if(rnd()<.12)for(let k=0;k<12;k++)line(ink,.3+rnd()*1.4,x,y,x-9+rnd()*19,y-22*rnd())
      }
    })
    const grain=layer(0,w=>{
      for(let i=0;i<w*38;i++){
        const x=rnd()*w,y=rnd()*H
        box(x,y,.6+rnd()*.68,.35+rnd()*.49,rnd()<.5?'#2a19251e':'#fff0c51f')
      }
    })
    canvas.prints={index,sky,far,middle,nearby,scenery,road,rocks,grain}
  }
  const {sky,far,middle,nearby,scenery,road,rocks,grain}=canvas.prints
  set(c)
  function show(plate,depth) {c.drawImage(plate,-shift*depth*progress,0,plate.width/scale,plate.height/scale)}
  show(sky,0)
  for(let i=0;i<7;i++){
    const x=W*(.105+i*.047)+t*101,y=38+sin(i*4.3)*12-9*t,z=1.5+2*sin(17*t+i)
    line('#4b4141',1,x-5,y-z,x-2,y-z*.86,x,y,x+3,y-z,x+6,y-z*.75)
  }
  show(far,.028);show(middle,.065);show(nearby,.115);show(scenery,.32);show(road,1)
  const headX=W*.506+(distance-shift)*progress
  const atRest=smooth((progress-.938)/.062)
  function step(q,pitch,duty,lift) {
    const f=q-Math.floor(q),s=clip((f-duty)/(1-duty))
    return [(pitch*(duty/2-f+smooth(s)))*(1-atRest),-lift*sin(PI*s)**2*(1-atRest)]
  }
  // Two rigid segments. Solve the knee or elbow towards the intended bend.
  function joint(x,y,u,v,a,b,sign) {
    const dx=u-x,dy=v-y,l=Math.hypot(dx,dy)||1
    const w=(l*l+a*a-b*b)/(2*l),d=sign*Math.sqrt(max(0,a*a-w*w))
    return [x+(w*dx-d*dy)/l,y+(w*dy+d*dx)/l]
  }
  function pilgrim(x,z,seed,cloth,band,staff,base=ground,garb="mantle"){
    const q=progress*distance/(stride*z)+seed
    const sway=(1-atRest)*sin(tau*q),lift=(1-atRest)*cos(2*tau*q)*1.32
    group(x,base,z,()=>{
      dot(-12,-.2,38,1.7,'#3a272999')
      const hip=-49+lift
      for(const side of [-1,1]){
        const [u,v]=step(q+(side>0?.5:0),stride,.565,9),foot=u+side*3
        const [a,b]=joint(0,hip,foot,v-3,26,26,-1)
        line(side===1?dark:ink,6,0,hip,a,b,foot,v-3)
        line('#b96c3e',1.2,a+2,b+2,foot+2,v-5)
        path('M'+(foot-3)+' '+(v-5)+'l6 1 7 3 -1 1h-13Z',ink)
      }
      group(0,lift,1,()=>{
        const hem=-16+2*sway,fly=-21-4*sway
        path('M-8 -85 Q-17 -75 -15 -56 L'+fly+' '+hem+' Q-6 -12 17 -16 L9 -50 12 -75 5 -87Z',ink,ink,2)
        path('M-8 -83 Q-14 -75 -11 -49 L'+(fly+3)+' '+(hem-1)+' Q-5 -19 13 -17 L6 -50 11 -73 7 -85Z',cloth)
        path('M-8 -79 L-8 -48 -14 -20 -6 -37 -5 -20 2 -56 4 -19 9 -21 4 -59Z','#191e2f78')
        line(band,1.6,fly+3,hem-4,-3,-21,13,-21)
        line(wheat,.85,fly+3,hem-2,-3,-19,14,-19)
        line(ink,4,-11,-55,0,-53,8,-55)
        line(wheat,.9,-11,-56,0,-54,8,-56)
        path('M-4 -87L-3 -94 -7 -99 -3 -107 8 -108 12 -102 12 -98 15 -94 12 -93 11 -87 5 -84Z','#8a452e',ink,1.7)
        if(staff)path('M5 -95L7 -93 12 -92 11 -84 8 -81 3 -85 2 -94Z',ink)
        dot(10,-98,1,.65,ink)
        path('M-9 -101Q-7 -114 5 -112Q14 -111 13 -102L6 -103 -1 -98 -5 -87 -18 -73 -13 -88Z',band,ink,1.7)
        line('#fff0bc',1.8,-7,-105,0,-108,10,-108)
        line(ink,1.2,-9,-101,3,-105,13,-104)
        path('M-4 -100L4 -100 -2 -90 -3 -82 7 -77 -4 -70 -15 -72 -17 -56 -28 -46 -23 -67 -14 -83Z',band,ink,1.2)
        line('#352d2db0',1.3,-4,-96,-8,-83,-17,-72,-23,-53)
        line('#fff1bd',1.3,-13,-76,-6,-74,3,-77)
        if(garb==='veil'){
          path('M7 -106Q-6 -117 -13 -103Q-18 -89 -18 -77L-26 -45Q-13 -50 -9 -63L1 -84Z',band,ink,1.3)
          line(pale,1,-17,-61,-11,-87,-7,-102,3,-108)
          line(rust,1.2,-22,-52,-18,-65,-14,-87)
        }
        if(garb==='bundle'){
          path('M-16 -75Q-31 -81 -33 -59L-28 -44L-15 -46Z','#a6683c',ink,2)
          line(wheat,1.5,-29,-68,-17,-66,-29,-53,-15,-50)
          path('M-6 -99Q-2 -106 6 -106L13 -104L12 -110Q-7 -119 -10 -105Z',rust,ink,1.4)
        }
        const [stick,tip]=step(q+.5,stride,.49,9)
        const gripX=21+stick*.35,gripY=-66+sway*2
        if(staff) {
          const gx=22+stick,gy=tip-lift,tx=gripX+(gripX-gx)*.58,ty=gripY-(gy-gripY)*.58
          line(ink,3.8,gx,gy,gripX,gripY,tx,ty,tx+2,ty-3)
          line('#e6ad58',1.1,gx+.4,gy-1,tx+.4,ty,tx+2,ty-2)
        }
        const u=staff?gripX:4-13*sway,v=staff?gripY:-39+3*sway
        const [a,b]=joint(-4,-75,u,v,18.5,20,1)
        line(ink,10,-4,-76,a,b,u,v)
        line(cloth,7,-4,-76,a,b,u-1,v)
        line(band,1.35,-3,-75,a,b-3,u,v-3)
        dot(u,v,3.7,3.8,'#cd8954')
        if(garb!=="veil")path('M-13 -65 L-3 -60 -7 -45 -19 -45 -21 -56Z','#6e422b',ink,1.45)
        line(wheat,1,-17,-59,-11,-55,-6,-58)
        line('#eeac5c',2,-10,-61,5,-80)
        line(pale,.82,13,-101,14,-95,12,-94)
      })
    })
  }
  function beast(x,z){
    const cycle=progress*distance/(stride*z)+.29
    group(x,ground-1,z,()=>{
      dot(-6,-.4,55,2,'#43232577')
      const lift=sin(2*tau*cycle)*(1-atRest)*1.25
      for(const [a,phase] of [[-25,0],[24,.78],[-28,.5],[28,.28]]){
        const [u,v]=step(cycle+phase,stride,.57,9)
        const knee=a+u*.36+(a<0?-5:2)+v*.42
        line(ink,5.2,a,-41+lift,knee,-21+v*.45,a+u,-3+v)
        line('#ca8150',1.1,knee+2,-21+v*.45,a+u+2,-5+v)
        line(ink,4.2,a+u-1,v-2,a+u+4,v-2)
      }
      group(0,lift,1,()=>{
        path('M-34 -58 Q-43 -51 -38 -40 C-34 -36 -30 -33 -24 -34 Q4 -26 31 -32 L42 -47 36 -65 Q9 -61 -8 -63 Q-27 -68 -34 -58Z','#57423a',ink,2.4)
        line('#201f25',3.3,-34,-56,-41,-50,-44,-28,-48+5*sin(cycle*tau),-17)
        group(25,-48,1,()=>{
          path('M0 10L0 -14Q12 -23 20 -35L30 -34 39 -26 50 -11 46 -5 39 -6 22 -17 13 3Z','#594841',ink,2)
          path('M16 -31Q8 -40 12 -52Q20 -43 21 -34Q23 -46 30 -50L27 -33Z',ink)
          path('M0 -8L-4 -14 11 -33 19 -36 21 -28 14 -25Z',ink)
          path('M40 -16 L50 -11 46 -5 38 -7Z','#c78e5b')
          line(wheat,1.3,25,-33,22,-16,42,-10,46,-15)
          dot(30,-23,2,1.6,ink);dot(30,-23,.62,.56,pale)
          dot(46,-11,1.3,1,ink)
        },sin(cycle*tau)*.048*(1-atRest))
        path('M-29 -64 L20 -64 25 -35 -26 -35Z',rust,ink,2)
        for(let i=0;i<8;i++)line(wheat,1,-25+6*i,-39,-22+6*i,-42,-19+6*i,-39)
        line(wheat,1,-25,-37,24,-37)
        path('M-27 -65Q-21 -85 -14 -81Q-4 -87 3 -77Q17 -79 20 -67L16 -60H-18Z','#c28847',ink,2)
        path('M-31 -66L-9 -69 12 -67 17 -46 -24 -45Z','#b37e4b',ink,2)
        line(ink,2,-23,-67,-18,-46,-6,-68,-1,-46,10,-67)
        line(pale,1,-28,-63,12,-65);line(wheat,1,-24,-48,14,-49)
        line(ink,2,-15,-80,-10,-70,0,-80)
        line(ink,1.6,22,-54,35,-43,49,-49)
      })
    })
  }
  const span=min(.99,W/553)
  pilgrim(headX-249*span,.60*span,.17,blue,'#d78445',false,173,'bundle')
  pilgrim(headX-198*span,.74*span,.48,'#813c2e','#d1aa6d',true,176,'bundle')
  beast(headX-127*span,.86*span)
  pilgrim(headX-46*span,.72*span,.89,'#286372','#e7ba75',false,178,'veil')
  pilgrim(headX,span,.06,'#a7462b','#ecc888',true)
  if(index===6){
    box(0,146,W,70,grad(146,70,[[0,'#16233b00'],[.51,'#11264289'],[1,'#0e233cba']]))
  }
  show(rocks,1.35);show(grain,0)
}

