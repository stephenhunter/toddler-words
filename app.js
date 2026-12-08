/* Toddler Words v5 — app logic. Requires art.js (ART, ICONS) and neural-tts.js (NeuralTTS). */
(function(){
'use strict';
document.querySelectorAll('[data-icon]').forEach(function(n){ n.innerHTML = ICONS[n.dataset.icon] || ''; });
function icon(k){ return '<span class="i">'+(ICONS[k]||'')+'</span>'; }

/* ======================= DATA ======================= */
// English ABC: [letter, word, artKey, extra accepted variants]
var EN = [
 ['A','Apple','apple'],['B','Ball','ball',['bal','bowl']],['C','Cat','cat',['kat']],['D','Dog','dog'],['E','Elephant','elephant'],
 ['F','Fish','fish'],['G','Grapes','grapes',['grape']],['H','Hat','hat'],['I','Ice cream','icecream',['icecream','ice-cream']],
 ['J','Juice','juice'],['K','Kite','kite'],['L','Lion','lion'],['M','Moon','moon'],['N','Nose','nose'],['O','Orange','orange'],
 ['P','Pig','pig'],['Q','Queen','queen'],['R','Rabbit','rabbit',['bunny']],['S','Sun','sun'],['T','Tree','tree'],
 ['U','Umbrella','umbrella'],['V','Van','van'],['W','Whale','whale'],['X','Xylophone','xylophone',['zylophone']],
 ['Y','Yo-yo','yoyo',['yoyo','yo yo']],['Z','Zebra','zebra']
].map(function(r){return {lang:'en',letter:r[0],word:r[1],art:r[2],alts:r[3]||[],sub:''};});

// Japanese gojūon: [kana, word(hiragana), artKey, romaji, english, accepted variants, spoken text(optional)]
var JA = [
 ['あ','あり','ant','ari','ant',['アリ','蟻']],
 ['い','いぬ','dog','inu','dog',['イヌ','犬']],
 ['う','うさぎ','rabbit','usagi','rabbit',['ウサギ','兎']],
 ['え','えんぴつ','pencil','enpitsu','pencil',['エンピツ','鉛筆']],
 ['お','おにぎり','onigiri','onigiri','rice ball',['オニギリ','お握り','御握り']],
 ['か','かさ','umbrella','kasa','umbrella',['カサ','傘']],
 ['き','きりん','giraffe','kirin','giraffe',['キリン','麒麟']],
 ['く','くるま','car','kuruma','car',['クルマ','車']],
 ['け','けーき','cake','kēki','cake',['ケーキ']],
 ['こ','こあら','koala','koara','koala',['コアラ']],
 ['さ','さかな','fish','sakana','fish',['サカナ','魚']],
 ['し','しか','deer','shika','deer',['シカ','鹿']],
 ['す','すいか','watermelon','suika','watermelon',['スイカ','西瓜']],
 ['せ','せっけん','soap','sekken','soap',['セッケン','石鹸','石けん']],
 ['そ','そら','sky','sora','sky',['ソラ','空']],
 ['た','たまご','egg','tamago','egg',['タマゴ','卵','玉子']],
 ['ち','ちょうちょ','butterfly','chōcho','butterfly',['チョウチョ','ちょうちょう','ちょう','チョウ','蝶','蝶々']],
 ['つ','つき','moon','tsuki','moon',['ツキ','月']],
 ['て','て','hand','te','hand',['テ','手']],
 ['と','とり','bird','tori','bird',['トリ','鳥']],
 ['な','なす','eggplant','nasu','eggplant',['ナス','茄子']],
 ['に','にんじん','carrot','ninjin','carrot',['ニンジン','人参']],
 ['ぬ','ぬいぐるみ','teddy','nuigurumi','stuffed toy',['ヌイグルミ','縫いぐるみ']],
 ['ね','ねこ','cat','neko','cat',['ネコ','猫']],
 ['の','のりもの','bus','norimono','vehicle',['ノリモノ','乗り物']],
 ['は','はな','flower','hana','flower',['ハナ','花','鼻']],
 ['ひ','ひこうき','airplane','hikōki','airplane',['ヒコウキ','飛行機']],
 ['ふ','ふね','ship','fune','ship',['フネ','船','舟']],
 ['へ','へび','snake','hebi','snake',['ヘビ','蛇']],
 ['ほ','ほし','star','hoshi','star',['ホシ','星']],
 ['ま','まめ','peapod','mame','beans',['マメ','豆']],
 ['み','みかん','orange','mikan','mandarin orange',['ミカン','蜜柑']],
 ['む','むし','caterpillar','mushi','bug',['ムシ','虫']],
 ['め','めがね','glasses','megane','glasses',['メガネ','眼鏡']],
 ['も','もも','peach','momo','peach',['モモ','桃']],
 ['や','やま','mountain','yama','mountain',['ヤマ','山']],
 ['ゆ','ゆき','snowflake','yuki','snow',['ユキ','雪']],
 ['よ','よっと','sailboat','yotto','sailboat',['ヨット']],
 ['ら','らいおん','lion','raion','lion',['ライオン']],
 ['り','りんご','apple','ringo','apple',['リンゴ','林檎']],
 ['る','るびー','gem','rubī','ruby',['ルビー']],
 ['れ','れもん','lemon','remon','lemon',['レモン','檸檬']],
 ['ろ','ろけっと','rocket','roketto','rocket',['ロケット']],
 ['わ','わに','crocodile','wani','crocodile',['ワニ','鰐']],
 ['を','ほんを よむ','book','hon o yomu','read a book (を is the object particle “o”)',['ほんをよむ','本を読む','本をよむ','ほん','本','を','お'],'を。 ほんを、よむ'],
 ['ん','ぱん','bread','pan','bread (ん comes at the end of words)',['パン','ん'],'ん。 ぱん']
].map(function(r){return {lang:'ja',letter:r[0],word:r[1],art:r[2],sub:r[3]+' · '+r[4],alts:r[5]||[],speak:r[6]||null};});

// Numbers 1–10 (one counting object per number)
// Numbers 1–20 (one kind of counting object per number; 11–20 are drawn in ten-frames)
var COUNT_ART = ['sun','ball','apple','fish','star','flower','egg','orange','bird','lemon',
                 'peach','car','kite','butterfly','carrot','tree','rocket','icecream','snowflake','cake'];
var NUM_EN = [
 ['one',['1','won','wan']],['two',['2','to','too','tu']],['three',['3','tree','free']],['four',['4','for','fore']],['five',['5','fife']],
 ['six',['6','sicks']],['seven',['7']],['eight',['8','ate']],['nine',['9','nein']],['ten',['10','tin']],
 ['eleven',['11','elven','leven']],['twelve',['12','twelf']],['thirteen',['13','thirty','firteen']],['fourteen',['14','forty','fourty']],
 ['fifteen',['15','fifty']],['sixteen',['16','sixty']],['seventeen',['17','seventy']],['eighteen',['18','eighty','eightteen']],
 ['nineteen',['19','ninety']],['twenty',['20','twenny','twendy']]
].map(function(r,i){ var n=i+1; return {lang:'en',letter:String(n),word:r[0],count:n,art:COUNT_ART[i],alts:r[1],sub:'',speak:r[0].charAt(0).toUpperCase()+r[0].slice(1)+'.'}; });
// Japanese: common readings (よん 4, なな 7, きゅう 9); 11–19 = じゅう + 1–9, 20 = にじゅう
var NUM_JA = [
 ['いち','ichi',['一','1','イチ']],['に','ni',['二','2','ニ']],['さん','san',['三','3','サン']],['よん','yon',['四','4','ヨン','し','シ']],
 ['ご','go',['五','5','ゴ']],['ろく','roku',['六','6','ロク']],['なな','nana',['七','7','ナナ','しち','シチ']],['はち','hachi',['八','8','ハチ']],
 ['きゅう','kyū',['九','9','キュウ','く','ク']],['じゅう','jū',['十','10','ジュウ','とお']],
 ['じゅういち','jūichi',['十一','11','ジュウイチ']],['じゅうに','jūni',['十二','12','ジュウニ']],['じゅうさん','jūsan',['十三','13','ジュウサン']],
 ['じゅうよん','jūyon',['十四','14','ジュウヨン','じゅうし','ジュウシ']],['じゅうご','jūgo',['十五','15','ジュウゴ']],['じゅうろく','jūroku',['十六','16','ジュウロク']],
 ['じゅうなな','jūnana',['十七','17','ジュウナナ','じゅうしち','ジュウシチ']],['じゅうはち','jūhachi',['十八','18','ジュウハチ']],
 ['じゅうきゅう','jūkyū',['十九','19','ジュウキュウ','じゅうく','ジュウク']],['にじゅう','nijū',['二十','20','ニジュウ']]
].map(function(r,i){ var n=i+1, kanji = n<=10 ? '一二三四五六七八九十'.charAt(i) : n===20 ? '二十' : '十'+'一二三四五六七八九'.charAt(n-11);
  return {lang:'ja',letter:String(n),word:r[0],count:n,art:COUNT_ART[i],alts:r[2],sub:r[1]+' · '+kanji+' · '+n,speak:r[0]+'。'}; });

/* ======================= STORAGE ======================= */
var LS = {
  get:function(k,d){try{var v=localStorage.getItem('tw.'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
  set:function(k,v){try{localStorage.setItem('tw.'+k,JSON.stringify(v));return true;}catch(e){alert('Could not save (storage full?). Try a smaller photo.');return false;}}
};
var settings = Object.assign({voiceMode:'neural', neuralVoice:NeuralTTS.VOICES[0].key, listen:true, sayLetter:true, pairs:3, matchMode:'pic', letterSet:'', childName:'Theo', autoNext:true, anySpeech:true, micMeter:!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'')}, LS.get('settings',{}));
if(!NeuralTTS.VOICES.some(function(v){return v.key===settings.neuralVoice;})) settings.neuralVoice=NeuralTTS.VOICES[0].key;
if((settings.voiceV||0)<4){ settings.neuralVoice=NeuralTTS.VOICES[0].key; settings.voiceV=4; LS.set('settings',settings); }   // v4: switch everyone to the new default (American tenor) once
function saveSettings(){LS.set('settings',settings);}
var neural = {state:'idle', err:null, pct:0};
var custom = LS.get('custom',[]);
var deckId = LS.get('deck','en'); if(['en','ja','num','my'].indexOf(deckId)<0) deckId='en';
var numLang = LS.get('numLang','en'); if(numLang!=='ja') numLang='en';
var pos = Object.assign({en:0,ja:0,numen:0,numja:0,my:0}, LS.get('pos',{}));

function firstChar(w){ var a=Array.from((w||'').trim()); return a.length? (/[a-z]/i.test(a[0])?a[0].toUpperCase():a[0]) : '?'; }
function myDeck(){ return custom.map(function(c){return {lang:c.lang,letter:c.letter||firstChar(c.word),word:c.word,emoji:c.emoji,img:c.img,art:c.art||null,alts:c.alts||[],sub:'',id:c.id};}); }
function deckById(id){ if(id==='en')return EN; if(id==='ja')return JA; if(id==='numen')return NUM_EN; if(id==='numja')return NUM_JA; return myDeck(); }
function curKey(){ return deckId==='num' ? 'num'+numLang : deckId; }
function deck(){ return deckById(curKey()); }
function isJa(){ var k=curKey(); return k==='ja'||k==='numja'; }

/* ======================= PICTURES ======================= */
var COUNT_ROWS = {1:[1],2:[2],3:[3],4:[2,2],5:[3,2],6:[3,3],7:[4,3],8:[4,4],9:[3,3,3],10:[5,5]};
var COUNT_ROWS_SQ = {1:[1],2:[2],3:[2,1],4:[2,2],5:[3,2],6:[3,3],7:[2,3,2],8:[3,2,3],9:[3,3,3],10:[3,4,3]};   // squarer, for small cards
// 11–20: stacked ten-frames (2 rows of 5 per frame); empty cells stay visible so the "ten and some more" shape is easy to see
function tenFrameSVG(n, key){
  var cell=100, pad=10, gap=26, fh=2*cell+pad*2, W=5*cell+pad*2, frames=Math.ceil(n/10), H=frames*fh+(frames-1)*gap, out='', art=(ART[key]||ART.star);
  for(var f=0; f<frames; f++){
    var y0=f*(fh+gap);
    out+='<rect x="3" y="'+(y0+3)+'" width="'+(W-6)+'" height="'+(fh-6)+'" rx="24" fill="#fff3d6" stroke="#3b2b5a" stroke-width="5"/>';
    for(var r=0;r<2;r++) for(var c=0;c<5;c++){
      var idx=f*10+r*5+c, x=pad+c*cell, y=y0+pad+r*cell;
      out+='<rect x="'+(x+5)+'" y="'+(y+5)+'" width="'+(cell-10)+'" height="'+(cell-10)+'" rx="16" fill="'+(idx<n?'#ffffff':'#f6ead0')+'" stroke="#e7d6b3" stroke-width="3"/>';
      if(idx<n) out+=art.replace('<svg ','<svg x="'+(x+8)+'" y="'+(y+8)+'" width="'+(cell-16)+'" height="'+(cell-16)+'" ');
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img">'+out+'</svg>';
}
function countSVG(n, key, square){
  if(n>10) return tenFrameSVG(n, key);
  var rows=(square?COUNT_ROWS_SQ:COUNT_ROWS)[n]||[n], maxr=Math.max.apply(null,rows), cell=100, W=maxr*cell, H=rows.length*cell, out='';
  var art=(ART[key]||ART.star);
  rows.forEach(function(cnt,ri){
    var x0=(W-cnt*cell)/2;
    for(var k=0;k<cnt;k++) out+=art.replace('<svg ','<svg x="'+(x0+k*cell+4)+'" y="'+(ri*cell+4)+'" width="'+(cell-8)+'" height="'+(cell-8)+'" ');
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img">'+out+'</svg>';
}
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function pictureHTML(it, square){
  if(it.img) return '<img alt="" src="'+esc(it.img)+'">';
  if(it.count) return countSVG(it.count, it.art, square);
  if(it.art && ART[it.art]) return ART[it.art];
  if(it.emoji) return '<span class="emo">'+esc(it.emoji)+'</span>';   // parent-supplied (custom words only)
  return ART.star;
}

/* ======================= DOM ======================= */
var $=function(id){return document.getElementById(id);};
var el={card:$('card'),pic:$('pic'),letter:$('letter'),word:$('word'),sub:$('sub'),status:$('status'),statusText:$('statusText'),
  play:$('card'),note:$('note'),progBar:$('progBar'),count:$('count'),bigstar:$('bigstar'),celebrate:$('celebrate')};
el.bigstar.innerHTML=ART.star; $('wStar').innerHTML=ART.star; $('dStar').innerHTML=ART.star;

/* ======================= SOUNDS ======================= */
var actx=null;
function ctx(){ if(!actx){ var Cx=window.AudioContext||window.webkitAudioContext; if(Cx) actx=new Cx(); } if(actx&&actx.state==='suspended') actx.resume(); return actx; }
function chime(small){
  var c=ctx(); if(!c) return;
  var t=c.currentTime+0.02, notes=small?[659.25,783.99,1046.5]:[523.25,659.25,783.99,1046.5,1318.5];
  notes.forEach(function(f,i){
    ['triangle','sine'].forEach(function(type,j){
      var o=c.createOscillator(), g=c.createGain();
      o.type=type; o.frequency.value=f*(j?2:1);
      var st=t+i*0.09, vol=j?0.05:0.22;
      g.gain.setValueAtTime(0.0001,st); g.gain.exponentialRampToValueAtTime(vol,st+0.02); g.gain.exponentialRampToValueAtTime(0.0001,st+0.6);
      o.connect(g); g.connect(c.destination); o.start(st); o.stop(st+0.65);
    });
  });
}
function softPop(){
  var c=ctx(); if(!c) return; var o=c.createOscillator(), g=c.createGain(), t=c.currentTime;
  o.type='sine'; o.frequency.setValueAtTime(520,t); o.frequency.exponentialRampToValueAtTime(880,t+0.08);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.12,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+0.15);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+0.16);
}

function noiseBuf(c, sec){ var n=Math.max(1,Math.floor(c.sampleRate*sec)), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=Math.random()*2-1; return b; }
// Match found: filtered white-noise sweep (band-pass rising 350 Hz -> 4.2 kHz), panned left -> right
function swoosh(){
  var c=ctx(); if(!c) return; var t=c.currentTime+0.01, dur=0.55;
  var src=c.createBufferSource(); src.buffer=noiseBuf(c,dur+0.05);
  var bp=c.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=1.4;
  bp.frequency.setValueAtTime(350,t); bp.frequency.exponentialRampToValueAtTime(4200,t+dur*0.75); bp.frequency.exponentialRampToValueAtTime(2600,t+dur);
  var g=c.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.55,t+dur*0.35); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(bp); bp.connect(g);
  if(c.createStereoPanner){ var pn=c.createStereoPanner(); pn.pan.setValueAtTime(-0.6,t); pn.pan.linearRampToValueAtTime(0.6,t+dur); g.connect(pn); pn.connect(c.destination); }
  else g.connect(c.destination);
  src.start(t); src.stop(t+dur+0.05);
}
// Board cleared: little brass-style fanfare (sawtooth+square through a low-pass), sparkle arpeggio, and a synthesized crowd cheer with claps
var FANFARE_BEAT=0.14;
function fanfare(){
  var c=ctx(); if(!c) return; var t0=c.currentTime+0.03, B=FANFARE_BEAT;
  var master=c.createGain(); master.gain.value=0.9; var lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2600; lp.connect(master); master.connect(c.destination);
  var seq=[[0,[392],0.8],[1,[392],0.8],[2,[392],0.8],[3,[523.25],2.6],[6,[392,523.25,659.25,1046.5],5]];   // [beat, freqs, length in beats]
  seq.forEach(function(sq){ var st=t0+sq[0]*B, len=sq[2]*B;
    sq[1].forEach(function(f){ ['sawtooth','square'].forEach(function(type,j){
      var o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.value=f*(j?1.004:1);
      if(len>0.3){ var lfo=c.createOscillator(), lg=c.createGain(); lfo.frequency.value=5.5; lg.gain.value=f*0.006; lfo.connect(lg); lg.connect(o.frequency); lfo.start(st); lfo.stop(st+len+0.3); }
      var v=(j?0.035:0.09)/Math.sqrt(sq[1].length);
      g.gain.setValueAtTime(0.0001,st); g.gain.exponentialRampToValueAtTime(v,st+0.03); g.gain.setValueAtTime(v*0.8,st+Math.max(0.05,len-0.05)); g.gain.exponentialRampToValueAtTime(0.0001,st+len+0.25);
      o.connect(g); g.connect(lp); o.start(st); o.stop(st+len+0.3);
    }); });
  });
  var top=t0+6*B;
  [1046.5,1318.5,1568,2093].forEach(function(f,i){ var o=c.createOscillator(), g=c.createGain(), st=top+0.1+i*0.07; o.type='triangle'; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,st); g.gain.exponentialRampToValueAtTime(0.07,st+0.02); g.gain.exponentialRampToValueAtTime(0.0001,st+0.5); o.connect(g); g.connect(c.destination); o.start(st); o.stop(st+0.55); });
  cheer(top);
}
function cheer(st){
  var c=ctx(); if(!c) return; var dur=1.8;
  var src=c.createBufferSource(); src.buffer=noiseBuf(c,dur);
  var f1=c.createBiquadFilter(); f1.type='bandpass'; f1.frequency.value=1100; f1.Q.value=0.9;
  var g=c.createGain(); g.gain.setValueAtTime(0.0001,st); g.gain.exponentialRampToValueAtTime(0.12,st+0.2); g.gain.setValueAtTime(0.1,st+0.8); g.gain.exponentialRampToValueAtTime(0.0001,st+dur);
  var lfo=c.createOscillator(), lg=c.createGain(); lfo.frequency.value=7; lg.gain.value=0.035; lfo.connect(lg); lg.connect(g.gain);
  src.connect(f1); f1.connect(g); g.connect(c.destination); src.start(st); src.stop(st+dur); lfo.start(st); lfo.stop(st+dur);
  var cb=noiseBuf(c,0.06);
  for(var k=0;k<16;k++){ var ct=st+0.05+Math.random()*1.3, s=c.createBufferSource(); s.buffer=cb;
    var bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1500+Math.random()*1500; bp.Q.value=1.2;
    var cg=c.createGain(); cg.gain.setValueAtTime(0.3,ct); cg.gain.exponentialRampToValueAtTime(0.0001,ct+0.05);
    s.connect(bp); bp.connect(cg); cg.connect(c.destination); s.start(ct); s.stop(ct+0.06); }
}

// End of deck: synthesized applause (many short band-passed noise "claps" from ~10 virtual clappers) + crowd cheer + chime
function applause(){
  var c=ctx(); if(!c) return; var t0=c.currentTime+0.05, dur=2.8, cb=noiseBuf(c,0.09);
  for(var p=0;p<10;p++){
    var rate=3.6+Math.random()*2.2, t=t0+Math.random()*0.35, f=900+Math.random()*1600, pan=Math.random()*1.6-0.8;
    while(t<t0+dur){
      var fade=Math.min(1,(t0+dur-t)/0.9), s=c.createBufferSource(); s.buffer=cb;
      var bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=f*(0.9+Math.random()*0.2); bp.Q.value=1.1;
      var g=c.createGain(), v=(0.16+Math.random()*0.1)*fade;
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+0.07);
      s.connect(bp); bp.connect(g);
      if(c.createStereoPanner){ var pn=c.createStereoPanner(); pn.pan.value=pan; g.connect(pn); pn.connect(c.destination); } else g.connect(c.destination);
      s.start(t); s.stop(t+0.09);
      t+=1/rate*(0.85+Math.random()*0.3);
    }
  }
  cheer(t0+0.1); chime();
}

/* ======================= VOICES (Web Speech, male-preferred) ======================= */
var synth = window.speechSynthesis || null;
var MALE = {
  en: [/\bandrew\b/i,/\bbrian\b/i,/\bguy\b/i,/\bchristopher\b/i,/\beric\b/i,/\broger\b/i,/\bsteffan\b/i,/\bdavis\b/i,/\btony\b/i,/\bjason\b/i,/\baaron\b/i,/\balex\b/i,/\bevan\b/i,/\bnathan\b/i,/\btom\b/i,/\bfred\b/i,/daniel/i,/arthur/i,/google uk english male/i,/\bryan\b/i,/\bgeorge\b/i,/\bthomas\b/i,/\boliver\b/i,/\balfie\b/i,/\belliot\b/i,/\bethan\b/i,/\bnoah\b/i,/\bmalcolm\b/i,/\bguy\b/i,/\bdavid\b/i,/\bmark\b/i,/\bandrew\b/i,/\bbrian\b/i,/\bchristopher\b/i,/\beric\b/i,/\broger\b/i,/\bsteffan\b/i,/\balex\b/i,/\baaron\b/i,/\bfred\b/i,/\btom\b/i,/\bjames\b/i,/\brishi\b/i,/\bgordon\b/i,/\blee\b/i,/\bmale\b/i],
  ja: [/keita/i,/daichi/i,/naoki/i,/otoya/i,/hattori/i,/ichiro/i,/kenji/i,/takumi/i,/\bmale\b/i,/男性/]
};
var FEMALE = /female|serena|kate|libby|sonia|hazel|susan|fiona|moira|tessa|karen|samantha|victoria|zira|aria|jenny|emma|ava|allison|kyoko|nanami|ayumi|haruka|sayaka|o-ren|mizuki|mayu|shiori|aoi|nanako|martha|catherine|stephanie|amy|joanna|salli|kimberly|ivy|kendra|女性|google 日本語|google us english$/i;
function voiceList(){ return synth? synth.getVoices():[]; }
function pickVoice(lang, list){
  var vs=list||voiceList(); if(!vs.length) return null;
  var pref = lang==='ja' ? ['ja-JP','ja'] : ['en-US','en-CA','en-GB','en-AU','en-IE','en'];   // American first (v4)
  function langRank(v){ var l=(v.lang||'').replace('_','-'); for(var i=0;i<pref.length;i++){ if(l.toLowerCase().indexOf(pref[i].toLowerCase())===0) return i; } return 99; }
  function maleRank(v){ var list=MALE[lang==='ja'?'ja':'en']; for(var i=0;i<list.length;i++) if(list[i].test(v.name)) return i; return -1; }
  var cands=vs.filter(function(v){return langRank(v)<99;});
  if(!cands.length) return null;
  cands.sort(function(a,b){
    function g(v){ if(lang==='ja') return FEMALE.test(v.name) ? 0 : (maleRank(v)>=0?2:1); return maleRank(v)>=0 ? 0 : (FEMALE.test(v.name)?2:1); }
    var d=g(a)-g(b); if(d) return d;
    d=langRank(a)-langRank(b); if(d) return d;
    var ma=maleRank(a), mb=maleRank(b); if(ma!==mb) return (ma<0?99:ma)-(mb<0?99:mb);
    var na=/natural|neural|premium|enhanced/i.test(a.name)?0:1, nb=/natural|neural|premium|enhanced/i.test(b.name)?0:1; return na-nb;
  });
  var v=cands[0];
  v._gender = (lang==='ja'&&FEMALE.test(v.name))?'female':maleRank(v)>=0?'male':(FEMALE.test(v.name)?'female':'unknown');
  return v;
}
var chosen={en:null,ja:null};
function refreshVoices(){ chosen.en=pickVoice('en'); chosen.ja=pickVoice('ja'); renderVoiceStatus(); }
var keepUtt=null;
function speakDevice(text, lang, pitch){
  return new Promise(function(resolve){
    if(!synth){ resolve(false); return; }
    try{ synth.cancel(); }catch(e){}
    var u=new SpeechSynthesisUtterance(text); keepUtt=u;
    var v=chosen[lang]||pickVoice(lang);
    u.lang = v ? v.lang : (lang==='ja'?'ja-JP':'en-GB');
    if(v) u.voice=v;
    u.rate = 0.8; u.pitch = pitch || (lang==='ja' ? 1.1 : 1.0);
    var done=false; function fin(ok){ if(!done){done=true; clearTimeout(t); resolve(ok);} }
    u.onend=function(){fin(true);}; u.onerror=function(){fin(false);};
    var t=setTimeout(function(){fin(true);}, 1500+text.length*260);
    synth.speak(u);
  });
}

/* ======================= NEURAL (Piper) ======================= */
function neuralWanted(){ return settings.voiceMode==='neural' && NeuralTTS.supported(); }
function loadNeural(){
  if(!neuralWanted() || neural.state==='loading' || (neural.state==='ready' && NeuralTTS.isReady(settings.neuralVoice))) return;
  neural.state='loading'; neural.pct=0; renderVoiceStatus();
  NeuralTTS.load(settings.neuralVoice, function(p){ if(p.total){ neural.pct=Math.round(p.loaded*100/p.total); renderVoiceStatusThrottled(); } })
    .then(function(){ neural.state='ready'; neural.err=null; renderVoiceStatus(); prefetch(); warmPhrases(); })
    .catch(function(e){ neural.state='failed'; neural.err=String(e&&e.message||e); console.warn('Neural TTS failed, using device voice', e); renderVoiceStatus(); });
}
function englishText(item, wordOnly){
  if(item.speak) return item.speak;
  return !wordOnly && settings.sayLetter && item.letter && item.letter!==item.word ? item.letter+'. '+item.word+'.' : item.word+'.';
}
function japaneseText(item, wordOnly){
  if(item.count) return item.speak;
  if(wordOnly) return item.word;
  if(item.speak) return settings.sayLetter?item.speak:item.word;
  return settings.sayLetter && item.letter && item.letter!==item.word ? item.letter+'。 '+item.word : item.word;
}
var LS_SCALE=1.12;
function warm(items, wordOnly){
  if(neural.state!=='ready') return;
  items.forEach(function(it){ if(it && it.lang==='en') NeuralTTS.synth(englishText(it,wordOnly),{voiceKey:settings.neuralVoice, lengthScale:LS_SCALE}).catch(function(){}); });
}
function prefetch(){ var d=deck(), i=pos[curKey()]||0; if(d.length){ preloadClips([d[i], d[(i+1)%d.length]]); warm([d[i], d[(i+1)%d.length]]); } }
/* ---- v6: pre-rendered natural voice clips (Kokoro-82M, Apache-2.0): EN am_michael, JA jf_alpha ---- */
var CLIPBUF={}, clipSrc=null, clipDone=null;
function clipFile(text, lang){ var m=window.TW_CLIPS; return m ? m[lang+'|'+String(text).trim()] : null; }
function loadClip(fn){
  var c=ctx(); if(!c) return Promise.reject(new Error('no audio'));
  if(!CLIPBUF[fn]) CLIPBUF[fn]=fetch('clips/'+fn).then(function(r){ if(!r.ok) throw new Error('clip '+r.status); return r.arrayBuffer(); })
    .then(function(b){ return new Promise(function(res,rej){ c.decodeAudioData(b,res,rej); }); })
    .catch(function(e){ delete CLIPBUF[fn]; throw e; });
  return CLIPBUF[fn];
}
function stopClip(){ var s=clipSrc; clipSrc=null; if(s){ try{ s.onended=null; s.stop(); }catch(e){} } if(clipDone){ var d=clipDone; clipDone=null; d(true); } }
function playClip(fn){
  return loadClip(fn).then(function(buf){ return new Promise(function(res){
    stopClip(); var c=ctx(), s=c.createBufferSource(); s.buffer=buf; s.connect(c.destination);
    clipSrc=s; clipDone=res; s.onended=function(){ if(clipSrc===s){ clipSrc=null; clipDone=null; } res(true); };
    s.start(); }); });
}
function preloadClips(items, wordOnly){ items.forEach(function(it){ if(!it) return; var t=it.lang==='en'?englishText(it,wordOnly):japaneseText(it,wordOnly), f=clipFile(t,it.lang); if(f) loadClip(f).catch(function(){}); }); }
function deviceMaleEn(){ var v=chosen.en||pickVoice('en'); return v && v._gender==='male' && /^en[-_]US/i.test(v.lang||'') ? v : null; }
function sayText(text, lang, o){
  o=o||{};
  var fn=clipFile(text, lang);
  if(window.__onSay) try{ window.__onSay(text, lang, fn?'clip':'live'); }catch(e){}
  if(fn) return playClip(fn).catch(function(e){ console.warn('clip failed, live voice', e); return sayLive(text, lang, o); });
  return sayLive(text, lang, o);
}
// Live voice, only for text without a clip (e.g. parent-added words): device en-US male / ja-JP female first, else Piper for English.
function sayLive(text, lang, o){
  if(lang==='en' && !deviceMaleEn() && neuralWanted() && neural.state==='ready'){
    return NeuralTTS.play(text,{voiceKey:settings.neuralVoice, lengthScale:o.lengthScale||LS_SCALE, rate:o.rate, audioCtx:ctx()})
      .then(function(){return true;}).catch(function(e){ console.warn('neural play failed', e); return speakDevice(text,'en',o.pitch); });
  }
  return speakDevice(text, lang, o.pitch);
}
// Fixed game phrases (English voice path). rate = playback rate (slightly higher pitch = playful); lengthScale compensates so speed stays gentle.
var PHRASES = {
  nono:    {text:'No, no, no!', lengthScale:1.2, rate:1.06, pitch:1.2},
  yay:     {text:'You did it!', lengthScale:1.1, rate:1.04, pitch:1.15},
  greatjob:{text:'Great job!', lengthScale:1.1, rate:1.04, pitch:1.15},
  goodjob: {text:function(){ var n=childName(); return n ? 'Good job, '+n+'!' : 'Good job!'; }, lengthScale:1.1, rate:1.0, pitch:1.1}
};
function childName(){ return String(settings.childName==null?'Theo':settings.childName).trim().slice(0,30); }
function phraseText(p){ return typeof p.text==='function' ? p.text() : p.text; }
function warmPhrases(){
  if(neural.state!=='ready') return;
  Object.keys(PHRASES).forEach(function(k){ var p=PHRASES[k]; NeuralTTS.synth(phraseText(p),{voiceKey:settings.neuralVoice, lengthScale:p.lengthScale}).catch(function(){}); });
}
function sayPhrase(k){ var p=PHRASES[k]; return sayText(phraseText(p),'en',p); }
function say(item, wordOnly){ return item.lang==='en' ? sayText(englishText(item,wordOnly),'en') : sayText(japaneseText(item,wordOnly),'ja'); }
function hush(){ try{synth&&synth.cancel();}catch(e){} NeuralTTS.stop(); stopClip(); }

/* ======================= SPEECH RECOGNITION ======================= */
var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
var micBlocked=false;
var LISTEN_MS=5000;
// One listening window (~5 s). Continuous + interim results, 5 alternatives; if the recogniser ends early (no-speech,
// network blip, aborted, Android's short sessions) it is restarted automatically until the window is over.
// Speech near the end extends the window a little so a slow toddler can finish.
function listen(lang, ms, item){
  return new Promise(function(resolve){
    if(!SR || micBlocked){ resolve({supported:false,heard:[]}); return; }
    var heard=[], finished=false, gotSpeech=false, r=null, restarts=0, errors=[], t0=Date.now(), deadline=t0+(ms||LISTEN_MS), maxEnd=deadline+2500, early=null, tick=null;
    function fin(extra){
      if(finished) return; finished=true; clearTimeout(tick); clearTimeout(early);
      try{ r&&r.abort(); }catch(e){}
      resolve(Object.assign({supported:true,heard:heard,speech:gotSpeech||heard.length>0,restarts:restarts,errors:errors},extra||{}));
    }
    function extend(){ deadline=Math.min(maxEnd, Math.max(deadline, Date.now()+1500)); }
    function start(){
      if(finished) return;
      try{ r=new SR(); }catch(e){ fin({supported:false}); return; }
      r.lang = lang==='ja'?'ja-JP':'en-US';
      r.interimResults=true; r.maxAlternatives=5; r.continuous=true;
      r.onresult=function(ev){
        for(var i=0;i<ev.results.length;i++){ for(var j=0;j<ev.results[i].length;j++){ var tr=ev.results[i][j].transcript; if(tr&&tr.trim()&&heard.indexOf(tr)<0) heard.push(tr); } }
        if(heard.length){ gotSpeech=true; extend(); }
        if(item && matches(heard,item)){ fin({matched:true}); return; }
        // any speech counts (setting): finish shortly after the first words so praise comes quickly
        if(heard.length && settings.anySpeech && !early) early=setTimeout(function(){ fin({early:true}); }, 700);
      };
      r.onspeechstart=function(){ gotSpeech=true; extend(); };
      r.onerror=function(ev){
        errors.push(ev.error);
        if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){ micBlocked=true; fin({blocked:true}); }
        // everything else (no-speech, network, aborted, audio-capture): onend follows and we restart
      };
      r.onend=function(){
        if(finished) return;
        if(Date.now()<deadline-250 && restarts<8){ restarts++; setTimeout(start, 150); } else fin();
      };
      try{ r.start(); }catch(e){ errors.push('start-failed'); if(restarts++<8 && Date.now()<deadline-250) setTimeout(start, 250); else fin({error:'start-failed'}); }
    }
    (function loop(){ var left=deadline-Date.now(); if(left<=0){ try{ r&&r.stop(); }catch(e){} tick=setTimeout(function(){ fin(); }, 600); } else tick=setTimeout(loop, Math.min(left,250)); })();
    start();
  });
}
// Voice-activity backup via getUserMedia: a live mic-level meter, and "voice detected" counts as speech when
// SpeechRecognition returns nothing (or isn't available). Opt-out in Settings; off by default on phones/tablets
// because some mobile browsers can't share the mic between getUserMedia and SpeechRecognition.
function vadSupported(){ return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
function startVAD(){
  if(!settings.micMeter || !vadSupported()) return Promise.resolve(null);
  var c=ctx(); if(!c) return Promise.resolve(null);
  return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(stream){
    var src=c.createMediaStreamSource(stream), an=c.createAnalyser(); an.fftSize=1024; src.connect(an);
    var buf=new Float32Array(an.fftSize), t0=Date.now(), floor=0.004, n=0, voicedMs=0, last=Date.now();
    var v={voiced:false, level:0, stop:function(){ clearInterval(iv); try{src.disconnect();}catch(e){} stream.getTracks().forEach(function(t){t.stop();}); meter(-1); }};
    var iv=setInterval(function(){
      an.getFloatTimeDomainData(buf); var sum=0; for(var i=0;i<buf.length;i++) sum+=buf[i]*buf[i];
      var rms=Math.sqrt(sum/buf.length), now=Date.now(), dt=now-last; last=now;
      if(now-t0<300){ floor=Math.max(floor, rms); n++; }                         // first 0.3 s = room noise
      else if(rms>Math.max(0.015, floor*3)){ voicedMs+=dt; if(voicedMs>=180) v.voiced=true; }
      v.level=Math.min(1, rms/Math.max(0.05, floor*8)); meter(v.level);
    }, 40);
    return v;
  }).catch(function(e){ console.warn('mic meter unavailable', e&&e.name); return null; });
}
var meterBars=null;
function meter(level){
  if(!meterBars) meterBars=Array.prototype.slice.call(document.querySelectorAll('#meter i'));
  $('meter').classList.toggle('live', level>=0);
  meterBars.forEach(function(b,k){ var h = level<0 ? '' : Math.round(18+82*Math.max(0, Math.min(1, level*1.6 - k*0.12 + Math.random()*0.15)))+'%'; b.style.height=h; });
}
// Listen once: SpeechRecognition (if any) + optional voice-activity backup
async function hear(item, ms){
  var vad=await startVAD(), res;
  if(SR && !micBlocked) res=await listen(item.lang, ms, item);
  else if(vad){
    res={supported:true, heard:[], speech:false, vadOnly:true};
    await new Promise(function(done){ var t0=Date.now(); (function poll(){ if(vad.voiced){ setTimeout(done, 500); return; } if(Date.now()-t0>(ms||LISTEN_MS)) { done(); return; } setTimeout(poll, 100); })(); });
  } else res={supported:false, heard:[]};
  if(vad){ if(vad.voiced && !res.speech){ res.speech=true; res.vad=true; } vad.stop(); }
  return res;
}

/* ---------- lenient matching ---------- */
function kataToHira(s){ return s.replace(/[\u30a1-\u30f6]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60);}); }
function norm(s, lang){
  s=(s||'').normalize('NFKC').toLowerCase().trim();
  if(lang==='ja'){ s=kataToHira(s); return s.replace(/[\s、。・ー,.!?！？「」]/g,''); }
  return s.replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
}
function lev(a,b){ a=Array.from(a); b=Array.from(b); var m=a.length,n=b.length; if(!m) return n; if(!n) return m;
  var p=new Array(n+1),q=new Array(n+1),i,j; for(j=0;j<=n;j++)p[j]=j;
  for(i=1;i<=m;i++){ q[0]=i; for(j=1;j<=n;j++){ q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); } var x=p;p=q;q=x; } return p[n]; }
