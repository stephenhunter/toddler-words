/* Toddler Words — Color: colour-in pages with outlines always on top of the paint.
   Pictures a parent loads are kept on this device only (IndexedDB), never uploaded.
   Requires app.js (window.TW). */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var COLORS=[
  {c:'#e8262d',en:'Red.',ja:'あか'},{c:'#ff8a1f',en:'Orange.',ja:'オレンジ'},{c:'#ffd21f',en:'Yellow.',ja:'きいろ'},
  {c:'#8fd93a',en:'Light green.',ja:'きみどり'},{c:'#1fa64a',en:'Green.',ja:'みどり'},{c:'#4cc3f5',en:'Light blue.',ja:'みずいろ'},
  {c:'#2364e0',en:'Blue.',ja:'あお'},{c:'#8a3fd1',en:'Purple.',ja:'むらさき'},{c:'#ff6fb5',en:'Pink.',ja:'ピンク'},
  {c:'#d4a017',en:'Gold.',ja:'きんいろ'},{c:'#8b5a2b',en:'Brown.',ja:'ちゃいろ'},{c:'#222222',en:'Black.',ja:'くろ'},
  {c:'#ffffff',en:'White.',ja:'しろ',eraser:true}];
var SIZES=[10,22,40];
var MAX_SIDE=1024, MAX_UNDO=10, LINE_A=90, DB_NAME='tw-color-pages', DB_VER=1;
var IC={
  undo:'<svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  bin:'<svg viewBox="0 0 24 24"><path d="M5 7h14l-1.2 13a1.6 1.6 0 0 1-1.6 1.4H7.8A1.6 1.6 0 0 1 6.2 20z" fill="#ff9aa8" stroke="#3b2b5a" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.5 7h17M9.5 7V4.2h5V7" fill="none" stroke="#3b2b5a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 11v6.5M14 11v6.5" stroke="#3b2b5a" stroke-width="1.5" stroke-linecap="round"/></svg>',
  save:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="15" rx="2.5" fill="#bfe8ff" stroke="#3b2b5a" stroke-width="1.6"/><path d="M3.8 16.5l5-5 4 4 2.5-2.5 4.9 4.9" fill="#7cc96a" stroke="#3b2b5a" stroke-width="1.4" stroke-linejoin="round"/><circle cx="16" cy="8.5" r="1.9" fill="#ffd84d" stroke="#3b2b5a" stroke-width="1.2"/><path d="M12 13v8.5M9 18.5l3 3 3-3" fill="none" stroke="#ff4f8b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eraser:'<svg viewBox="0 0 24 24"><path d="M3.5 15.5l8.8-8.8a2 2 0 0 1 2.8 0l3.9 3.9a2 2 0 0 1 0 2.8L13.5 19H7z" fill="#ffc2d1" stroke="#3b2b5a" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.6 10.4l6.7 6.7" stroke="#3b2b5a" stroke-width="1.4"/><path d="M7 19h13" stroke="#3b2b5a" stroke-width="1.5" stroke-linecap="round"/></svg>',
  brush:'<svg viewBox="0 0 24 24"><path d="M20.5 3.5c-1.6.4-7.2 5.6-9.6 8.6l1.5 1.5c3-2.4 8.2-8 8.1-10.1z" fill="#ffd84d" stroke="#3b2b5a" stroke-width="1.3" stroke-linejoin="round"/><path d="M10.2 12.8c-2.4-.2-4 1.4-4.2 3.4-.2 1.6-1.1 2.6-2.5 3 2.4 1.3 6.6 1 8-1.3.9-1.4.7-3.3-1.3-5.1z" fill="#ff8c42" stroke="#3b2b5a" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  bucket:'<svg viewBox="0 0 24 24"><path d="M5 9.5h14l-1.6 11.2a1.6 1.6 0 0 1-1.6 1.3H8.2a1.6 1.6 0 0 1-1.6-1.3z" fill="#4cc3f5" stroke="#3b2b5a" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 9.5V6.8A4 4 0 0 1 16 6.8V9.5" fill="none" stroke="#3b2b5a" stroke-width="1.5" stroke-linecap="round"/><path d="M4.2 9.5h15.6" stroke="#3b2b5a" stroke-width="1.5" stroke-linecap="round"/><path d="M17.2 4.2c1.4-1.6 4.2-.4 3.4 1.8-.6 1.6-2.4 2-3.4 3.4" fill="none" stroke="#ff4f8b" stroke-width="1.6" stroke-linecap="round"/></svg>',
  load:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.4" fill="#fff" stroke="#3b2b5a" stroke-width="1.5"/><path d="M3.6 16.2l5.2-5.2 3.6 3.6 2.4-2.4 5.6 5.2" fill="#cde9ff" stroke="#3b2b5a" stroke-width="1.3" stroke-linejoin="round"/><circle cx="9" cy="10" r="1.8" fill="#ffd84d" stroke="#3b2b5a" stroke-width="1.2"/><path d="M19.5 8.5v-5M17 6h5" stroke="#ff8c42" stroke-width="2.2" stroke-linecap="round"/></svg>',
  camera:'<svg viewBox="0 0 24 24"><path d="M4 8.5h3l1.4-2.2A1.5 1.5 0 0 1 9.7 5.5h4.6a1.5 1.5 0 0 1 1.3.8L17 8.5h3a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.5a2 2 0 0 1 2-2z" fill="#d7e8ff" stroke="#3b2b5a" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.6" fill="#fff" stroke="#3b2b5a" stroke-width="1.5"/><circle cx="12" cy="13.5" r="1.7" fill="#3b2b5a"/></svg>'
};

