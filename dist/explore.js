'use strict';

let activeTrail=null;
function landmark(kind){
  const c=document.createElement('canvas');c.width=88;c.height=70;
  const g=c.getContext('2d');
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function poly(points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
  rect(5,66,78,4,'#685548');
  if(kind===0){
    rect(12,29,62,37,'#c68c60');rect(15,30,56,31,'#e9bc83');
    poly([[4,30],[22,9],[58,9],[81,30]],'#774759');poly([[10,25],[23,10],[58,10],[74,25]],'#a75450');
    rect(38,40,15,26,'#503d40');rect(40,36,11,8,'#503d40');
    for(const x of [19,59]){rect(x,39,8,11,'#586a70');rect(x+3,39,2,11,'#c58e64')}
    rect(34,64,23,3,'#f3d7a2');
  }else if(kind===1){
    poly([[38,67],[44,67],[50,24],[44,22]],'#765441');
    for(let j=0;j<7;j++)rect(40+j*.7,60-j*5,6,2,'#ad8256');
    for(const s of [-1,1]) for(let j=0;j<36;j++){
      const y=22-Math.sin(j/33*Math.PI)*12+j*.25;
      rect(46+j*s,y,4,4,'#376756');if(j%4===0)rect(46+j*s,y+2,3,7,'#58855a');
      rect(46+j*s*.68,y-6,3,4,'#82a068');
    }
    rect(44,25,4,6,'#c88240');rect(49,23,4,5,'#efb55d');
  }else{
    rect(16,48,56,18,'#89766c');rect(14,43,60,6,'#e4c49a');rect(21,42,46,3,'#455361');
    for(const x of [22,63])rect(x,20,4,23,'#775948');
    poly([[10,22],[27,10],[59,10],[77,22]],'#497d79');rect(44,22,1,20,'#a48767');
    for(let j=0;j<3;j++)for(let x=18+j%2*6;x<66;x+=13)rect(x,50+j*5,10,2,'#c3a992');
  }
  return c;
}
function venueBanner(theme,index){
  const [name,symbol]=siteAt(theme,index);
  const banner=document.createElement('div');banner.className='venueBanner';
  banner.append(scenicCard(theme),heading('span',name));return banner;
}