function matches(heard, item){
  var targets=[item.word].concat(item.alts||[]).map(function(t){return norm(t,item.lang);}).filter(Boolean);
  if(item.lang==='en' && item.letter && /^[a-z]$/i.test(item.letter)) targets.push(item.letter.toLowerCase());
  for(var h=0;h<heard.length;h++){
    var s=norm(heard[h],item.lang); if(!s) continue;
    var sNoSp=s.replace(/\s/g,'');
    for(var k=0;k<targets.length;k++){
      var t=targets[k], tNoSp=t.replace(/\s/g,'');
      if(s===t || sNoSp===tNoSp) return true;
      if(item.lang==='en'){
        if(tNoSp.length>=2 && (' '+s+' ').indexOf(' '+t+' ')>=0) return true;
        if(tNoSp.length>=3 && sNoSp.indexOf(tNoSp)>=0) return true;
        if(tNoSp.length>=3 && s.split(' ').some(function(w){ return w.length>=2 && w.slice(0,2)===tNoSp.slice(0,2); })) return true;   // first sound ("ap" for apple)
        var words=s.split(' ').concat([sNoSp]);
        for(var w=0;w<words.length;w++){ var lim=Math.max(1,Math.round(tNoSp.length*0.4)); if(tNoSp.length>=3 && lev(words[w],tNoSp)<=lim) return true; }
      } else {
        var L=Array.from(tNoSp).length;
        if(L>=2 && sNoSp.indexOf(tNoSp)>=0) return true;
        if(L>=3 && lev(sNoSp,tNoSp)<=Math.max(1,Math.round(L*0.34))) return true;
        if(L===1 && Array.from(sNoSp).length<=3 && sNoSp.indexOf(tNoSp)>=0) return true;
        if(L>=2 && Array.from(sNoSp)[0]===Array.from(tNoSp)[0]) return true;   // first kana
      }
    }
  }
  return false;
}