var SK='fill="none" stroke="#1a1228" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"';
function wrap(vb, body){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'">'+body+'</svg>'; }
var STARTERS=[
  {id:'sun', name:'Sun', w:1000, h:1000, svg:wrap('0 0 1000 1000',
    ['M480.5,303.0 L438.0,94.7 L500.0,54.0 L562.0,94.7 L519.5,303.0 Z',
     'M581.6,319.6 L648.9,118.0 L723.0,113.8 L756.3,180.0 L615.4,339.1 Z',
     'M660.9,384.6 L820.0,243.7 L886.2,277.0 L882.0,351.1 L680.4,418.4 Z',
     'M697.0,480.5 L905.3,438.0 L946.0,500.0 L905.3,562.0 L697.0,519.5 Z',
     'M680.4,581.6 L882.0,648.9 L886.2,723.0 L820.0,756.3 L660.9,615.4 Z',
     'M615.4,660.9 L756.3,820.0 L723.0,886.2 L648.9,882.0 L581.6,680.4 Z',
     'M519.5,697.0 L562.0,905.3 L500.0,946.0 L438.0,905.3 L480.5,697.0 Z',
     'M418.4,680.4 L351.1,882.0 L277.0,886.2 L243.7,820.0 L384.6,660.9 Z',
     'M339.1,615.4 L180.0,756.3 L113.8,723.0 L118.0,648.9 L319.6,581.6 Z',
     'M303.0,519.5 L94.7,562.0 L54.0,500.0 L94.7,438.0 L303.0,480.5 Z',
     'M319.6,418.4 L118.0,351.1 L113.8,277.0 L180.0,243.7 L339.1,384.6 Z',
     'M384.6,339.1 L243.7,180.0 L277.0,113.8 L351.1,118.0 L418.4,319.6 Z'
    ].map(function(d){ return '<path d="'+d+'" '+SK+'/>'; }).join('') +
    '<circle cx="500" cy="500" r="214" '+SK+'/>'
  )},
  {id:'house', name:'House', w:1000, h:1100, svg:wrap('0 0 1000 1100',
    '<rect x="630" y="210" width="130" height="200" '+SK+'/>'+
    '<path d="M120 430 L500 160 L880 430 Z" '+SK+'/>'+
    '<rect x="180" y="418" width="640" height="530" '+SK+'/>'+
    '<rect x="425" y="690" width="150" height="258" '+SK+'/>'+
    '<circle cx="545" cy="820" r="10" '+SK+'/>'+
    '<rect x="240" y="520" width="160" height="160" '+SK+'/>'+
    '<path d="M240 600 H400 M320 520 V680" '+SK+'/>'+
    '<rect x="600" y="520" width="160" height="160" '+SK+'/>'+
    '<path d="M600 600 H760 M680 520 V680" '+SK+'/>'
  )},
  {id:'flower', name:'Flower', w:1000, h:1100, svg:wrap('0 0 1000 1100',
    '<rect x="470" y="620" width="60" height="390" rx="30" '+SK+'/>'+
    '<ellipse cx="370" cy="820" rx="120" ry="54" transform="rotate(-32 370 820)" '+SK+'/>'+
    '<ellipse cx="640" cy="860" rx="120" ry="54" transform="rotate(28 640 860)" '+SK+'/>'+
    [0,60,120,180,240,300].map(function(deg){
      return '<ellipse cx="500" cy="230" rx="90" ry="145" transform="rotate('+deg+' 500 400)" '+SK+'/>';
    }).join('')+
    '<circle cx="500" cy="400" r="128" '+SK+'/>'
  )}
];

var S={
  color:COLORS[0].c, size:1, tool:'brush',
  pageId:'sun', live:{},
  W:0, H:0, outlinePix:null,
  undo:[],
  paintByPage:{},
  users:[]
};
var paint, outline, pg, og, paper;
var dbp=null, ready=false, converting=false;

