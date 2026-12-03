import { pathToFileURL } from 'node:url';
import path from 'node:path';

const endpoint='https://www.ebi.ac.uk/europepmc/webservices/rest/search';
export async function literature(query,{maxPages=2,pageSize=25,fetcher=fetch}={}){
  if(!query?.trim()||query.length>1200) throw new Error('Enter a public, approved query of at most 1200 characters.');
  if(!Number.isInteger(maxPages)||maxPages<1||maxPages>20||!Number.isInteger(pageSize)||pageSize<1||pageSize>100) throw new Error('Invalid page limits.');
  const pages=[], retained=new Map();
  let cursor='*',recordsFetched=0,hitCount=null,stop='page-limit',countChanged=false;
  for(let i=0;i<maxPages;i++){
    const startCursor=cursor;
    const url=new URL(endpoint);
    for(const [k,v] of Object.entries({query,format:'json',resultType:'lite',pageSize,cursorMark:cursor}))url.searchParams.set(k,v);
    const res=await fetcher(url,{headers:{accept:'application/json'},signal:AbortSignal.timeout(20000),redirect:'error'});
    if(!res.ok)throw new Error('Europe PMC returned HTTP '+res.status+'; no completed search exported.');
    const body=await res.json(), rows=body.resultList?.result;
    if(!Number.isSafeInteger(body.hitCount)||body.hitCount<0||!Array.isArray(rows))throw new Error('Unrecognized Europe PMC response.');
    if(hitCount!=null&&hitCount!==body.hitCount)countChanged=true;
    hitCount=body.hitCount; recordsFetched+=rows.length;
    pages.push({cursor:startCursor,received:rows.length,hitCount});
    for(const r of rows){
      if(!r.source||!r.id)throw new Error('Missing record source or ID.');
      const accession=r.source+':'+r.id;
      const doi=typeof r.doi==='string'?r.doi.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').toLowerCase():null;
      const id=doi||accession;
      if(retained.has(id)){ const seen=retained.get(id).accessions;if(!seen.includes(accession))seen.push(accession); }
      else retained.set(id,{id,source:'https://europepmc.org/article/'+encodeURIComponent(r.source)+'/'+encodeURIComponent(r.id),
        accessions:[accession],title:r.title??null,year:r.pubYear??null,doi:doi||null});
    }
    cursor=body.nextCursorMark;
    if(!rows.length){stop='empty-page';break;}
    if(recordsFetched>=hitCount){stop='reached-reported-count';break;}
    if(!cursor||cursor===startCursor||pages.some(p=>p.cursor===cursor)){stop='missing-or-repeated-cursor';break;}
  }
  return {provider:'Europe PMC',endpoint,query,queriedAt:new Date().toISOString(),pageSize,maxPages,pages,hitCount,recordsFetched,stop,
    coverage:!countChanged&&recordsFetched===hitCount&&['empty-page','reached-reported-count'].includes(stop)?'reported-query-count-reached':'partial-or-page-count-changed',
    deduplication:'Exact normalized DOI where present; otherwise database accession. Review cross-index/no-DOI duplicates separately.',
    records:[...retained.values()]};
}
if(process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  try {
    const [,,flag,query,pages,...rest]=process.argv;
    if(flag!=='--public-query'||rest.length)throw new Error('Usage: node literature.mjs --public-query <approved public query> [max-pages]');
    console.log(JSON.stringify(await literature(query,{maxPages:pages===undefined?2:Number(pages)}),null,2));
  }catch(e){console.error(e.message);process.exitCode=1;}
}