/* ======================= CARD LOOP ======================= */
function wait(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
var busy=false, attempts=0, advanceTimer=null, runId=0;
function setStatus(kind,html){ el.status.className='status '+(kind||''); el.statusText.innerHTML=html||'&nbsp;'; }
function note(t){ el.note.textContent=t||''; }
function T(en,ja){ return isJa()?ja:en; }

function render(anim){
  var d=deck(), key=curKey();
  ['deck-en','deck-ja','deck-num','deck-my'].forEach(function(c){ document.body.classList.remove(c); });
  document.body.classList.add('deck-'+deckId);
  syncTabs();
  $('numToggle').classList.toggle('hidden', deckId!=='num');
  document.querySelectorAll('#numToggle button').forEach(function(b){ b.classList.toggle('on', b.dataset.nl===numLang); });
  document.documentElement.lang = isJa()?'ja':'en';
  attempts=0; clearTimeout(advanceTimer);
  if(!d.length){
    el.pic.innerHTML=ART.book; el.letter.textContent=''; el.letter.style.display='none'; el.word.textContent='Ask a grown-up to add words!';
    el.word.style.fontSize='clamp(22px,5vmin,34px)'; el.sub.textContent='Press & hold the gear for 3 seconds → My Words';
    el.play.disabled=true; el.progBar.style.width='0'; el.count.textContent='0 / 0'; setStatus('',''); return;
  }
  el.play.disabled=false; el.word.style.fontSize='';
  var i=pos[key]=Math.min(Math.max(0,pos[key]||0),d.length-1);
  var it=d[i];
  el.pic.innerHTML=pictureHTML(it);
  el.pic.classList.toggle('many', !!(it.count && it.count>10));
  el.letter.classList.toggle('num2', !!(it.count && it.count>9));
  el.letter.textContent=it.letter||'';
  el.letter.style.display = (it.letter && it.letter!==it.word) ? '' : 'none';
  el.word.textContent=it.word;
  el.word.lang = it.lang; el.letter.lang = it.lang;
  el.sub.textContent=it.sub||'';
  el.progBar.style.width=((i+1)/d.length*100)+'%';
  el.count.textContent=(i+1)+' / '+d.length;
  setStatus('', '');
  if(anim){ el.card.classList.remove('pop'); void el.card.offsetWidth; el.card.classList.add('pop'); }
  LS.set('pos',pos); LS.set('deck',deckId); LS.set('numLang',numLang);
  prefetch();
}
function go(delta){
  var d=deck(); if(!d.length) return;
  runId++; stopAll();
  var key=curKey(); pos[key]=((pos[key]||0)+delta+d.length)%d.length;
  render(true);
}
function stopAll(){ busy=false; el.play.classList.remove('busy'); setListening(false); hush(); clearTimeout(advanceTimer); }
function setListening(on){ el.play.classList.toggle('listening', !!on); document.body.classList.toggle('is-listening', !!on); if(!on) meter(-1); }
function overlayOpen(){ return $('modal').classList.contains('open') || $('matchView').classList.contains('open') || $('writeView').classList.contains('open') || drawOpen() || colorOpen() || $('doneView').classList.contains('show'); }
function starPts(cx,cy,R,r,k){ var s=''; for(var i=0;i<k*2;i++){ var rad=i%2?r:R, a=-Math.PI/2+i*Math.PI/k; s+=(i?'L':'M')+(cx+rad*Math.cos(a)).toFixed(1)+' '+(cy+rad*Math.sin(a)).toFixed(1); } return s+'Z'; }
var CONF_SHAPES = [
  function(col){ return '<svg viewBox="0 0 24 24"><path d="'+starPts(12,12.8,11,4.8,5)+'" fill="'+col+'" stroke="#3b2b5a" stroke-width="1.6" stroke-linejoin="round"/></svg>'; },
  function(col){ return '<svg viewBox="0 0 24 24"><path d="M12 21C6 17 2.5 13.2 2.5 9.2 2.5 6.3 4.7 4 7.4 4c2 0 3.6 1.1 4.6 2.7C13 5.1 14.6 4 16.6 4c2.7 0 4.9 2.3 4.9 5.2 0 4-3.5 7.8-9.5 11.8z" fill="'+col+'" stroke="#3b2b5a" stroke-width="1.6" stroke-linejoin="round"/></svg>'; },
  function(col){ return '<svg viewBox="0 0 24 24"><path d="M3 15c3-6 6-6 9 0s6 6 9 0" fill="none" stroke="'+col+'" stroke-width="4.5" stroke-linecap="round"/></svg>'; }
];
function confetti(n, fancy){
  var colors=['#ff4f8b','#ffd84d','#4fb3ff','#2ec27e','#ff7a59','#a970ff'];
  for(var k=0;k<n;k++){
    var c=document.createElement('div'); c.className='confetti';
    c.style.left=(Math.random()*100)+'vw';
    var dur=fancy?(1.8+Math.random()*1.6):(1.2+Math.random()*1.3), delay=Math.random()*(fancy?0.8:0.3);
    c.style.animationDuration=dur+'s'; c.style.animationDelay=delay+'s';
    if(fancy && k%2===1){ c.className='confetti shape'; c.innerHTML=CONF_SHAPES[(k>>1)%CONF_SHAPES.length](colors[(Math.random()*colors.length)|0]); var sz=(20+Math.random()*16)|0; c.style.width=c.style.height=sz+'px'; }
    else { c.style.background=colors[k%colors.length]; if(k%3===0){ c.style.borderRadius='50%'; c.style.width=c.style.height='12px'; } }
    el.celebrate.appendChild(c);
    setTimeout(function(nd){return function(){nd.remove();};}(c), (dur+delay)*1000+200);
  }
}
function celebrate(){
  var my=++runId; stopAll();
  chime();
  setStatus('ok', T('Yay! ','やったね！ ')+icon('star'));
  el.card.classList.remove('win'); void el.card.offsetWidth; el.card.classList.add('win');
  el.bigstar.classList.remove('go'); void el.bigstar.offsetWidth; el.bigstar.classList.add('go');
  confetti(46);
  var d=deck(), last=(pos[curKey()]||0)>=d.length-1;
  if(last && d.length>1){ advanceTimer=setTimeout(function(){ if(my===runId) deckDone(); }, 1100); return; }
  // auto-advance ~1.2 s after the praise, then say the next word (and listen) automatically
  advanceTimer=setTimeout(function(){
    if(my!==runId) return;
    go(1);
    if(!settings.autoNext) return;
    var r=runId; advanceTimer=setTimeout(function(){ if(r===runId && !overlayOpen() && !atHome()) playRound(); }, 450);
  }, 1200);
}
// Finished the whole deck (ABC, あいう, 1–20 in either language, My Words): applause, confetti, "Good Job Theo!"
function deckDone(){
  var my=++runId; stopAll();
  var ja=isJa(), n=childName();
  $('dText').textContent = n ? 'Good Job '+n+'!' : 'Good Job!';
  $('dSub').textContent = ja ? 'よくできました' : '';
  var v=$('doneView'); v.classList.remove('show'); void v.offsetWidth; v.classList.add('show');
  applause(); confetti(90, true);
  setStatus('ok', T('All done! ','ぜんぶできた！ ')+icon('star'));
  advanceTimer=setTimeout(function(){ if(my===runId) sayPhrase('goodjob'); }, 700);
}
function closeDone(){ $('doneView').classList.remove('show'); }
async function playRound(){
  if(busy) return;
  var d=deck(); if(!d.length) return;
  ctx();
  var my=++runId; busy=true; el.play.classList.add('busy'); note('');
  var it=d[pos[curKey()]];
  for(var round=0; round<2; round++){
    setStatus('speaking', T('Listen ','きいてね ')+icon('ear'));
    await say(it);
    if(my!==runId) return;
    if(!settings.listen){ busy=false; el.play.classList.remove('busy'); setStatus('', T('Now you say it!','いってみよう！')); return; }
    if((!SR || micBlocked) && !(settings.micMeter && vadSupported())){
      busy=false; el.play.classList.remove('busy');
      setStatus('', T('Your turn!','いってみよう！'));
      note(!SR ? 'Speech recognition isn’t available in this browser — say it together, then tap “Good job”. (Chrome/Edge support listening.)'
               : 'Microphone is blocked — allow mic access for this site, or use “Good job” / “Next”.');
      return;
    }
    await wait(200);
    if(my!==runId) return;
    setStatus('listening', T('Listening… say it!','きいてるよ… いってみて！'));
    setListening(true);
    var res=await hear(it, LISTEN_MS);
    setListening(false);
    if(my!==runId) return;
    if(res.blocked || !res.supported){ busy=false; el.play.classList.remove('busy'); setStatus('', T('Your turn!','いってみよう！')); note('Microphone is blocked or unavailable — allow mic access, or use “Good job” / “Next”.'); return; }
    attempts++;
    var ok = res.matched || matches(res.heard||[], it) || (res.speech && (settings.anySpeech || attempts>=2));
    if(window.TW_DEBUG) console.log('heard', res.heard, 'speech', res.speech, 'vad', !!res.vad, 'restarts', res.restarts, 'errors', res.errors, 'attempt', attempts, 'ok', ok);
    TW.lastHear=res;
    if(ok){ busy=false; el.play.classList.remove('busy'); celebrate(); return; }
    if(round===0){ setStatus('', T('Let’s try again!','もういっかい！')); await wait(700); if(my!==runId) return; }   // one automatic retry
  }
  busy=false; el.play.classList.remove('busy');
  setStatus('', T('Again! ','もういっかい！ ')+icon('again'));
}

/* ======================= MATCH GAME ======================= */
var M = {deck:null, cards:[], open:[], lock:false, matched:0, pairs:0, timer:null, gen:0};
var MATCH_DECKS = [
  {id:'en', label:'ABC', pv:function(){return ART.apple;}},
  {id:'ja', label:'あいう', pv:function(){return ART.ant;}},
  {id:'numen', label:'1 2 3', pv:function(){return countSVG(3,'star');}},
  {id:'numja', label:'いち に さん', pv:function(){return countSVG(3,'flower');}},
  {id:'my', label:'My Words', pv:function(){ var d=myDeck(); return d.length? pictureHTML(d[0]) : ART.star; }, wide:true}
];
// Big mode chips at the top of the Match screen. "Pictures" opens the deck picker; the others start a board straight away.
var MATCH_MODES = [
  {id:'pics',    label:'Pictures', pv:function(){ return ART.apple; }},
  {id:'letters', label:'Letters',  pv:function(){ return '<span class="gl">A</span>'; }},
  {id:'animals', label:'Animals',  pv:function(){ return ART.cat; }}
];
// Animals for the Animal memory game (all original SVGs from art.js); the name is spoken on flip.
var ANIMALS = [['cat','Cat'],['dog','Dog'],['rabbit','Rabbit'],['elephant','Elephant'],['fish','Fish'],['lion','Lion'],['pig','Pig'],
  ['whale','Whale'],['zebra','Zebra'],['giraffe','Giraffe'],['koala','Koala'],['deer','Deer'],['bird','Bird'],['snake','Snake'],
  ['butterfly','Butterfly'],['crocodile','Crocodile'],['ant','Ant'],['caterpillar','Caterpillar']
].filter(function(r){ return ART[r[0]]; }).map(function(r){ return {lang:'en',letter:'',word:r[1],art:r[0],alts:[],sub:''}; });
// Letters game: letters come from the parent setting "letterSet" (e.g. "ABC" or "S, A, M"); blank = all of A–Z.
// Each round picks a random subset, one pair per letter, count = Pairs setting.
var LETTERS_AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
var LETTER_COLORS=['#ff4f8b','#2b8fe0','#1f9e63','#f08c00','#7b4fd6','#e8434b'];
function letterPool(){
  var seen={}, out=[];
  Array.from(String(settings.letterSet||'').toUpperCase()).forEach(function(ch){ if(/^[A-Z]$/.test(ch) && !seen[ch]){ seen[ch]=1; out.push(ch); } });
  return out.length>=2 ? out : LETTERS_AZ.split('');
}
function letterItems(){ return letterPool().map(function(ch){ return {lang:'en',letter:ch,word:ch,glyph:true,alts:[],sub:'',speak:ch+'.'}; }); }
function matchItems(id){ if(id==='letters') return letterItems(); if(id==='animals') return ANIMALS;
  if(id==='numen'||id==='numja') return deckById(id).filter(function(it){ return it.count<=10; });   // 11–20 are too busy for small cards
  return deckById(id); }
function modeOf(id){ return (id==='letters'||id==='animals') ? id : 'pics'; }
function renderModes(active){
  var box=$('mModes'); box.innerHTML='';
  MATCH_MODES.forEach(function(md){
    var b=document.createElement('button'); b.className='mmode'+(md.id===active?' on':''); b.dataset.mode=md.id;
    b.setAttribute('aria-pressed', md.id===active?'true':'false');
    b.innerHTML='<span class="cv">'+md.pv()+'</span><span>'+md.label+'</span>';
    b.addEventListener('click', function(){ ctx(); softPop(); if(md.id==='pics') showPicker(); else startMatch(md.id); });
    box.appendChild(b);
  });
}
function openMatch(){ runId++; stopAll(); closeDraw(true); closeColor(true); if($('writeView').classList.contains('open')) closeWrite(true); leaveHome(); $('matchView').classList.add('open'); syncTabs(); setActivityTitle(); showPicker(); }
function closeMatch(silent){ M.gen++; clearTimeout(M.timer); hush(); $('matchView').classList.remove('open'); $('mWin').classList.remove('show'); if(silent===true) syncTabs(); else render(true); }
// v5: top bar holds the decks (ABC/あいう/123/Mine) and the views (Match/Write)
function drawOpen(){ return !!(window.TWDraw && TWDraw.isOpen()); }
function closeDraw(silent){ if(drawOpen()){ TWDraw.close(); hush(); if(!silent) render(true); else syncTabs(); } }
function openDraw(){ runId++; stopAll(); if($('matchView').classList.contains('open')) closeMatch(true); if($('writeView').classList.contains('open')) closeWrite(true); closeColor(true); leaveHome(); TWDraw.open(); syncTabs(); setActivityTitle(); }
function colorOpen(){ return !!(window.TWColor && TWColor.isOpen()); }
function closeColor(silent){ if(colorOpen()){ TWColor.close(); hush(); if(!silent) render(true); else syncTabs(); } }
function openColor(){ runId++; stopAll(); if($('matchView').classList.contains('open')) closeMatch(true); if($('writeView').classList.contains('open')) closeWrite(true); closeDraw(true); leaveHome(); TWColor.open(); syncTabs(); setActivityTitle(); }
function syncTabs(){ var v=$('matchView').classList.contains('open')?'match':($('writeView').classList.contains('open')?'write':(drawOpen()?'draw':(colorOpen()?'color':null)));
  document.querySelectorAll('.tab[data-deck]').forEach(function(b){ b.classList.toggle('on', !v && b.dataset.deck===deckId); });
  document.querySelectorAll('.tab[data-view]').forEach(function(b){ b.classList.toggle('on', b.dataset.view===v); }); }
function setHdr(){ var h=document.querySelector('header'); if(h) document.documentElement.style.setProperty('--hdrH', Math.round(h.getBoundingClientRect().height)+'px'); }
window.addEventListener('resize', setHdr); setHdr();

var ACTIVITY_TITLES={en:'ABC',ja:'あいう',num:'123',my:'My Words',match:'Match',write:'Write',draw:'Draw',color:'Color'};
function atHome(){ return document.body.classList.contains('at-home'); }
function setActivityTitle(){
  var el=$('appTitle'); if(!el) return;
  if(atHome()){ el.textContent='Toddler Words'; return; }
  var v=$('matchView').classList.contains('open')?'match':($('writeView').classList.contains('open')?'write':(drawOpen()?'draw':(colorOpen()?'color':deckId)));
  el.textContent=ACTIVITY_TITLES[v]||'Toddler Words';
}
function leaveHome(){
  if(!atHome()){ setActivityTitle(); setHdr(); return; }
  document.body.classList.remove('at-home');
  document.body.classList.add('in-activity');
  var hv=$('homeView'); if(hv) hv.classList.remove('open');
  setActivityTitle(); setHdr();
  requestAnimationFrame(setHdr);
}
function goHome(){
  runId++; stopAll();
  closeDraw(true); closeColor(true);
  if($('matchView').classList.contains('open')) closeMatch(true);
  if($('writeView').classList.contains('open')) closeWrite(true);
  if($('doneView') && $('doneView').classList.contains('show')){ try{ closeDone(); }catch(e){} }
  document.body.classList.add('at-home');
  document.body.classList.remove('in-activity');
  var hv=$('homeView'); if(hv) hv.classList.add('open');
  setActivityTitle(); syncTabs(); setHdr();
  requestAnimationFrame(setHdr);
}
function openActivity(btn){
  ctx();
  var view=btn.dataset.view, deck=btn.dataset.deck;
  if(view){
    leaveHome();
    if(view==='draw'){ if(!drawOpen()) openDraw(); }
    else if(view==='color'){ if(!colorOpen()) openColor(); }
    else if(view==='match'){ if(!$('matchView').classList.contains('open')) openMatch(); }
    else if(view==='write'){ if(!$('writeView').classList.contains('open')) openWrite(); }
    setActivityTitle(); setHdr(); requestAnimationFrame(setHdr);
    return;
  }
  if(deck){
    var ov=$('matchView').classList.contains('open')||$('writeView').classList.contains('open')||drawOpen()||colorOpen();
    if(ov){ closeDraw(true); closeColor(true); if($('matchView').classList.contains('open')) closeMatch(true); if($('writeView').classList.contains('open')) closeWrite(true); }
    if(deckId!==deck){ runId++; stopAll(); deckId=deck; note(''); }
    leaveHome();
    render(true); setActivityTitle(); setHdr(); requestAnimationFrame(setHdr);
  }
}
function showPicker(){
  M.gen++; clearTimeout(M.timer); hush();
  renderModes('pics');
  $('mWin').classList.remove('show'); $('mGrid').classList.add('hidden'); $('mPick').classList.remove('hidden');
  $('mTitle').textContent='Match!'; $('mBack').style.visibility='hidden';
  var box=$('mPick'); box.innerHTML='';
  MATCH_DECKS.forEach(function(md){
    var b=document.createElement('button'); if(md.wide) b.className='wide';
    if(deckById(md.id).length<2) b.disabled=true;
    b.innerHTML='<div class="pv">'+md.pv()+'</div><div>'+md.label+'</div>';
    b.addEventListener('click', function(){ ctx(); startMatch(md.id); });
    box.appendChild(b);
  });
}
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function picKey(it){ return it.glyph ? 'L:'+it.letter : it.img ? 'img:'+it.id : it.count ? 'n'+it.count : it.art ? 'art:'+it.art : it.emoji ? 'emo:'+it.emoji : 'w:'+it.word; }
function startMatch(id){
  M.deck=id; M.gen++; clearTimeout(M.timer); hush();
  var mode=modeOf(id), seen={}, pool=[];
  shuffle(matchItems(id).slice()).forEach(function(it){ var k=picKey(it); if(!seen[k]){ seen[k]=1; pool.push(it); } });
  var n=Math.max(1,Math.min(6, Math.max(2,+settings.pairs||3), pool.length));
  var picked=pool.slice(0,n), cards=[];
  picked.forEach(function(it,idx){
    if(mode==='letters'){ cards.push({pair:idx,item:it,kind:'glyph'}); cards.push({pair:idx,item:it,kind:'glyph'}); return; }
    cards.push({pair:idx, item:it, kind:'pic'});
    cards.push({pair:idx, item:it, kind: (mode==='pics' && settings.matchMode==='letter') ? 'label' : 'pic'});
  });
  M.cards=shuffle(cards); M.open=[]; M.lock=false; M.matched=0; M.pairs=n;
  renderModes(mode);
  var md=MATCH_DECKS.filter(function(x){return x.id===id;})[0];
  $('mTitle').textContent= mode==='letters' ? 'Letters' : mode==='animals' ? 'Animals' : (md?md.label:'Match!');
  $('mBack').style.visibility='visible';
  $('mPick').classList.add('hidden'); $('mWin').classList.remove('show');
  var grid=$('mGrid'); grid.classList.remove('hidden'); grid.innerHTML='';
  M.cards.forEach(function(c,i){
    var b=document.createElement('button'); b.className='mcard'; b.setAttribute('aria-label','card '+(i+1));
    var face;
    if(c.kind==='glyph'){
      face='<div class="art"><span class="glyph letterglyph" style="font-size:4.4em;color:'+LETTER_COLORS[c.pair%LETTER_COLORS.length]+'">'+esc(c.item.letter)+'</span></div>';
    } else if(c.kind==='label'){
      var gl = (id==='my') ? c.item.word : c.item.letter;
      face='<div class="art"><span class="glyph" style="font-size:'+(Array.from(gl).length>2?'1.7em':'3.6em')+'">'+esc(gl)+'</span></div>';
    } else {
      face='<div class="art">'+pictureHTML(c.item, true)+'</div><div class="cap">'+esc(c.item.word)+'</div>';
    }
    b.innerHTML='<div class="inner"><div class="backside">'+ART_BACK+'</div><div class="face">'+face+'</div></div>';
    b.addEventListener('click', function(){ flip(i); });
    c.el=b; grid.appendChild(b);
  });
  layoutGrid();
  warm(picked, true); warmPhrases();
}
function layoutGrid(){
  var grid=$('mGrid'), body=$('mBody'); if(grid.classList.contains('hidden') || !M.cards.length) return;
  var n=M.cards.length, W=body.clientWidth-24, H=body.clientHeight-24, gap=12, best=null;
  for(var cols=1; cols<=n; cols++){
    var rows=Math.ceil(n/cols), w=(W-gap*(cols-1))/cols, h=(H-gap*(rows-1))/rows;
    var cw=Math.min(w, h*0.8);
    if(!best || cw>best.cw+0.5) best={cols:cols, cw:cw};
  }
  var cw=Math.floor(Math.max(60, Math.min(best.cw, 230))), ch=Math.floor(cw/0.8);
  grid.style.gridTemplateColumns='repeat('+best.cols+','+cw+'px)';
  M.cards.forEach(function(c){ c.el.style.width=cw+'px'; c.el.style.height=ch+'px'; c.el.style.fontSize=Math.max(12,Math.floor(cw/8))+'px'; });
}
window.addEventListener('resize', layoutGrid);
function sparkleAt(elm){
  var r=elm.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  for(var k=0;k<8;k++){
    var s=document.createElement('div'); s.className='sparkle'; s.innerHTML=ICONS.star;
    var a=k*Math.PI/4, d=70+Math.random()*30;
    s.style.left=(cx-17)+'px'; s.style.top=(cy-17)+'px'; s.style.setProperty('--dx',Math.cos(a)*d+'px'); s.style.setProperty('--dy',Math.sin(a)*d+'px');
    document.body.appendChild(s); setTimeout(function(nd){return function(){nd.remove();};}(s), 1000);
  }
}
function flip(i){
  var c=M.cards[i];
  if(!c || M.lock || c.up || c.done) return;
  ctx(); softPop();
  c.up=true; c.el.classList.add('up'); M.open.push(c);
  var spoken=say(c.item, true);
  if(M.open.length<2) return;
  var a=M.open[0], z=M.open[1], gen=M.gen; M.open=[]; M.lock=true;
  if(a.pair===z.pair) M.timer=setTimeout(function(){ if(gen===M.gen) matchFound(a,z); }, 650);
  else wrongPair(a, z, spoken, gen);
}
// Pair found: swoosh + sparkles, and both cards spin away and vanish
function matchFound(a,z){
  a.done=z.done=true;
  swoosh(); sparkleAt(a.el); sparkleAt(z.el);
  a.el.classList.add('done','gone'); z.el.classList.add('done','gone');
  M.matched++;
  if(M.matched===M.pairs){ var gen=M.gen; M.timer=setTimeout(function(){ if(gen===M.gen) win(); }, 900); }
  else M.lock=false;
}
// Wrong pair: let the child see both cards and hear the word, then a gentle sing-song "No, no, no!" and flip them back
function wrongPair(a, z, spoken, gen){
  Promise.race([Promise.all([spoken, wait(700)]), wait(4000)]).then(function(){
    if(gen!==M.gen) return;
    a.el.classList.add('nope'); z.el.classList.add('nope');
    return Promise.race([sayPhrase('nono'), wait(3500)]);
  }).then(function(){
    if(gen!==M.gen) return;
    M.timer=setTimeout(function(){
      if(gen!==M.gen) return;
      a.up=z.up=false; a.el.classList.remove('up','nope'); z.el.classList.remove('up','nope'); M.lock=false;
    }, 250);
  });
}
// Board cleared: fanfare + cheer, confetti (CSS bits + original drawn stars/hearts), big "You Did It!!", spoken "You did it!", Play again
function win(){
  var ja = (M.deck==='ja'||M.deck==='numja'), gen=M.gen;
  $('wText').textContent = 'You Did It!!';
  $('wSub').textContent = ja ? 'やったね！' : '';
  var w=$('mWin'); w.classList.remove('show'); void w.offsetWidth; w.classList.add('show');
  fanfare(); confetti(80, true);
  M.timer=setTimeout(function(){ if(gen===M.gen) sayPhrase('yay'); }, 1300);
}
document.querySelectorAll('.tab[data-view]').forEach(function(b){ b.addEventListener('click', function(){ ctx(); var v=b.dataset.view; if(v==='draw'){ if(!drawOpen()) openDraw(); } else if(v==='color'){ if(!colorOpen()) openColor(); } else if(v==='match'){ if(!$('matchView').classList.contains('open')) openMatch(); } else if(v==='write'){ if(!$('writeView').classList.contains('open')) openWrite(); } }); });
$('mHome').addEventListener('click', function(){ ctx(); goHome(); });
$('mBack').addEventListener('click', showPicker);
$('wAgain').addEventListener('click', function(){ ctx(); startMatch(M.deck); });
$('wOther').addEventListener('click', showPicker);

/* ======================= EVENTS ======================= */
// v5: no play button — touching the card (anywhere) says it and then listens
el.card.addEventListener('click', function(){ ctx(); el.card.classList.remove('tapped'); void el.card.offsetWidth; el.card.classList.add('tapped'); playRound(); });
el.card.addEventListener('animationend', function(e){ if(e.animationName==='tapb') el.card.classList.remove('tapped'); });
$('nextBtn').addEventListener('click', function(){ go(1); });
$('prevBtn').addEventListener('click', function(){ go(-1); });
$('goodBtn').addEventListener('click', function(){ if(deck().length){ ctx(); celebrate(); } });
$('dAgain').addEventListener('click', function(){ ctx(); closeDone(); runId++; stopAll(); pos[curKey()]=0; render(true); var r=runId; setTimeout(function(){ if(r===runId && !overlayOpen() && !atHome()) playRound(); }, 450); });
$('dClose').addEventListener('click', function(){ closeDone(); runId++; stopAll(); setStatus('', ''); });
document.querySelectorAll('.tab[data-deck]').forEach(function(b){ b.addEventListener('click', function(){
  if(atHome()){ openActivity(b); return; }
  var ov=$('matchView').classList.contains('open')||$('writeView').classList.contains('open')||drawOpen()||colorOpen();
  if(ov){ closeDraw(true); closeColor(true); if($('matchView').classList.contains('open')) closeMatch(true); if($('writeView').classList.contains('open')) closeWrite(true); }
  if(deckId===b.dataset.deck){ if(ov) render(true); return; } runId++; stopAll(); deckId=b.dataset.deck; note(''); render(true);
  setActivityTitle();
});});
document.querySelectorAll('#homeGrid .htile').forEach(function(b){ b.addEventListener('click', function(){ openActivity(b); }); });
document.querySelectorAll('#numToggle button').forEach(function(b){ b.addEventListener('click', function(){
  if(numLang===b.dataset.nl) return; runId++; stopAll(); numLang=b.dataset.nl; render(true);
});});
document.addEventListener('dblclick', function(e){ e.preventDefault(); }, {passive:false});
document.addEventListener('gesturestart', function(e){ e.preventDefault(); }, {passive:false});
var lastTouch=0; document.addEventListener('touchend', function(e){ var t=Date.now(); if(t-lastTouch<300 && !e.target.closest('input,select,textarea')) e.preventDefault(); lastTouch=t; }, {passive:false});
document.addEventListener('contextmenu', function(e){ if(!e.target.closest('.modal')) e.preventDefault(); });
document.addEventListener('keydown', function(e){ if(overlayOpen()||atHome()) return;
  if(e.key===' '||e.key==='Enter'){ e.preventDefault(); playRound(); } else if(e.key==='ArrowRight') go(1); else if(e.key==='ArrowLeft') go(-1); });

/* ---------- parent gate: press & hold 3 s ---------- */
var gear=$('gear'), holdT=null;
function holdStart(e){ e.preventDefault(); gear.classList.add('holding'); holdT=setTimeout(function(){ gear.classList.remove('holding'); holdT=null; openParent(); }, 3000); }
function holdEnd(){ if(holdT){ clearTimeout(holdT); holdT=null; } if(gear.classList.contains('holding')){ gear.classList.remove('holding'); var h=$('gateHint'); h.classList.add('show'); setTimeout(function(){h.classList.remove('show');},2000);} }
gear.addEventListener('pointerdown', holdStart);
['pointerup','pointerleave','pointercancel'].forEach(function(ev){ gear.addEventListener(ev, holdEnd); });
gear.addEventListener('click', function(e){ e.preventDefault(); });

/* Home: hold 3 s to leave an activity. A quick tap only nudges. */
(function(){
  var b=$('homeBtn'); if(!b) return;
  var t=null, start=0, raf=0;
  function hint(){ var h=$('homeHint'); if(!h) return; h.classList.add('show'); clearTimeout(h._t); h._t=setTimeout(function(){ h.classList.remove('show'); },1800); }
  function stop(done){
    clearTimeout(t); cancelAnimationFrame(raf); t=null;
    b.classList.remove('holding'); b.style.setProperty('--p',0);
    if(!done && performance.now()-start<3000){
      b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
      hint();
    }
  }
  function tick(){ var p=Math.min(1,(performance.now()-start)/3000); b.style.setProperty('--p',p); if(p<1) raf=requestAnimationFrame(tick); }
  function down(e){
    if(e.pointerType==='mouse' && e.button!==0) return;
    e.preventDefault();
    if(atHome()) return;
    start=performance.now(); b.classList.add('holding'); tick();
    t=setTimeout(function(){ t=null; stop(true); goHome(); }, 3000);
  }
  b.addEventListener('pointerdown', down);
  b.addEventListener('touchstart', function(e){ e.preventDefault(); }, {passive:false});
  b.addEventListener('touchmove', function(e){ e.preventDefault(); }, {passive:false});
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ b.addEventListener(ev, function(){ if(t) stop(false); }); });
  b.addEventListener('click', function(e){ e.preventDefault(); });
  b.addEventListener('contextmenu', function(e){ e.preventDefault(); });
})();
function openParent(pane){ runId++; stopAll(); $('modal').classList.add('open'); showPane(pane||'words'); renderList(); renderVoiceStatus(); }
function closeParent(){ $('modal').classList.remove('open'); if(!atHome()) render(true); }
$('closeModal').addEventListener('click', closeParent);
function showPane(p){ document.querySelectorAll('.stab').forEach(function(b){b.classList.toggle('on',b.dataset.pane===p);}); $('pane-words').classList.toggle('hidden',p!=='words'); $('pane-voice').classList.toggle('hidden',p!=='voice'); }
document.querySelectorAll('.stab').forEach(function(b){ b.addEventListener('click', function(){ showPane(b.dataset.pane); }); });

