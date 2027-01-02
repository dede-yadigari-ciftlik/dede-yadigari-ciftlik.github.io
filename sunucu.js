/* Oyunu siteye bağlayan parça: giriş, kayıt, sunucu saati, hesap */
(()=>{const A=window.AYAR||{},$=i=>document.getElementById(i),bekle=ms=>new Promise(r=>setTimeout(r,ms)),KEY='dede-ciftligi';
let ku=null;/* oturum */const say=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
/* 31 Aralık 2026: herkes baştan başladı. Cihazdaki eski çiftlik kopyası ve oturum bir kez silinir */
if(say('dede-nesil')!=='2'){const v=say(KEY)||say('dede-oturum')||say('dede-sahip');for(const k of[KEY,KEY+'-okunamayan','dede-yedek','dede-oturum','dede-sahip','dede-tasindi','dede-anahtar'])say(k,null);if(v)say('dede-yenibas','1');say('dede-nesil','2')}
const hata=()=>Object.assign(new Error('unavailable'),{code:'unavailable'});
window.ONSITE=1;
/* bakım: A.bakim açıkken oyuna yalnız sahibi girer. Özel link bir kez açılınca o cihazda hatırlanır */
{const m=/[?&]usta=([\w]+)/.exec(location.search);if(m){say('dede-usta',m[1]);history.replaceState(null,'','./')}}
const ozet=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const ustaMi=async L=>{try{const c=JSON.parse(say('dede-oturum')||'null')?.user?.id;for(const t of[say('dede-usta'),c])if(t&&(t==='acik'||L.includes(await ozet(t)))){if(t===c)say('dede-usta','acik');return true}}catch{}return false};
const ayarOku=async()=>{const r=await fetch('ayar.js?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const t=await r.text();return{bakim:/bakim:1/.test(t),usta:t.match(/[0-9a-f]{64}/g)||[]}};
function bakimAc(){const e=document.createElement('div');e.id='bakim';e.setAttribute('role','status');e.style.cssText='position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;color:#3a2313;background:#8ccf4d linear-gradient(#9fdcf5 0 46%,#a9dc6a 46% 60%,#7dc043)';
 e.innerHTML='<img src="logo.svg" alt="Dedemin Emaneti" style="box-sizing:border-box;width:min(340px,80vw,50vh);height:auto;border:5px solid #6d3e1f;border-radius:26px;box-shadow:0 5px 0 #0003"><div style="max-width:350px;padding:16px 18px;border-radius:18px;background:#fffaf0;border:3px solid #d8c69c"><h1 style="margin:0 0 6px;font-size:24px">Site bakımda</h1><p style="margin:0;font-size:17px;line-height:1.4">Köyde tamirat var, oyunu yeniliyoruz. Bitince bu sayfa kendiliğinden açılacak.</p></div>';
 document.body.append(e);setInterval(async()=>{if(document.hidden)return;try{if(!(await ayarOku()).bakim)location.replace('./?s='+Date.now())}catch{}},3e4)}
/* oyun açıkken bakım başlarsa kaydedip bakım sayfasına geçer */
setInterval(async()=>{if(document.hidden||$('bakim'))return;try{const y=await ayarOku();if(y.bakim&&!await ustaMi(y.usta)){try{window.OYUNKAYDET?.()}catch{}await bekle(1800);location.replace('./?s='+Date.now())}}catch{}},6e4);
/* arkadaş daveti: linkteki kod saklanır, yeni çiftlik kurulunca oyun okur */
{const m=/[?&]d=([0-9a-f]{8})(?![0-9a-f])/.exec(location.search);if(m){say('dede-davet',m[1]);history.replaceState(null,'','./')}if(say('dede-davet'))$('gdv').hidden=false}
const sb=A.url&&A.key?supabase.createClient(A.url,A.key,{auth:{flowType:'pkce',storageKey:'dede-oturum'}}):null;
/* saat */
async function saatKur(){const a=Date.now();try{const{data,error}=await Promise.race([sb.rpc('saat'),bekle(4000).then(()=>({error:1}))]);if(error)throw 0;const b=Date.now();window.__kay=Math.round(+data-(a+b)/2);say('dede-saat',window.__kay)}catch{window.__kay??=+say('dede-saat')||0}}
/* oyunun beklediği veri arayüzü */
const snap=(id,v)=>({id,exists:v!==undefined&&v!==null,data:()=>v,metadata:{fromCache:false}});
/* çiftlik anahtarla başka cihaza geçince buradaki hesap silinir: kayıt 23503 ile döner. Bunu söyleyip giriş ekranına döner */
let tsn=0,vardi=0,cks=0;
async function tasindi(){if(tsn||cks||!ku)return;tsn=1;window.OYUNSIL=1;const y=say(KEY);if(y)say('dede-yedek',y);say(KEY,null);say('dede-tasindi','1');await sb.auth.signOut({scope:'local'}).catch(()=>{});location.replace('./')}
const yokla=async()=>{if(tsn||!ku)return;const{error}=await sb.auth.getUser().then(r=>r,()=>({}));if(error&&(error.status===403||/user_not_found|session_not_found/.test(error.code||'')||error.name==='AuthSessionMissingError'))tasindi()};
const yaz=async(t,r)=>{const{error}=await sb.from(t).upsert(r);if(error){if(error.code==='23503')tasindi();throw hata()}if(t==='oyun')vardi=1};
const doc=p=>{const[k,id]=p.split('/');if(k==='data')return{get:oku1,set:v=>yaz('oyun',{id:ku.id,veri:v}),bak:async()=>{const{data,error}=await sb.from('oyun').select('no:veri->no,at:veri->at,cz:veri->cz').eq('id',ku.id).maybeSingle();if(error)throw hata();if(!data&&vardi)yokla();return data}};
 return{set:v=>yaz('ortak',{kol:k,id,veri:v}),get:async()=>{const{data,error}=await sb.from('ortak').select('veri').eq('kol',k).eq('id',id).maybeSingle();if(error)throw hata();return snap(id,data?.veri)}}};
/* asıl kayıt gelene kadar dener, böylece internet sonradan gelince de bağlanır */
let okP=null;const oku1=()=>okP||(okP=(async()=>{for(;;){const{data,error}=await sb.from('oyun').select('veri').eq('id',ku.id).maybeSingle().then(r=>r,()=>({error:1}));if(!error){if(data)vardi=1;return snap(ku.id,data?.veri)}await bekle(5000)}})().finally(()=>okP=null));
/* ortak bilgiler: ilk seferde hepsi, sonra yarım dakikada bir yalnız değişenler */
const din={};let son=null;
async function ilk(k){const D=din[k];son??=new Date(Date.now()+(window.__kay||0)-6e4).toISOString();for(;;){const{data,error}=await sb.from('ortak').select('id,veri,guncel').eq('kol',k).gt('guncel',new Date(Date.now()-14*864e5).toISOString()).order('guncel',{ascending:false}).limit(D.n).then(r=>r,()=>({error:1}));if(din[k]!==D)return;
  if(!error){for(const r of data)D.m.set(r.id,r.veri);D.v=1;return ver(D)}D.e?.(hata());await bekle(8000)}}
const ver=D=>D.cb({docs:[...D.m].map(([i,v])=>snap(i,v)),metadata:{fromCache:false}});
let sonY=0;async function yeni(){if(document.hidden||!son||!ku||Date.now()-sonY<3000)return;sonY=Date.now();const{data,error}=await sb.from('ortak').select('kol,id,veri,guncel').in('kol',Object.keys(din)).gt('guncel',son).order('guncel').limit(500).then(r=>r,()=>({error:1}));if(error||!data?.length)return;const t=new Set;for(const r of data){son=r.guncel;const D=din[r.kol];if(D?.v){D.m.set(r.id,r.veri);t.add(D)}}t.forEach(ver)}
window.OYUNTAZE=()=>yeni();
window.KMP=Object.fromEntries(['durum','al'].map(k=>[k,async()=>{const{data,error}=await sb.rpc('kampanya_'+k);if(error)throw hata();return data}]));
/* yarış: sonuç, puan ve ödül sunucuda (sema6.sql) */
window.KOSU=Object.fromEntries([['durum','kosu_durum'],['kayit','kosu_kayit','no'],['odul','kosu_odul','anahtar']].map(([k,f,p])=>[k,async v=>{const{data,error}=await sb.rpc(f,p?{[p]:v}:undefined);if(error)throw Object.assign(hata(),{code:error.code});return data}]));
window.KOSU.gir=async(no,bedel)=>{const{data,error}=await sb.rpc('kosu_gir',{no,bedel});if(error)throw Object.assign(hata(),{code:error.code});return data};/* hediye, takas, borç, ilan kararı ve kahvede arkadaşla tavla (sema10.sql) */
const rpc=async(f,p)=>{const{data,error}=await sb.rpc(f,p).then(r=>r,()=>({error:1}));if(error)throw Object.assign(hata(),{code:error.code});return data};
window.KARAR={ver:(kimden,teklif,sonuc,anahtar)=>rpc('karar_ver',{kimden,teklif,sonuc,anahtar}),bak:()=>rpc('karar_bak')};
window.TAVLA={kur:(altin,davet)=>rpc('tavla_kur',{altin,davet:davet||null}),katil:masa=>rpc('tavla_katil',{masa}),durum:masa=>rpc('tavla_durum',{masa}),hamle:(masa,no,yap,adim=[])=>rpc('tavla_hamle',{masa,no,yap,adim}),salon:()=>rpc('tavla_salon')};
const col=k=>({limit:n=>({onSnapshot(cb,e){const D=din[k]={n,cb,e,m:new Map,v:0};ilk(k);return()=>{if(din[k]===D)delete din[k]}}})});
/* köylü yorumları */
const YOE=['Ekinler biraz susuz kalmış, benden söylemesi.','Fotoğraf eğri, ufuk çizgisi kaymış evladım.','Deden olsa şu köşeyi bir düzeltirdi.','Güzel de, çitin boyası nerede?','Ben olsam arayı bu kadar sık ekmezdim.','Bu saatte fotoğraf mı çekilir, iş bekler.','Komşunun tarlası daha dik duruyor, darılma.','Şu otları da yolsaydın tam olurdu.','Eh, fena değil. Daha iyisini de gördük.'],
 YOR=['Maşallah, deden görse gözleri dolardı.','Bu manzaraya karşı bir çay içilir.','Eline sağlık, köyün yüzü güldü.','Ben böyle bakımlı çiftlik görmedim.','Fotoğraf güzel de bana düşen pay nerede?','Çerçeveletip kahveye asalım bunu.','Komşu, sırrını bize de söyle.','Bereketi bol olsun, nazar değmesin.','Yarın uğrarım, sofrayı kur.','Bizim oğlana göstereceğim, örnek alsın.','Şuraya bak, kartpostal gibi olmuş.','Emek verince böyle oluyor işte.'];
const sec=(l,n)=>[...l].sort(()=>Math.random()-.5).slice(0,n);
const smp={json:async p=>{await bekle(900);const k=sec((/Köylüler: (.*)/.exec(p)?.[1]||'Muhtar Rıza').split(', '),3),y=sec([...sec(YOR,1),...sec(YOE,1),...sec([...YOR,...YOE],6)].filter((v,i,l)=>l.indexOf(v)===i).slice(0,3),3);return k.map((a,i)=>({k:a,y:y[i]}))}};
/* bağlantısız açılışta oturum yenilenene kadar sunucuya hiçbir şey sorulmaz */
let hazir=null;
window.claude={use:async n=>{if(n==='sample')return smp;await hazir;return!sb||!ku?null:n==='db'?{doc,collection:col}:n==='user'?{id:async()=>ku.id}:null}};

/* giriş */
const mesaj=t=>{$('gmes').textContent=t||''};let basla=0;
async function ac(){if(basla)return;basla=1;$('giris').hidden=true;if(sb){const o=say('dede-sahip');if(ku&&o&&o!==ku.id){const y=say(KEY);if(y)say('dede-yedek',y);say(KEY,null)}if(ku)say('dede-sahip',ku.id);say('dede-tasindi',null);say('dede-yenibas',null);if(hazir){window.__kay=+say('dede-saat')||0;hazir.then(saatKur)}else await saatKur();setInterval(yeni,20000);document.addEventListener('click',e=>{if(e.target.closest('#oTab,#ap-sosyal,#ap-ark,#rank'))yeni()});setInterval(()=>document.hidden||saatKur(),3e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden){saatKur();yeni()}})}window.OYUN();hesapCiz()}
async function kur(){if(!sb)return ac();$('gg').hidden=!A.google;let s=null,c0=null;try{c0=JSON.parse(say('dede-oturum'))}catch{}const oturum=()=>sb.auth.getSession().then(r=>r.data?.session||null,()=>null),g0=oturum(),var0=c0?.user?.id&&say(KEY);
 s=var0?await Promise.race([g0,bekle(navigator.onLine?5000:700).then(()=>0)]):await g0;
 sb.auth.onAuthStateChange((o,x)=>{if(x?.user)ku=x.user;if(o==='SIGNED_OUT'&&basla&&!tsn)cks?location.replace('./'):setTimeout(tasindi)});
 const h=new URLSearchParams(location.search).get('error_description');if(h||/[?&](code|s)=/.test(location.search))history.replaceState(null,'','./');if(s){ku=s.user;setTimeout(yokla,3000);return ac()}
 /* internet yokken oturum yenilenemez ama silinmez: çiftlik cihazdaki kayıtla açılır, bağlantı gelince sunucuya bağlanır */
 if(var0&&say('dede-oturum')){ku=c0.user;hazir=(async()=>{let x=s===0?await g0:null;while(!x){if(!say('dede-oturum')){tasindi();return new Promise(()=>{})}await bekle(4000);x=await oturum()}ku=x.user;yokla()})();return ac()}
 if(say('dede-tasindi')||say('dede-sahip')&&say(KEY))gecti();$('giris').hidden=false;if(say('dede-yenibas'))mesaj('Oyun baştan sona yenilendi, bu yüzden bütün çiftlikler sıfırlandı. Herkes yeniden, eşit başlıyor.');if(h)mesaj('Google ile giriş tamamlanmadı. Yeniden deneyebilirsin.')}
$('gm').onclick=async e=>{e.target.disabled=true;mesaj('Çiftliğin hazırlanıyor.');const{data,error}=await sb.auth.signInAnonymously().catch(()=>({error:1}));e.target.disabled=false;if(error||!data?.user)return mesaj(navigator.onLine?'Şu an giriş yapılamadı. Biraz sonra yeniden dene.':'İnternet bağlantın yok. Bağlanınca yeniden dene.');ku=data.user;mesaj('');ac()};
/* çiftlik anahtarı */
/* yeni gelen yalnız "Oyuna başla" görür; çiftliği olan küçük düğmeyle anahtarını yazar */
$('gte').hidden=/netlify\.app$/.test(location.hostname);$('gk').onclick=()=>formAc();
/* kopyalanan yazının içinden yalnız anahtarı alır: "Çiftlik anahtarım: ABCD-EFGH-JKLM https://..." */
const ank=t=>{t=t.toUpperCase();const m=/(?:^|[^A-Z0-9])([A-Z0-9]{4})[-\u2010-\u2015 ]([A-Z0-9]{4})[-\u2010-\u2015 ]([A-Z0-9]{4})(?![A-Z0-9])/.exec(t)||/(?:^|[^A-Z0-9])([A-Z0-9]{4})([A-Z0-9]{4})([A-Z0-9]{4})(?![A-Z0-9])/.exec(t);return m?m[1]+m[2]+m[3]:t.replace(/[^A-Z0-9]/g,'')};
$('gki').oninput=()=>{const v=$('gki').value;if(v.length>16){const k=ank(v);if(k.length===12)$('gki').value=k.match(/.{4}/g).join('-')}};
const formAc=()=>{$('gkf').hidden=false;$('gk').hidden=true;$('gtas').hidden=true;$('gmn').hidden=true;$('gm').className='btn alt';$('gm').textContent='Yeni çiftlik kur';$('gki').focus()};
function gecti(){const k=say('dede-anahtar');$('gtas').hidden=false;$('gk').hidden=true;$('gte').hidden=true;$('gmn').hidden=true;$('gm').className='btn alt';$('gm').textContent='Yeni çiftlik kur';$('gtb').textContent='Çiftliğin başka cihazda açık';$('gtx').textContent=k?'Son olarak başka bir telefonda ya da bilgisayarda oynamışsın. Burada devam edersen çiftliğin olduğu gibi buraya geçer.':'Son olarak başka bir telefonda ya da bilgisayarda oynamışsın. Burada oynamak için çiftlik anahtarını yaz, olduğu gibi buraya geçer.';$('gtk').textContent=k?'Burada devam et':'Anahtarımı yaz';
 $('gtk').onclick=async()=>{if(!k)return formAc();$('gtk').disabled=true;if(await getir(k)===0){say('dede-anahtar',null);formAc();mesaj('Kayıtlı anahtar artık geçmiyor. Öbür cihazda Ayarlar\'dan yeni anahtar alıp buraya yaz.')}$('gtk').disabled=false}}
$('gkf').onsubmit=e=>{e.preventDefault();const k=ank($('gki').value);if(k.length!==12)return mesaj('Anahtar 12 harf ve rakamdan oluşur.');getir(k)};
/* 1: geldi, 0: böyle anahtar yok, -1: bağlanılamadı */
async function getir(k){$('gkb').disabled=true;mesaj('Çiftliğin aranıyor.');let y=0;
 try{const{data,error}=await sb.auth.signInAnonymously();if(error||!data?.user)throw 0;ku=data.user;const r=await sb.rpc('anahtar_kullan',{kod:k});if(r.error)throw 0;if(r.data){say(KEY,null);say('dede-anahtar',k);mesaj('');ac();return 1}y=1;await sb.rpc('hesap_sil')}catch{}
 await sb.auth.signOut({scope:'local'}).catch(()=>{});ku=null;$('gkb').disabled=false;mesaj(y?'Bu anahtarla bir çiftlik bulunamadı. Harfleri kontrol et.':'Şu an bağlanılamadı. Biraz sonra yeniden dene.');return y?0:-1}
if(/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(navigator.userAgent))$('gic').hidden=false;
const donus=()=>location.origin+location.pathname;
$('gg').onclick=async()=>{const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:donus()}});if(error)mesaj('Google girişi açılamadı. Biraz sonra yeniden dene.')};
/* ayarlardaki hesap bölümü */
let ist=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ist=e;hesapCiz()});window.addEventListener('appinstalled',()=>{ist=null;hesapCiz()});
const ios=/iPhone|iPad/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent),tam=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function hesapCiz(){const mis=ku?.is_anonymous;$('hes').innerHTML=(tam()?'':ist?'<button class="btn" data-hs="kur">Telefona uygulama olarak ekle</button>':ios?'<p class="hn">Uygulama gibi kullanmak için Paylaş düğmesine, sonra Ana Ekrana Ekle seçeneğine bas.</p>':'')+(!ku?'<p class="hn">Çevrimdışı oynuyorsun. Çiftliğin yalnızca bu cihazda.</p>':(mis?`<p class="hn">Çiftliğin bu cihazda açılıyor. ${say('dede-anahtar')?'Anahtarını aldın. Bulamıyorsan yenisini al, eskisi geçersiz olur.':'Anahtarını al ve sakla: telefon değiştirirsen ya da tarayıcının verileri silinirse çiftliğini yalnız onunla geri getirirsin.'}</p><button class="btn" data-hs="anahtar">Çiftlik anahtarımı al</button><div id="hanh" hidden></div>${A.google?'<button class="btn" data-hs="bagla">Google hesabına bağla</button>':''}`:'<p class="hn" id="hmail"></p><button class="btn alt" data-hs="cik">Çıkış yap</button>')+'<button class="btn alt" data-hs="sil">Hesabımı ve çiftliğimi sil</button>')+'<a class="hn" href="gizlilik.html" target="_blank" rel="noopener">Gizlilik ve kişisel veriler</a>';if($('hmail'))$('hmail').textContent='Giriş yapan: '+(ku.email||'Google hesabı')}
let silE=0;$('hes').addEventListener('click',async e=>{const b=e.target.closest('[data-hs]'),h=b?.dataset.hs;if(!h)return;const d=t=>{b.textContent=t};
 if(h==='kur'){ist?.prompt();return}
 if(h==='anahtar'){d('Hazırlanıyor');window.OYUNKAYDET?.();const{data,error}=await sb.rpc('anahtar_al').then(r=>r,()=>({error:1}));if(error||!data)return d('Alınamadı, yeniden dene');say('dede-anahtar',data);const k=data.match(/.{4}/g).join('-');d('Yeni anahtar al');$('hanh').hidden=false;$('hanh').innerHTML='<b class="anh"></b><p class="hn">Bunu bir yere yaz ya da kendine gönder. Başka cihazda giriş ekranındaki "Çiftliğim var" düğmesine basıp yazarsan çiftliğin oraya taşınır. Telefonda ve bilgisayarda sırayla oynayabilirsin, çiftlik son açtığın cihaza geçer. Kimseyle paylaşma. Yeni anahtar alırsan eskisi geçersiz olur.</p><button class="btn alt" data-hs="kopya" style="width:100%">Kopyala</button>';$('hanh').firstChild.textContent=k;return}
 if(h==='kopya'){const t=$('hanh').firstChild;try{await navigator.clipboard.writeText('Çiftlik anahtarım: '+t.textContent+' '+donus());d('Kopyalandı')}catch{getSelection().selectAllChildren(t);d('Seçildi, basılı tutup kopyala')}return}
 if(h==='bagla'){const{error}=await sb.auth.linkIdentity({provider:'google',options:{redirectTo:donus()}}).catch(()=>({error:1}));if(error)d('Açılamadı, yeniden dene');return}
 if(h==='cik'){cks=1;d('Çıkılıyor');say('dede-anahtar',null);window.OYUNKAYDET?.();await bekle(1500);window.OYUNSIL=1;say(KEY,null);say('dede-sahip',null);await sb.auth.signOut({scope:'local'});return}
 if(h==='sil'){if(!silE){silE=1;d('Geri alınamaz. Silmek için yeniden bas');setTimeout(()=>{silE=0;if(b.isConnected)d('Hesabımı ve çiftliğimi sil')},4500);return}
  cks=1;d('Siliniyor');const{error}=await sb.rpc('hesap_sil').then(r=>r,()=>({error:1}));if(error){cks=0;return d('Silinemedi, yeniden dene')}window.OYUNSIL=1;say(KEY,null);say('dede-anahtar',null);say('dede-yedek',null);say('dede-sahip',null);await sb.auth.signOut({scope:'local'}).catch(()=>{});location.replace('./')}});
