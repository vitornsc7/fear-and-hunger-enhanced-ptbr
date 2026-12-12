const fs=require('fs'),path=require('path');
const esc=s=>s.replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
const tx=s=>s.replace(/(?<![A-Za-z_])Counter-magic(?![A-Za-z_])/g,'Contra-magia').replace(/(?<![A-Za-z_])Counter(?![A-Za-z_-])/g,'Contra-ataque')
  .replace(/(?<![A-Za-z_])Lockpicking(?![A-Za-z_])/g,'Arrombamento').replace(/(?<![A-Za-z_])lockpicking(?![A-Za-z_])/g,'arrombamento').replace(/Pergaminho do arrombamento/g,'Pergaminho de arrombamento');
for(const d of process.argv.slice(2)){let tot=0;
 for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.json'))){
  const p=path.join(d,f);let raw=fs.readFileSync(p,'utf8');const o=JSON.parse(raw);const pairs=new Map();
  const walk=x=>{if(Array.isArray(x))x.forEach(walk);else if(x&&typeof x==='object'){
    if([401,405,102,402].includes(x.code))JSON.stringify(x.parameters,(k,v)=>{if(typeof v==='string'&&tx(v)!==v)pairs.set(v,tx(v));return v;});
    for(const k in x)walk(x[k]);}};walk(o);
  const reps=[];for(const [s,t] of pairs){if(!/\\c\[2\]/.test(s)){console.log('!! sem \\c',f,s);continue;}reps.push([s,t]);}
  if(f==='Skills.json')reps.push(['"name":"Counter"','"name":"Contra-ataque"','raw'],['"name":"Lockpicking"','"name":"Arrombamento"','raw']);
  if(f==='Items.json')reps.push(['"name":"Pergaminho do lockpicking"','"name":"Pergaminho de arrombamento"','raw']);
  let n=0;for(const [s,t,mode] of reps){const forms=mode?[[s,t]]:[[JSON.stringify(s),JSON.stringify(t)],[esc(JSON.stringify(s)),esc(JSON.stringify(t))]];
    let hit=0;for(const [a,b] of forms){const c=raw.split(a).length-1;if(c){raw=raw.split(a).join(b);hit+=c;}}
    if(!hit)console.log('!! não achado',f,s);n+=hit;}
  if(n){JSON.parse(raw);fs.writeFileSync(p,raw);tot+=n;}
 }console.log(d,'substituições:',tot);}