/* ---------- custom words ---------- */
var pendingImg=null;
Object.keys(ART).sort().forEach(function(k){ var o=document.createElement('option'); o.value=k; o.textContent=ART_LABELS[k]||k; $('fArt').appendChild(o); });
function updatePreview(){
  var pv=$('preview');
  if(pendingImg){ pv.innerHTML=''; var p=new Image(); p.src=pendingImg; pv.appendChild(p); }
  else if($('fArt').value){ pv.innerHTML='<span style="display:inline-block;width:80px;height:80px">'+ART[$('fArt').value]+'</span>'; }
  else pv.textContent=$('fEmoji').value;
}
$('fImg').addEventListener('change', function(){
  var f=this.files&&this.files[0]; pendingImg=null; updatePreview();
  if(!f) return;
  var fr=new FileReader();
  fr.onload=function(){ var im=new Image(); im.onload=function(){
      var max=480, s=Math.min(1,max/Math.max(im.width,im.height)), cv=document.createElement('canvas');
      cv.width=Math.round(im.width*s); cv.height=Math.round(im.height*s);
      cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
      pendingImg=cv.toDataURL('image/jpeg',0.82); updatePreview();
    }; im.src=fr.result; };
  fr.readAsDataURL(f);
});
$('fEmoji').addEventListener('input', updatePreview);
$('fArt').addEventListener('change', updatePreview);
$('addForm').addEventListener('submit', function(e){
  e.preventDefault();
  var w=$('fWord').value.trim(); if(!w){ $('fWord').focus(); return; }
  var item={ id:Date.now().toString(36)+Math.random().toString(36).slice(2,6), word:w, lang:$('fLang').value,
    emoji:$('fEmoji').value.trim(), img:pendingImg, art:$('fArt').value||null, letter:$('fLetter').value.trim(),
    alts:$('fAlt').value.split(/[,、，]/).map(function(s){return s.trim();}).filter(Boolean) };
  var next=custom.concat([item]);
  if(!LS.set('custom',next)) return;
  custom=next; this.reset(); pendingImg=null; updatePreview(); renderList();
  if(deckId==='my'){ pos.my=custom.length-1; }
});
function renderList(){
  var ul=$('wlist'); ul.innerHTML=''; $('myCount').textContent=custom.length; $('emptyMsg').classList.toggle('hidden',custom.length>0);
  myDeck().forEach(function(c){
    var li=document.createElement('li');
    var p=document.createElement('div'); p.className='wpic'; p.innerHTML=pictureHTML(c);
    var t=document.createElement('div'); t.className='wtxt'; t.textContent=c.word;
    var sm=document.createElement('small'); sm.textContent=(c.lang==='ja'?'日本語':'English')+(c.letter?' · '+c.letter:'')+(c.alts&&c.alts.length?' · also: '+c.alts.join(', '):''); t.appendChild(sm);
    var s=document.createElement('button'); s.className='say'; s.innerHTML=icon('speaker'); s.title='Play';
    s.onclick=function(){ ctx(); say({lang:c.lang,word:c.word,letter:'',alts:[]}); };
    var d=document.createElement('button'); d.className='del'; d.textContent='Delete';
    d.onclick=function(){ if(!confirm('Delete “'+c.word+'”?')) return; custom=custom.filter(function(x){return x.id!==c.id;}); LS.set('custom',custom); renderList(); };
    li.appendChild(p); li.appendChild(t); li.appendChild(s); li.appendChild(d); ul.appendChild(li);
  });
}

