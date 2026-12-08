import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dims=['metric','cohort','comparison','unit','protocol'];
const text=x=>typeof x==='string'&&x.trim().length>0;
const number=x=>typeof x==='number'&&Number.isFinite(x);
function displayValue(value,decimals){
  // Round the shortest decimal representation, not the underlying binary fraction.
  const [mantissa,exponent='0']=Math.abs(value).toString().split('e');
  const [whole,fraction='']=mantissa.split('.');
  const digits=BigInt(whole+fraction);
  const shift=Number(exponent)-fraction.length+decimals;
  let scaled;
  if(shift>=0) scaled=digits*10n**BigInt(shift);
  else{
    const divisor=10n**BigInt(-shift);
    scaled=digits/divisor+(2n*(digits%divisor)>=divisor?1n:0n);
  }
  return Number((value<0&&scaled!==0n?'-':'')+scaled.toString()+'e-'+decimals);
}
function index(s){
  if(!s||!text(s.run)||!Array.isArray(s.results)) throw new Error('Each snapshot needs a run and results.');
  const map=new Map();
  for(const row of s.results){
    if(!row||!text(row.id)||map.has(row.id)||!number(row.value)||!dims.every(k=>text(row[k])))
      throw new Error('Invalid or duplicate result record.');
    map.set(row.id,row);
  }
  return map;
}
export function checkChanges(previous,current,uses){
  const prior=index(previous), next=index(current), seen=new Set();
  if(!Array.isArray(uses)||uses.length===0) throw new Error('Provide at least one mapped occurrence.');
  const checks=uses.map(row=>{
    if(!row||!text(row.id)||!text(row.location)||seen.has(row.location)||
       (row.observed!==null&&!number(row.observed))) throw new Error('Invalid occurrence or duplicate location.');
    if(row.displayDecimals!==undefined&&(!Number.isInteger(row.displayDecimals)||row.displayDecimals<0||row.displayDecimals>10))
      throw new Error("displayDecimals must be an integer from 0 to 10.");
    seen.add(row.location);
    const from=prior.get(row.id), to=next.get(row.id);
    const base={id:row.id,location:row.location,observed:row.observed};
    if(!from||!to) return {...base,status:'unverified-source'};
    const differences=dims.filter(k=>from[k]!==to[k]);
    if(differences.length) return {...base,status:'scope-changed',differences};
    if(row.observed===null) return {...base,status:'unverified-occurrence'};

    if(row.displayDecimals!==undefined){
      const displayDecimals=row.displayDecimals;
      const previousDisplay=displayValue(from.value,displayDecimals);
      const expectedDisplay=displayValue(to.value,displayDecimals);
      let status='value-mismatch';
      if(row.observed===expectedDisplay){
        status=from.value===to.value?'unchanged':
          previousDisplay===expectedDisplay?'display-unchanged':'updated';
      }else if(row.observed===previousDisplay) status='stale-value';
      return {...base,previous:from.value,expected:to.value,displayDecimals,previousDisplay,expectedDisplay,status};
    }
    if(from.value===to.value) return {...base,expected:to.value,status:row.observed===to.value?'unchanged':'value-mismatch'};
    return {...base,previous:from.value,expected:to.value,status:row.observed===to.value?'updated':
      row.observed===from.value?'stale-value':'value-mismatch'};
  });
  return {previousRun:previous.run,currentRun:current.run,checks,
    needsReview:checks.filter(r=>!['unchanged','updated','display-unchanged'].includes(r.status)).map(r=>r.location),
    scope:'Explicit mapped occurrences only; does not discover claims, validate extraction or establish scientific correctness.'};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    if(process.argv.length!==5) throw new Error('Usage: node check-result-change.mjs before.json after.json occurrences.json');
    const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
    const report=checkChanges(...process.argv.slice(2).map(read));
    console.log(JSON.stringify(report,null,2));
    if(report.needsReview.length) process.exitCode=2;
  }catch(e){console.error(e.message);process.exitCode=1;}
}
