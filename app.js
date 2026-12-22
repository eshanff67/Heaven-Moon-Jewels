(async()=>{
const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
const $=s=>document.querySelector(s),view=$('#view'),drawer=$('#bag'),PI=Math.PI,STEP=PI/15,KEY='hmj-jewels';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),money=n=>'₹'+n.toLocaleString('en-IN');
const CATS=['Rings','Necklaces','Earrings','Bangles','Sets'];
const MINE=[{"id": "u0", "title": "Garnet Heart Collection", "cat": "Sets", "material": "Gold tone, deep red stones", "price": 24500, "desc": "Garnet Heart Collection: gold tone, deep red stones.", "img": "photo:0"}, {"id": "u1", "title": "Ruby Leaf Set", "cat": "Sets", "material": "Rose gold tone, pink and clear stones", "price": 38500, "desc": "Ruby Leaf Set: rose gold tone, pink and clear stones.", "img": "photo:1"}, {"id": "u2", "title": "Regal Ruby Set", "cat": "Sets", "material": "Gold tone, ruby red stones", "price": 42000, "desc": "Regal Ruby Set: gold tone, ruby red stones.", "img": "photo:2"}, {"id": "u3", "title": "Garnet Halo Trio", "cat": "Sets", "material": "Gold tone, garnet red stones", "price": 27500, "desc": "Garnet Halo Trio: gold tone, garnet red stones.", "img": "photo:3"}, {"id": "u4", "title": "Royal Kundan Choker", "cat": "Sets", "material": "Gold tone, kundan-style stones, pearls", "price": 68000, "desc": "Royal Kundan Choker: gold tone, kundan-style stones, pearls.", "img": "photo:4"}, {"id": "u5", "title": "Heritage Filigree Bangles", "cat": "Bangles", "material": "Gold tone filigree, red stones", "price": 32000, "desc": "Heritage Filigree Bangles: gold tone filigree, red stones.", "img": "photo:5"}, {"id": "u6", "title": "Emerald Drop Necklace", "cat": "Necklaces", "material": "Gold tone, clear and green stones", "price": 36000, "desc": "Emerald Drop Necklace: gold tone, clear and green stones.", "img": "photo:6"}, {"id": "u7", "title": "Emerald Cascade Set", "cat": "Sets", "material": "Silver tone, clear and green stones", "price": 34500, "desc": "Emerald Cascade Set: silver tone, clear and green stones.", "img": "photo:7"}];
const SEED=[['Crescent Solitaire',0,'18K gold, diamond',42500],['Moonlight Pendant',1,'18K gold, sapphire',36800],['Pearl Halo Drops',2,'Sterling silver, pearl',8900],['Celestial Bangle',3,'22K gold',68000],['Starlit Band',0,'Platinum, diamonds',55000],['Heaven Strand',1,'Gold, pearl',29500],['Aurora Studs',2,'18K gold, ruby',18400],['Eclipse Cuff',3,'Sterling silver',12600]].map(([title,c,material,price],i)=>({id:'j'+i,title,cat:CATS[c],material,price,desc:`${title} is a ${material.toLowerCase()} piece inspired by the night sky, finished by hand.`}));
['1605100804763-247f67b3557e','1605100804567-1ffe942b5cd6','1763628212781-7d52844cf358','1758995116383-f51775896add','1611955167811-4711904bb9f8','1758995115857-2de1eb6283d0','1770722272510-ef28c6f57541','1763029513623-37d488cb97b1'].forEach((id,i)=>SEED[i].img=`https://images.unsplash.com/photo-${id}?fm=jpg&q=80&w=900&auto=format&fit=crop`);
let P=SEED;try{P=JSON.parse(localStorage.getItem(KEY))||SEED}catch{}
P.forEach(p=>p.img||=SEED.find(x=>x.id==p.id)?.img);
let added=false;try{added=localStorage.getItem('hmj-added')}catch{}
if(!added){P=[...MINE,...P];try{if(localStorage.getItem(KEY))localStorage.setItem(KEY,JSON.stringify(P));localStorage.setItem('hmj-added',1)}catch{}}
else if(P===SEED)P=[...MINE,...SEED];
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const load=u=>new Promise(r=>{const i=new Image;i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const art={};
function draw(g,p){const bg=g.createRadialGradient(300,300,20,300,375,520);bg.addColorStop(0,'#FFFDF9');bg.addColorStop(1,'#E6D8C6');g.fillStyle=bg;g.fillRect(0,0,600,750);
 const au=g.createLinearGradient(140,200,460,560);['#8a6424','#f6dd9a','#a87f35','#eccb78','#765318'].forEach((c,i)=>au.addColorStop(i/4,c));
 const ring=(x,y,rx,ry,w,a=0,b=2*PI)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.lineWidth=w;g.strokeStyle=au;g.stroke()};
 const gem=(x,y,r,col)=>{const s=g.createRadialGradient(x-r/3,y-r/3,1,x,y,r);s.addColorStop(0,'#fff');s.addColorStop(1,col);g.fillStyle=s;g.beginPath();g.arc(x,y,r,0,7);g.fill();ring(x,y,r,r,5)};
 const col=['#8fc8ff','#3b62d9','#efe3d3','#c23b5e'][p.title.length%4];g.shadowColor='#4a2a1855';g.shadowBlur=30;g.shadowOffsetY=18;
 const c=CATS.indexOf(p.cat);
 if(c==0){ring(300,430,140,150,30);gem(300,268,52,col)}
 else if(c==1){ring(300,110,185,340,9,0,PI);gem(300,495,46,col);gem(300,438,13,col)}
 else if(c==2){for(const x of[195,405]){gem(x,230,22,col);ring(x,315,26,62,9);gem(x,425,48,col)}}
 else{ring(300,380,195,135,40);ring(300,380,195,135,6,0,7);for(let i=0;i<7;i++){const a=PI*(.12+i*.127);gem(300+195*Math.cos(a),380+135*Math.sin(a),15,col)}}
 g.shadowColor='transparent'}
async function makeArt(p){const[c,g]=cv(600,750),im=p.img&&await load(p.img.startsWith('photo:')?PHOTOS[p.img.slice(6)]:p.img);
 if(im){const s=Math.max(600/im.width,750/im.height);g.drawImage(im,(600-im.width*s)/2,(750-im.height*s)/2,im.width*s,im.height*s)}else draw(g,p);
 art[p.id]={c,url:c.toDataURL('image/jpeg',.88)}}

const R=new T.WebGLRenderer({canvas:$('#gl'),antialias:true}),scene=new T.Scene,cam=new T.PerspectiveCamera(56,1,.05,100),frames=new T.Group;
R.setPixelRatio(Math.min(devicePixelRatio,2));scene.background=new T.Color('#FAF3E9');scene.fog=new T.Fog('#FAF3E9',10,44);scene.add(frames);
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
const mesh=(g,o,y,parent=scene)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial(o));m.position.y=y;parent.add(m);return m};
mesh(new T.CylinderGeometry(18,18,6.2,160,1,true),{color:'#F6ECDF',side:T.BackSide},3.1);
mesh(new T.CylinderGeometry(12.2,12.2,6.2,120,1,true),{color:'#FBF4EA'},3.1);
mesh(new T.CircleGeometry(18,160),{color:'#6E1F31'},0).rotation.x=-PI/2;
{const[c,g]=cv(1024,1024);for(let i=0;i<48;i++){g.fillStyle=i%2?'#EFE0CC':'#FBF4EA';g.beginPath();g.moveTo(512,512);g.arc(512,512,512,i*PI/24,(i+1)*PI/24);g.fill()}mesh(new T.CircleGeometry(18,160),{map:tex(c),side:T.BackSide},6.2).rotation.x=-PI/2}
const soft=(rgb,alpha)=>{const[c,g]=cv(256,256),l=g.createRadialGradient(128,128,30,128,128,128);l.addColorStop(0,`rgba(${rgb},${alpha})`);l.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=l;g.fillRect(0,0,256,256);return tex(c)};
for(const[r,y]of[[17.95,.12],[12.25,.12],[17.95,4.6],[12.25,4.6],[14,.01],[16.6,.01]])mesh(new T.TorusGeometry(r,.018,6,240),{color:'#BF9B5A'},y).rotation.x=PI/2;
let hits=[];
function hang(){frames.traverse(o=>{if(o.material){o.material.map?.dispose();o.material.dispose();o.geometry.dispose()}});frames.clear();hits=[];if(!P.length)return;
 for(let s=0;s<50;s++){const out=s<30,k=out?s:s-30,a=out?k*STEP:(k+.5)*PI/10,r=out?17.98:12.2,p=P[(out?k:k+3)%P.length],g=new T.Group;
  g.position.set(r*Math.cos(a),0,r*Math.sin(a));g.lookAt(out?0:g.position.x*2,0,out?0:g.position.z*2);frames.add(g);
  mesh(new T.PlaneGeometry(2.8,3.1),{map:soft('255,226,160',.9),transparent:true,depthWrite:false},1.98,g).position.z=.006;
  mesh(new T.PlaneGeometry(1.8,2.2),{map:soft('80,35,25',.35),transparent:true,depthWrite:false},1.87,g).position.z=.012;
  mesh(new T.BoxGeometry(1.42,1.76,.07),{color:'#BF9B5A'},1.95,g).position.z=0;
  const m=mesh(new T.PlaneGeometry(1.36,1.7),{map:tex(art[p.id].c)},1.95,g);m.position.z=.037;m.userData={p,a,out};hits.push(m);
  const[c,x]=cv(640,180);x.textAlign='center';x.fillStyle='#2A1A17';x.font='56px "Cormorant Garamond",serif';x.fillText(p.title,320,70,620);x.fillStyle='#7A2233';x.font='40px Jost,sans-serif';x.fillText(money(p.price),320,135);
  mesh(new T.PlaneGeometry(1.36,.38),{map:tex(c),transparent:true},.8,g).position.z=.03}}

