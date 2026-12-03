import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const roles = ['royce-methods','royce-reporting','royce-repro','royce-claims','royce-editorial'];

export function verifyPanel(input, expected = roles, manuscript = null) {
  const rows = input.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim()).map(line => JSON.parse(line));
  const init = rows.filter(r => r.type === 'system' && r.subtype === 'init');
  const final = rows.filter(r => r.type === 'result');
  const id = init[0]?.session_id;
  const normalize = s => s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\n$/, '');
  const numbered = manuscript === null ? null : normalize(manuscript).split('\n').map((s,i)=>'L'+(i+1)+' '+s).join('\n');
  const oneRun = init.length === 1 && Boolean(id) && final.length === 1 &&
    final[0].subtype === 'success' && final[0].is_error === false && final[0].session_id === id &&
    rows.every(r => !r.session_id || r.session_id === id);
  const positions = new Map();
  const calls = [];
  const results = new Map();
  for (const [idx, r] of rows.entries()) {
    const toolId = r.tool_use_id;
    if (r.type === 'system' && toolId && (r.subtype === 'task_started' || r.subtype === 'task_notification')) {
      if (!positions.has(toolId)) positions.set(toolId, []);
      positions.get(toolId).push([idx, r.subtype, r.status, r.task_type]);
    }
    for (const b of Array.isArray(r.message?.content) ? r.message.content : []) {
      if (r.type === 'assistant' && !r.parent_tool_use_id && b.type === 'tool_use' && ['Agent','Task'].includes(b.name)) {
        const prompt = typeof b.input?.prompt === 'string' ? normalize(b.input.prompt) : '';
        const matches = numbered === null || ('\n'+prompt+'\n').includes('\n'+numbered+'\n');
        calls.push({idx,id:b.id,role:b.input?.subagent_type,matches});
      }
      if (r.type === 'user' && !r.parent_tool_use_id && b.type === 'tool_result' && b.tool_use_id && !b.is_error) {
        const hasText = typeof b.content === 'string' ? b.content.trim() : b.content?.some(x => x.type === 'text' && x.text?.trim());
        if (hasText) {
          const body=typeof b.content==='string' ? b.content : b.content.filter(x=>x.type==='text').map(x=>x.text).join('\n');
          if (!results.has(b.tool_use_id)) results.set(b.tool_use_id, []);
          results.get(b.tool_use_id).push({idx,body});
        }
      }
    }
  }
  const seats = expected.map(role => {
    const hits = calls.filter(c => c.role === role);
    if (hits.length !== 1) return {role, status: hits.length ? 'ambiguous-dispatch' : 'not-dispatched'};
    const {id,idx,matches} = hits[0], evidence = positions.get(id) || [];
    if (!id || calls.filter(c=>c.id===id).length!==1) return {role,status:'ambiguous-dispatch'};
    if (!matches) return {role,id,status:'different-manuscript'};
    const start = evidence.find(([i, sub, , type]) => i > idx && sub === 'task_started' && type === 'local_agent');
    const notifications = evidence.filter(([, sub]) => sub === 'task_notification');
    const complete = notifications.length === 1 && notifications[0][2] === 'completed' && notifications[0][0] > (start?.[0] ?? Infinity);
    const returned = results.get(id) || [];
    const report = returned.length === 1 && returned[0].idx > (start?.[0] ?? Infinity) && returned[0].idx < rows.indexOf(final[0]) ? returned[0].body : null;
    return {role, id, status: complete && report ? 'completed' : 'no-completed-response',
      ...(numbered!==null && report ? {report} : {})};
  });
  const unknown = calls.filter(c => !expected.includes(c.role)).map(c => c.role ?? '(unknown)');
  return {complete: oneRun && !unknown.length && seats.every(s => s.status === 'completed'),
    session: oneRun ? id : null, model: init[0]?.model ?? null, seats, unknown};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [, , log, mode = 'full'] = process.argv;
    if (!log || !['full','methods'].includes(mode)) throw Error('Usage: node verify-panel.mjs <Claude stream-json log> [full|methods]');
    const result = verifyPanel(fs.readFileSync(log,'utf8'), mode === 'full' ? roles : roles.slice(0,2));
    console.log(JSON.stringify({mode,...result},null,2));
    if (!result.complete) process.exitCode = 1;
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
