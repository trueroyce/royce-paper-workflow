import fs from 'node:fs';
import path from 'node:path';

export function readOpenItems(root) {
  const dir=path.join(root,'open-items');
  if(!fs.existsSync(dir)) return [];
  const items=new Map();
  for(const [i,name] of fs.readdirSync(dir).sort().entries()){
    if(name!==String(i+1).padStart(6,'0')+'.json') throw new Error('Unexpected open-item record: '+name);
    const row=JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
    const before=items.get(row.id);
    if(row.status==='open'&&!before) items.set(row.id,row);
    else if(row.status==='resolved'&&before?.status==='open')
      items.set(row.id,{...before,status:'resolved',resolution:row.resolution,evidence:row.evidence,authorDecision:row.authorDecision});
    else throw new Error('Invalid open-item history: '+name);
  }
  return [...items.values()];
}

export function recordOpenItem(root,id,{values,resolve}){
  const items=readOpenItems(root), before=items.find(x=>x.id===id);
  if(!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id??'')) throw new Error('Use a short lowercase open-item ID.');
  const [first,second,decision]=values;
  if(![first,second,decision].every(s=>typeof s==='string'&&s.trim()&&s.length<=500))
    throw new Error('Each field needs 1-500 characters, including the author decision.');
  const resolving=before?.status==='open';
  if(before?.status==='resolved') throw new Error('Already resolved; use a new ID for a new question.');
  if(resolving!==resolve) throw new Error(resolving?'Already open; use resolve-item.':'No open item with that ID.');
  const dir=path.join(root,'open-items');
  fs.mkdirSync(dir,{recursive:true});
  const n=fs.readdirSync(dir).length+1;
  if(n>999999) throw new Error('Open-item log is full.');
  const row=resolving?{id,status:'resolved',resolution:first,evidence:second,authorDecision:decision}:
    {id,status:'open',question:first,resolveWith:second,openedByDecision:decision};
  fs.writeFileSync(path.join(dir,String(n).padStart(6,'0')+'.json'),JSON.stringify(row,null,2)+'\n',{flag:'wx'});
}