/* ---------- settings ---------- */
var sNeural=$('sNeural');
NeuralTTS.VOICES.forEach(function(v){ var o=document.createElement('option'); o.value=v.key; o.textContent=v.label; sNeural.appendChild(o); });
$('sVoiceMode').value=settings.voiceMode; sNeural.value=settings.neuralVoice; $('sListen').checked=settings.listen; $('sSayLetter').checked=settings.sayLetter;
$('sPairs').value=String(settings.pairs); $('sMatchMode').value=settings.matchMode; $('sLetterSet').value=settings.letterSet||'';
$('sVoiceMode').addEventListener('change', function(){ settings.voiceMode=this.value; saveSettings(); loadNeural(); renderVoiceStatus(); });
sNeural.addEventListener('change', function(){ settings.neuralVoice=this.value; saveSettings(); neural.state='idle'; loadNeural(); });
$('sListen').addEventListener('change', function(){ settings.listen=this.checked; saveSettings(); });
$('sChildName').value=childName(); $('sAutoNext').checked=settings.autoNext!==false; $('sAnySpeech').checked=!!settings.anySpeech; $('sMicMeter').checked=!!settings.micMeter;
$('sChildName').addEventListener('change', function(){ settings.childName=this.value.trim().slice(0,30); saveSettings(); warmPhrases(); });
$('sAutoNext').addEventListener('change', function(){ settings.autoNext=this.checked; saveSettings(); });
$('sAnySpeech').addEventListener('change', function(){ settings.anySpeech=this.checked; saveSettings(); });
$('sMicMeter').addEventListener('change', function(){ settings.micMeter=this.checked; saveSettings(); });
$('sSayLetter').addEventListener('change', function(){ settings.sayLetter=this.checked; saveSettings(); });
$('sPairs').addEventListener('change', function(){ settings.pairs=+this.value; saveSettings(); });
$('sMatchMode').addEventListener('change', function(){ settings.matchMode=this.value; saveSettings(); });
$('sLetterSet').addEventListener('change', function(){ settings.letterSet=this.value.trim(); saveSettings(); });
$('testEn').addEventListener('click', function(){ ctx(); sayText('Hi '+(childName()||'there')+'! Shall we learn some letters?','en'); });
$('testJa').addEventListener('click', function(){ ctx(); sayText('おはよう。 いっしょに あいうえおを いおう。','ja'); });
var rvT=0; function renderVoiceStatusThrottled(){ var t=Date.now(); if(t-rvT>250){ rvT=t; renderVoiceStatus(); } }
function renderVoiceStatus(){
  var ns=$('neuralStat'), ds=$('deviceStat'); if(!ns) return;
  var label=(NeuralTTS.VOICES.filter(function(v){return v.key===settings.neuralVoice;})[0]||{}).label||settings.neuralVoice;
  if(settings.voiceMode!=='neural') ns.textContent='Neural voice: off (using device voice for English).';
  else if(!NeuralTTS.supported()) ns.textContent='Neural voice unavailable here (open via http://localhost or https, not file://). Using device voice.';
  else if(neural.state==='loading') ns.textContent='Neural voice: loading '+label+'… '+neural.pct+'%';
  else if(neural.state==='ready') ns.textContent='Neural voice: ready — '+label;
  else if(neural.state==='failed') ns.textContent='Neural voice failed to load ('+neural.err+'). Falling back to device voice.';
  else ns.textContent='Neural voice: not loaded yet.';
  function d(v){ return v ? v.name+' ('+v.lang+', '+v._gender+(v._gender==='female'?' — no male voice installed':'')+')' : 'none found'; }
  ds.innerHTML=''; ds.appendChild(document.createTextNode('Device English fallback: '+d(chosen.en))); ds.appendChild(document.createElement('br'));
  ds.appendChild(document.createTextNode('Device Japanese: '+d(chosen.ja)));
  if(!synth) ds.textContent='This browser has no speechSynthesis.';
}

