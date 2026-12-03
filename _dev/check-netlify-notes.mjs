import assert from 'node:assert/strict';
import { test } from 'node:test';
import handler from '../server/netlify-notes/functions/notes.mjs';
const origin = 'https://celia628.github.io';
const request = (method='GET', body, caller=origin) => new Request('https://example.netlify.app/api/notes', { method, headers: { Origin: caller, 'Content-Type': 'application/json' }, body });
test('gateway forwards reads and writes to the existing store without changing content', async () => {
  const old = globalThis.fetch; const calls = [];
  globalThis.fetch = async (url, options) => { calls.push({url, ...options}); return Response.json(options.method==='GET' ? {notes:[{id:'existing-note'}]} : {id:'new-note'}, {status:options.method==='GET'?200:201}); };
  try {
    const read = await handler(request());
    assert.deepEqual(await read.json(), {notes:[{id:'existing-note'}]});
    assert.equal(read.headers.get('Access-Control-Allow-Origin'), origin);
    const body=JSON.stringify({name:'访客',message:'你好',color:'cream',visibility:'public'});
    assert.equal((await handler(request('POST',body))).status,201);
    assert.equal(calls[1].body,body);
    assert.equal(calls[1].headers.Origin,origin);
    assert(calls.every(c=>c.url==='https://celia-portfolio-notes.jaxxi628.workers.dev/api/notes'));
    assert.equal((await handler(request('DELETE'))).status,405);
    assert.equal((await handler(request('OPTIONS'))).status,204);
    assert.equal((await handler(request('POST',body,'https://other.example'))).status,403);
    assert.equal((await handler(request('POST','x'.repeat(12001)))).status,413);
    assert.equal(calls.length,2);
    globalThis.fetch=async()=>{calls.push({}); throw Error('unreachable')};
    const failed=await handler(request('POST',body));
    assert.equal(failed.status,502); assert.equal(calls.length,3, 'POST must not automatically retry');
    assert((await failed.json()).error.includes('保留文字'));
  } finally { globalThis.fetch=old; }
});
