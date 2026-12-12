// Narrative marginalia. No path, map coordinate or estimate of group size.
const frieze=document.createElementNS('http://www.w3.org/2000/svg','svg')
frieze.id='frieze';frieze.setAttribute('viewBox','0 0 250 78');frieze.setAttribute('aria-hidden','true')
journey.querySelector('div').before(frieze)
const scenes=['family','camp','camp','camp','family','family','flock','camp','camp','men','men','camp','gate','dawn','camp','well','mount','men','cave']
function illustrate(i){
 const scene=scenes[i],ink='#142835',light='#ffda91'
 const person=(x,z=1,cloth='#b95836')=>`<g transform="translate(${x} 66) scale(${z})">
 <path stroke="${ink}" stroke-width="2.5" d="M-2-9L-5 0h4M2-8L6 0h3"/>
 <g class="stride"><path fill="${ink}" d="M-6-2l2-19 4-5 5 5 2 17Z"/>
 <path fill="${cloth}" d="M-5-6l1-15 4-3 3 2-4 16Z"/>
 <path fill="${ink}" d="M-2-24l-1-5 2-4 5 1 1 5-2 5Z"/>
 <path d="M-5-21l1-10 3-3 5 1 2 3-6-1-2 8Z" fill="${light}"/>
 <path fill="none" stroke="${ink}" stroke-width="2" d="M2-21l4 4 5-1M10 0l2-25"/>
 <path stroke="#fbbf69" fill="none" d="M1-21l5 3 4-1"/></g></g>`
 const beast=`<g transform="translate(88 65)" fill="${ink}"><path d="M0-17q-7 9-4 12l3-7 5 2L1 0h4l4-9 10 1 5 8h4l-3-12 6-10 7 3 3-4-7-5-1-6-2 6-4-5 2 7-8 9Z"/><path d="M5-18l1-8 7-2 8 2 3 8-2 6H5Z" fill="#99512b" stroke="${ink}"/><path d="M5-17h18M10-26v13m8-13v13" stroke="${light}"/></g>`
 const tent=`<path fill="${ink}" d="M39 65l15-27 31-9 25 13 14 23Z"/><path fill="#943f2b" d="M57 42l27-11 20 12-36 6Z"/><path fill="#e09248" d="M60 45l8 5-4 15H45Zm25 4 13-2 5 18Z"/><path stroke="${ink}" d="M32 65l22-27m31-12v8m23 8 27 23"/>`
 const gate=`<path fill="${ink}" fill-rule="evenodd" d="M45 66V21h22v12h44V21h22v45Zm31 0V52a13 13 0 0 1 26 0v14Z"/><path stroke="#bb6f45" d="M48 26h16m50 0h16M48 31h16m50 0h16M50 36v26m67-26v26M71 37h36"/>`
 const sheep=[48,66,85].map(x=>`<path fill="${ink}" d="M${x} 63q-4-10 9-8l6-3 1 4-4 2-1 8h-2v-4h-6v4h-2Z"/>`).join('')
 const subjects={family:beast+person(67,.86)+person(146,1.14)+person(175),camp:tent+person(144)+person(172,.84),men:person(90,.87)+person(120)+person(149,1.12),gate:gate+person(157),dawn:person(104)+person(135,.85),flock:sheep+person(116)+person(152,1.16),mount:person(102,1.1)+person(141,.85),well:'<ellipse cx="106" cy="61" rx="24" ry="6" fill="#a9552f" stroke="#142835" stroke-width="5"/>'+person(60)+person(150),cave:'<path fill="#192b34" d="M30 66L61 29l54 5 35 32Z"/><path fill="#0c161e" d="M65 66q17-51 45 0Z"/>'+person(178)}
 frieze.dataset.scene=scene
 frieze.innerHTML=`<defs><linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#b35c43"/><stop offset="1" stop-color="#ffdb8d"/></linearGradient></defs>
 <clipPath id="archway"><path d="M0 68Q30-4 126 4Q220 4 250 68Z"/></clipPath>
 <g clip-path="url(#archway)"><path fill="url(#sunset)" d="M0 0h250v70H0Z"/><circle cx="170" cy="${scene==='dawn'?49:30}" r="18" fill="#ffeaaf"/>
 <path fill="#a55139" d="M0 52L68 24l42 19 24-8 28 17 51-25 43 23v20H0Z"/>
 <path fill="#703b33" d="M0 57l34-16 80 20 32-11 24 6 80-15v29H0Z"/>
 <path fill="#ecac5e" d="M0 48q74 18 153 11t103-4v14H0Z"/>${subjects[scene]}<path fill="${ink}" d="M0 63q120 4 250 0v6H0Z"/></g><path stroke="#ebbf7a" d="M0 69h250"/>`
}