/* ======================= v5: WRITE (stroke-order tracing) ======================= */
// Latin strokes: original data (latin-strokes.js). Hiragana strokes: KanjiVG, CC BY-SA 3.0 (kana-strokes.js).
var SVGNS='http://www.w3.org/2000/svg';
var WR_COLORS=['#ff4f8b','#4fb3ff','#2ec27e','#ff9f1c','#a970ff','#ff7a59'];
var W={script:'upper', pos:{upper:0,lower:0,kana:0}, strokes:[], idx:0, demo:null, trace:null, gen:0, timer:null, done:false, fails:0, layers:null};
try{ var wsv=localStorage.getItem('tw.wscript'); if(wsv==='upper'||wsv==='lower'||wsv==='kana') W.script=wsv;
     var wp=JSON.parse(localStorage.getItem('tw.wpos')||'null'); if(wp) Object.keys(W.pos).forEach(function(k){ if(typeof wp[k]==='number') W.pos[k]=wp[k]; }); }catch(e){}
function wSave(){ try{ localStorage.setItem('tw.wscript',W.script); localStorage.setItem('tw.wpos',JSON.stringify(W.pos)); }catch(e){} }
function wList(s){ s=s||W.script; return s==='kana' ? Object.keys(KANA_STROKES.glyphs) : Object.keys(LATIN_STROKES[s]); }
function wChar(){ var l=wList(), p=W.pos[W.script]; p=((p%l.length)+l.length)%l.length; W.pos[W.script]=p; return l[p]; }
function wPaths(ch){ return W.script==='kana' ? KANA_STROKES.glyphs[ch] : LATIN_STROKES[W.script][ch]; }
function sv(tag, attrs, parent){ var e=document.createElementNS(SVGNS,tag); for(var a in attrs) e.setAttribute(a,attrs[a]); if(parent) parent.appendChild(e); return e; }
function wDist(a,b){ var dx=a.x-b.x, dy=a.y-b.y; return Math.sqrt(dx*dx+dy*dy); }
function wSample(d){
  var p=sv('path',{d:d}, W.layers.measure), len=p.getTotalLength(), n=Math.max(2,Math.ceil(len/1.5)), pts=[];
  for(var i=0;i<=n;i++){ var q=p.getPointAtLength(len*i/n); pts.push({x:q.x,y:q.y}); }
  p.remove(); return {d:d, len:len, pts:pts};
}
function wPtAt(s, L){ var i=Math.max(0,Math.min(s.pts.length-1, Math.round(L/s.len*(s.pts.length-1)))); return s.pts[i]; }
function wLayout(){
  var st=$('wStage'); if(!st || !$('writeView').classList.contains('open')) return;
  var r=st.getBoundingClientRect(), sz=Math.max(120, Math.floor(Math.min(r.width, r.height)));
  var svg=$('wSvg'); svg.style.width=sz+'px'; svg.style.height=sz+'px';
}
function wRender(noDemo){
  W.gen++; clearTimeout(W.timer); wStopDemo(); W.trace=null; W.done=false; W.idx=0; W.fails=0;
  $('wGreat').classList.remove('show');
  var ch=wChar(), svg=$('wSvg'); svg.innerHTML='';
  var Ls={}; ['lines','ghost','marks','ink','demo','live','measure'].forEach(function(k){ Ls[k]=sv('g',{'class':'w-'+k},svg); });
  Ls.measure.setAttribute('opacity','0'); W.layers=Ls;
  // guide lines (writing lines for letters, a dashed cross grid for kana)
  if(W.script==='kana'){
    sv('rect',{x:4,y:4,width:101,height:101,rx:8,'class':'wl-box'},Ls.lines);
    sv('path',{d:'M54.5 6V103M6 54.5H103','class':'wl-dash'},Ls.lines);
  } else {
    var gl=LATIN_STROKES.lines;
    sv('path',{d:'M4 '+gl.top+'H105','class':'wl-solid'},Ls.lines);
    sv('path',{d:'M4 '+gl.mid+'H105','class':'wl-dash'},Ls.lines);
    sv('path',{d:'M4 '+gl.base+'H105','class':'wl-base'},Ls.lines);
    if(W.script==='lower') sv('path',{d:'M4 '+gl.desc+'H105','class':'wl-dash faint'},Ls.lines);
  }
  W.strokes=wPaths(ch).map(wSample);
  W.strokes.forEach(function(s){ sv('path',{d:s.d,'class':'w-ghostpath'},Ls.ghost); });
  // numbered start badges + direction arrows
  var badges=[];
  W.strokes.forEach(function(s,i){
    var g=sv('g',{'class':'w-mark','data-i':i},Ls.marks), p0=s.pts[0], col=WR_COLORS[i%WR_COLORS.length];
    var a=s.pts[Math.min(s.pts.length-1, 3)], t={x:a.x-p0.x, y:a.y-p0.y}, tl=Math.sqrt(t.x*t.x+t.y*t.y)||1; t.x/=tl; t.y/=tl;
    if(s.len>=6){
      var L=Math.min(22, s.len*0.5), q=wPtAt(s,L), q0=wPtAt(s,Math.max(0,L-4)), dx=q.x-q0.x, dy=q.y-q0.y, dl=Math.sqrt(dx*dx+dy*dy)||1; dx/=dl; dy/=dl;
      var tip={x:q.x+dx*3, y:q.y+dy*3}, b1={x:q.x-dx*2.5-dy*3.2, y:q.y-dy*2.5+dx*3.2}, b2={x:q.x-dx*2.5+dy*3.2, y:q.y-dy*2.5-dx*3.2};
      var trail=''; for(var k=6;k<=L;k+=1.5){ var pp=wPtAt(s,k); trail+=(trail?'L':'M')+pp.x.toFixed(1)+' '+pp.y.toFixed(1); }
      if(trail) sv('path',{d:trail,'class':'w-arrowline',stroke:col},g);
      sv('path',{d:'M'+tip.x.toFixed(1)+' '+tip.y.toFixed(1)+'L'+b1.x.toFixed(1)+' '+b1.y.toFixed(1)+'L'+b2.x.toFixed(1)+' '+b2.y.toFixed(1)+'Z','class':'w-arrow',fill:col},g);
    }
    var bp={x:p0.x-t.x*8, y:p0.y-t.y*8};
    for(var tries=0; tries<6 && badges.some(function(b){ return wDist(b,bp)<9; }); tries++){ var ang=(tries+1)*0.9; bp={x:p0.x+Math.cos(ang+Math.atan2(-t.y,-t.x))*9, y:p0.y+Math.sin(ang+Math.atan2(-t.y,-t.x))*9}; }
    bp.x=Math.max(5,Math.min(104,bp.x)); bp.y=Math.max(5,Math.min(104,bp.y)); badges.push(bp);
    sv('circle',{cx:p0.x,cy:p0.y,r:3.6,'class':'w-start',fill:col},g);
    sv('circle',{cx:bp.x,cy:bp.y,r:4.6,'class':'w-badge',stroke:col},g);
    var tx=sv('text',{x:bp.x,y:bp.y+2.1,'class':'w-num',fill:col},g); tx.textContent=String(i+1);
  });
  wMarks();
  $('wCount').textContent=(W.pos[W.script]+1)+' / '+wList().length;
  document.querySelectorAll('#wScripts button').forEach(function(b){ b.classList.toggle('on', b.dataset.ws===W.script); });
  wSave();
  if(!noDemo){ var g=W.gen; W.timer=setTimeout(function(){ if(g!==W.gen) return; wSayChar(); wDemo(); }, 350); }
}
function wMarks(){
  document.querySelectorAll('#wSvg .w-mark').forEach(function(m){ var i=+m.getAttribute('data-i');
    m.classList.toggle('done', i<W.idx); m.classList.toggle('cur', i===W.idx && !W.done); });
}
function wPulse(){ var m=document.querySelector('#wSvg .w-mark.cur'); if(!m) return; m.classList.remove('pulse'); void m.getBoundingClientRect(); m.classList.add('pulse'); }
function wSayChar(){ var ch=wChar(); return W.script==='kana' ? sayText(ch+'。','ja') : sayText(ch.toUpperCase()+'.','en'); }
// Demo: animate strokes in order (all, or only stroke `only`), with a little race car following the path.
// The car is drawn around its own centre, nose pointing +x, and is rotated to the direction of travel.
function wMakeCar(parent){
  var g=sv('g',{'class':'w-pen w-car','aria-hidden':'true'}, parent);
  // spoiler
  sv('path',{d:'M-6.6 -2.2 h1.5 v-1.6 h1.3 v2.6 h-2.8 z',fill:'#ffd21f',stroke:'#3b2b5a','stroke-width':'0.45','stroke-linejoin':'round'},g);
  // body, nose to the right
  sv('path',{d:'M-5.8 0.8 C -6.0 -1.6 -4.2 -2.6 -2.2 -2.5 L 0.6 -2.7 C 2.0 -4.2 4.2 -3.6 5.4 -2.0 L 6.6 -0.6 C 7.1 0.2 6.6 1.3 5.4 1.4 L -4.6 1.5 C -5.6 1.4 -5.9 1.2 -5.8 0.8 Z',
    fill:'#ff3d4f',stroke:'#3b2b5a','stroke-width':'0.55','stroke-linejoin':'round'},g);
  // yellow racing stripe
  sv('path',{d:'M-5.2 0.15 H 6.1',fill:'none',stroke:'#ffd84d','stroke-width':'0.85','stroke-linecap':'round'},g);
  // cockpit / windshield
  sv('path',{d:'M0.4 -2.35 L 2.3 -3.55 C 3.4 -3.7 4.3 -3.0 4.5 -2.15 L 3.3 -1.35 L 0.7 -1.35 Z',
    fill:'#bfe8ff',stroke:'#3b2b5a','stroke-width':'0.4','stroke-linejoin':'round'},g);
  // number 1 on the door
  var num=sv('text',{x:'-1.7',y:'0.55','text-anchor':'middle',fill:'#fff','font-size':'3.1','font-weight':'900','font-family':'system-ui,sans-serif'},g);
  num.textContent='1';
  // wheels
  [[-3.15,1.85],[3.35,1.85]].forEach(function(w){
    sv('circle',{cx:w[0],cy:w[1],r:1.65,fill:'#2a2140',stroke:'#3b2b5a','stroke-width':'0.35'},g);
    sv('circle',{cx:w[0],cy:w[1],r:0.7,fill:'#fff4c8',stroke:'#3b2b5a','stroke-width':'0.25'},g);
  });
  // headlight
  sv('circle',{cx:6.15,cy:-0.15,r:0.55,fill:'#fff7c2',stroke:'#3b2b5a','stroke-width':'0.25'},g);
  return g;
}
function wCarHeading(s, L){
  var ahead=wPtAt(s, Math.min(s.len, L+2.6)), behind=wPtAt(s, Math.max(0, L-2.6));
  var dx=ahead.x-behind.x, dy=ahead.y-behind.y;
  if(dx*dx+dy*dy < 0.04) return 0;
  return Math.atan2(dy, dx)*180/Math.PI;
}
function wPlaceCar(car, s, L){
  var q=wPtAt(s, L), ang=wCarHeading(s, L);
  car.setAttribute('transform', 'translate('+q.x.toFixed(2)+' '+q.y.toFixed(2)+') rotate('+ang.toFixed(1)+')');
  car.setAttribute('data-ang', ang.toFixed(1));
}
function wDemo(only){
  wStopDemo(); var g=W.gen, list=W.strokes.map(function(s,i){return i;}).filter(function(i){ return only==null ? i>=W.idx : i===only; });
  var D={cancel:false, raf:0, els:[]}; W.demo=D; $('writeView').classList.add('demoing');
  var pen=wMakeCar(W.layers.demo); D.els.push(pen);
  var k=0;
  function next(){
    if(D.cancel || g!==W.gen) return;
    if(k>=list.length){ setTimeout(function(){ if(W.demo===D) wStopDemo(true); }, 450); return; }
    var i=list[k++], s=W.strokes[i], col=WR_COLORS[i%WR_COLORS.length];
    var p=sv('path',{d:s.d,'class':'w-demopath',stroke:col,'stroke-dasharray':s.len.toFixed(1)+' 999','stroke-dashoffset':s.len.toFixed(1)},W.layers.demo); D.els.push(p);
    W.layers.demo.appendChild(pen);
    var dur=380+s.len*10, t0=performance.now();
    (function step(now){
      if(D.cancel) return;
      var f=Math.min(1,(now-t0)/dur), e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2, L=s.len*e;
      p.setAttribute('stroke-dashoffset',(s.len-L).toFixed(2)); wPlaceCar(pen, s, L);
      if(f<1) D.raf=requestAnimationFrame(step); else setTimeout(next, 260);
    })(t0);
  }
  next();
}
function wStopDemo(fade){
  var D=W.demo; if(!D) return; W.demo=null; D.cancel=true; cancelAnimationFrame(D.raf); $('writeView').classList.remove('demoing');
  if(fade){ D.els.forEach(function(e){ e.classList.add('fade'); }); setTimeout(function(){ D.els.forEach(function(e){ e.remove(); }); }, 500); }
  else D.els.forEach(function(e){ e.remove(); });
}
function wToPt(e){ var svg=$('wSvg'), m=svg.getScreenCTM(); if(!m) return null; var p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; p=p.matrixTransform(m.inverse()); return {x:p.x,y:p.y}; }
function wDown(e){
  if(W.done || W.trace || !e.isPrimary || W.idx>=W.strokes.length) return;
  e.preventDefault(); ctx();
  if(W.demo) wStopDemo();
  var p=wToPt(e); if(!p) return;
  try{ $('wSvg').setPointerCapture(e.pointerId); }catch(_){}
  var col=WR_COLORS[W.idx%WR_COLORS.length];
  W.trace={id:e.pointerId, pts:[p], el:sv('polyline',{'class':'w-livepath',stroke:col,points:p.x.toFixed(1)+','+p.y.toFixed(1)},W.layers.live)};
}
function wMove(e){
  var T_=W.trace; if(!T_ || e.pointerId!==T_.id) return; e.preventDefault();
  var evs=(e.getCoalescedEvents&&e.getCoalescedEvents().length)?e.getCoalescedEvents():[e];
  evs.forEach(function(ev){ var p=wToPt(ev); if(p && wDist(p,T_.pts[T_.pts.length-1])>0.6) T_.pts.push(p); });
  T_.el.setAttribute('points', T_.pts.map(function(p){return p.x.toFixed(1)+','+p.y.toFixed(1);}).join(' '));
}
function wUp(e){
  var T_=W.trace; if(!T_ || e.pointerId!==T_.id) return; W.trace=null;
  var s=W.strokes[W.idx], ok=wCheck(s, T_.pts);
  W.lastCheck={idx:W.idx, ok:ok, n:T_.pts.length};
  if(ok) wGood(T_); else wBad(T_);
}
// Loose, toddler-friendly check: start near the start dot, follow the path in order within a wide band, cover most of it.
function wCheck(s, tp){
  var TOL=12;
  if(s.len<6){ return tp.length>0 && wDist(tp[0], s.pts[0])<15 && tp.every(function(p){ return wDist(p,s.pts[0])<20; }); }
  if(tp.length<3) return false;
  if(wDist(tp[0], s.pts[0])>17) return false;
  // direction: the trace must head the same way as the stroke (rejects a short stroke drawn backwards)
  var sa=s.pts[0], sb=s.pts[s.pts.length-1], cx=sb.x-sa.x, cy=sb.y-sa.y, tq=tp[tp.length-1];
  if(Math.sqrt(cx*cx+cy*cy)>=8 && ((tq.x-tp[0].x)*cx+(tq.y-tp[0].y)*cy) < 0.3*(cx*cx+cy*cy)) return false;
  var tlen=0; for(var i=1;i<tp.length;i++) tlen+=wDist(tp[i],tp[i-1]);
  if(tlen < s.len*0.5) return false;
  function near(p,arr,lo,hi){ var best=1e9, bi=-1; for(var j=lo;j<=hi;j++){ var d=wDist(p,arr[j]); if(d<best){best=d;bi=j;} } return {d:best,i:bi}; }
  var n=s.pts.length, cov=0, on=0, cur=0;
  for(i=0;i<n;i++){ if(near(s.pts[i],tp,0,tp.length-1).d<TOL) cov++; }
  for(i=0;i<tp.length;i++){
    if(near(tp[i],s.pts,0,n-1).d<TOL*1.5) on++;
    var r=near(tp[i],s.pts,Math.max(0,cur-6),Math.min(n-1,cur+45)); if(r.d<TOL*1.5 && r.i>cur) cur=r.i;
  }
  W.lastScore={cov:cov/n, on:on/tp.length, prog:cur/(n-1)};
  return cov/n>=0.72 && on/tp.length>=0.75 && cur/(n-1)>=0.85;
}
function wGood(T_){
  var i=W.idx, s=W.strokes[i], col=WR_COLORS[i%WR_COLORS.length];
  T_.el.remove(); W.fails=0;
  var ink=sv('path',{d:s.d,'class':'w-ink',stroke:col,'stroke-dasharray':s.len.toFixed(1)+' 999','stroke-dashoffset':s.len.toFixed(1)},W.layers.ink);
  void ink.getBoundingClientRect(); ink.style.transition='stroke-dashoffset .28s ease-out'; ink.setAttribute('stroke-dashoffset','0');
  chime(true);
  W.idx++; if(W.idx>=W.strokes.length){ wFinish(); } else { wMarks(); wPulse(); }
}
function wBad(T_){
  var el_=T_.el; el_.classList.add('fade'); setTimeout(function(){ el_.remove(); }, 700);
  W.fails++; wPulse();
  if(W.fails>=3){ W.fails=0; var g=W.gen, i=W.idx; setTimeout(function(){ if(g===W.gen && !W.trace && W.idx===i) wDemo(i); }, 650); }
}
function wFinish(){
  W.done=true; wMarks(); var g=W.gen;
  $('wSvg').classList.remove('wdone'); void $('wSvg').getBoundingClientRect(); $('wSvg').classList.add('wdone');
  $('wGreat').classList.remove('show'); void $('wGreat').offsetWidth; $('wGreat').classList.add('show');
  chime(); confetti(60, true);
  var moved=false; function adv(){ if(moved || g!==W.gen) return; moved=true; W.pos[W.script]++; wRender(); }
  setTimeout(function(){ if(g!==W.gen) return;
    wSayChar().then(function(){ return g===W.gen ? sayPhrase('greatjob') : null; }).then(function(){ setTimeout(adv, 600); });
  }, 350);
  W.timer=setTimeout(adv, 7000);
}
function openWrite(){
  runId++; stopAll(); closeDraw(true); closeColor(true); if($('matchView').classList.contains('open')) closeMatch(true);
  leaveHome();
  $('writeView').classList.add('open'); syncTabs(); setActivityTitle(); wLayout(); wRender();
}
function closeWrite(silent){ W.gen++; clearTimeout(W.timer); wStopDemo(); W.trace=null; hush(); $('writeView').classList.remove('open'); if(!silent) render(true); else syncTabs(); }
(function(){
  var svg=$('wSvg');
  svg.addEventListener('pointerdown', wDown); svg.addEventListener('pointermove', wMove);
  svg.addEventListener('pointerup', wUp); svg.addEventListener('pointercancel', wUp);
  $('wStage').addEventListener('touchmove', function(e){ e.preventDefault(); }, {passive:false});
  $('wPrev').addEventListener('click', function(){ ctx(); hush(); W.pos[W.script]--; wRender(); });
  $('wNext').addEventListener('click', function(){ ctx(); hush(); W.pos[W.script]++; wRender(); });
  $('wClear').addEventListener('click', function(){ ctx(); wRender(true); });
  $('wDemo').addEventListener('click', function(){ ctx(); hush(); wRender(true); wSayChar(); wDemo(); });
  document.querySelectorAll('#wScripts button').forEach(function(b){ b.addEventListener('click', function(){ ctx(); hush(); W.script=b.dataset.ws; wRender(); }); });
  window.addEventListener('resize', wLayout);
})();

