'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dist=path.join(__dirname,'../dist'),read=name=>fs.readFileSync(path.join(dist,name),'utf8');
const {jsonProblem,minify}=require('../site/site.js');
const load=async()=>{
 const {buildSite,isSiteFile}=await import('../scripts/build-site.mjs'),{SITE_URL}=await import('../site/config.mjs');
 return {files:await buildSite(),isSiteFile,SITE_URL};
};
test('the built pages match their source',async()=>{
 const {files}=await load();
 for(const [name,text]of Object.entries(files))assert.equal(read(name),text,name+' is out of date. Run npm run build:pwa');
});
test('every page has its own title, description, address and one main heading',async()=>{
 const {files,SITE_URL}=await load(),seen=new Set();
 for(const [name,html]of Object.entries(files)){
  if(!name.endsWith('/index.html'))continue;
  const title=html.match(/<title>(.*?)<\/title>/)[1],description=html.match(/name="description" content="([^"]*)"/)[1];
  assert.ok(title.length<=65,name+' title');assert.ok(description.length>=70&&description.length<=160,name+' description '+description.length);
  assert.ok(!seen.has(title)&&!seen.has(description));seen.add(title).add(description);
  assert.equal((html.match(/<h1/g)||[]).length,1);
  const url=SITE_URL+name.replace('index.html','');
  assert.ok(html.includes('<link rel="canonical" href="'+url+'">'));assert.ok(files['sitemap.xml'].includes('<loc>'+url+'</loc>'));
 }
});
test('links on the site lead somewhere and never to the source code',async()=>{
 const {files}=await load();
 for(const [name,html]of Object.entries(files)){
  if(!name.endsWith('.html')||name==='404.html')continue;
  for(const [,href]of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(/^https:/.test(href)){assert.ok(/\/releases\/download\/|rel="canonical"/.test(href)||html.includes('rel="canonical" href="'+href+'"'),name+' '+href);continue;}
   const [file,hash]=href.split('#'),target=file?path.posix.normalize(path.posix.join(path.posix.dirname(name),file.split('?')[0])):name;
   const full=target==='.'||target==='./'?'index.html':target.endsWith('/')?target+'index.html':target;
   assert.ok(fs.existsSync(path.join(dist,full)),name+' -> '+href);
   if(hash&&!['start','editor'].includes(hash)&&full.endsWith('.html'))assert.ok(read(full).includes('id="'+hash+'"'),name+' -> '+href);
  }
 }
});
test('public pages leave out PDF Studio, keep the security policy and stay out of the offline files',async()=>{
 const {files,isSiteFile}=await load(),policy=read('index.html').match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0];
 for(const [name,text]of Object.entries(files)){
  if(name==='index.html')continue;
  assert.doesNotMatch(text,/pdf/i,name);assert.ok(isSiteFile(name));assert.ok(!read('sw.js').includes('"url": "'+name+'"'),name);
  if(name.endsWith('.html')){assert.ok(text.includes(policy));assert.doesNotMatch(text,/<script(?![^>]*src=)|\son\w+=/);}
 }
 assert.doesNotMatch(files['site.js'],/innerHTML|insertAdjacentHTML|\bfetch\s*\(|XMLHttpRequest|sendBeacon|clipboard\.read|\.setItem\(/);
});
test('the JSON checker agrees with JSON.parse and points at the mistake',()=>{
 for(const good of ['{}','[]','"a"','0','-1.5e+3',' {"a":[1,true,false,null,{"b":"\\u00e9\\n"}]} ','{"n":'+'9'.repeat(500)+'}','[[],[{}]]'])assert.equal(jsonProblem(good),null,good.slice(0,40));
 const bad={'["a",\n"b",]':[2,4],"{'id':7}":[1,2],'{id:7}':[1,2],'{"a":1}\n// x':[2,1],'{"ok":True}':[1,7],'{"a":1':[1,1],'{"a" 1}':[1,6],'[1 2]':[1,4],'["a\nb"]':[1,2],'01':[1,1],'[1.]':[1,2],'"\\x"':[1,2],'':[1,1],'{"a":1}}':[1,8],'[tru]':[1,2]};
 for(const [text,[line,column]]of Object.entries(bad)){
  const problem=jsonProblem(text);assert.ok(problem,text);assert.deepEqual([problem.line,problem.column],[line,column],text+' '+problem.why);
 }
 // Random edits to valid JSON: both must give the same verdict.
 const base='{"a":[1,-2.5e3,"x\\"y",{"b":null}],"c":true,"d":""}',alphabet='{}[]",:0a-.\\ \n+e';let seed=7;const next=n=>(seed=seed*1103515245+12345&0x7fffffff)%n;
 for(let i=0;i<20000;i++){
  let text=base;for(let j=0;j<=next(3);j++){const at=next(text.length);text=text.slice(0,at)+(next(3)?alphabet[next(alphabet.length)]:'')+text.slice(at+next(2));}
  let valid=true;try{JSON.parse(text);}catch{valid=false;}
  assert.equal(jsonProblem(text)===null,valid,text);
 }
 assert.equal(minify('{\n  "a b": 12345678901234567890,\n  "c": "x \\" y"\n}'),'{"a b":12345678901234567890,"c":"x \\" y"}');
});
test('the public address follows the one set in GitHub Pages',async()=>{
 const {HOME,siteAddress}=await import('../site/config.mjs');
 assert.equal(siteAddress('http://notes.example.com'),'https://notes.example.com/');
 assert.equal(siteAddress('https://notes.example.com/'),'https://notes.example.com/');
 assert.equal(siteAddress('https://name.github.io/repo'),'https://name.github.io/repo/');
 for(const nothing of [undefined,'',' '])assert.equal(siteAddress(nothing),HOME);
});
