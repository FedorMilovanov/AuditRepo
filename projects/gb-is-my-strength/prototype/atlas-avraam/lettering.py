"""Label baselines in W10 projected units. These curves never represent travel."""
def lettering():
    items=[
    # Smoothed offsets beside GMT sections 1322–1374, 1267–1325, 4559–4621.
    ('euphrates','Евфрат','M1176 709 Q1244 701 1272 750 T1347 795',21,'water'),
    ('tigris','Тигр','M1390 589 C1410 638 1417 698 1463 742',21,'water'),
    ('jordan','Иордан','M720 920 Q730 873 723 840',9,'water channel'),
    ('anatolia','АНАТОЛИЯ','M280 290 Q499 198 744 230',29,'land'),
    ('med','СРЕДИЗЕМНОЕ МОРЕ','M15 687 Q245 659 495 619',26,'marine'),
    ('mes','МЕСОПОТАМИЯ','M1060 407 Q1290 501 1510 685',26,'land'),
    ('zagros','ЗАГРОС','M1462 297 Q1627 435 1798 720',28,'ridge'),
    ('arabia','АРАВИЙСКАЯ ПУСТЫНЯ','M852 1131 Q1218 1220 1532 1128',25,'land'),
    ('egypt','ЕГИПЕТ','M70 1159 Q201 1134 328 1154',29,'land'),
    ('sinai','СИНАЙ','M424 1182 Q528 1168 616 1112',21,'land'),
    ('canaan','ХАНААН','M639 1015 Q672 897 698 792',14,'near'),
    ('desert','СИРИЙСКАЯ ПУСТЫНЯ','M835 786 Q1037 845 1224 950',19,'land'),
    ('lebanon','ЛИВАН','M686 791 Q729 721 748 643',10,'near'),
    ('negev','НЕГЕВ','M553 1019 Q629 1019 690 991',11,'near'),
    ]
    parts=[rose()]
    for key,name,d,size,kind in items:
        parts.append(f'<defs><path id="letter-{key}" d="{d}"/></defs><text class="script {kind}" font-size="{size}" text-anchor="middle"><textPath href="#letter-{key}" startOffset="50%">{name}</textPath></text>')
    return '<g id="inscriptions" pointer-events="none">'+''.join(parts)+'</g>'

def rose():
    points=[]
    for j in range(16):
        length=75 if j%4==0 else 52 if j%2==0 else 35
        points.append(f'<g transform="rotate({j*22.5})"><path d="M0 0 L-8 -15 0 -{length}Z" fill="#ffedbd"/><path d="M0 0 L8 -15 0 -{length}Z" fill="#b7793e"/></g>')
    return '<g id="rose" transform="translate(224 835)" stroke="#ffedbd" fill="none" stroke-width="1.25"><circle r="56"/><circle r="61"/><circle r="45" stroke-dasharray="1 5" stroke-width="5"/>'+''.join(points)+'<circle r="7" fill="#184156"/><text y="-82" fill="#fff2c7" stroke="none" font-family="Georgia" font-size="24" text-anchor="middle">С</text></g>'

def seas():
    """Each text is one indivisible declutter candidate. Width is in projected units."""
    labels=[
        ('red',646,1376,0,25,[('Красное',107),('море',66)]),
        ('gulf',1826,1205,63,20,[('Персидский залив',173)]),
        ('salt',702,950,-84,3.8,[('Мёртвое море',26)]),
        ('galilee',710,826.6,-84,1.58,[('Галилейское море',12.6)])]
    lines=[]
    for key,x,y,angle,size,rows in labels:
        content=''.join(f'<tspan x="0" y="{i*size}" textLength="{length}" lengthAdjust="spacingAndGlyphs">{word}</tspan>' for i,(word,length) in enumerate(rows))
        lines.append(f'<text class="seaName" data-sea="{key}" pointer-events="none" text-anchor="middle" transform="translate({x} {y}) rotate({angle})" font-size="{size}" stroke-width="{size*.105}" stroke-linejoin="round">{content}</text>')
    return ''.join(lines)