function pop(){ try{ window.TW && TW.ctx && TW.ctx(); TW.softPop && TW.softPop(); }catch(e){} }
function lang(){ try{ return TW.drawLang(); }catch(e){ return 'en'; } }
function hexRgb(h){ h=h.replace('#',''); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
function nowId(){ return 'u-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7); }
function hint(msg){ var h=$('cHint'); h.textContent=msg; h.classList.add('show'); clearTimeout(h._t); h._t=setTimeout(function(){ h.classList.remove('show'); },1800); }

function build(){
  paint=$('cPaint'); outline=$('cOutline'); paper=$('cPaper');
  pg=paint.getContext('2d',{willReadFrequently:true});
  og=outline.getContext('2d',{willReadFrequently:true});
  var sw=$('cSwatches');
  COLORS.forEach(function(k,i){
    var b=document.createElement('button'); b.className='csw'+(k.eraser?' eraser':''); b.style.setProperty('--c',k.c);
    b.setAttribute('aria-label', k.eraser?'Eraser':k.en.replace('.','')); b.dataset.i=i;
    if(k.eraser) b.innerHTML=IC.eraser;
    b.addEventListener('click', function(){ pick(i,true); });
    sw.appendChild(b);
  });
  var sz=$('cSizes');
  SIZES.forEach(function(s,i){
    var b=document.createElement('button'); b.className='csz'; b.dataset.i=i;
    b.setAttribute('aria-label',['Thin','Medium','Fat'][i]+' brush');
    b.innerHTML='<span style="width:'+(8+i*9)+'px;height:'+(8+i*9)+'px"></span>';
    b.addEventListener('click', function(){ S.size=i; S.tool='brush'; syncUI(); pop(); });
    sz.appendChild(b);
  });
  $('cBrush').innerHTML=IC.brush+'<span>Brush</span>';
  $('cBucket').innerHTML=IC.bucket+'<span>Fill</span>';
  $('cUndo').innerHTML=IC.undo+'<span>Undo</span>';
  $('cClear').innerHTML='<svg class="ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg>'+IC.bin+'<span>Clear</span>';
  $('cSave').innerHTML=IC.save+'<span>Save</span>';
  $('cLoad').innerHTML=IC.load+'<span>Load my picture</span>';
  $('cCamera').innerHTML=IC.camera+'<span>Take a photo</span>';
  $('cBrush').addEventListener('click', function(){ S.tool='brush'; syncUI(); pop(); });
  $('cBucket').addEventListener('click', function(){ S.tool='bucket'; syncUI(); pop(); });
  $('cUndo').addEventListener('click', undo);
  $('cSave').addEventListener('click', save);
  holdButton($('cClear'), 900, clearPaint);
  $('cLoad').addEventListener('click', function(){ pop(); $('cFile').click(); });
  $('cCamera').addEventListener('click', function(){ pop(); $('cCamFile').click(); });
  $('cFile').addEventListener('change', function(){ onFiles($('cFile')); });
  $('cCamFile').addEventListener('change', function(){ onFiles($('cCamFile')); });

  paint.addEventListener('pointerdown', down);
  paint.addEventListener('pointermove', move);
  paint.addEventListener('pointerup', up);
  paint.addEventListener('pointercancel', up);
  paint.addEventListener('lostpointercapture', up);
  paint.addEventListener('touchstart', function(e){ e.preventDefault(); }, {passive:false});
  paint.addEventListener('touchmove', function(e){ e.preventDefault(); }, {passive:false});
  paint.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  window.addEventListener('resize', function(){ if(isOpen()) layout(); });
  window.addEventListener('orientationchange', function(){ setTimeout(function(){ if(isOpen()) layout(); }, 250); });
  if(window.ResizeObserver) new ResizeObserver(function(){ if(isOpen()) layout(); }).observe($('cStage'));
  renderShelf();
  loadUsers().then(function(){ renderShelf(); }).catch(function(){});
  syncUI();
  ready=true;
}

/* ---------- IndexedDB: user pages stay on this device only ---------- */
function idb(){
  if(dbp) return dbp;
  dbp=new Promise(function(res,rej){
    if(!window.indexedDB){ rej(new Error('no idb')); return; }
    var r=indexedDB.open(DB_NAME, DB_VER);
    r.onupgradeneeded=function(){
      var db=r.result;
      if(!db.objectStoreNames.contains('pages')) db.createObjectStore('pages',{keyPath:'id'});
    };
    r.onsuccess=function(){ res(r.result); };
    r.onerror=function(){ rej(r.error); };
  });
  return dbp;
}
function idbAll(){
  return idb().then(function(db){
    return new Promise(function(res,rej){
      var t=db.transaction('pages','readonly').objectStore('pages').getAll();
      t.onsuccess=function(){ res(t.result||[]); };
      t.onerror=function(){ rej(t.error); };
    });
  });
}
function idbPut(rec){
  return idb().then(function(db){
    return new Promise(function(res,rej){
      var t=db.transaction('pages','readwrite');
      var req=t.objectStore('pages').put(rec);
      req.onerror=function(){ rej(req.error||t.error||new Error('idb put')); };
      t.oncomplete=function(){ res(); };
      t.onerror=function(){ rej(t.error||req.error||new Error('idb tx')); };
      t.onabort=function(){ rej(t.error||new Error('idb abort')); };
    });
  });
}
function idbDel(id){
  return idb().then(function(db){
    return new Promise(function(res,rej){
      var t=db.transaction('pages','readwrite');
      t.objectStore('pages').delete(id);
      t.oncomplete=function(){ res(); };
      t.onerror=function(){ rej(t.error); };
    });
  });
}
function loadUsers(){
  return idbAll().then(function(rows){
    rows.forEach(reviveUser);
    rows.sort(function(a,b){ return (a.created||0)-(b.created||0); });
    S.users=rows;
    return rows;
  }).catch(function(){ S.users=[]; });
}

function allPages(){ return STARTERS.concat(S.users); }
function findPage(id){
  var all=allPages();
  for(var i=0;i<all.length;i++) if(all[i].id===id) return all[i];
  return STARTERS[0];
}

function renderShelf(){
  var starters=$('cStarters'); var mine=$('cMine');
  starters.innerHTML=''; mine.innerHTML='';
  STARTERS.forEach(function(p){ starters.appendChild(thumbBtn(p,false)); });
  S.users.forEach(function(p){ mine.appendChild(thumbBtn(p,true)); });
  if(!S.users.length){
    var empty=document.createElement('div'); empty.className='cempty';
    empty.textContent='No pictures yet. Load one or take a photo — it stays on this device.';
    mine.appendChild(empty);
  }
  syncUI();
}
function thumbBtn(p, isUser){
  var b=document.createElement('button');
  b.className='cthumb'+(p.id===S.pageId?' on':'');
  b.dataset.id=p.id;
  b.setAttribute('role','option');
  b.setAttribute('aria-label', p.name+(isUser?' (hold to remove)':''));
  var img=document.createElement('canvas'); img.width=120; img.height=120; img.className='cthumb-art';
  paintThumb(img, p);
  var lab=document.createElement('span'); lab.textContent=p.name;
  b.appendChild(img); b.appendChild(lab);
  if(isUser){
    var ring=document.createElementNS('http://www.w3.org/2000/svg','svg');
    ring.setAttribute('class','ring'); ring.setAttribute('viewBox','0 0 44 44');
    ring.innerHTML='<circle cx="22" cy="22" r="19"/>';
    b.appendChild(ring);
  }
  b.addEventListener('click', function(){ if(b._skipClick){ b._skipClick=false; return; } if(p.id!==S.pageId){ pop(); openPage(p.id); } });
  if(isUser) holdToRemove(b, p.id);
  return b;
}
function paintThumb(cv, p){
  var g=cv.getContext('2d');
  g.fillStyle='#fff'; g.fillRect(0,0,cv.width,cv.height);
  var art=p.thumb || p.outline || p.svg;
  function draw(im){
    if(!im) return;
    var s=Math.min(cv.width/((im.naturalWidth||im.width)||1), cv.height/((im.naturalHeight||im.height)||1))*0.92;
    var w=(im.naturalWidth||im.width)*s, h=(im.naturalHeight||im.height)*s;
    g.drawImage(im,(cv.width-w)/2,(cv.height-h)/2,w,h);
  }
  if(typeof art==='string' && art.charAt(0)==='<'){
    svgToImage(art, p.w, p.h, function(im){ draw(im); });
  } else if(art instanceof Blob){
    blobToImage(art).then(draw).catch(function(){});
  }
}

/* Hold a My-pages tile for ~1s to remove it. A quick tap only opens the page (and nudges). */
function holdToRemove(b, id){
  var t=null, start=0, raf=0, holding=false;
  function stop(done){
    clearTimeout(t); cancelAnimationFrame(raf); t=null; holding=false;
    b.classList.remove('holding'); b.style.setProperty('--p',0);
    if(!done && performance.now()-start<900){
      b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
      hint('Grown-ups: hold a page to remove it');
    }
  }
  function tick(){ var p=Math.min(1,(performance.now()-start)/900); b.style.setProperty('--p',p); if(p<1) raf=requestAnimationFrame(tick); }
  b.addEventListener('pointerdown', function(e){
    if(e.pointerType==='mouse' && e.button!==0) return;
    start=performance.now(); holding=true; b.classList.add('holding'); tick();
    t=setTimeout(function(){ t=null; b._skipClick=true; stop(true); removeUser(id); }, 900);
  });
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){
    b.addEventListener(ev, function(){ if(t) stop(false); });
  });
}