function allSpeech(){
  var out={}, keep=settings.sayLetter;
  function add(t,l){ out[l+'|'+String(t).trim()]={text:String(t).trim(),lang:l}; }
  function items(list){ list.forEach(function(it){ [true,false].forEach(function(sl){ settings.sayLetter=sl; [false,true].forEach(function(wo){ add(it.lang==='en'?englishText(it,wo):japaneseText(it,wo), it.lang); }); }); }); }
  ['en','ja','numen','numja'].forEach(function(id){ items(deckById(id)); });
  items(ANIMALS); items(LETTERS_AZ.split('').map(function(ch){ return {lang:'en',letter:ch,word:ch,speak:ch+'.'}; }));
  settings.sayLetter=keep;
  Object.keys(PHRASES).forEach(function(k){ var p=PHRASES[k]; add(typeof p.text==='function'?'Good job, Theo!':p.text,'en'); });
  add('Good job!','en');
  Object.keys(LATIN_STROKES.upper).forEach(function(c){ add(c.toUpperCase()+'.','en'); });
  Object.keys(KANA_STROKES.glyphs).forEach(function(c){ add(c+'。','ja'); });
  add('Hi Theo! Shall we learn some letters?','en'); add('おはよう。 いっしょに あいうえおを いおう。','ja');
  return Object.keys(out).map(function(k){ return out[k]; });
}

