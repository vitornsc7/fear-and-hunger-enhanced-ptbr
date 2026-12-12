const H=require('./hexmap');
const D='R:/Steam/steamapps/common/Fear & Hunger/PATCHES/Tradução PTBR + Widescreen (mesclado)/imagens para traduzir (PNG)/pictures/';
const LAB=H.LABELS_BG.map(l=>{const o=l[7]&&!Array.isArray(l[7])?{...l[7]}:{};if(l[0]==='The Hexen')o.col=[245,245,245];if(l[0]==='Lesser souls')o.col=[122,122,122];return [...l.slice(0,7),o];});
console.log(H.run(D+'the_hexen_bg.png','out/the_hexen_bg.png',LAB,null,D+'the_hexen_bg-cleaned.png').join('\n'));
