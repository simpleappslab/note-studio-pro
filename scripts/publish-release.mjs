import {appendFile,readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
const pkg=JSON.parse(await readFile('package.json','utf8'));
const tag=process.env.NOTE_STUDIO_RELEASE_TAG;
if(tag!=='v'+pkg.version)throw Error('The release tag must match package.json.');
const repository=process.env.GH_REPO;
if(!repository||!/^[-.\w]+\/[-.\w]+$/.test(repository))throw Error('A valid GitHub repository is required.');
const commit=process.env.NOTE_STUDIO_RELEASE_COMMIT;
if(!commit||!/^[0-9a-f]{40}$/.test(commit))throw Error('A full source commit SHA is required.');
const files=(await readdir('release')).filter(name=>name.endsWith('.zip')||name==='SHA256SUMS.txt').map(name=>'release/'+name);
if(files.length!==3)throw Error('Expected both ZIPs and their checksums.');
const installers=(await readdir('desktop-release')).filter(name=>/\.(exe|dmg)$/.test(name)).sort();
const expected=[
  'Note-Studio-Pro-'+pkg.version+'-mac-arm64.dmg',
  'Note-Studio-Pro-'+pkg.version+'-mac-x64.dmg',
  'Note-Studio-Pro-'+pkg.version+'-win-x64.exe',
];
if(JSON.stringify(installers)!==JSON.stringify(expected))throw Error('Expected all three desktop installers.');
// People download the installers most, so list their checksums next to the ZIPs.
const sums=[];
for(const name of installers)sums.push(createHash('sha256').update(await readFile('desktop-release/'+name)).digest('hex')+'  '+name+'\n');
await appendFile('release/SHA256SUMS.txt',sums.join(''));
files.push(...installers.map(name=>'desktop-release/'+name));
const args=['release','create',tag,...files,'--repo',repository,'--target',commit,'--title','Note Studio Pro '+pkg.version,'--notes-file','RELEASE-NOTES.md'];
const child=spawn('gh',args,{stdio:'inherit'});
child.on('error',error=>{throw error;});
child.on('close',code=>{process.exitCode=code||0;});
