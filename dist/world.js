'use strict';
const atlasTiles=['desa','pasar','oasis','kebun','dermaga','benteng'];
const terrainImages=atlasTiles.map(name=>{
  const image=new Image();image.src='./maps/'+name+'-tanah.png';return image;
});
const provinces = [
  ['#a9bc80','#dbca9c','house tree flower fountain'],['#c8ae81','#e2cda9','stall house palm tower'],
  ['#d7c284','#f2deac','palm fountain rock stall'],['#90b679','#d5cba0','tree flower house palm'],
  ['#9bbab1','#d6c4aa','boat stall tower house'],['#a4a79c','#d3c8b5','tower ruin house rock'],
  ['#b5bdaa','#ded5bd','tower fountain stall house'],['#555e74','#9493a0','crystal cave rock torch'],
  ['#93b58d','#d7caa0','tree flower rock fountain'],['#575267','#96848a','ruin torch crystal tower']
];
function journey(host,{theme,stops,name,skin,initial=160,initialY=330,positions,enter,allowed=()=>true}){
  activeTrail?.destroy();
  const [ground,road,kinds]=provinces[theme]||provinces[0], types=kinds.split(' ');
  const width=Math.max(2400,Math.ceil(stops.length/3)*520+400),height=1560;
  const anchors=positions?positions.map(([x,y])=>({x,y})):stops.map((_,i)=>({x:Math.round(400+(width-660)*i/Math.max(1,stops.length-1)),y:[340,775,1190][i%3]}));
  const view=heading('div','');view.className='field';view.tabIndex=0;view.setAttribute('aria-label','Peta '+name);
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const compass=heading('span','✥  '+name), strip=heading('div',''), hint=heading('span',''),keys=new Set();
  compass.className='fieldName';strip.className='fieldControls';view.append(canvas,compass);host.append(view,strip);
  let x=initial,y=initialY,target=null,last=performance.now(),frame,camX=0,camY=0,mark=-1,jumps=0,air=0;
  let seed=7933+theme*163;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
  const geo=document.createElement('canvas');geo.width=width;geo.height=height;
  const land=geo.getContext('2d');land.fillStyle=ground;land.fillRect(0,0,width,height);
  const terrain=terrainImages[theme];
  if(terrain){
    // Draw beneath the painted landscape so roads and structures stay crisp.
    land.clearRect(0,0,width,height);
    function texture(){
      land.save();land.globalCompositeOperation='destination-over';land.globalAlpha=.46;
      land.fillStyle=land.createPattern(terrain,'repeat');land.fillRect(0,0,width,height);
      land.restore();
    }
    if(terrain.complete&&terrain.naturalWidth)texture();else terrain.addEventListener('load',texture,{once:true});
  }
  function ellipse(g,x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
  for(let i=0;i<500;i++)ellipse(land,random()*width,random()*height,20+random()*75,10+random()*36,i%2?'#fff6bd0e':'#293b4610');
  const roads=[];
  function path(points,size){roads.push({points,size});for(const [ink,line] of [['#76654466',size+8],['#e7d4ab',size+4],[road,size]]){land.strokeStyle=ink;land.lineWidth=line;land.lineCap='round';land.lineJoin='round';land.beginPath();points.forEach(([a,b],j)=>j?land.lineTo(a,b):land.moveTo(a,b));land.stroke()}}
  for(const row of [340,775,1190])path([[0,row+40],[160,row],[width-140,row],[width,row-60]],76);
  for(let col=230;col<width;col+=520)path([[col,0],[col,340],[col+135,775],[col,1190],[col,height]],68);
  if([0,1,5,6,9].includes(theme)){
    land.save();land.beginPath();
    for(const row of [340,775,1190])land.rect(160,row-35,width-300,70);
    land.clip();land.strokeStyle=theme===9?'#4b44555c':'#8f816137';land.lineWidth=1;
    for(let row=0;row<height/12;row++)for(let a=(row%2)*13;a<width;a+=26){
      land.strokeRect(a+random()*2,row*12,24,10);
    }
    land.restore();
  }
  if([2,4,8].includes(theme)){
    for(const [px,py,rx,ry] of [[width*.32,550,180,83],[width*.72,980,238,94]]){
      ellipse(land,px,py,rx+9,ry+6,'#c4b992');ellipse(land,px,py,rx,ry,'#71a8a4');
      ellipse(land,px-5,py-3,rx*.87,ry*.84,'#5f9594');
      for(let j=0;j<64;j++){const a=random()*6.28,r=Math.sqrt(random());ellipse(land,px+Math.cos(a)*r*rx*.91,py+Math.sin(a)*r*ry*.93,4+random()*9,1,'#bdede380')}
      land.fillStyle='#ac8055';land.fillRect(px-rx-10,py-13,rx*2+20,26);
      for(let j=px-rx-10;j<px+rx+10;j+=13){land.strokeStyle='#74583e';land.strokeRect(j,py-12,12,24)}
    }
  }
  for(const {x:a,y:b} of anchors){ellipse(land,a,b,80,39,'#99886c');ellipse(land,a,b-2,77,37,road)}
  for(let i=0;i<width*height/180;i++){
    const a=random()*width,b=random()*height;ellipse(land,a,b,1+random()*3,1+random(),i%2?'#fff5ca42':'#253a3520')
  }
  const districts=[
    ['Desa penyalin',['house','house','stall','tree']],
    ['Kota Madinah',['tower','house','fountain','stall']],
    ['Gua Kristal',['cave','crystal','rock','torch']],
    ['Lembah Embun',['rock','tree','flower','tree']],
    ['Kampung nelayan',['house','boat','stall','palm']],
    ['Dungeon Naskah',['ruin','cave','torch','tower']]
  ];
  const [district,features]=districts[theme]||districts[0];
  const centers=[{x:460,y:200},{x:width*.52,y:630},{x:width-450,y:1060}];
  const scenery=[];
  for(const [i,c] of centers.entries()){
    ellipse(land,c.x,c.y,168,78,['#b6a47c','#b7aa91','#998c96','#9caf77','#b6ab85','#968b91'][theme]||ground);
    path([[c.x,c.y+20],[c.x,[340,775,1190][i]]],36);
    for(const [j,[dx,dy]] of [[-95,12],[0,-28],[80,6],[130,40]].entries()){
      scenery.push({x:c.x+dx,y:c.y+dy,type:features[j],size:j===1?1.25:.87});
    }
  }
  for(let row=0;row<8;row++)for(let col=0;col<Math.ceil(width/155);col++){
    const a=55+col*155+random()*70,b=80+row*195+random()*60;
    if(centers.some(c=>Math.abs(c.x-a)<190&&Math.abs(c.y-b)<110)||[340,775,1190].some(v=>Math.abs(v-b)<78)||anchors.some(p=>Math.hypot(p.x-a,p.y-b)<135))continue;
    const type=types[Math.floor(random()*types.length)],size=.72+random()*.58;
    scenery.push({x:a,y:b,type,size});
  }
  anchors.forEach((p,i)=>scenery.push({x:p.x+24,y:p.y-35,type:types[i%4],size:1.32}));
  // Cache each illustrated prop once. Depth sorting lets the traveler walk behind it.
  const stamps=new Map();
  function stamp(type){if(!stamps.has(type)){const c=document.createElement('canvas');c.width=220;c.height=210;drawScenery(c.getContext('2d'),type,104,172,1);stamps.set(type,c)}return stamps.get(type)}
  const locals=anchors.map((p,i)=>({x:p.x-29,y:p.y-8,img:portrait([1,2,5][i%3],0,(theme+i+1)%characters.length,0)}));
  const mine=portrait(skin), peers=new Map(),events=new AbortController(),opt={signal:events.signal};
  const footprint={house:52,tower:36,cave:53,rock:31,ruin:44,stall:45,tree:13,palm:12,boat:47,fountain:46,torch:8,crystal:29};
  const solids=scenery.filter(p=>footprint[p.type]).map(p=>({
    x:p.x,y:p.y-7*p.size,rx:footprint[p.type]*p.size+6,ry:(['house','cave','tower','ruin','fountain'].includes(p.type)?25:14)*p.size+4
  }));
  function free(a,b){
    if([2,4,8].includes(theme)&&[[width*.32,550,180,83],[width*.72,980,238,94]].some(([cx,cy,rx,ry])=>
      Math.abs(b-cy)>10&&((a-cx)/rx)**2+((b-cy)/ry)**2<1))return false;
    return !solids.some(p=>Math.abs(a-p.x)<p.rx && Math.abs(b-p.y)<p.ry)}
  function clearLine(a,b,c,d){
    const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/5));
    for(let i=1;i<=n;i++)if(!free(a+(c-a)*i/n,b+(d-b)*i/n))return false;
    return true;
  }
  const cells=[], grid=new Map(),stride=24;
  for(let j=36;j<=height-16;j+=stride)for(let i=24;i<=width-22;i+=stride){
    if(free(i,j)){const cell={x:i,y:j};grid.set(i+','+j,cell);cells.push(cell)}
  }
  function nearest(a,b,visible=false){
    let best=null,dist=Infinity;
    for(const c of cells){const n=(a-c.x)**2+(b-c.y)**2;if(n<dist&&(!visible||clearLine(a,b,c.x,c.y))){dist=n;best=c}}
    return best;
  }
  if(!free(x,y)){const c=nearest(x,y);x=c.x;y=c.y}
  let route=[];
  function goTo(p){
    if(!p)return;
    view.focus({preventScroll:true});route=[];target=null;
    const aim={x:clamp(p.x,22,width-22),y:clamp(p.y,35,height-16)};
    if(clearLine(x,y,aim.x,aim.y)){target=aim;return}
    const start=nearest(x,y,true),end=nearest(aim.x,aim.y,free(aim.x,aim.y));
    if(!start||!end)return;
    const queue=[start],prev=new Map([[start,null]]);
    for(let i=0;i<queue.length&&!prev.has(end);i++){
      const c=queue[i];
      for(const [dx,dy] of [[stride,0],[-stride,0],[0,stride],[0,-stride]]){
        const n=grid.get((c.x+dx)+','+(c.y+dy));
        if(n&&!prev.has(n)&&clearLine(c.x,c.y,n.x,n.y)){prev.set(n,c);queue.push(n)}
      }
    }
    if(!prev.has(end))return;
    if(free(aim.x,aim.y))route.push(aim);
    for(let c=end;c;c=prev.get(c))route.push(c);
    target=route.pop();
  }
  function near(){return anchors.findIndex((p,i)=>allowed(i)&&Math.hypot(x-p.x,y-p.y)<92)}
  function interact(){const i=near();if(i>=0)enter(i)}
  const pad=heading('div','');pad.className='directionPad';strip.append(pad);
  for(const [k,label,arrow] of [['w','Atas','↑'],['a','Kiri','←'],['s','Bawah','↓'],['d','Kanan','→']]){
    const b=btn(arrow,()=>{});b.setAttribute('aria-label',label);b.dataset.key=k;
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(k);target=null};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(k);
    b.onclick=e=>{if(e.detail===0)goTo({x:x+({a:-55,d:55}[k]||0),y:y+({w:-55,s:55}[k]||0)})};pad.append(b);
  }
  function jump(){if(!air){air=.55;jumps++}}
  const action=btn('Ambil quest',interact,'gold');strip.append(hint,btn('Lompat',jump),action);
  const aliases={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d'};
  function clear(){keys.clear();target=null}
  window.addEventListener('blur',clear,opt);
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea,form'))return;
    if(aliases[e.code]){e.preventDefault();keys.add(aliases[e.code]);target=null}
    if(e.code==='KeyE'&&!e.repeat)interact();
    if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat)jump()}
  },opt);
  document.addEventListener('keyup',e=>keys.delete(aliases[e.code]),opt);
  canvas.onpointerdown=e=>{const box=canvas.getBoundingClientRect();goTo({x:e.clientX-box.left+camX,y:e.clientY-box.top+camY})};
  function tag(s,a,b,color){ctx.font='bold 12px system-ui';const w=ctx.measureText(s).width+14;ctx.fillStyle='#233a36ed';ctx.fillRect(a-w/2,b-15,w,21);ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(s,a,b)}
  function actor(img,a,b,label,lift){ellipse(ctx,a,b,18,6,'#253a4066');ctx.imageSmoothingEnabled=false;ctx.drawImage(img,a-41,b-60-lift,82,64);ctx.imageSmoothingEnabled=true;tag(label,a,b-67-lift,'#fff6d9')}
  function tick(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;if(dialog.open)clear();
    let dx=Number(keys.has('d'))-Number(keys.has('a')),dy=Number(keys.has('s'))-Number(keys.has('w')),step=dt*310;
    if(target){dx=target.x-x;dy=target.y-y;step=Math.min(step,Math.hypot(dx,dy));if(Math.hypot(dx,dy)<1)target=route.pop()||null}
    const mag=Math.hypot(dx,dy)||1;const nx=clamp(x+step*dx/mag,22,width-22),ny=clamp(y+step*dy/mag,35,height-16);if(clearLine(x,y,nx,ny)){x=nx;y=ny}else{if(clearLine(x,y,nx,y))x=nx;if(clearLine(x,y,x,ny))y=ny;}air=Math.max(0,air-dt);
    const w=view.clientWidth,h=view.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    camX=clamp(x-w*.48,0,Math.max(0,width-w));camY=clamp(y-h*.55,0,Math.max(0,height-h));
    ctx.setTransform(1,0,0,1,-camX,-camY);ctx.fillStyle=ground;ctx.fillRect(camX,camY,w,h);ctx.drawImage(geo,0,0);
    const visible=scenery.filter(p=>p.x>camX-150&&p.x<camX+w+150&&p.y>camY-50&&p.y<camY+h+210).map(p=>({y:p.y,draw:()=>ctx.drawImage(stamp(p.type),p.x-104*p.size,p.y-172*p.size,220*p.size,210*p.size)}));
    for(const p of locals)visible.push({y:p.y,draw:()=>ctx.drawImage(p.img,p.x-35,p.y-52,70,55)});
    for(const p of peers.values())visible.push({y:p.y,draw:()=>actor(p.img,p.x,p.y,p.name,0)});
    visible.push({y,draw:()=>actor(mine,x,y,user.name,air?Math.sin(air/.55*Math.PI)*42:(dx||dy)?Math.abs(Math.sin(now/115))*3:0)});
    visible.sort((a,b)=>a.y-b.y).forEach(p=>p.draw());
    tag(district,centers[0].x,centers[0].y-142,"#ffdf99");
    for(const [i,p] of anchors.entries())tag((mark===i?'◆ ':'✦ ')+(i+1)+' · '+siteAt(theme,i)[0],p.x,p.y-112,i===mark?'#92fbea':'#ffe391');
    ctx.setTransform(1,0,0,1,0,0);
    const mw=Math.min(135,w*.26),mh=mw*height/width,mx=w-mw-12,my=12;
    ctx.fillStyle='#233d42ed';ctx.fillRect(mx,my,mw,mh);ctx.strokeStyle='#ddc394';ctx.strokeRect(mx,my,mw,mh);
    for(const road of roads){ctx.beginPath();road.points.forEach(([a,b],i)=>i?ctx.lineTo(mx+a/width*mw,my+b/height*mh):ctx.moveTo(mx+a/width*mw,my+b/height*mh));ctx.strokeStyle='#668782';ctx.stroke()}
    for(const p of anchors)ellipse(ctx,mx+p.x*mw/width,my+p.y*mh/height,2.8,2.8,'#f7cc76');
    ellipse(ctx,mx+x*mw/width,my+y*mh/height,3.7,3.7,'#93fff4');
    const n=near();action.disabled=n<0;const instruction=n<0?'Dekati penanda ✦ di peta.':stops[n];if(hint.textContent!==instruction)hint.textContent=instruction;frame=requestAnimationFrame(tick);
  }
  const api={pose:()=>({x:Math.round(x),y:Math.round(y),jump:jumps,skin,character:user.character||0,gear:user.gear||0,accessory:user.accessory||0}),goto:i=>goTo(anchors[i]),mark:i=>{mark=i},sync(members){
    const ids=new Set();for(const p of members.filter(m=>!m.me&&!m.left)){ids.add(p.avatar);const key=[p.skin,p.character,p.gear,p.accessory].join('-'),old=peers.get(p.avatar);peers.set(p.avatar,{...p,y:p.y??330,key,img:old?.key===key?old.img:portrait(p.skin||0,p.gear||0,p.character||0,p.accessory||0)})}
    for(const id of peers.keys())if(!ids.has(id))peers.delete(id)
  },destroy(){events.abort();cancelAnimationFrame(frame);if(activeTrail===api)activeTrail=null}};
  activeTrail=api;frame=requestAnimationFrame(tick);return api;
}
