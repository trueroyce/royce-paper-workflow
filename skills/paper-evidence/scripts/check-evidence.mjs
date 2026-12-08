import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dimensions=['metric','cohort','comparison','unit'];
const text=x=>typeof x==='string'&&x.trim().length>0;
const valid=x=>x&&dimensions.every(k=>text(x[k]))&&typeof x.value==='number'&&Number.isFinite(x.value);
export function checkEvidence(rows){
  if(!Array.isArray(rows)||rows.length<1||rows.length>1000) throw new Error('Expected 1–1000 claim rows.');
  const ids=new Set();
  return rows.map(r=>{
    if(!r||!text(r.id)||ids.has(r.id)||!text(r.location)||!valid(r.claim)) throw new Error('Invalid or duplicate claim row.');
    ids.add(r.id);
    const base={id:r.id,location:r.location};
    if(r.source==null) return {...base,status:'unverified'};
    if(!text(r.source.location)||!valid(r.source)) throw new Error('Incomplete evidence row: '+r.id);
    const differences=[...dimensions,'value'].filter(k=>r.claim[k]!==r.source[k]);
    return {...base,sourceLocation:r.source.location,status:differences.length?'mismatch':'transcription-match',differences};
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    if(process.argv.length!==3) throw new Error('Usage: node check-evidence.mjs evidence.json');
    const checks=checkEvidence(JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,'')));
    console.log(JSON.stringify({scope:'Numerical transcription only; source provenance and inference not verified.',checks},null,2));
    if(checks.some(x=>x.status!=='transcription-match')) process.exitCode=2;
  }catch(e){console.error(e.message);process.exitCode=1;}
}