function removeUser(id){
  pop();
  var was=S.pageId===id;
  idbDel(id).catch(function(){});
  S.users=S.users.filter(function(p){ return p.id!==id; });
  delete S.paintByPage[id];
  if(was) openPage(STARTERS[0].id);
  else renderShelf();
  hint('Removed from this device');
}

/* ---------- page / canvas ---------- */
function pageBitmapSize(p){
  var w=p.w||1000, h=p.h||1000;
  var s=Math.min(1, MAX_SIDE/Math.max(w,h));
  return {w:Math.max(1,Math.round(w*s)), h:Math.max(1,Math.round(h*s))};
}
function layout(){
  var st=$('cStage'), r=st.getBoundingClientRect();
  var availW=Math.max(40, r.width-10), availH=Math.max(40, r.height-10);
  var sz=pageBitmapSize(findPage(S.pageId));
  var sc=Math.min(availW/sz.w, availH/sz.h);
  paper.style.width=Math.round(sz.w*sc)+'px';
  paper.style.height=Math.round(sz.h*sc)+'px';
}
function resetCanvasSize(w,h){
  if(paint.width===w && paint.height===h && S.W===w && S.H===h) return;
  paint.width=w; paint.height=h; outline.width=w; outline.height=h;
  S.W=w; S.H=h;
}
function cacheOutline(){
  try{ S.outlinePix=og.getImageData(0,0,outline.width,outline.height).data; }
  catch(e){ S.outlinePix=null; }
}
function clearPaintLayer(){
  pg.setTransform(1,0,0,1,0,0);
  pg.clearRect(0,0,paint.width,paint.height);
}
function snapshot(){
  try{
    S.undo.push(pg.getImageData(0,0,paint.width,paint.height));
    if(S.undo.length>MAX_UNDO) S.undo.shift();
  }catch(e){}
  syncUI();
}
function storePaint(){
  try{
    var c=document.createElement('canvas'); c.width=paint.width; c.height=paint.height;
    c.getContext('2d').drawImage(paint,0,0);
    S.paintByPage[S.pageId]=c;
  }catch(e){}
  // Persist colouring on-device too, so a reload keeps Theo's work. Still never uploaded.
  var page=findPage(S.pageId);
  if(page && page.user){
    paint.toBlob(function(b){
      if(!b) return;
      page.paint=b;
      recordForStore(page).then(idbPut).catch(function(){});
    },'image/png');
  }
}
function serializeUser(p){
  return {id:p.id, name:p.name, w:p.w, h:p.h, created:p.created, outline:p.outline, thumb:p.thumb, paint:p.paint||null, user:true};
}
function asBlob(v){
  if(!v) return null;
  if(typeof Blob!=='undefined' && v instanceof Blob) return v;
  if(v instanceof ArrayBuffer || (typeof ArrayBuffer!=='undefined' && ArrayBuffer.isView(v))) return new Blob([v],{type:'image/png'});
  return v;
}
function toBuf(v){
  if(!v) return Promise.resolve(null);
  v=asBlob(v);
  if(v && v.arrayBuffer) return v.arrayBuffer();
  return Promise.resolve(v);
}
function recordForStore(p){
  return Promise.all([toBuf(p.outline), toBuf(p.thumb), toBuf(p.paint)]).then(function(bufs){
    return {id:p.id, name:p.name, w:p.w, h:p.h, created:p.created, outline:bufs[0], thumb:bufs[1], paint:bufs[2]||null, user:true};
  });
}
function reviveUser(r){
  if(!r) return r;
  r.outline=asBlob(r.outline); r.thumb=asBlob(r.thumb); r.paint=asBlob(r.paint); r.user=true;
  return r;
}
function restorePaint(page){
  clearPaintLayer();
  var mem=S.paintByPage[page.id];
  if(mem){ pg.drawImage(mem,0,0,paint.width,paint.height); return Promise.resolve(); }
  if(page.paint instanceof Blob){
    return blobToImage(page.paint).then(function(im){ pg.drawImage(im,0,0,paint.width,paint.height); }).catch(function(){});
  }
  return Promise.resolve();
}
function openPage(id){
  if(S.W) storePaint();
  S.live={}; S.undo=[]; S.pageId=id;
  var page=findPage(id);
  var sz=pageBitmapSize(page);
  resetCanvasSize(sz.w, sz.h);
  layout();
  og.setTransform(1,0,0,1,0,0); og.clearRect(0,0,sz.w,sz.h);
  function afterOutline(){ cacheOutline(); restorePaint(page).then(syncUI); renderShelf(); }
  if(page.svg){
    svgToImage(page.svg, page.w, page.h, function(im){
      fitDraw(og, im, sz.w, sz.h); afterOutline();
    });
  } else if(page.outline instanceof Blob){
    blobToImage(page.outline).then(function(im){ fitDraw(og, im, sz.w, sz.h); afterOutline(); }).catch(afterOutline);
  } else afterOutline();
}
function fitDraw(ctx, im, W, H){
  var iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height;
  var s=Math.min(W/iw, H/ih)*0.96;
  var w=iw*s, h=ih*s;
  ctx.drawImage(im, (W-w)/2, (H-h)/2, w, h);
}