const tall=()=>innerWidth<innerHeight,D=()=>tall()?.3:.14;
const walk=th=>({th,r:15.4,yaw:tall()?-.42:-.3,y:1.9,p:-.1});
let cur=walk(D()+.16),target=D(),focus=null,glide=null,last=performance.now();
const glideTo=to=>glide={from:{...cur},to,t:performance.now(),d:matchMedia('(prefers-reduced-motion:reduce)').matches?1:950};
function focusOn(m){const{a,out}=m.userData,d=tall()?5.2:3.8;focus=m;glideTo({th:a+Math.round((cur.th-a)/(2*PI))*2*PI,r:out?18-d:12.2+d,yaw:out?PI/2:-PI/2,y:tall()?1.2:1.55,p:0})}
function back(){if(!focus)return;focus=null;target=cur.th+D();glideTo(walk(target))}
function step(d){back();target=(Math.round((target-D())/STEP)-d)*STEP+D()}
function frame(now){const dt=Math.min((now-last)/1000,.1);last=now;
 if(glide){const t=Math.min((now-glide.t)/glide.d,1);for(const k in cur)cur[k]=glide.from[k]+(glide.to[k]-glide.from[k])*(1-(1-t)**(k=='th'?4:k=='yaw'?2:3));if(t==1)glide=null}
 else if(!focus)cur=walk(cur.th+(target-cur.th)*(1-Math.exp(-dt/.36)));
 const{th,r,yaw,y,p}=cur,c=Math.cos(th),s=Math.sin(th),a=Math.cos(yaw),b=Math.sin(yaw);
 cam.position.set(r*c,y,r*s);cam.lookAt(r*c+a*s+b*c,y+p,r*s-a*c+b*s);R.render(scene,cam);requestAnimationFrame(frame)}
