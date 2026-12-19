import {buildMapArchaeologyProjection} from './projection.mjs'
import {readFileSync} from 'node:fs'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const catalog=read('archaeology.json')
const projection=buildMapArchaeologyProjection('avraam',catalog,read('provenance.json'))
const raw=new Map(catalog.sources.map(s=>[s.id,s]))
const rows=Object.values(projection.sourceMeta).map(s=>({...s,tier:raw.get(s.id).tier,places:raw.get(s.id).places}))
const groups=Object.entries(projection.byPlace)
const claims=[...new Map([...projection.mapCards,...groups.flatMap(([,a])=>a)].map(c=>[c.claimId,{
 ...c,places:groups.filter(([,a])=>a.includes(c)).map(([k])=>k),
 evidenceSources:c.evidenceSourceIds,interpretationSources:c.interpretationSourceIds
}])).values()]
if(rows.length!==40||claims.length!==9||claims.some(c=>c.claimId==='bethel-beitin-candidate')||rows.some(s=>!s.url.startsWith('https://'))) throw Error('Review changed GB projection')
console.log(JSON.stringify({projection,rows,claims}))