/* ---------- image helpers ---------- */
function svgToImage(svg, w, h, cb){
  var url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  var im=new Image(); im.onload=function(){ cb(im); }; im.onerror=function(){ cb(null); };
  im.src=url;
}
function blobToImage(blob){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(blob);
    var im=new Image();
    im.onload=function(){ URL.revokeObjectURL(url); res(im); };
    im.onerror=function(){ URL.revokeObjectURL(url); rej(new Error('image')); };
    im.src=url;
  });
}
function loadBitmap(file){
  if(window.createImageBitmap){
    return createImageBitmap(file,{imageOrientation:'from-image'}).catch(function(){ return blobToImage(file); });
  }
  return blobToImage(file);
}

/* Turn a photo or colouring page into black-on-transparent line art. */
function toLineArt(src){
  var iw=src.naturalWidth||src.width, ih=src.naturalHeight||src.height;
  var s=Math.min(1, MAX_SIDE/Math.max(iw,ih));
  var W=Math.max(1,Math.round(iw*s)), H=Math.max(1,Math.round(ih*s));
  var c=document.createElement('canvas'); c.width=W; c.height=H;
  var g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,W,H); g.drawImage(src,0,0,W,H);
  var id=g.getImageData(0,0,W,H), d=id.data, n=W*H;
  var gray=new Float32Array(n);
  for(var i=0,p=0;i<d.length;i+=4,p++) gray[p]=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
  var hist=new Uint32Array(256);
  for(p=0;p<n;p++) hist[Math.max(0,Math.min(255,gray[p]|0))]++;
  var otsu=otsuThresh(hist,n);
  var mid=0;
  for(p=0;p<n;p++){ var v=gray[p]; if(v>40 && v<220) mid++; }
  var isLine= (mid/n)<0.28;
  var mag=new Float32Array(n);
  for(var y=1;y<H-1;y++){
    for(var x=1;x<W-1;x++){
      var i0=y*W+x;
      var gx=-gray[i0-W-1]-2*gray[i0-1]-gray[i0+W-1]+gray[i0-W+1]+2*gray[i0+1]+gray[i0+W+1];
      var gy=-gray[i0-W-1]-2*gray[i0-W]-gray[i0-W+1]+gray[i0+W-1]+2*gray[i0+W]+gray[i0+W+1];
      mag[i0]=Math.sqrt(gx*gx+gy*gy);
    }
  }
  // edge threshold ~ 80th percentile of non-zero mag for photos
  var edgeT=48;
  if(!isLine){
    var samples=[];
    for(p=0;p<n;p+=7) if(mag[p]>4) samples.push(mag[p]);
    samples.sort(function(a,b){ return a-b; });
    if(samples.length) edgeT=samples[Math.min(samples.length-1, (samples.length*0.62)|0)];
  }
  for(p=0,i=0;p<n;p++,i+=4){
    var a=0, gv=gray[p];
    if(isLine){
      if(gv<otsu) a=Math.min(255, Math.round((otsu-gv)*2.2));
    } else {
      if(mag[p]>edgeT) a=Math.min(255, Math.round((mag[p]-edgeT)*3));
      if(gv<Math.min(48, otsu*0.6)) a=Math.max(a, Math.min(255, Math.round((48-gv)*4)));
    }
    d[i]=d[i+1]=d[i+2]=22; d[i+3]=a>18?a:0;
  }
  g.putImageData(id,0,0);
  return c;
}
function otsuThresh(hist,n){
  var sum=0,i; for(i=0;i<256;i++) sum+=i*hist[i];
  var sumB=0, wB=0, max=0, t=140;
  for(i=0;i<256;i++){
    wB+=hist[i]; if(!wB) continue;
    var wF=n-wB; if(!wF) break;
    sumB+=i*hist[i];
    var mB=sumB/wB, mF=(sum-sumB)/wF, be=wB*wF*(mB-mF)*(mB-mF);
    if(be>=max){ max=be; t=i; }
  }
  return t;
}
function canvasToBlob(c){
  return new Promise(function(res){
    if(c.toBlob) c.toBlob(function(b){ res(b||null); },'image/png');
    else{
      var d=c.toDataURL('image/png');
      var raw=atob(d.split(',')[1]), arr=new Uint8Array(raw.length);
      for(var i=0;i<raw.length;i++) arr[i]=raw.charCodeAt(i);
      res(new Blob([arr],{type:'image/png'}));
    }
  });
}
function makeThumb(srcCanvas){
  var t=document.createElement('canvas'); t.width=160; t.height=160;
  var g=t.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,160,160);
  var s=Math.min(150/srcCanvas.width, 150/srcCanvas.height);
  var w=srcCanvas.width*s, h=srcCanvas.height*s;
  g.drawImage(srcCanvas, (160-w)/2, (160-h)/2, w, h);
  return canvasToBlob(t);
}

