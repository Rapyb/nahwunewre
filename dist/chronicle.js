'use strict';
const localKey='nahwuquest-chronicle-solo';
function startLocal(){
  let profile;try{profile=JSON.parse(localStorage.getItem(localKey))}catch{}
  user=profile?.local?profile:{local:true,id:'solo',name:'Petualang',character:0,skin:0,gear:0,accessory:0,world:0,worldKey:0,steps:{},done:[]};
  if(user.worldKey>=6 && user.worldKey<=9)user.worldKey=[1,2,3,5][user.worldKey-6];
  setCatalog({worlds:starterWorlds,version:0});
  localStorage.setItem(localKey,JSON.stringify(user));
}
function openRoute(route){if(!user&&route!=='home')startLocal();go(route)}
function accountDialog(){
  show('Akun petualang');const area=heading('section',''),side=heading('section','');side.className='switchAuth';
  panel.append(area,side);authHome(area,side);
}
const fieldColors=[
  ['#9ecfc5','#ecd99f','#729781'],['#edb779','#f5dc9f','#c5926f'],['#8fd0d8','#e9d6a3','#b7a376'],['#9cc8ab','#e3df9e','#64866d'],['#83b9ca','#e2c99d','#718f9a'],['#a1adbf','#dacfaf','#859398'],['#85c4cb','#e6cf9f','#7296a1'],['#41455c','#8a91aa','#5a596f'],['#a5c5d0','#e6dcb6','#739489'],['#675d7c','#bc98a2','#6b6077']
];
function scenicCard(theme){
  if(atlasTiles[theme]){
    const picture=new Image();picture.src='./maps/'+atlasTiles[theme]+'.png';picture.alt='';
    picture.style.cssText='width:100%;height:100%;object-fit:cover;image-rendering:pixelated';return picture;
  }
  const c=document.createElement('canvas');c.width=660;c.height=265;c.setAttribute('aria-hidden','true');const g=c.getContext('2d');
  const [sky,haze,mount]=fieldColors[theme],terrain=provinces[theme][0],kinds=provinces[theme][2].split(' ');
  let grad=g.createLinearGradient(0,0,0,240);grad.addColorStop(0,sky);grad.addColorStop(1,haze);g.fillStyle=grad;g.fillRect(0,0,660,265);
  g.fillStyle='#fff4ccaa';g.beginPath();g.arc(512,53,31,0,Math.PI*2);g.fill();
  for(let j=0;j<3;j++){g.beginPath();g.moveTo(0,265);for(let x=0;x<=670;x+=14)g.lineTo(x,100+j*42+18*Math.sin(x*.015+theme+j)+13*Math.cos(x*.023+j));g.lineTo(670,265);g.fillStyle=[mount,mount,terrain][j];g.globalAlpha=j===0?.52:1;g.fill()}
  for(let i=0;i<10;i++)drawScenery(g,kinds[(i+theme)%4],i*75+12,176+12*Math.sin(i),.39);
  drawScenery(g,kinds[1],85,247,1.1);drawScenery(g,kinds[2],530,232,.95);drawScenery(g,kinds[0],320,269,1.65);return c;
}
let galleryPage=0;
function home(){
  const available=user?worlds:starterWorlds, count=available.reduce((n,w)=>n+w.quests.length,0);
  main.innerHTML=`<section class="cover"><div class="coverCopy"><div class="overline"><i></i> ATLAS BAHASA ARAB</div><h1>Nahwu<span>Quest</span></h1><div class="ribbon">Kronik Sang Petualang</div><p>Telusuri negeri-negeri Atlas dan pecahkan teka-teki nahwu di setiap persinggahan.</p><div id="heroActions"></div></div><span class="chapterSeal" aria-hidden="true">✧</span></section>
  <div class="atlasBand"><span><b>✧</b> ${available.length} Wilayah</span><i>◆</i><span><b>▤</b> ${count} Quest</span><i>◆</i><span><b>♙</b> ${characters.length} Karakter</span></div>
  <section class="gallery"><div class="galleryHead"><div><div class="overline"><i></i> PETA PETUALANGAN</div><h2>Jelajahi Wilayah</h2></div><div id="pager"></div></div><div id="places"></div></section>`;
  $('heroActions').append(btn(user?'Lanjutkan petualangan':'Mulai petualangan',()=>openRoute('map'),'gold playStart'),btn('Buku karakter',()=>openRoute('karakter'),'bookButton'));
  const order=[0,6,7,8,9,1,2,3,4,5].filter(i=>available[i]);for(let i=10;i<available.length;i++)order.push(i);
  const total=Math.max(1,Math.ceil(order.length/3));galleryPage=Math.min(galleryPage,total-1);
  function draw(){
    $('places').replaceChildren();$('pager').replaceChildren();
    if(!available.length){$('places').append(heading('p','Belum ada wilayah yang diterbitkan.'));return}
    const prev=btn('‹',()=>{galleryPage--;draw()}),next=btn('›',()=>{galleryPage++;draw()});prev.disabled=!galleryPage;next.disabled=galleryPage+1>=total;
    prev.setAttribute('aria-label','Wilayah sebelumnya');next.setAttribute('aria-label','Wilayah berikutnya');$('pager').append(prev,heading('small',(galleryPage+1)+' / '+total),next);
    for(const index of order.slice(galleryPage*3,galleryPage*3+3)){const w=available[index],b=btn('',async()=>{if(!user)startLocal();if(await save(p=>p.world=index)){pos=160;posY=330;go('map')}},'place');
      const art=heading('div','');art.className='placeArt';art.append(scenicCard(w.visual),heading('span',w.quests.length+' quest'));
      const caption=heading('div','');caption.className='placeCaption';caption.append(heading('small',visualThemes[w.visual]),heading('h3',w.title),heading('p',w.theme));b.append(art,caption);$('places').append(b)}
  }draw();
}
const stories=['Raka mencatat kata baru di setiap persinggahan dan mencari petunjuk dari penduduk desa.','Sari mengenal nama tumbuhan dan musim dari kebun keluarganya.','Bayu menjelajahi lembah untuk mengumpulkan benih langka.','Nisa membawa buku catatan kecil untuk merangkai kalimat di sepanjang jalan.','Arif gemar membandingkan pola kata dari prasasti kuno.','Laras membaca naskah tua untuk membuka segel di bawah kota.','Damar menjaga lentera yang menerangi lorong gua.','Ayu mengikuti angin dan mencatat nama pelabuhan dalam jurnalnya.','Bima menempa perlengkapan untuk penjelajah Atlas.','Ratih merawat koleksi manuskrip di perpustakaan kota.','Fajar mengantar surat di antara desa dan menara.','Intan mengukir petunjuk perjalanan pada batu kristal.'];
function karakter(){
 const c=user.character||0;main.innerHTML='<div class="overline"><i></i> ARSIP ATLAS</div><h1>Buku Karakter</h1><div class="ledger"><section id="pageLeft"></section><section id="pageRight"></section></div>';
 const left=$('pageLeft'),right=$('pageRight'),picture=heading('div','');picture.className='bookPicture';
 if(c<4){const img=new Image();img.src='./art/portrait'+c+'.webp';img.alt=characters[c][0];picture.append(img)}else picture.append(portrait(user.skin));
 left.append(heading('small','IDENTITAS PETUALANG'),picture,heading('h2',user.name),heading('strong',characters[c][0]+' · '+characters[c][1]),heading('p',stories[c]),btn('Atur penampilan',()=>go('skin')));
 right.append(heading('small','CATATAN PERJALANAN'),heading('h2','Atribut & progres'));
 const list=heading('dl','');for(const [label,value] of [['Pengalaman',(user.done.length*50+(user.arenaXP||0))+' XP'],['Quest selesai',user.done.length],['Wilayah aktif',worlds[user.world]?.title||'—'],['Pakaian',outfits[user.skin]],['Benda genggam',items[user.gear||0][0]],['Aksesori',accessories[user.accessory||0]],['Peringkat',user.arenaRank||'Perunggu']])list.append(heading('dt',label),heading('dd',String(value)));
 const worn=heading('div','');worn.className='currentLook';worn.append(portrait(user.skin),heading('span','Penampilan di peta'));left.append(worn);right.append(list);if(!user.local)right.append(heading('small','ID akun · '+user.id),btn('Peringkat global',()=>go('global')));
 const form=heading('form','');const input=fieldInput(form,'Nama panggilan',user.name,{maxLength:24,required:true});const submit=document.createElement('button');submit.textContent='Simpan nama';form.append(submit);form.onsubmit=async e=>{e.preventDefault();if(input.value.trim()&&await save(p=>p.name=input.value.trim())){render();message('Nama tersimpan.')}};right.append(form);
}
