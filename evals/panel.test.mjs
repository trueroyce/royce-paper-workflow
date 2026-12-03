import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPanel, roles } from '../skills/royce-paper-workflow/scripts/verify-panel.mjs';

function fake() {
  return [{type:'system',subtype:'init',session_id:'once'},
    ...roles.flatMap((role,i) => {
      const id = 'call'+i;
      return [{type:'assistant',message:{content:[{type:'tool_use',id,name:'Agent',input:{subagent_type:role}}]}},
        {type:'system',subtype:'task_started',tool_use_id:id,task_type:'local_agent'},
        {type:'user',message:{content:[{type:'tool_result',tool_use_id:id,content:[{type:'text',text:'returned report'}]}]}},
        {type:'system',subtype:'task_notification',tool_use_id:id,status:'completed'}];
    }),
    {type:'result',subtype:'success',session_id:'once',is_error:false,result:'All seats completed'}];
}
const log = entries => entries.map(r => JSON.stringify(r)).join('\n');

test('counts only each observed independent dispatch and its returned report', () => {
  assert.equal(verifyPanel('\uFEFF'+log(fake())).complete,true);
  const noSeat = fake().filter(r => r.tool_use_id !== 'call4');
  assert.equal(verifyPanel(log(noSeat)).seats[4].status,'no-completed-response');
  const prose = fake().filter(r => !r.message);
  assert.equal(verifyPanel(log(prose)).seats[0].status,'not-dispatched');
  assert.equal(verifyPanel(log(prose)).complete,false);
});
test('rejects duplicate seats, mixed sessions, and failed reviewer output', () => {
  const duplicate = fake();
  duplicate.splice(2,0,duplicate[1]);
  assert.equal(verifyPanel(log(duplicate)).seats[0].status,'ambiguous-dispatch');
  const mixed=fake();
  mixed[1].session_id='different';
  assert.equal(verifyPanel(log(mixed)).complete,false);
  const failing=fake();
  failing[3].message.content[0].is_error = true;
  assert.equal(verifyPanel(log(failing)).complete,false);
});

test('all reviewer premises must match the exact numbered manuscript', () => {
  const rows=fake();
  for(const row of rows) for(const b of row.message?.content ?? []) {
    if(b.type==='tool_use') b.input.prompt='Please review:\nL1 First line\nL2 Second line\nEnd.';
    if(b.type==='tool_result') b.content[0].text='L2 has a problem.';
  }
  assert.equal(verifyPanel(log(rows),roles,'First line\r\nSecond line\r\n').complete,true);
  rows[1].message.content[0].input.prompt='L1 First line\nL2 A different line';
  assert.equal(verifyPanel(log(rows),roles,'First line\nSecond line').seats[0].status,'different-manuscript');
});
