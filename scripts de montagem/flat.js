// flatten image(s) onto dark gray and stack vertically for viewing
const fs=require('fs');const {PNG}=require('pngjs');const K=Buffer.from('d41d8cd98f00b204e9800998ecf8427e','hex');
const rd=f=>{let b=fs.readFileSync(f);if(f.endsWith('.rpgmvp')){b=Buffer.from(b.subarray(16));for(let i=0;i<16;i++)b[i]^=K[i];}return PNG.sync.read(b);};
const [out,...ins]=process.argv.slice(2);const imgs=ins.map(rd);
const W=Math.max(...imgs.map(i=>i.width)),H=imgs.reduce((s,i)=>s+i.height+6,0);
const o=new PNG({width:W,height:H});for(let i=0;i<o.data.length;i+=4){o.data[i]=200;o.data[i+1]=0;o.data[i+2]=200;o.data[i+3]=255;}
let y0=0;for(const im of imgs){for(let y=0;y<im.height;y++)for(let x=0;x<W;x++){const j=((y0+y)*W+x)*4;if(x>=im.width){continue;}const i=(y*im.width+x)*4,a=im.data[i+3]/255;for(let c=0;c<3;c++)o.data[j+c]=Math.round(im.data[i+c]*a+50*(1-a));}y0+=im.height+6;}
fs.writeFileSync(out,PNG.sync.write(o));