/* yeni sürüm: açık kalan oyun eski kodla sürmesin. Oyuncu dönünce ya da bir süre dokunmayınca kendisi yenilenir, oynuyorsa düğme çıkar */
let ySon=0,yVar='',yDok=Date.now(),yBek=0;const yBu=(document.querySelector('script[src*="oyun.js?v="]')?.src.match(/v=(\w+)/)||[])[1],yAl=(()=>{try{return sessionStorage}catch{return null}})();
/* düz yenileme, sayfanın 10 dakikaya kadar saklanan eski kopyasını açabiliyor. Bu yüzden sürüm numarası adrese yazılır, sunucu yeni sayfayı vermeye başlamadan da yenilenmez */
const yHazir=async()=>{try{const r=await fetch('./?s='+yVar+'-'+Date.now(),{cache:'no-store'});return r.ok&&(await r.text()).includes('oyun.js?v='+yVar)}catch{return false}};
async function yYenile(){if(yBek)return;yBek=1;try{yAl?.setItem('dede-surum',yVar+' '+Date.now())}catch{}try{window.OYUNKAYDET?.()}catch{}await bekle(1800);location.replace('./?s='+yVar)}
/* aynı sürüm için 1 dakika içinde ikinci kez yenilemez */
const yYeni_=v=>{const[a,t]=(yAl?.getItem('dede-surum')||'').split(' ');return a!==v||Date.now()-(+t||0)>6e4};
const ySerbest=()=>!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'');
async function yBak(don){if(!yBu||document.hidden)return;if(!yVar&&Date.now()-ySon>(don?15e3:12e4)){ySon=Date.now();try{const r=await fetch('sw.js?t='+ySon,{cache:'no-store'}),v=r.ok&&(await r.text()).match(/V='(\w+)'/)?.[1];if(v&&v!==yBu&&yYeni_(v)){yVar=v;if(!await yHazir())yVar=''}}catch{}}
 if(!yVar)return;if(ySerbest()&&(don||Date.now()-yDok>4e4))return yYenile();if(!$('ysur')){const b=document.createElement('button');b.id='ysur';b.className='btn';b.textContent='Oyun yenilendi, dokun ve güncelle';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 74px);z-index:900;width:max-content;max-width:92vw';b.onclick=()=>{b.textContent='Kaydediliyor';yYenile()};document.body.append(b)}}
document.addEventListener('pointerdown',()=>{yDok=Date.now()},true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)yBak(1)});setInterval(()=>yBak(0),2e4);
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
/* giriş ekranında beklerken oyunun resimleri önden iner; internet tasarrufu açıksa inmez */
setTimeout(()=>{if($('bakim')||!$('gm')?.offsetWidth||navigator.connection?.saveData)return;for(const[f,v]of[['uc1','UCV'],['uc2','UCV'],['uc7','UCV7'],['uc3','UCV3']])if(window[v])fetch(f+'.json?v='+window[v],{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{})},1500);
/* tarayıcı ayar.js'yi 10 dakika saklar: bakım yazıyorsa bir de tazesine bakılır */
(async()=>{if(A.bakim)try{A.bakim=(await ayarOku()).bakim}catch{}if(A.bakim&&!await ustaMi(A.usta||[]))return bakimAc();kur()})()})();
