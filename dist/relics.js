'use strict';
// New entries follow the legacy inventory so saved loadouts retain their IDs.
const relicGear = items.length;
const relicAccessory = accessories.length;
for (const [name, sprite, palette, need] of [
  ['Excalibur','.......b/......ba/.....ba./....ba../...ba.../b.ba..../.bb...../..bb..../.c..b.../c.......',['#ffe398','#fffdea','#ae803d'],8],
  ['Katana Gerhana','.......b/.......a/......ab/.....ab./....ab../...ab.../..ab..../.bbb..../..c...../.c......',['#38314d','#bc9cde','#845a89'],6],
  ['Tongkat Pendar','...bb./..baab/...bb./...c../..c.../..c.../.c..../.c....',['#98eed0','#348e83','#936e49'],1]
]) {
  items.push([name,sprite]);gearColors.push(palette);itemGates.push(need);
}
itemMeasures.push([2,2,1,8],[2,2,2,8],[2,2,1,7]);
accessories.push('Sayap Naga Bara','Topeng Rubah Senja','Topeng Burung Hantu');
accessoryGates.push(4,0,3);

function dragonWings(g,cx,neck,phase){
  for(const side of [-1,1]){
    const beat=Math.sin(phase), drag=Math.sin(phase-.68);
    const joint=[13+2*beat,-8-4*beat], tip=[28+3*drag,-13-6*drag];
    const ribs=[[25+3*drag,5-4*drag],[18+3*drag,10-3*drag],[11+2*beat,12-2*beat]];
    const point=([x,y])=>[Math.round(cx+side*x),Math.round(neck+y)];
    const path=(points,color,fill)=>{
      g.beginPath();points.map(point).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
      if(fill){g.closePath();g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.lineWidth=1.6;g.stroke()}
    };
    const root=[4,9], valley=[23+3*drag,-1-3*drag];
    path([root,joint,tip,valley,ribs[0],[20+3*drag,3-3*drag],ribs[1],[14+2*beat,6-2*beat],ribs[2]],'#643745',true);
    path([joint,tip,valley,ribs[0]],'#c26249',true);
    path([joint,ribs[0],[20+3*drag,3-3*drag],ribs[1]],'#a14c49',true);
    path([root,joint,tip],'#f4b776',false);
    for(const rib of ribs)path([joint,rib],'#813f44',false);
  }
}
function relicDetails(g,gear,accessory,cx,head,hand,palm,phase){
  const dot=(x,y,color,w=1,h=1)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)};
  if(accessory===relicAccessory+1 || accessory===relicAccessory+2){
    const fox=accessory===relicAccessory+1;
    const sprite=fox?['aa.......aa','aba.....aba','abaaaaaaaba','.baaaaaba..','.acbaabca..','..aaaaaa...','...baab....','....cc.....']:
      ['bb.......bb','.bbbbbbbbb.','bbbaaabaaab','baacaacaabb','.baaabaaab.','..bbbdbbb..','...bbdbb...'];
    const palette={a:fox?'#ffe8ba':'#efc785',b:fox?'#ad4b39':'#675044',c:'#372f37',d:'#d18a43'};
    sprite.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.')dot(cx-5+x,head+y,palette[v])}));
  }
  const id=gear-relicGear;
  if(id<0 || id>2)return;
  if(id===0){
    const t=(phase/(2*Math.PI)+.5)%1;
    const x=hand+2+t*11,y=palm-5-t*12;
    dot(x-2,y,'#fff6aa',5);dot(x,y-2,'#fffce0',1,5);
    for(let i=0;i<3;i++)dot(hand+5+i*4+Math.sin(phase+i)*2,palm-8-i*3-Math.cos(phase+i)*3,'#f8d078');
  }else if(id===1){
    for(let i=0;i<13;i++){
      const sway=Math.sin(phase*2-i*.48);
      dot(hand+3+i*.72+sway*2,palm-i*1.65-2,'#745389',2);
      if(i%3===0)dot(hand+7+i*.6-sway*2,palm-i*1.7-4,'#bd94cb');
    }
  }else{
    for(let i=0;i<3;i++)dot(hand+6+Math.cos(phase+i*2)*5,palm-13+Math.sin(phase+i*2)*3,'#a6ffdc',2,2);
  }
}
