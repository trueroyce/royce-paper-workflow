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
