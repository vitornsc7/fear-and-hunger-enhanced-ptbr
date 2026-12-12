const L=require('./lib');const {glyphs}=require('./glyphs');const P='R:/Steam/steamapps/common/Fear & Hunger/www/img/pictures/';
function boxes(im){const W=im.width,H=im.height;const cols=[];for(let x=0;x<W;x++){let s=0;for(let y=0;y<H;y++){const i=(y*W+x)*4;if(im.data[i+3]>200&&im.data[i]<30)s++;}cols.push(s);}
 const out=[];let st=-1;for(let x=0;x<=W;x++){const on=x<W&&cols[x]>15;if(on&&st<0)st=x;if(!on&&st>=0){let y0=1e9,y1=-1;for(let y=0;y<H;y++){const i=(y*W+st+1)*4;if(im.data[i+3]>200){y0=Math.min(y0,y);y1=Math.max(y1,y);}}out.push({x0:st,x1:x-1,y0,y1});st=-1;}}return out;}
module.exports={boxes};
if(require.main===module){for(const f of process.argv.slice(2)){const im=L.read(P+f+'.rpgmvp');console.log(f.padEnd(14),'caixas:',boxes(im).map(b=>`${b.x0}-${b.x1}`).join(',').padEnd(22),'glifos:',glyphs(im).gs.map(g=>`${g.x0}-${g.x1}/${g.y0}-${g.y1}`).join(' '));}}