function onFiles(input){
  var f=input.files && input.files[0];
  input.value='';
  if(!f) return;
  if(!/^image\//.test(f.type) && f.type!==''){ hint('Please choose a picture'); return; }
  converting=true; hint('Making outline…');
  loadBitmap(f).then(function(src){
    var line=toLineArt(src);
    if(!line) throw new Error('no line art');
    return Promise.all([canvasToBlob(line), makeThumb(line)]).then(function(pair){
      if(!pair[0] || !pair[1]) throw new Error('no blob');
      var rec={
        id:nowId(),
        name:niceName(f.name),
        w:line.width, h:line.height,
        created:Date.now(),
        outline:pair[0], thumb:pair[1],
        paint:null, user:true
      };
      S.users.push(rec);
      // Keep the page even if IndexedDB is unavailable; it still works this session.
      return recordForStore(rec).then(function(row){ return idbPut(row); }).then(function(){ return {rec:rec, kept:true}; }, function(err){
        try{ console.warn('Color: could not keep page on device', err); }catch(_){}
        return {rec:rec, kept:false};
      });
    });
  }).then(function(out){
    converting=false;
    if(out && out.rec) openPage(out.rec.id);
    hint(out && out.kept ? 'Saved on this device' : 'Added to My pages');
  }).catch(function(err){
    converting=false;
    try{ console.warn('Color: could not read picture', err && (err.message||err)); }catch(_){}
    hint('Could not read that picture');
  });
}
function niceName(n){
  n=(n||'').replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ').trim();
  if(!n || /^img[_\-s0-9]/i.test(n) || n.length>24) return 'My picture';
  return n.charAt(0).toUpperCase()+n.slice(1);
}

/* ---------- painting ---------- */
function toXY(e){
  var r=paint.getBoundingClientRect();
  return [
    (e.clientX-r.left)*(paint.width/Math.max(1,r.width)),
    (e.clientY-r.top)*(paint.height/Math.max(1,r.height))
  ];
}
function down(e){
  if(e.pointerType==='mouse' && e.button!==0) return;
  e.preventDefault();
  try{ paint.setPointerCapture(e.pointerId); }catch(_){}
  var p=toXY(e);
  if(S.tool==='bucket'){
    snapshot();
    flood(p[0]|0, p[1]|0, S.color);
    storePaint(); syncUI();
    return;
  }
  if(Object.keys(S.live).length>=5) return;
  snapshot();
  var s={color:S.color, w:SIZES[S.size]*(paint.width/Math.max(1,paint.getBoundingClientRect().width)), pts:[p], erase:S.color==='#ffffff'};
  // Brush size in bitmap pixels: scale CSS size to canvas
  s.w=SIZES[S.size]*(paint.width/Math.max(1,paint.getBoundingClientRect().width));
  S.live[e.pointerId]=s;
  stamp(s, 0);
}
function move(e){
  var s=S.live[e.pointerId]; if(!s) return; e.preventDefault();
  var evs=(e.getCoalescedEvents && e.getCoalescedEvents())||[]; if(!evs.length) evs=[e];
  evs.forEach(function(ev){
    var q=toXY(ev), l=s.pts[s.pts.length-1];
    if(Math.abs(q[0]-l[0])+Math.abs(q[1]-l[1])<0.8) return;
    s.pts.push(q);
    stampSeg(s);
  });
}
function up(e){
  var s=S.live[e.pointerId]; if(!s) return; delete S.live[e.pointerId];
  storePaint(); syncUI();
}
function withBrush(s, fn){
  pg.save();
  if(s.erase){ pg.globalCompositeOperation='destination-out'; pg.strokeStyle=pg.fillStyle='#000'; }
  else { pg.globalCompositeOperation='source-over'; pg.strokeStyle=pg.fillStyle=s.color; }
  pg.lineWidth=s.w; pg.lineCap='round'; pg.lineJoin='round';
  fn();
  pg.restore();
}
function stamp(s){
  var p=s.pts;
  withBrush(s, function(){
    pg.beginPath(); pg.arc(p[0][0],p[0][1],s.w/2,0,Math.PI*2); pg.fill();
  });
}
function stampSeg(s){
  var p=s.pts, i=p.length-1;
  var a=i>=2?mid(p[i-2],p[i-1]):p[0], b=mid(p[i-1],p[i]);
  withBrush(s, function(){
    pg.beginPath(); pg.moveTo(a[0],a[1]);
    if(i>=2) pg.quadraticCurveTo(p[i-1][0],p[i-1][1],b[0],b[1]);
    else pg.lineTo(b[0],b[1]);
    pg.stroke();
  });
}
function mid(a,b){ return [(a[0]+b[0])/2,(a[1]+b[1])/2]; }

function flood(cx,cy,hex){
  var W=paint.width, H=paint.height;
  if(cx<0||cy<0||cx>=W||cy>=H) return;
  var pd, P, O=S.outlinePix;
  try{ pd=pg.getImageData(0,0,W,H); P=pd.data; }catch(e){ return; }
  if(!O || O.length!==P.length){ cacheOutline(); O=S.outlinePix; if(!O) return; }
  var rgb=hexRgb(hex), erase=(hex==='#ffffff');
  function idx(x,y){ return (y*W+x)<<2; }
  function wall(x,y){ return O[idx(x,y)+3]>=LINE_A; }
  function same(x,y,t){
    var i=idx(x,y);
    if(t.a<=8) return P[i+3]<=8;
    return Math.abs(P[i]-t.r)<14 && Math.abs(P[i+1]-t.g)<14 && Math.abs(P[i+2]-t.b)<14 && Math.abs(P[i+3]-t.a)<14;
  }
  if(wall(cx,cy)) return;
  var i0=idx(cx,cy);
  var target={r:P[i0],g:P[i0+1],b:P[i0+2],a:P[i0+3]};
  var fr=erase?255:rgb[0], fg=erase?255:rgb[1], fb=erase?255:rgb[2], fa=erase?0:255;
  if(target.a===fa && Math.abs(target.r-fr)<8 && Math.abs(target.g-fg)<8 && Math.abs(target.b-fb)<8) return;
  floodScan(P,O,W,H,cx,cy,target,fr,fg,fb,fa,wall,same,idx);
  pg.putImageData(pd,0,0);
}
function floodScan(P,O,W,H,cx,cy,target,fr,fg,fb,fa,wall,same,idx){
  var stack=[cx,cy];
  while(stack.length){
    var y=stack.pop(), x=stack.pop();
    while(x>0 && !wall(x-1,y) && same(x-1,y,target)) x--;
    var up=false, down=false;
    for(; x<W && !wall(x,y) && same(x,y,target); x++){
      var i=idx(x,y);
      P[i]=fr; P[i+1]=fg; P[i+2]=fb; P[i+3]=fa;
      if(y>0){
        if(!wall(x,y-1) && same(x,y-1,target)){ if(!up){ stack.push(x,y-1); up=true; } }
        else up=false;
      }
      if(y<H-1){
        if(!wall(x,y+1) && same(x,y+1,target)){ if(!down){ stack.push(x,y+1); down=true; } }
        else down=false;
      }
    }
  }
}

function hasInk(){
  try{
    var d=pg.getImageData(0,0,paint.width,paint.height).data;
    for(var i=3;i<d.length;i+=16){ if(d[i]>10) return true; }
  }catch(e){}
  return false;
}
function undo(){
  if(!S.undo.length) return;
  var im=S.undo.pop();
  pg.putImageData(im,0,0);
  pop(); storePaint(); syncUI();
}
function clearPaint(){
  if(!hasInk()) return;
  snapshot();
  clearPaintLayer();
  storePaint(); syncUI();
  try{ TW.ctx(); swish(); }catch(e){}
}
function swish(){
  var c=TW.ctx(); if(!c) return;
  var o=c.createOscillator(), gg=c.createGain(), t=c.currentTime;
  o.type='triangle'; o.frequency.setValueAtTime(900,t); o.frequency.exponentialRampToValueAtTime(220,t+0.3);
  gg.gain.setValueAtTime(0.0001,t); gg.gain.exponentialRampToValueAtTime(0.1,t+0.02); gg.gain.exponentialRampToValueAtTime(0.0001,t+0.32);
  o.connect(gg); gg.connect(c.destination); o.start(t); o.stop(t+0.34);
}
function holdButton(b, ms, fn){
  var t=null, start=0, raf=0;
  function stop(done){
    clearTimeout(t); cancelAnimationFrame(raf); t=null;
    b.classList.remove('holding'); b.style.setProperty('--p',0);
    if(!done && performance.now()-start<ms){
      b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
      hint('Hold to clear');
    }
  }
  function tick(){ var p=Math.min(1,(performance.now()-start)/ms); b.style.setProperty('--p',p); if(p<1) raf=requestAnimationFrame(tick); }
  b.addEventListener('pointerdown', function(e){ e.preventDefault(); if(b.disabled) return; start=performance.now(); b.classList.add('holding'); tick(); t=setTimeout(function(){ t=null; stop(true); fn(); }, ms); });
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ b.addEventListener(ev, function(){ if(t) stop(false); }); });
  b.addEventListener('contextmenu', function(e){ e.preventDefault(); });
}

