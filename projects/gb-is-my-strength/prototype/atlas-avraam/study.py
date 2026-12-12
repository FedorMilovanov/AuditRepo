from math import cos,radians
from pathlib import Path
import json
def enrich(r):
    points={
     'uruk':(31.3245283,45.6402011,'Зиккурат Эанны, Урук-Варка · WGS84','https://doi.org/10.1080/17538947.2024.2324964'),
     'nippur':(32+8/60+11.2/3600,45+13/60+15.46/3600,'Ниппур · заявка Ирака в предварительный список ЮНЕСКО','https://whc.unesco.org/en/tentativelists/6173'),
     'carchemish':(36.8289,38.0161,'Каркемиш · Biblical Archaeology','https://biblical-archaeology.org/en/locations/carchemish/')}
    assert {q['id'] for q in r['verified_waypoints']}==points.keys()
    for q in r['verified_waypoints']:
        lat,lon,title,url=points[q['id']]
        q.update(x=(lon-27)*1900/23,y=(41.2-lat)*1900/23/cos(radians(33)),lat=lat,lng=lon,source=title,url=url)
    r['layers'].append(dict(id='wp',label='Древние города · контекст',on=True,color='#147773'))
    r['meta']['connectWaypoints']=False
    r['stages'][0]['d']=r['stages'][0]['d'].replace('карта реконструирует путь вдоль Евфрата через древние транспортные узлы','путь вдоль Евфрата остаётся гипотезой')
    r['stages'][2]['d']=r['stages'][2]['d'].replace('Голод гонит семью «дорогой Сура» к Нилу.', 'Из-за голода Аврам идёт в Египет. Конкретную дорогу повествование не называет.')
    r['meta']['id']='avraam'
    assert sum(len(c.get('photos',[])) for c in r['places'])==40