function size(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=tall()?70:56;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const gl=$('#gl');let down=null;
gl.onwheel=e=>{back();target-=e.deltaY*(e.deltaMode?33:1)*.0016};
gl.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,t:cur.th};gl.setPointerCapture(e.pointerId)};
gl.onpointermove=e=>{if(!down)return;const x=e.clientX-down.x,y=e.clientY-down.y;if(Math.hypot(x,y)>6){down.drag=true;back();target=down.t+(Math.abs(x)>Math.abs(y)?x:y)*(innerWidth<820?.0042:.0022)}};
gl.onpointercancel=()=>down=null;
gl.onpointerup=e=>{const d=down;down=null;if(!d||d.drag)return;const ray=new T.Raycaster;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=ray.intersectObjects(hits)[0];if(!h)back();else if(h.object==focus)product(focus.userData.p);else focusOn(h.object)};
addEventListener('keydown',e=>{if(e.key=='Escape'){drawer.classList.remove('open');back()}if(!view.hidden||e.target.closest('input,textarea,select'))return;if(e.key=='ArrowRight')step(1);if(e.key=='ArrowLeft')step(-1)});

function show(h){$('#views').hidden=true;view.innerHTML=h;view.hidden=false;view.scrollTop=0;$('nav').className='solid';$('#gui').hidden=true}
function home(){$('#views').hidden=false;view_('home');view.hidden=true;$('nav').className='';$('#gui').hidden=false;back()}
const card=p=>`<div class="card"><button data-open="${p.id}"><i><img src="${art[p.id].url}" alt=""></i><b>${esc(p.title)}</b><span>${esc(p.material)}</span><br><span class="price">${money(p.price)}</span></button><button class="chip" data-quick="${p.id}">Add to bag</button></div>`;
const F={cat:'All',q:'',sort:''};
function grid(){const q=F.q.toLowerCase(),l=P.filter(p=>(F.cat=='All'||p.cat==F.cat)&&(p.title+' '+p.material).toLowerCase().includes(q));if(F.sort)l.sort((a,b)=>(a.price-b.price)*F.sort);$('#grid').innerHTML=l.map(card).join('')||'<p>No pieces match. Try another search or filter.</p>'}
function list(cat=F.cat){F.cat=cat;show(`<h1>The collection</h1><div class="row">${['All',...CATS].map(c=>`<button class="chip${c==cat?' on':''}" data-cat="${c}">${c}</button>`).join('')}</div><div class="filters"><input id="search" type="search" placeholder="Search jewellery" aria-label="Search" value="${esc(F.q)}"><select id="sort" aria-label="Sort">${[['','Featured'],['1','Price: low to high'],['-1','Price: high to low']].map(([v,t])=>`<option value="${v}"${v==F.sort?' selected':''}>${t}</option>`).join('')}</select></div><div class="grid" id="grid"></div>`);grid();view_('list');$('#views').hidden=false}
view.addEventListener('input',e=>{if(e.target.id=='search'){F.q=e.target.value;grid()}if(e.target.id=='sort'){F.sort=e.target.value;grid()}});
const view_=v=>document.querySelectorAll('#views button').forEach(b=>b.classList.toggle('on',b.dataset.go==v));
function addBag(id,pk,n){const m=bag.find(x=>x.id==id&&x.pack==pk);if(m)m.q=Math.min(9,m.q+n);else bag.push({id,pack:pk,q:n});drawBag();drawer.classList.add('open')}
let item,qty,pack;
function product(p){item=p;qty=1;pack='Signature box';show(`<div class="cols"><div><img class="hero" src="${art[p.id].url}" alt="${esc(p.title)}"></div><div><h1>${esc(p.title)}</h1><p>${esc(p.material)}</p><h2 class="price" style="margin:14px 0">${money(p.price)}</h2><p>${esc(p.desc)}</p><div class="row">${['Signature box','Velvet gift box'].map((o,i)=>`<button class="chip${i?'':' on'}" data-pack="${o}">${o}</button>`).join('')}</div><div class="row"><button class="chip" data-q="-1">−</button><b id="q">1</b><button class="chip" data-q="1">+</button><button class="btn" data-add>Add to bag</button></div><details><summary>Care</summary><p>Keep away from perfume and water. Wipe with a soft dry cloth.</p></details></div></div><h2>You may also love</h2><div class="grid">${P.filter(x=>x!=p).slice(0,4).map(card).join('')}</div>`)}
let bag=[];try{bag=JSON.parse(localStorage.getItem('hmj-bag'))||[]}catch{}
const find=id=>P.find(p=>p.id==id);
function drawBag(){bag=bag.filter(b=>find(b.id));try{localStorage.setItem('hmj-bag',JSON.stringify(bag))}catch{}$('#bagBtn').textContent='Bag '+(bag.reduce((n,b)=>n+b.q,0)||'');
 drawer.innerHTML=`<div class="row"><h2 style="flex:1">Your bag</h2><button data-close aria-label="Close">✕</button></div>${bag.map((b,i)=>`<div class="item"><img src="${art[b.id].url}" alt=""><div>${esc(find(b.id).title)}<br>${b.pack}<br><span class="price">${money(find(b.id).price)}</span></div><button class="chip" data-bq="${i},-1" aria-label="Less">−</button>${b.q}<button class="chip" data-bq="${i},1" aria-label="More">+</button><button data-rm="${i}">Remove</button></div>`).join('')||'<p>Your bag is empty.</p>'}<div class="row" style="justify-content:space-between"><span>Subtotal</span><h2 class="price">${money(bag.reduce((n,b)=>n+b.q*find(b.id).price,0))}</h2></div>${bag.length?'<button class="btn" style="width:100%" data-pay>Checkout</button>':''}<div id="pay"></div>`}
