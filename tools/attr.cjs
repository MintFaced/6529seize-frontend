// node attr.cjs <.next dir> <ROOT|route, e.g. 'waves/[wave]'> [ROOT]   Run from the repo. First-load KB (gzip) by library and app folder.
// Needs a build with productionBrowserSourceMaps (measure-build.patch). A third arg of ROOT leaves the shared files out.
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');
const dir=process.argv[2], route=process.argv[3], excl=process.argv[4];
const norm=f=>f.slice(f.indexOf('static/')).split('?')[0];
const bm=JSON.parse(fs.readFileSync(dir+'/build-manifest.json'));
function files(r,rootOnly){const s={};s.globalThis=s;vm.runInNewContext(fs.readFileSync(`${dir}/server/app/${r}/page_client-reference-manifest.js`,'utf8'),s);const m=Object.values(s.__RSC_MANIFEST)[0].entryJSFiles;const o=new Set(bm.rootMainFiles.map(norm));for(const[k,v]of Object.entries(m)){if(rootOnly&&!/\]\/app\/layout$/.test(k)&&!/\/app\/layout$/.test(k.replace(/\.tsx$/,'')))continue;if(rootOnly&&/app\/.+\/layout/.test(k.split(']/')[1]||''))continue;v.forEach(f=>o.add(norm(f)))}return o}
const F=route==='ROOT'?files('museum',true):files(route,false);
const ex=excl==='ROOT'?files('museum',true):new Set();
const {SourceMapConsumer}=(()=>{try{return require('source-map-js')}catch{return require(fs.readdirSync('node_modules/.pnpm').filter(x=>x.startsWith('source-map-js@')).map(x=>path.resolve('node_modules/.pnpm',x,'node_modules/source-map-js'))[0])}})();
const pk={},app={};let tot=0,gz=0,n=0;const per=[];
for(const f of F){if(ex.has(f))continue;const p=dir+'/'+f;const code=fs.readFileSync(p,'utf8');const g=zlib.gzipSync(code,{level:9}).length;tot+=code.length;gz+=g;n++;per.push([g,code.length,f]);
 const ratio=g/code.length;const mm=code.match(/sourceMappingURL=([^\s]+)\s*$/);const mp=mm?path.dirname(p)+'/'+mm[1]:'x';if(!fs.existsSync(mp)){pk['(no map)']=(pk['(no map)']||0)+g;continue}
 const raw0=JSON.parse(fs.readFileSync(mp));const secs=raw0.sections||[{offset:{line:0,column:0},map:raw0}];const M=[];for(const sc of secs){const c=new SourceMapConsumer(sc.map);c.eachMapping(m=>M.push({generatedLine:m.generatedLine+sc.offset.line,generatedColumn:m.generatedColumn+(m.generatedLine===1?sc.offset.column:0),source:m.source}))}M.sort((a,b)=>a.generatedLine-b.generatedLine||a.generatedColumn-b.generatedColumn);const c={eachMapping:f=>M.forEach(f)};const lines=code.split('\n');let prev=null;const add=(src,b)=>{b*=ratio;let k;if(!src)k='(runtime)';else{let i=src.lastIndexOf('node_modules/');if(i>=0){const r=src.slice(i+13).split('/');k=r[0][0]=='@'?r[0]+'/'+r[1]:r[0]}else{const q=src.replace(/^.*\[project\]\//,'').replace(/^.*perf\/fe\//,'').replace(/^(turbopack:\/\/\/)/,'');k='APP';const a=q.split('/').slice(0,3).join('/');app[a]=(app[a]||0)+b}}pk[k]=(pk[k]||0)+b};
 c.eachMapping(m=>{if(prev){if(m.generatedLine===prev.generatedLine)add(prev.source,m.generatedColumn-prev.generatedColumn);else{add(prev.source,lines[prev.generatedLine-1].length-prev.generatedColumn)}}prev=m});if(prev)add(prev.source,lines[prev.generatedLine-1].length-prev.generatedColumn)}
console.log(route,'files',n,'raw',tot,'gz',gz);
const top=(o,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k).map(([a,b])=>(b/1024).toFixed(1).padStart(8)+' KB  '+a).join('\n');
console.log('--packages (est gz)\n'+top(pk,45));console.log('--app\n'+top((()=>{const g={};for(const[k,v]of Object.entries(app)){const s=k.split("/");const kk=s[0]==="components"||s[0]==="lib"||s[0]==="contexts"||s[0]==="hooks"||s[0]==="services"||s[0]==="i18n"?s.slice(0,2).join("/").replace(/^hooks.*/,"hooks"):s[0];g[kk]=(g[kk]||0)+v}return g})(),45));
