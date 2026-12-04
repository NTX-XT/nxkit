// Loads each NX Kit schema the way the Apps runtime does (skuidModule.exports,
// skuidRequire for shared helpers) and writes the properties reference.
const fs=require('fs'), path=require('path'), vm=require('vm');
const dir=process.argv[2], out=process.argv[3];
const rt=JSON.parse(fs.readFileSync(path.join(dir,'runtime.json'),'utf8'));
const cache={};
function load(file){
  if(cache[file]) return cache[file].exports;
  const m={exports:{}}; cache[file]=m;
  const src=fs.readFileSync(path.join(dir,file),'utf8');
  vm.runInNewContext(src,{skuidModule:m,module:m,skuidRequire:load,console,Object,Array,String,Number,JSON,Math});
  return m.exports;
}
const head=s=>((s.match(/^(\/\/[^\n]*\n)+/)||[''])[0]).split('\n').map(l=>l.replace(/^\/\/ ?/,'')).join(' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s==null?'':s).replace(/\|/g,'\\|').replace(/\n/g,' ');
let md='# NX Kit component reference\n\nGenerated from each component\'s schema (`src/<component>.schema.js`), so it matches the properties panel in the Apps composer. Properties appear in the panel in these sections. Numbered rows (for example *Column 1*, *Column 2*) appear one at a time: fill in a row and the next one shows.\n\n';
const toc=[], body=[];
for(const c of rt.components){
  const sf=c.id+'.schema.js'; if(!fs.existsSync(path.join(dir,sf))) continue;
  const raw=fs.readFileSync(path.join(dir,sf),'utf8');
  let sch; try{ sch=load(sf);}catch(e){ body.push(`## ${c.label}\n\nSchema could not be read: ${e.message}\n`); continue;}
  const attrs=sch.attributes||{};
  const visible=Object.entries(attrs).filter(([k,a])=>a.showInBuilder!==false);
  // collapse numbered slots: key like col3Field -> keep n=1 only, note max
  const seen={}, rows=[];
  for(const [k,a] of visible){
    const m=k.match(/^([a-zA-Z]+?)(\d+)([A-Z]\w*)?$/);
    if(m && a.label && /\d/.test(a.label)){
      const base=m[1]+'{n}'+(m[3]||''); seen[base]=Math.max(seen[base]||0,+m[2]);
      if(+m[2]!==1) continue;
      rows.push([k.replace(m[2],'{n}'),a,base]);
    } else rows.push([k,a,null]);
  }
  const bycat={};
  for(const [k,a,base] of rows){ const cat=a.category||'General'; (bycat[cat]=bycat[cat]||[]).push([k,a,base]); }
  const anchor=c.label.toLowerCase().trim().replace(/[^a-z0-9 _-]/g,'').replace(/ /g,'-'); // GitHub heading slug
  toc.push(`- [${c.label.replace(/^NX Kit - /,'')}](#${anchor}) \`<nxkit__${c.id}>\``);
  let s=`## ${c.label}\n\nXML tag: \`<nxkit__${c.id}/>\`\n\n${head(raw)}\n\n`;
  const req=rows.filter(r=>r[1].required).map(r=>r[1].label||r[0]);
  s+=`**Required to start:** ${req.length?req.join(', '):'nothing'}\n\n`;
  for(const [cat,list] of Object.entries(bycat)){
    s+=`### ${cat}\n\n| Property | Attribute | Type | Default | Notes |\n| --- | --- | --- | --- | --- |\n`;
    for(const [k,a,base] of list){
      let label=a.label||k; if(base) label=label.replace(/\b1\b/,'{n}')+` (rows 1 to ${seen[base]})`;
      const type=a.type==='picklist'&&a.options?`choice: ${a.options.map(o=>typeof o==='object'?(o.label||o.value):o).filter(x=>x!=='').slice(0,8).join(', ')}`:(a.type||'');
      let def=a.default; if(def===''||def===undefined) def=''; else def='`'+esc(def)+'`';
      const notes=[a.required?'Required':'', a.helptext||a.description||''].filter(Boolean).join('. ');
      s+=`| ${esc(label)} | \`${k}\` | ${esc(type)} | ${def} | ${esc(notes)} |\n`;
    }
    s+='\n';
  }
  body.push(s);
}
md+='## Components\n\n'+toc.join('\n')+'\n\n'+body.join('\n');
fs.writeFileSync(out,md); console.log('ok',toc.length,'components',md.length,'chars');
