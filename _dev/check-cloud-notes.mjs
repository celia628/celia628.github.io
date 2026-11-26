import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../server/cloudflare/worker.mjs';
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../server/cloudflare/schema.sql', import.meta.url), 'utf8'));
const env = { ALLOWED_ORIGIN: 'https://celia628.github.io', DB: {
  prepare(sql) {
    const s=db.prepare(sql); let args=[];
    return {
      bind(...a){args=a;return this},
      async all(){return {results:s.all(...args)}},
      async first(){return s.get(...args)},
      async run(){return {meta:{changes:s.run(...args).changes}}}
    };
  }
} };
const call = (method, body, origin=env.ALLOWED_ORIGIN) => worker.fetch(new Request('https://notes.example/api/notes', {method,headers:{Origin:origin,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)}),env);
assert.equal((await call('OPTIONS')).status,204);
assert.equal((await call('POST',{},'https://untrusted.example')).status,403);
const note={name:'测试',message:'<script>test</script>',color:'cream',visibility:'public'};
const saved=await call('POST',note);assert.equal(saved.status,201);const {id}=await saved.json();
assert.equal((await call('POST',{...note,parentId:id})).status,201);
assert.equal((await call('POST',{...note,parentId:'missing'})).status,400);
assert.equal((await call('POST',{...note,visibility:'private'})).status,400);
assert.equal((await call('POST',{...note,message:' '.repeat(5)})).status,400);
assert.equal((await call('POST',{...note,message:'x'.repeat(13000)})).status,413);
const list=await call('GET');assert.equal(list.headers.get('Access-Control-Allow-Origin'),env.ALLOWED_ORIGIN);assert.equal((await list.json()).notes.length,2);
env.NOTE_RATE_LIMITER={limit:async()=>({success:false})};assert.equal((await call('POST',note)).status,429);
db.close();console.log('PASS: D1 schema, public notes/replies, validation, CORS and rate limiting.');
