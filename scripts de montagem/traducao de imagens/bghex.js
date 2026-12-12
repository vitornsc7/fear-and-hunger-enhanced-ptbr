const H=require('./hexmap');
const LAB=[
 ['The Hexen','A Hexen',35,6,130,24,'left',{lim:[0,27],mode:'h',plain:150}],
 ['Endless','Infinito',162,36,244,60,'right',{mr:4,lim:[33,999]}],
 ['Domination','Dominação',6,170,133,195,'right',{mr:3,lim:[0,199]}],
 ['Torment','Tormento',18,425,110,447,'left',{mr:4}],
 ['Enlightenment','Esclarecimento',91,566,251,589,'right',{mr:3,lim:[563,999]}],
 ['Lesser souls','Almas menores',654,590,762,608,'right',{plain:110}],
];
console.log(H.run('R:/Steam/steamapps/common/Fear & Hunger/www/img/parallaxes/background_hexen.rpgmvp','out/background_hexen.png',LAB).join('\n'));