const orderForm=()=>`<p style="margin-top:18px">No online payment. Send us your order and we will confirm it with you.</p><label>Your name<input id="on" autocomplete="name"></label><label>Phone<input id="op" type="tel" autocomplete="tel"></label><label>Delivery address<textarea id="oa" rows="3" autocomplete="street-address"></textarea></label><div class="row"><button class="btn" data-send="wa">Order on WhatsApp</button><button class="ghost" data-send="mail">Order by email</button></div><p class="err" id="oe" role="alert"></p>`;
function send(how){const[n,ph,ad]=['#on','#op','#oa'].map(i=>$(i).value.trim());if(!n||!ph||!ad){$('#oe').textContent='Enter your name, phone and delivery address.';return}
 const lines=bag.map(b=>{const p=find(b.id);return`${b.q} x ${p.title} (${b.pack}) - ${money(p.price*b.q)}`}),total=money(bag.reduce((t,b)=>t+b.q*find(b.id).price,0));
 const msg=encodeURIComponent(`New order - Heaven and Moon Jewels\n\n${lines.join('\n')}\n\nTotal: ${total}\n\nName: ${n}\nPhone: ${ph}\nAddress: ${ad}`);
 if(how=='wa')window.open('https://wa.me/917736034056?text='+msg,'_blank','noopener');else{const su=encodeURIComponent('Jewellery order from '+n),mt=`mailto:ilhanzaitoon@gmail.com?subject=${su}&body=${msg}`;
  if(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))location.href=mt;
  else{window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=ilhanzaitoon@gmail.com&su=${su}&body=${msg}`,'_blank','noopener');$('#oe').innerHTML=`Your draft opens in Gmail. Press send to place the order. <a href="${mt}">Use another mail app</a>`;return}}
 $('#oe').textContent='Press send in '+(how=='wa'?'WhatsApp':'your email app')+' to place the order.'}

let edit,authed=false;try{authed=!!sessionStorage.getItem('hmj-admin')}catch{}
function admin(){if(!authed)return show(`<form class="box" id="login"><h2>Admin login</h2><label>Login ID<input name="u" required></label><label>Password<input name="k" type="password" required></label><div class="row"><button class="btn">Log in</button></div><p class="err"></p></form>`);
 show(`<h1>Manage jewellery</h1><div class="row"><button class="btn" data-edit="">Add piece</button><button class="ghost" data-go="home">Back to store</button><button class="ghost" data-out>Log out</button></div>${P.map(p=>`<div class="item"><img src="${art[p.id].url}" alt=""><div><b>${esc(p.title)}</b><br>${esc(p.cat)}, ${esc(p.material)}</div><span class="price">${money(p.price)}</span><button class="chip" data-edit="${p.id}">Edit</button><button class="chip" data-del="${p.id}">Delete</button></div>`).join('')||'<p>No pieces yet. Add your first one.</p>'}`)}
function form(id){edit=find(id);const v=k=>esc(edit?.[k]),src=edit?art[edit.id].url:'';
 show(`<form class="box wide" id="prod"><h2>${edit?'Edit':'Add'} piece</h2><div class="split"><div><label class="drop"><img id="pv" alt="Photo preview" ${src?`src="${src}"`:'hidden'}><span id="ph" ${src?'hidden':''}>Tap or drop a photo here</span><input type="file" name="file" accept="image/*" aria-label="Choose photo"></label><p id="fn">${edit?'Current photo. Tap it to change.':'JPG or PNG. The preview shows how the store crops it.'}</p><b id="lt">${v('title')||'Product name'}</b><br><span class="price" id="lp">${edit?money(edit.price):''}</span></div><div><label>Name<input name="title" required value="${v('title')}"></label><label>Category<select name="cat">${CATS.map(c=>`<option${c==edit?.cat?' selected':''}>${c}</option>`).join('')}</select></label><label>Material<input name="material" required value="${v('material')}" placeholder="22K gold"></label><label>Price (₹)<input name="price" type="number" min="1" required value="${v('price')}"></label><label>Description<textarea name="desc" rows="3">${v('desc')}</textarea></label></div></div><div class="row"><button class="btn">Save piece</button><button type="button" class="ghost" data-go="admin">Cancel</button></div><p class="err" role="alert"></p></form>`)}
let pvUrl;
view.addEventListener('change',e=>{if(e.target.name!='file')return;const file=e.target.files[0],img=$('#pv'),note=$('#fn');URL.revokeObjectURL(pvUrl);
 const old=edit?art[edit.id].url:'';
 const reset=msg=>{if(old)img.src=old;img.hidden=!old;$('#ph').hidden=!!old;note.textContent=msg};
 if(!file)return reset('No new photo chosen.');
 img.onerror=()=>{e.target.value='';img.onerror=null;reset('That photo could not be read. Choose a JPG or PNG.')};
 img.src=pvUrl=URL.createObjectURL(file);img.hidden=false;$('#ph').hidden=true;note.textContent=file.name});
view.addEventListener('input',e=>{if(e.target.name=='title')$('#lt').textContent=e.target.value||'Product name';if(e.target.name=='price')$('#lp').textContent=e.target.value>0?money(+e.target.value):''});
function save(next){try{localStorage.setItem(KEY,JSON.stringify(next))}catch{return false}P=next;back();focus=null;hang();drawBag();return true}
view.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),err=f.querySelector('.err');
 if(f.id=='login'){if(d.u.trim().toLowerCase()=='eshan favas'&&d.k=='12345678'){authed=true;try{sessionStorage.setItem('hmj-admin',1)}catch{}admin()}else{err.textContent='Incorrect login ID or password';f.k.value=''}return}
 const p={...edit,id:edit?.id||'n'+Date.now(),title:d.title.trim(),cat:d.cat,material:d.material,price:+d.price,desc:d.desc};
 if(d.file.size){const u=URL.createObjectURL(d.file),im=await load(u);URL.revokeObjectURL(u);if(!im){err.textContent='That photo could not be read. Choose a JPG or PNG.';return}const w=Math.min(900,im.width),[c,g]=cv(w,im.height*w/im.width);g.drawImage(im,0,0,c.width,c.height);p.img=c.toDataURL('image/jpeg',.82)}
 const old=art[p.id];await makeArt(p);
 if(save(edit?P.map(x=>x.id==p.id?p:x):[...P,p]))admin();else{art[p.id]=old;err.textContent='Storage is full. Use a smaller photo or delete a piece.'}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,pick=()=>b.parentNode.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x==b));
 if(d.go=='home')home();else if(d.go=='list')list();else if(d.go=='admin')admin();else if(d.go=='bag')drawer.classList.add('open');
 else if(d.step)step(+d.step);else if(d.cat)list(d.cat);else if(d.open)product(find(d.open));
 else if(d.pack){pack=d.pack;pick()}else if(d.q){qty=Math.max(1,Math.min(9,qty+ +d.q));$('#q').textContent=qty}
 else if('add'in d)addBag(item.id,pack,qty);
 else if(d.rm){bag.splice(+d.rm,1);drawBag()}else if('close'in d)drawer.classList.remove('open');else if('pay'in d){$('#pay').innerHTML=orderForm();b.hidden=true}else if(d.send)send(d.send);else if(d.quick)addBag(d.quick,'Signature box',1);else if(d.bq){const[i,n]=d.bq.split(',').map(Number);bag[i].q=Math.max(1,Math.min(9,bag[i].q+n));drawBag()}
 else if('edit'in d)form(d.edit);else if('out'in d){authed=false;try{sessionStorage.removeItem('hmj-admin')}catch{}home()}
 else if(d.del){if(!d.sure){d.sure=1;b.textContent='Confirm delete'}else if(save(P.filter(p=>p.id!=d.del)))admin()}});
(async()=>{try{await Promise.race([Promise.all(['56px "Cormorant Garamond"','40px Jost'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,3000))])}catch{}
 await Promise.all(P.map(makeArt));hang();drawBag();glideTo(walk(target));requestAnimationFrame(frame)})();
})();
