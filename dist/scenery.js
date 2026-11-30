/* Original oblique-view scenery. Each object is anchored at the centre of its footprint. */
(() => {
  "use strict";
  const cache = new Map();
  const bounds = {
    tree:[90,112], house:[130,124], tower:[102,164], crystal:[75,82],
    ruin:[98,103], rock:[76,52], stall:[108,90], palm:[99,111],
    boat:[112,65], flower:[40,37], cave:[120,88], fountain:[108,99], torch:[44,63]
  };
  function paint(c, type) {
    c.lineCap = "round";
    c.lineJoin = "round";
    const path = (commands, fill, stroke, size=1.25) => {
      const p = new Path2D(commands);
      if (fill) { c.fillStyle=fill; c.fill(p); }
      if (stroke) { c.strokeStyle=stroke; c.lineWidth=size; c.stroke(p); }
    };
    const polygon = (coords, fill, stroke, size) =>
      path("M"+coords.join(" ")+"Z", fill, stroke, size);
    const line = (coords, color, width=1) => path("M"+coords.join(" "), null,color,width);
    const oval = (x,y,rx,ry,color,stroke) => {
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=color; c.fill();
      if(stroke){ c.strokeStyle=stroke; c.lineWidth=1.2; c.stroke(); }
    };
    const grad = (x1,y1,x2,y2,entries) => {
      const g=c.createLinearGradient(x1,y1,x2,y2);
      entries.forEach((v,i)=>g.addColorStop(i/(entries.length-1),v)); return g;
    };
    const shadow = (w,h) => {
      oval(4,1,w,h,"rgba(28,43,37,.15)"); oval(2,0,w*.75,h*.66,"rgba(22,39,35,.17)");
    };
    const stoneLight="#ded8b9", stone="#a5a697", darkStone="#656e72", edge="#495659";
    const timber="#624c40", gold="#edc36e", roof="#31586c", ink="#344d4d";
    const foliage = (x,y,r,light,mid,deep) => {
      c.save(); c.translate(x,y); c.scale(r/20,r/20);
      const g=grad(-20,-20,11,20,[light,mid,deep]);
      // Branch tips break the silhouette into scallops.
      path("M-20 4 Q-24 -4 -17 -9 Q-18 -17 -9 -17 Q-4 -24 4 -18 Q12 -21 16 -13 Q24 -12 21 -3 Q27 3 20 9 Q18 17 10 16 Q3 23 -3 17 Q-12 20 -15 13 Q-24 12 -20 4Z",g,deep,1.1);
      path("M-16 -6 q2 -7 8 -6 q1 -6 8 -5 M-15 1 q3 -5 8 -3 M4 -10 q5 -3 8 1",null,light,1.4);
      path("M-4 12 q5 4 8 -1 q6 2 9 -4",null,deep,1.3); c.restore();
    };
    const diamond = (x,y,w,h,col,out) => polygon([x,y-h,x+w,y,x,y+h,x-w,y],col,out);
    const windowPane = (x,y,w=6,h=11) => {
      path('M'+(x-w)+' '+y+'v-'+(h-4)+'q'+w+' -11 '+(w*2)+' 0v'+(h-4)+'z',"#284650","#cfb381",1.5);
      line([x,y-h+1,x,y-1],"#ddc99c",1); line([x-w+2,y-5,x+w-2,y-5],"#ae9d7e",1);
    };
    const facets = (x,y,w,h,colors) => {
      polygon([x-w,y-1,x-w*.64,y-h*.73,x-w*.1,y-h,x+w*.55,y-h*.75,x+w,y-h*.16,x+w*.5,y+2,x-w*.3,y+4],colors[1],colors[3]);
      polygon([x-w,y-1,x-w*.64,y-h*.73,x-w*.1,y-h,x+w*.11,y-h*.49,x-w*.32,y-h*.22],colors[0]);
      polygon([x+w*.11,y-h*.49,x+w*.55,y-h*.75,x+w,y-h*.16,x+w*.5,y+2,x-w*.32,y-h*.22],colors[2]);
      line([x-w*.62,y-h*.72,x-w*.12,y-h+1,x+w*.11,y-h*.49],colors[0],1.8);
    };
    const shingle = (x,y,color) => path('M'+x+' '+y+'l5 2 4 -2',null,color,.9);
    switch(type){
      case "tree": {
        shadow(30,9);
        path("M-11 1q11 -13 6 -35l-11 -12 3 -3 13 9 8 -18 4 2 -6 26q-2 20 7 26l-9 -2 -4 6 -3 -5z",grad(-11,-20,8,-20,["#a48050","#775c43","#514b3c"]),"#55503f");
        line([-3,-3,0,-19,-2,-33],"#c8a16b",1.8);
        foliage(-18,-42,16,"#a0c96c","#6a9c64","#477d61");
        foliage(14,-41,20,"#8cba6b","#5b9566","#38746a");
        foliage(-1,-57,24,"#b2d27a","#77ad69","#478774");
        foliage(-17,-53,15,"#c3d885","#8ab66c","#5c966e");
        foliage(12,-61,13,"#b7d681","#8ab669","#5e956b");
        break;
      }
      case "house": {
        shadow(45,12);
        polygon([-39,-16,-4,0,39,-17,39,-48,-5,-69,-39,-52],stone,edge);
        polygon([-39,-53,-4,-37,-4,-2,-39,-18],"#e7d6b3",timber);
        polygon([-4,-37,39,-53,39,-18,-4,-2],"#bbaa8d",timber);
        for (const x of [-36,-22,-6]) line([x,-49+(x+36)*.45,x,-17+(x+36)*.45],timber,2.2);
        line([-37,-24,-6,-9],timber,2.3); line([-3,-12,38,-28],timber,2.2);
        line([0,-37,0,-5,35,-19,35,-49],timber,2.3);
        polygon([-33,-27,-33,-37,-25,-33,-25,-23],"#688e90",timber);
        polygon([-21,-16,-21,-34,-10,-29,-10,-11],"#785944",timber);
        line([-19,-28,-19,-16],"#bf9664",1);
        oval(-13,-20,1,1,gold); windowPane(12,-20,5,11); windowPane(27,-26,4,10);
        polygon([-45,-51,-23,-82,17,-99,45,-55,-4,-33],roof,ink,1.7);
        polygon([-45,-51,-23,-82,-4,-33],"#cfb991",timber,2.1);
        line([-40,-52,-23,-74,-10,-40],timber,2.3);
        line([-23,-73,-23,-44],timber,2.2);
        polygon([-23,-82,17,-99,45,-55,-4,-33],grad(-8,-91,22,-43,["#7bb1ae","#558995","#31586e"]),ink,1.6);
        for(let r=1;r<6;r++){
          const t=r/6; line([-23+19*t,-82+49*t,17+28*t,-99+44*t],"#436f7d",1.1);
          for(let k=0;k<4;k++){ const u=(k+.27+(r%2)*.24)/4.3; shingle(-22+19*t+(40+9*t)*u,-83+49*t-(17+5*t)*u,"#9bbeb1");}
        }
        line([-24,-83,17,-101],gold,3); line([-45,-51,-4,-32,45,-55],timber,3);
        polygon([13,-90,13,-103,20,-107,26,-104,26,-90,20,-86],"#998e80",edge);
        diamond(20,-104,8,3,"#d5c5a5",edge);
        polygon([27,-43,33,-46,33,-35,30,-32,27,-34],"#b55f47"); line([28,-42,32,-44],gold);
        break;
      }
      case "tower": {
        shadow(34,11);
        polygon([-23,-9,0,1,24,-10,22,-81,-22,-82],stone,edge,1.7);
        polygon([-20,-13,-1,-5,-1,-82,-20,-82],stoneLight);
        polygon([1,-5,22,-14,20,-80,1,-74],"#909b94");
        for(let r=0;r<7;r++){
          const y=-14-r*9; line([-21,y-6,0,y+2,22,y-6],"#828b81",.85);
          line([-11+(r%2)*7,y-3,-11+(r%2)*7,y+4],"#8b9286",1);
        }
        windowPane(-8,-48,4,15); windowPane(11,-53,3,12);
        path("M-9 -4v-12q4 -12 10 -9l4 4v19z",timber,edge);
        line([-5,-5,-5,-16],"#ab906b",1.3);
        polygon([-27,-83,0,-71,28,-84,28,-78,1,-65,-27,-77],"#a4a99c",edge);
        polygon([-23,-96,0,-85,24,-96,24,-83,0,-73,-23,-83],"#c2c4ad",edge);
        for (let i=-2;i<=2;i++) line([i*8,-85-Math.abs(i)*3,i*8,-76-Math.abs(i)*3],"#596968",2.3);
        polygon([-30,-94,0,-132,30,-95,0,-82],grad(-17,-126,20,-90,["#9abdb0","#588998","#355a70"]),ink,1.7);
        line([0,-131,0,-83],gold,1.5); line([-29,-94,0,-82,30,-95],gold,2);
        line([0,-132,0,-145],timber,2); path("M1 -145q8 -3 16 3l-8 2 4 3 -12 -2z","#c66b58");
        break;
      }
      case "crystal": {
        shadow(25,7);
        facets(0,-2,25,12,["#adb1b1","#889098","#707a8a",darkStone]);
        for (const [x,y,w,h,tilt] of [[-12,-3,7,32,-.32],[4,-4,10,55,.09],[18,-2,6,24,.36]]) {
          c.save(); c.translate(x,y); c.rotate(tilt);
          polygon([-w,0,-w,-h*.68,0,-h,w,-h*.68,w,-2,0,2],"#6abfce","#427e99");
          polygon([-w,0,-w,-h*.68,0,-h,0,2],grad(-w,-h,0,0,["#effbdf","#8defec","#61bdd3"]));
          polygon([0,-h,w,-h*.68,w,-2,3,-h*.17],"#91b5dd");
          line([-w+1,-3,-w+1,-h*.65,0,-h+1],"#e5ffff",1.4);c.restore();
        } break;
      }
      case "rock":
        shadow(26,7); facets(-3,-2,24,27,["#c3c5ac","#a8b2a7","#758584",edge]);
        facets(17,0,11,11,["#c9c6ae","#a5afa1","#84918a",edge]); break;
      case "ruin": {
        shadow(34,10);
        diamond(0,-5,34,13,"#b1b3a0",edge); diamond(0,-9,28,10,"#c9c8ae",edge);
        for (const [x,y,h] of [[15,-9,38],[-13,-4,56]]) {
          c.save(); c.translate(x,y);
          polygon([-8,-2,-8,-h+4,-3,-h-3,2,-h+2,7,-h,8,-3,0,1],stone,edge);
          polygon([-8,-h+4,-3,-h-2,-3,-1,-7,-3],stoneLight);
          line([3,-h+4,3,-5],darkStone,1.4); diamond(0,-2,12,4,"#bcc0a9",edge); c.restore();
        }
        polygon([-23,-59,-24,-67,-17,-72,-5,-70,2,-65,-2,-62,3,-59,-9,-54],stoneLight,edge);
        line([-16,-70,-15,-63,-9,-60],darkStone);
        path("M-18 -67q3 6 1 12t3 15q-4 4 -2 9",null,"#688968",2);
        for(const [x,y] of [[-15,-59],[-17,-49],[-12,-41],[-14,-32]]) oval(x,y,3,1.65,"#88a763");
        facets(14,1,9,9,["#cbc8b1","#abb0a4","#81908a",edge]); break;
      }
      case "stall": {
        shadow(37,10);
        for(const x of [-30,1,29]) line([x,-7,x,-42],timber,3);
        polygon([-31,-16,-5,-5,32,-17,32,-29,-6,-17,-31,-28],"#9a714e",timber);
        polygon([-31,-28,-5,-17,32,-29,6,-38],"#d3ad75",timber);
        for(let i=0;i<12;i++){
          const x=-19+(i%6)*7+(i>=6?3:0), y=-28+(i%3)*1.6-(i>=6?4:0);
          oval(x,y,3.6,2.9,["#da9357","#b7584a","#7e9b58"][Math.floor(i/4)]);oval(x-1,y-1,1,.7,"#efc587");
        }
        polygon([-39,-40,-22,-62,15,-73,40,-47,0,-33],"#b77c4a",timber);
        for(let k=0;k<7;k++){
          const a=k/7,b=(k+1)/7;
          polygon([-22+37*a,-62-11*a,-22+37*b,-62-11*b,40*b,-33-14*b,40*a,-33-14*a],k%2?"#f3ddad":"#bf6954");
          path('M'+(40*a)+' '+(-33-14*a)+'l'+(40/7)+' -2v4q-2 6 -5.7 3z',k%2?"#dfc897":"#a95746");
        }
        line([-38,-40,-22,-62,15,-73],gold,1.8);
        break;
      }
      case "palm": {
        shadow(26,7);
        path("M-10 0q13 -30 8 -62l6 -2Q13 -32 -2 2z","#9a835a","#615e49");
        for(let i=0;i<8;i++){let t=i/8;line([-7+9*t,-4-i*7,0+5*t,-2-i*7],"#b9a373",2);}
        for(const [dx,dy,side] of [[-38,-6,-1],[31,-16,-1],[-24,-26,-1],[38,6,1],[-36,11,1],[18,16,1],[-10,15,1],[10,-28,-1]]){
          const ex=dx+2,ey=dy-61;
          path('M2 -61Q'+dx*.57+' '+(-79+dy*.47)+' '+ex+' '+ey+'Q'+dx*.5+' '+(-62+dy*.5+side*3)+' 2 -61Z',side<0?"#62a572":"#559370","#497b5e");
          path('M2 -61Q'+dx*.55+' '+(-72+dy*.5)+' '+ex+' '+ey,null,"#a2c581",.9);
        } oval(1,-59,3,3,"#90704a");oval(6,-61,3,3,"#a48351"); break;
      }
      case "boat": {
        shadow(40,7);
        path("M-45 -12Q-32 5 -7 4Q26 4 46 -21Q16 -8 -7 -12Z","#89664f",timber,1.7);
        path("M-45 -12Q-15 -22 46 -21Q10 -1 -12 -6Z","#c8a176",timber);
        line([-32,-12,-9,-8,29,-18],"#7c604b",2);
        line([-5,-10,-5,-52],timber,2.5);
        path("M-7 -50Q-6 -31 -24 -19Q-10 -22 -5 -18z","#f2d9ab","#a48e70");
        path("M-3 -49Q6 -31 19 -22Q5 -25 -3 -20z","#cc8260","#9e775c");
        line([-40,-8,-17,0,0,0,27,-10],"#d3a471",1.4); break;
      }
      case "flower": {
        shadow(12,3);
        for(const [x,y] of [[-7,-5],[3,-13],[9,-6],[-2,-7]]){
          path('M0 1Q'+x+' -4 '+x+' '+y,null,"#537651",1.5);
          for(let n=0;n<5;n++){const a=n*2*Math.PI/5; oval(x+Math.cos(a)*1.7,y+Math.sin(a)*1.5,1.6,1.3,"#f4dda2");}
          oval(x,y,1.3,1.3,"#d88656");
        } break;
      }
      case "cave": {
        shadow(43,10);
        polygon([-49,-3,-42,-25,-36,-41,-22,-51,-4,-60,19,-54,34,-42,46,-18,49,-3,26,1,-2,-3,-29,3],grad(-32,-56,21,-4,["#a2a4a0","#7e8b8c","#525e67"]),edge,1.8);
        path("M-28 1l5 -23 10 -12 16 -6 13 8 10 31z",grad(0,-43,0,0,["#172b3b","#243642","#45545b"]),edge,2);
        for(const [x,y,w,h] of [[-38,-2,10,21],[-31,-19,10,22],[-21,-32,11,16],[-3,-41,13,13],[15,-34,10,16],[27,-18,11,21],[36,-1,11,19]]) facets(x,y,w,h,["#adb1a2","#849090","#68767a",edge]);
        line([-47,-4,-40,-16,-37,-17],"#b9baaa",1.2); break;
      }
      case "fountain": {
        shadow(39,11);
        oval(0,-6,39,15,stone,edge); oval(0,-11,39,15,stoneLight,edge);
        oval(0,-11,33,11,"#79bfc3","#819b94"); oval(0,-10,27,7,"#9cd3ca");
        path("M-11 -11q8 -4 6 -22h10q-2 17 6 22q-10 5 -22 0z",stone,"#788781");
        oval(0,-35,17,6.7,stone,edge); oval(0,-38,18,6.3,stoneLight,edge);
        oval(0,-38,14,3.9,"#82c4ca");
        path("M-4 -38q2 -11 4 -21q3 10 4 21z","#c3ebdd");
        for(const s of [-1,1]){
          path('M0 -56Q'+(s*14)+' -68 '+(s*13)+' -39 M'+(s*13)+' -37Q'+(s*28)+' -46 '+(s*28)+' -11',null,"#cae8dc",1.8);
          oval(s*27,-11,4,1.3,"#e1f2e3");
        } break;
      }
      case "torch":
        shadow(10,3);
        diamond(0,-1,9,4,darkStone,edge);polygon([-3,-2,-3,-26,4,-26,3,-2],timber,edge);
        polygon([-7,-30,7,-30,4,-23,-4,-23],"#748080",edge);line([-6,-29,6,-29],gold,2);
        path("M-4 -31q-6 -7 -1 -13l1 4q3 -7 2 -13q11 10 7 16l2 -4q2 8 -4 11z","#e5894f");
        path("M-2 -31q-3 -5 3 -12q-1 4 2 6q2 5 -2 6z","#ffdc71");break;
    }
  }
  window.drawScenery = function drawScenery(ctx,type,x,y,scale=1) {
    if (!Object.hasOwn(bounds,type) || !Number.isFinite(scale) || scale<=0) return;
    let sprite=cache.get(type);
    const [width,height]=bounds[type];
    if (!sprite) {
      sprite=document.createElement("canvas"); sprite.width=width*2; sprite.height=height*2;
      const layer=sprite.getContext("2d"); layer.scale(2,2); layer.translate(width/2,height-14);
      paint(layer,type); cache.set(type,sprite);
    }
    ctx.drawImage(sprite,x-width*scale/2,y-(height-14)*scale,width*scale,height*scale);
  };
})();
