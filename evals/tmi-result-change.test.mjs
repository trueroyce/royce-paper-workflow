import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkChanges} from '../skills/paper-evidence/scripts/check-result-change.mjs';
const read=f=>JSON.parse(readFileSync(new URL('./tmi-revision/'+f,import.meta.url),'utf8'));
const prior=read('before.json'), current=read('results.json'), mapped=read('occurrences.json');

test('TMI case reports precisely the two stale occurrences, not the updated table',()=>{
  const result=checkChanges(prior,current,mapped);
  assert.deepEqual(result.checks.map(r=>r.status),['stale-value','updated','stale-value']);
  assert.deepEqual(result.needsReview,[mapped[0].location,mapped[2].location]);
});
test('identical value cannot make a changed analysis scope look current',()=>{
  const changed={run:'changed',results:[{...prior.results[0],cohort:'other-hospital',protocol:'new-roster'}]};
  const result=checkChanges(prior,changed,mapped);
  assert.deepEqual(result.checks[0].differences,['cohort','protocol']);
  assert.equal(result.checks[0].status,'scope-changed');
  assert.equal(result.needsReview.length,3);
});
test('missing sources, an unread location and an unrelated number are not passes',()=>{
  assert.equal(checkChanges(prior,{run:'missing',results:[]},mapped).checks[0].status,'unverified-source');
  const result=checkChanges(prior,current,[{...mapped[0],observed:null},{...mapped[1],observed:.67}]);
  assert.deepEqual(result.checks.map(r=>r.status),['unverified-occurrence','value-mismatch']);
  assert.throws(()=>checkChanges(prior,current,[mapped[0],mapped[0]]),/duplicate location/);
});
test('changing only run labels does not require updating a verified unchanged value',()=>{
  const result=checkChanges(prior,{...prior,run:'next'},[mapped[0]]);
  assert.equal(result.checks[0].status,'unchanged');
  assert.deepEqual(result.needsReview,[]);
});

const withValue=(snapshot,value,patch={})=>({
  ...snapshot,results:[{...snapshot.results[0],value,...patch}],
});
const at=(location,observed,displayDecimals=2)=>({...mapped[0],location,observed,displayDecimals});

test('declared display precision catches stale abstract but accepts updated table',()=>{
  const result=checkChanges(withValue(prior,.764),withValue(current,.734),[
    at('abstract',.76),at('table',.73),at('caption',.72),
    at('detailed appendix',.734,3),
  ]);
  assert.deepEqual(result.checks.map(r=>r.status),['stale-value','updated','value-mismatch','updated']);
  assert.deepEqual(result.needsReview,['abstract','caption']);
  assert.equal(result.checks[1].expected,.734);
  assert.equal(result.checks[1].expectedDisplay,.73);
});

test('same displayed value is not the same raw result; scope changes still win',()=>{
  const before=withValue(prior,.731), after=withValue(current,.734);
  const result=checkChanges(before,after,[at('table',.73),at('caption',.74)]);
  assert.deepEqual(result.checks.map(r=>r.status),['display-unchanged','value-mismatch']);
  assert.deepEqual(result.needsReview,['caption']);
  assert.equal(result.checks[0].previous,.731);
  assert.equal(result.checks[0].expected,.734);
  assert.equal(checkChanges(before,withValue(current,.734,{cohort:'new hospital'}),[at('table',.73)]).checks[0].status,'scope-changed');
});

test('display rounding uses decimal half away from zero, including ties and small values',()=>{
  for(const [value,shown,decimals] of [[.735,.74,2],[-1.005,-1.01,2],[1.5,2,0],[1e-7,0,2]]){
    const result=checkChanges(withValue(prior,value),withValue(current,value),[at('table',shown,decimals)]);
    assert.equal(result.checks[0].status,'unchanged');
  }
});

test('precision is per occurrence, not inferred or silently corrected',()=>{
  const result=checkChanges(withValue(prior,.764),withValue(current,.734),[
    {...mapped[0],observed:.73},at('unread',null),at('over-precise',.734),
  ]);
  assert.deepEqual(result.checks.map(r=>r.status),['value-mismatch','unverified-occurrence','value-mismatch']);
  for(const bad of [null,'2',-1,1.5,11]){
    assert.throws(()=>checkChanges(prior,current,[at('table',.73,bad)]),/displayDecimals/);
  }
});
