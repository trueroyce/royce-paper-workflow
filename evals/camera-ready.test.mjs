import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAbstract } from '../skills/camera-ready-check/scripts/check-abstract.mjs';
const anm={venue:'anm',articleType:'original',phase:'initial',wordCount:300,headings:['Objective','Methods','Results','Conclusions'],keywords:['SPECT','DLB','Z-score']};
const eur={...anm, venue:'ejnmmi', headings:['Purpose','Methods','Results','Conclusion'],keywords:[...anm.keywords,'AD']};
const states=x=>Object.fromEntries(checkAbstract(x).map(y=>[y.field,y.status]));
test('ANM original: 350 accepted, 351 blocked',()=>{
  assert.deepEqual(states({...anm,wordCount:350}),{wordCount:'pass',headings:'pass',keywords:'pass'});
  assert.equal(states({...anm,wordCount:351}).wordCount,'block');
});
test('Same 300-word abstract has different verdicts by venue',()=>{
  assert.deepEqual(states(anm),{wordCount:'pass',headings:'pass',keywords:'pass'});
  assert.deepEqual(states({...anm,venue:'ejnmmi'}),{wordCount:'block',headings:'block',keywords:'block'});
});
test('EJNMMI original: both inclusive boundaries; excess and short count block',()=>{
  for(const wordCount of [150,250]) assert.deepEqual(states({...eur,wordCount}),{wordCount:'pass',headings:'pass',keywords:'pass'});
  for(const wordCount of [149,251]) assert.equal(states({...eur,wordCount}).wordCount,'block');
});
test('No unrelated scope fallback',()=>{
  for(const x of [{phase:'proof'}, {phase:'revision'}, {articleType:'short'}, {venue:'ejnmmi-research'}, {venue:'constructor'}])
    assert.deepEqual(states({...anm,...x}),{profile:'unverified'});
});
test('Missing evidence, definite violations and duplicate keywords differ',()=>{
  assert.deepEqual(states({...anm,wordCount:null,headings:null,keywords:['a',' A ','b']}),{wordCount:'unverified',headings:'unverified',keywords:'block'});
  assert.equal(states({...anm,headings:[]}).headings,'block');
});