/* ======================= BOOT ======================= */
if(synth){ refreshVoices(); if('onvoiceschanged' in synth) synth.onvoiceschanged=refreshVoices; setTimeout(refreshVoices,800); }
render(false);
if(!SR) note('Listening needs Chrome or Edge. You can still play words and use “Good job” / “Next”.');
loadNeural();
window.TW = {allSpeech:allSpeech, clipFile:clipFile, loadClip:loadClip, matches:matches, deck:deck, deckById:deckById, EN:EN, JA:JA, NUM_EN:NUM_EN, NUM_JA:NUM_JA, settings:settings, neural:neural, chosen:chosen,
  openParent:openParent, pickVoice:pickVoice, go:go, celebrate:celebrate, openMatch:openMatch, startMatch:startMatch, showPicker:showPicker, M:M, flip:flip, pictureHTML:pictureHTML,
  ANIMALS:ANIMALS, letterPool:letterPool, matchItems:matchItems, PHRASES:PHRASES, sayPhrase:sayPhrase, swoosh:swoosh, fanfare:fanfare, win:win, MATCH_MODES:MATCH_MODES,
  deckDone:deckDone, playRound:playRound, applause:applause, hear:hear, listen:listen, pos:pos, render:render, countSVG:countSVG, childName:childName, lastHear:null,
  W:W, wRender:wRender, openWrite:openWrite, closeWrite:closeWrite, wCheck:wCheck, wList:wList, syncTabs:syncTabs,
  sayText:sayText, softPop:softPop, ctx:ctx, hush:hush, openDraw:openDraw, closeDraw:closeDraw, openColor:openColor, closeColor:closeColor, goHome:goHome, atHome:atHome, openActivity:openActivity, drawLang:function(){ return (deckId==='ja'||(deckId==='num'&&numLang==='ja'))?'ja':'en'; }};
})();
