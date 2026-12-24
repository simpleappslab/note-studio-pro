'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {analyse,looksTabular,LIMIT}=require('../dist/start-core.js');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('dist/index.html');
const start=html.match(/<!-- PWA_START_START -->(.*?)<!-- PWA_START_END -->/s)[1];
const ids=result=>result.views.map(view=>view.id);

test('pasted text is offered the tools that suit it',()=>{
  const log=analyse('name=Priya Nair email=priya@example.com');
  assert.deepEqual([log.kind,ids(log)],['mask',['mask','facts']]);
  assert.ok(!log.views[0].text.includes('priya@example.com'));
  assert.deepEqual(ids(analyse('{"a":1,"email":"a@example.com"}')),['json','mask']);
  assert.deepEqual(ids(analyse('Region,Q1\nNorth,1\nSouth,2')),['table']);
  assert.deepEqual(ids(analyse('hello there')),['facts']);
  assert.equal(analyse('def f(x):\n  return x').language,'python');
  assert.equal(analyse(' \n ').kind,'empty');
  assert.equal(analyse('a'.repeat(LIMIT+1)).kind,'large');
});
test('JSON keeps exact numbers and reports mistakes',()=>{
  assert.ok(analyse('{"n":12345678901234567890.10}').views[0].text.includes('12345678901234567890.10'));
  const broken=analyse('{"a":1,"b":}');
  assert.equal(broken.kind,'json-error');assert.ok(broken.views[0].message);
  assert.equal(analyse('{"broken":').kind,'json-error');
  assert.notEqual(analyse('[2026-12-21] service started').kind,'json-error');
});
test('sentences with commas are not mistaken for a table',()=>{
  assert.equal(looksTabular('One, two, three\nJust a line'),false);
  assert.equal(looksTabular('a\tb\n1\t2'),true);
});
test('the start page opens for new visitors on the web and never hides an existing workspace',()=>{
  function boot({store={},protocol='https:',hash='',standalone=false,blocked=false}={}){
    let shown;
    vm.runInNewContext(read('dist/start-boot.js'),{location:{protocol,hash},navigator:{},sessionStorage:{getItem:()=>null},
      localStorage:{getItem:key=>{if(blocked)throw Error('blocked');return store[key]??null;}},
      window:{matchMedia:query=>({matches:standalone&&query.includes('standalone')})},
      document:{documentElement:{dataset:{},toggleAttribute:(_,value)=>{shown=value;}}}});
    return shown;
  }
  const workspace={'notepad-workspace-v1':'{"version":1}'};
  assert.equal(boot(),true);
  assert.equal(boot({store:workspace}),false);
  assert.equal(boot({store:{...workspace,'note-studio-start':'pending'}}),true);
  assert.equal(boot({store:workspace,hash:'#start'}),true);
  assert.equal(boot({hash:'#editor'}),false);
  assert.equal(boot({standalone:true}),false);
  assert.equal(boot({blocked:true}),false);
  for(const protocol of ['note-studio:','chrome-extension:'])assert.equal(boot({protocol,hash:'#start'}),false);
});
test('download links match the released version and images exist',()=>{
  const {version}=JSON.parse(read('package.json'));
  const links=[...start.matchAll(/releases\/download\/v([^/]+)\/Note-Studio-Pro-([\d.]+)-/g)];
  assert.equal(links.length,3);
  for(const [,tag,file] of links){assert.equal(tag,version);assert.equal(file,version);}
  assert.ok(start.includes('version '+version));
  assert.ok(start.includes('>v'+version.replace(/\.0$/,'')+' • Built for'));
  for(const [,src] of start.matchAll(/src="([^"]+)"/g))assert.ok(fs.existsSync(path.join(__dirname,'../dist',src)),src);
});
test('the start page links only to the installers, not to the source code',()=>{
  const links=[...start.matchAll(/href="(https?:[^"]+)"/g)].map(m=>m[1]);
  assert.ok(links.length&&links.every(url=>url.includes('/releases/download/')));
});
test('the start page never stores, sends or injects pasted text',()=>{
  const code=read('dist/start.js')+read('dist/start-core.js');
  assert.doesNotMatch(code,/innerHTML|insertAdjacentHTML|\bfetch\s*\(|XMLHttpRequest|sendBeacon|clipboard\.read/);
  assert.deepEqual([...code.matchAll(/localStorage\.setItem\(([^)]*)\)/g)].map(m=>m[1]),["PENDING, 'pending'"]);
});
test('the extension build removes the start page',()=>{
  assert.ok(read('scripts/build-extension.py').includes("'START'"));
  const title=html.match(/<title>.*?<\/title>/)[0];
  assert.ok(read('scripts/build-extension.py').includes(title));
  const stripped=['HEAD','SCRIPT','HEADER','DIALOG','START'].reduce((s,n)=>s.replace(new RegExp(`<!-- PWA_${n}_START -->.*?<!-- PWA_${n}_END -->`,'gs'),''),html);
  assert.doesNotMatch(stripped,/start\.css|start-boot|start\.js|id="start"/);
});