function exportCanvas(){
  var o=document.createElement('canvas'); o.width=paint.width; o.height=paint.height;
  var x=o.getContext('2d');
  x.fillStyle='#fff'; x.fillRect(0,0,o.width,o.height);
  x.drawImage(paint,0,0);
  x.drawImage(outline,0,0);
  return o;
}
function save(){
  pop(); var o=exportCanvas(), d=new Date(), z=function(n){return (n<10?'0':'')+n;};
  var name='toddler-words-coloring-'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'-'+z(d.getHours())+z(d.getMinutes())+'.png';
  function go(url, revoke){ var a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); if(revoke) setTimeout(function(){ URL.revokeObjectURL(url); }, 4000); }
  if(o.toBlob) o.toBlob(function(b){ if(b) go(URL.createObjectURL(b), true); else go(o.toDataURL('image/png')); }, 'image/png');
  else go(o.toDataURL('image/png'));
}

function pick(i, speak){
  var k=COLORS[i]; S.color=k.c; syncUI(); pop();
  if(speak && window.TW && TW.sayText){ try{ TW.hush(); var l=lang(); TW.sayText(l==='ja'?k.ja:k.en, l, {}); }catch(e){} }
}
function syncUI(){
  document.querySelectorAll('#cSwatches .csw').forEach(function(b){ var on=COLORS[+b.dataset.i].c===S.color; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); });
  document.querySelectorAll('#cSizes .csz').forEach(function(b){ b.classList.toggle('on', +b.dataset.i===S.size); });
  $('cSizes').style.setProperty('--c', S.color==='#ffffff' ? '#c9c2d6' : S.color);
  $('cBrush').classList.toggle('on', S.tool==='brush');
  $('cBucket').classList.toggle('on', S.tool==='bucket');
  $('cPaper').classList.toggle('fill-cursor', S.tool==='bucket');
  $('cUndo').disabled=!S.undo.length;
  document.querySelectorAll('.cthumb').forEach(function(b){ b.classList.toggle('on', b.dataset.id===S.pageId); });
}

function isOpen(){ return $('colorView').classList.contains('open'); }
function open(){
  $('colorView').classList.add('open');
  requestAnimationFrame(function(){ if(!S.W) openPage(S.pageId); else layout(); });
}
function close(){ S.live={}; if(S.W) storePaint(); $('colorView').classList.remove('open'); }

build();
window.TWColor={
  open:open, close:close, isOpen:isOpen, undo:undo, clear:clearPaint, save:save, pick:pick,
  openPage:openPage, state:S, exportCanvas:exportCanvas, COLORS:COLORS, STARTERS:STARTERS,
  layout:layout, toLineArt:toLineArt, findPage:findPage
};
})();
