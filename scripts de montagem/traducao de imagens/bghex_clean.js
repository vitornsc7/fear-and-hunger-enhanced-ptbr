const H=require('./hexmap');
const C='R:/Steam/steamapps/common/Fear & Hunger/PATCHES/Tradução PTBR + Widescreen (mesclado)/imagens para traduzir (PNG)/parallaxes/background_hexen-cleaned.png';
const LAB=[
 ['The Hexen','A Hexen',35,6,130,24,'left',{lim:[0,27],mode:'h',plain:150,col:[253,253,253]}],
 ['Endless','Infinito',162,36,244,60,'right',{mr:4,lim:[33,999]}],
 ['Domination','Dominação',6,170,133,195,'right',{mr:3,lim:[0,199]}],
 ['Torment','Tormento',18,425,110,447,'left',{mr:4}],
 ['Enlightenment','Esclarecimento',91,566,251,589,'right',{mr:3,lim:[563,999]}],
 ['Lesser souls','Almas menores',654,590,762,608,'right',{plain:110,col:[127,127,127]}],
];
console.log(H.run('R:/Steam/steamapps/common/Fear & Hunger/PATCHES/_BACKUP original (antes do PTBR+Widescreen)/www/img/parallaxes/background_hexen.rpgmvp','out/background_hexen.png',LAB,null,process.argv[2]||C).join('\n'));
