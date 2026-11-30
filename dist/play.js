'use strict';
const $=id=>document.getElementById(id), panel=$('panel'), dialog=$('box'), main=$('main');
const menu={studio:'Studio Guru',home:'Beranda',karakter:'Karakter',skin:'Perlengkapan',global:'Peringkat Global',map:'Peta',arena:'Lobi Multiplayer',quest:'Jurnal'};
let user=null,pos=160,posY=330;
function message(s,bad=false){const el=$('notice');if(el){el.textContent=s;el.className=bad?'warn notice':'success notice'}}
function btn(label,action,cls=''){const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=action;return b}
function heading(tag,s){const h=document.createElement(tag);h.textContent=s;return h}
const movingLooks = new Map();
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let lookTimer = 0;
function updateLooks(){
  const frame = motionPreference.matches ? 0 : Math.floor(performance.now()/130)%24;
  for(const [canvas,paint] of movingLooks){
    if(!canvas.isConnected){movingLooks.delete(canvas);continue}
    if(document.hidden || canvas.closest('dialog:not([open])'))continue;
    const box=canvas.getBoundingClientRect();
    if(box.bottom>0 && box.top<innerHeight && box.right>0 && box.left<innerWidth)paint(frame);
  }
  if(!movingLooks.size){clearInterval(lookTimer);lookTimer=0}
}
function portrait(i,gear=user?.gear||0,character=user?.character||0,accessory=user?.accessory||0){
  const c=document.createElement('canvas');c.width=72;c.height=56;
  function paint(frame){
    drawEquipment(c,i,gear,character,accessory,frame);
    drawLookEffects(c,i,gear,character,accessory,frame);
  }
  paint(0);
  if(gear || accessory || [16,19,20,22,27].includes(i)){
    movingLooks.set(c,paint);
    if(!lookTimer)lookTimer=setInterval(updateLooks,130);
  }
  return c;
}
function show(title){panel.replaceChildren();let h=heading('h2',title);h.id='dialogTitle';panel.append(h);if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function view(){const route=location.hash.slice(1);return user&&(!user.local||!['arena','global'].includes(route))&&(route!=='studio'||isTeacher)&&Object.hasOwn(menu,route)?route:'home'}
function go(key){if(location.hash==='#'+key)render();else location.hash=key}
function render(){const previous=activeTrail?.pose(); if(view()==='map' && activeTrail?.world===user?.world && previous){pos=previous.x;posY=previous.y} activeTrail?.destroy();stopArena();const current=view();document.body.classList.toggle('guest',!user);$('nav').replaceChildren();for(const [key,label] of Object.entries(menu)){if(key==='studio'&&!isTeacher || (!user||user.local)&&['arena','global'].includes(key))continue;const b=btn(label,()=>openRoute(key),key===current?'active':'');if(key===current)b.setAttribute('aria-current','page');$('nav').append(b)}
 $('accountButton').textContent=user&&!user.local?'Keluar akun':'Masuk akun';$('accountButton').onclick=user&&!user.local?logout:accountDialog;
 $('playerInfo').textContent=user?user.name+' · '+(user.done.length*50+(user.arenaXP||0))+' XP':'';main.replaceChildren();({global:globalBoard,studio,home,karakter,skin:equipmentView,map:mapView,quest:journal,arena:arenaView})[current]();let el=document.createElement('p');el.id='notice';el.setAttribute('role','status');main.append(el)}
function wardrobeGroups(){
  return [
    {key:'character',title:'Karakter',names:characters.map(c=>c[0]),needs:characters.map(()=>0)},
    {key:'skin',title:'Outfit',names:outfits,needs:gates},
    {key:'gear',title:'Benda genggam',names:items.map(i=>i[0]),needs:itemGates},
    {key:'accessory',title:'Aksesori',names:accessories,needs:accessoryGates}
  ];
}
function equipmentView(){
  main.append(heading('h1','Ruang ganti'));
  const groups=wardrobeGroups(), count=user.done.length;
  const draft=Object.fromEntries(groups.map(({key})=>[key,user[key]||0]));
  const layout=heading('div',''), preview=heading('section',''), gallery=heading('section','');
  layout.className='fitting';preview.className='fittingPreview';gallery.className='fittingGallery';
  const tabs=heading('div',''),grid=heading('div',''),caption=heading('p','');
  tabs.className='fittingTabs';grid.className='lookGrid';caption.setAttribute('aria-live','polite');
  const figure=heading('div','');figure.className='lookStage';
  const name=heading('h2','');
  const apply=btn('Simpan kombinasi',async()=>{
    const snapshot={...draft};
    apply.disabled=true;
    if(await save(p=>Object.assign(p,snapshot)))message('Penampilan tersimpan.');
    refreshPreview();
  },'gold');
  preview.append(figure,name,caption,apply);gallery.append(tabs,grid);layout.append(preview,gallery);main.append(layout);
  let current=groups[0];
  function picture(d){return portrait(d.skin,d.gear,d.character,d.accessory)}
  function refreshPreview(){
    figure.replaceChildren(picture(draft));name.textContent=characters[draft.character].slice(0,2).join(' · ');
    const required=Math.max(...groups.map(g=>g.needs[draft[g.key]]));
    caption.textContent=[outfits[draft.skin],items[draft.gear][0],accessories[draft.accessory]].join(' · ');
    apply.disabled=saving||required>count;
    if(required>count)caption.textContent+=' — Terbuka setelah '+required+' quest ('+count+'/'+required+').';
  }
  function draw(){
    refreshPreview();
    [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',groups[i]===current));
    grid.replaceChildren();
    current.names.forEach((label,i)=>{
      const tile=btn('',()=>{
        draft[current.key]=i;
        [...grid.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
        refreshPreview();
      },'lookCard');
      const need=current.needs[i];
      const detail=current.key==='character'?characters[i][1]:need>count?'🔒 '+need+' quest':'Tersedia';
      tile.classList.toggle('characterCard',current.key==='character');
      const thumbnail=current.key==='character'?portrait(0,0,i,0):picture({...draft,[current.key]:i});
      tile.append(thumbnail,heading('strong',label),heading('small',detail));
      tile.setAttribute('aria-pressed',i===draft[current.key]);grid.append(tile);
    });
  }
  groups.forEach(group=>tabs.append(btn(group.title,()=>{current=group;draw()})));
  draw();
}
function status(i){return user.steps[i]?'Lanjut · soal '+(user.steps[i]+1)+'/'+bank[i].length:user.done.includes(i)?'✓ Selesai · ulangi':bank[i].length+' soal · 50 XP'}
function questCard(i,j){const b=btn('',()=>lesson(i),'card');b.append(heading('small','POS '+(j+1)),heading('h3',lessons[i][0]),heading('small',status(i)));return b}
function mapView(){
  const w=user.world, world=worlds[w];
  if(!world){main.append(heading('h1','Map'),heading('p','Guru belum menambahkan map.'));return}
  main.append(heading('h1',world.title),heading('p',world.theme));
  const nav=document.createElement('nav');nav.className='atlas';main.append(nav);
  worlds.forEach((m,k)=>{const button=btn(m.title,async()=>{if(await save(p=>p.world=k)){pos=160;posY=330;render()}});button.setAttribute('aria-current',k===w);nav.append(button)});
  main.append(heading('p','Berjalan dengan WASD atau tombol panah. Ketuk tanah untuk berjalan ke tujuan, lalu tekan E atau Ambil quest di dekat penanda.'));
  const trail=journey(main,{theme:world.visual,name:world.title,skin:user.skin,initial:pos,initialY:posY,stops:world.quests.map(q=>q.lesson[0]),enter:j=>lesson(world.quests[j].id)});
  trail.world=w;
  const list=document.createElement('div');list.className='cards';main.append(list);
  world.quests.forEach((q,j)=>{const button=btn('',()=>trail.goto(j),'card');button.append(heading('small',siteAt(world.visual,j)[0]),heading('h3',q.lesson[0]),heading('small',status(q.id)));list.append(button)});
}
function journal(){main.innerHTML='<span class="label">JURNAL PEMAIN</span><h1>Quest &amp; Achievement</h1><h2 class="section">Pencapaian</h2><div id="badges"></div><h2 class="section">Daftar quest</h2>';const d=user.done;const stats=[['Langkah Pertama',d.length,1,'quest'],['Penjelajah Atlas',worlds.filter(m=>m.quests.length&&m.quests.every(q=>d.includes(q.id))).length,worlds.length,'wilayah tuntas'],['Kolektor Skin',gates.filter(g=>g<=d.length).length,gates.length,'skin'],['Ahli Nahwu',d.filter(id=>lessons[id]).length,lessons.filter(Boolean).length,'quest']];for(const [name,n,max,unit] of stats){let el=document.createElement('div');el.className='achievement';el.append(heading('strong',(max>0&&n>=max?'★ ':'☆ ')+name),heading('small',Math.min(n,max)+' / '+max+' '+unit));$('badges').append(el)}
 worlds.forEach(m=>{main.append(heading('h3',m.title));let g=document.createElement('div');g.className='cards questrow';m.quests.forEach((q,j)=>g.append(questCard(q.id,j)));main.append(g)})}
function questScene(i){const world=worlds.find(w=>w.quests.some(q=>q.id===i));return venueBanner(world.visual,world.quests.findIndex(q=>q.id===i))}
function lesson(i){const a=lessons[i];show(a[0]);panel.append(questScene(i));let example=document.createElement('div');example.className='example';let arab=heading('b',a[1]);arab.className='ar';arab.lang='ar';arab.dir='rtl';example.append(arab,heading('span',a[2]));if(a[1]||a[2])panel.append(example);if(a[3])panel.append(heading('h3','Cara membacanya'),heading('p',a[3]));if(a[4])panel.append(heading('h3','Perhatikan'),heading('p',a[4]));panel.append(btn(user.steps[i]?'Lanjut ke soal '+(user.steps[i]+1):'Mulai latihan · '+bank[i].length+' soal',()=>quiz(i),'gold'))}
function quiz(i){const n=user.steps[i]||0,[q,correct,...rest]=bank[i][n];show(lessons[i][0]);panel.append(questScene(i),heading('small','SOAL '+(n+1)+' / '+bank[i].length),heading('h3',q));let choices=document.createElement('div');choices.className='choices';let note=heading('p','');note.setAttribute('role','status');panel.append(choices,note);let opts=[correct,...rest.slice(0,2)];for(let j=2;j>0;j--){let k=Math.floor(Math.random()*(j+1));[opts[j],opts[k]]=[opts[k],opts[j]]}
 opts.forEach(x=>{let b=btn(x,async()=>{if(x!==correct){b.disabled=true;note.textContent='Belum tepat. '+rest[2]+' Coba lagi.';return}
 const before=user.done.length;if(!await save(p=>{if((p.steps[i]||0)!==n)return;if(n+1<bank[i].length)p.steps[i]=n+1;else{delete p.steps[i];if(!p.done.includes(i))p.done.push(i)}}))return;
 for(const opt of choices.children)opt.disabled=true;note.textContent='Benar! '+rest[2];render();panel.append(btn(n+1<bank[i].length?'Soal berikutnya →':'Lihat hasil →',()=>n+1<bank[i].length?quiz(i):result(i,user.done.length>before),'gold'))});choices.append(b)})}
function result(i,fresh){show('Quest selesai');panel.append(heading('p',lessons[i][0]+' · '+bank[i].length+' soal selesai.'),heading('h3',fresh?'+50 XP':'Latihan ulang selesai'));const rewards=fresh?wardrobeGroups().flatMap(group=>group.names.filter((_,i)=>group.needs[i]===user.done.length)):[];if(rewards.length)panel.append(heading('p','Terbuka di ruang ganti: '+rewards.join(', ')),btn('Lihat hadiah',()=>{dialog.close();go('skin')}));panel.append(btn('Kembali',()=>dialog.close(),'gold'))}
$('cross').onclick=()=>dialog.close();window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();render()});
boot();
