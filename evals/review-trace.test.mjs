import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyReview} from '../skills/royce-paper-workflow/scripts/review-trace.mjs';
test('confirms an actual replacement, not a response-letter assertion',()=>{
  const out=verifyReview([
    {id:'R1',request:'Limit domain claim',type:'replace',oldQuote:'Transfers everywhere.',newQuote:'Only internal evaluation.',response:'Fixed.'},
    {id:'R2',request:'Give event counts',type:'add',newQuote:'5/10 cases',response:'Fixed.'},
    {id:'R3',request:'Explain causality more carefully',type:'manual',response:'Fixed.'}
  ],'Transfers everywhere.\r\nAccuracy 50%.','Only internal evaluation.\nAccuracy 50%.');
  assert.deepEqual(out.checks.map(x=>x.status),['text-change-confirmed','not-confirmed','needs-manual-review']);
  assert.deepEqual(out.unresolved,['R2','R3']);
});
test('flags an unchanged item or a mismatched base version',()=>{
  const x={id:'R1',request:'Delete overclaim',type:'remove',oldQuote:'Universal'};
  assert.equal(verifyReview([x],'Universal','Universal').checks[0].status,'not-confirmed');
  assert.equal(verifyReview([x],'Unrelated','Revised').checks[0].status,'bad-baseline');
  assert.throws(()=>verifyReview([x,x],'Universal','Revised'),/unique/);
});
