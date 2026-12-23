'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..','dist',name),'utf8');
const html=read('index.html'),app=read('app.js'),help=read('help.js');

const groups=[...html.matchAll(/<section class="tool-group" data-group="([^"]+)">(.*?)<\/section>/gs)].map(([,id,body])=>({
  id,name:body.match(/<span class="tool-group-name">([^<]+)<\/span>/)[1],
  tools:[...body.matchAll(/<button class="tool-item" data-action="([^"]+)" data-key="([^"]+)"/g)].map(([,action,key])=>({action,key}))
}));
const tools=groups.flatMap(g=>g.tools);
const toolKeys=Object.fromEntries([...app.match(/const TOOL_KEYS=\{(.*?)\};/s)[1].matchAll(/'([^']+)':'([^']+)'/g)].map(([,combo,action])=>[combo,action]));
// Shortcuts the app already handled before the Tools panel (CodeMirror key map and the document key handler).
const existing={'Ctrl N':'new','Ctrl O':'open','Ctrl S':'save','Ctrl Z':'undo','Ctrl ⇧ Z':'redo','Ctrl F':'find','Ctrl H':'replace','Ctrl Alt D':'diff','Alt Z':'wrap','Ctrl ⇧ F':'format','Ctrl Alt M':'markdown'};
// Keys the app or the browser already uses, which new shortcuts must not take over.
const reserved=['Ctrl+KeyN','Ctrl+KeyO','Ctrl+KeyS','Ctrl+Shift+KeyS','Ctrl+KeyK','Ctrl+Shift+KeyP','Ctrl+KeyF','Ctrl+KeyH','Ctrl+KeyG','Ctrl+KeyD','Ctrl+Shift+KeyK','Ctrl+Slash','Ctrl+KeyU','Ctrl+Shift+KeyU','Ctrl+KeyA','Ctrl+KeyZ','Ctrl+Shift+KeyZ','Ctrl+Shift+KeyF','Ctrl+Space','Ctrl+F2','F2','Shift+F2','F3','Shift+F3','Alt+KeyZ','Ctrl+KeyC','Ctrl+KeyV','Ctrl+KeyX','Ctrl+KeyW','Ctrl+KeyT','Ctrl+KeyR','Ctrl+KeyL','Ctrl+KeyP','Ctrl+KeyQ','Ctrl+Tab','F5','F11','F12','Alt+KeyD','Alt+KeyE','Alt+KeyF','Alt+ArrowLeft','Alt+ArrowRight','Alt+Home'];
const codeFor=part=>({',':'Comma','\\':'Backslash','+':'Equal','/':'Slash','−':'Minus','0':'Digit0'})[part]||(/^[A-Z]$/.test(part)?'Key'+part:part);
function combo(display){
  const parts=display.split(' ');let prefix='';
  if(parts[0]==='Ctrl'){prefix+='Ctrl+';parts.shift();}
  if(parts[0]==='Alt'){prefix+='Alt+';parts.shift();}
  if(parts[0]==='⇧'){prefix+='Shift+';parts.shift();}
  assert.equal(parts.length,1,'Unexpected shortcut '+display);
  return prefix+codeFor(parts[0]);
}

test('the Tools panel has the six feature groups from layout D, in order',()=>{
  assert.deepEqual(groups.map(g=>g.name),['File','Edit','View','JSON','Privacy','Help &amp; About']);
  assert.ok(tools.length>=39);
});
test('every tool in the panel runs a command the app handles',()=>{
  const pages=[...help.matchAll(/\{id:'([a-z]+)', title:/g)].map(m=>m[1]);
  for(const {action} of tools){
    if(action.startsWith('help:'))assert.ok(pages.includes(action.slice(5)),'Missing help page '+action);
    else assert.ok(app.includes(`case '${action}':`),'No dispatch case for '+action);
  }
  assert.deepEqual(pages,['guides','shortcuts','about','privacy','terms','licences','accessibility','imprint']);
});
test('every tool has its own shortcut, and new ones are wired to that tool',()=>{
  const seen=new Map();
  for(const {action,key} of tools){
    assert.ok(key,'No shortcut for '+action);
    assert.ok(!seen.has(key),`${key} is used by ${seen.get(key)} and ${action}`);seen.set(key,action);
    if(existing[key]){assert.equal(existing[key],action,key+' already belongs to '+existing[key]);continue;}
    assert.equal(toolKeys[combo(key)],action,`${key} should run ${action}`);
  }
});
test('new shortcuts do not take over app or common browser keys',()=>{
  for(const key of Object.keys(toolKeys))assert.ok(!reserved.includes(key),key+' is already in use');
  for(const action of new Set(Object.values(toolKeys)))assert.ok(action.startsWith('help:')||app.includes(`case '${action}':`),'No dispatch case for '+action);
});
test('Help & About pages stay local and mark details the maker must fill in',()=>{
  assert.ok(!/https?:\/\//.test(help.replace(/http:\/\/www\.w3\.org\/2000\/svg/g,'')),'Help pages must not link to or load remote addresses');
  for(const marker of ['YOUR NAME','CONTACT EMAIL','COUNTRY','EFFECTIVE DATE'])assert.ok(help.includes(`fill('${marker}')`),'Missing placeholder '+marker);
  assert.ok(html.includes('<script defer src="help.js"></script>')&&html.includes('<link rel="stylesheet" href="workspace.css">'));
});
test('the public site build removes every PDF Studio entry and keeps the other tools',async()=>{
  const {withoutPdfStudio}=await import('./stage-note-site.mjs');
  const page=withoutPdfStudio('index.html',html),script=withoutPdfStudio('app.js',app),pages=withoutPdfStudio('help.js',help);
  for(const text of [page,script,pages])assert.doesNotMatch(text,/pdf/i);
  const actions=text=>[...text.matchAll(/<button class="tool-item" data-action="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(actions(page),actions(html).filter(action=>action!=='pdf-studio'));
  const count=text=>Number(text.match(/tool-group-name">File<\/span><span class="tool-group-count">(\d+)/)[1]);
  assert.equal(count(page),count(html)-1);
  for(const text of [script,pages])new Function(text);
  assert.throws(()=>withoutPdfStudio('app.js',script),/markup changed/);
});
