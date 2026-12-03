import assert from 'node:assert/strict';
import test from 'node:test';
import {literature} from '../skills/royce-paper-workflow/scripts/literature.mjs';
const row=(source,id,doi)=>({source,id,doi,title:'Synthetic title'});
const response=(hitCount,result,nextCursorMark)=>({ok:true,json:async()=>({hitCount,resultList:{result},nextCursorMark})});
test('preserves query/cursors and never counts DOI duplicates as extra sources',async()=>{
  const hits=[response(3,[row('MED','1','10.1/a'),row('MED','2')],'next'),response(3,[row('PMC','3','https://doi.org/10.1/A')],'end')];
  const cursors=[];
  const result=await literature('approved public query',{fetcher:async u=>{assert.equal(u.searchParams.get('query'),'approved public query');cursors.push(u.searchParams.get('cursorMark'));return hits.shift();}});
  assert.deepEqual(cursors,['*','next']);
  assert.equal(result.coverage,'reported-query-count-reached');
  assert.equal(result.records.length,2);
  assert.deepEqual(result.records[0].accessions,['MED:1','PMC:3']);
});
test('marks capped scans partial and refuses unrecognized responses',async()=>{
  const result=await literature('public',{maxPages:1,fetcher:async()=>response(5,[row('MED','1')],'Continue')});
  assert.equal(result.coverage,'partial-or-page-count-changed');
  assert.equal(result.stop,'page-limit');
  await assert.rejects(literature('public',{fetcher:async()=>({ok:true,json:async()=>({})})}),/Unrecognized/);
  await assert.rejects(literature('public',{fetcher:async()=>({ok:false,status:429})}),/429/);
});
