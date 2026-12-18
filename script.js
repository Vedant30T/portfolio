"use strict";
const $=id=>document.getElementById(id);
// This portfolio explicitly offers the full tour even on systems with animation disabled.
let full=true;
try { full=localStorage.getItem("atlas-motion-v3")!=="quiet" }catch{}
function motionUI(){
 document.documentElement.classList.toggle("quiet",!full);
 $("motion").textContent=full?"Full motion":"Less motion";
 $("motion").setAttribute("aria-pressed",String(full));
}
motionUI();
$("motion").onclick=()=>{
 full=!full;
 try{localStorage.setItem("atlas-motion-v3",full?"full":"quiet")}catch{}
 motionUI();if(anim)finish();
};
// Accessible document previews, with local images and matching download paths.
let activeModal = null, previousFocus = null, previousOverflow = "";
function showModal(id) {
  if (activeModal) hideModal();
  previousFocus = document.activeElement;
  previousOverflow = document.body.style.overflow;
  activeModal = $(id);
  activeModal.hidden = false;
  activeModal.classList.add("active");
  document.body.style.overflow = "hidden";
  activeModal.querySelector(".modal-close").focus();
}
function hideModal() {
  if (!activeModal) return;
  activeModal.hidden = true;
  activeModal.classList.remove("active");
  document.body.style.overflow = previousOverflow;
  activeModal = null;
  previousFocus?.focus();
  previousFocus = null;
}
function setPreview(titleEl,imgEl,downloadEl,src,title) {
  $(titleEl).textContent = title;
  $(imgEl).src = src;
  $(imgEl).alt = title;
  $(downloadEl).href = src; $(downloadEl).download=title+".jpg";
}
function openCert(src,title) {
  setPreview("modalTitle","modalImg","modalDownload",src,title);
  showModal("certModal");
}
function closeCert() { if (activeModal?.id === "certModal") hideModal(); }
const expDocs = {
  "cybertech-exp": ["assets/exp_cybertech.jpg","CyberTech Sniffer — Experience Letter"],
  "cnc-intern": ["assets/exp_cnc_intern.jpg.jpg","CNC WebWorld — Internship Certificate"],
  "cnc-exp": ["assets/exp_cnc_exp.jpg.jpg","CNC WebWorld — Experience Letter"]
};
function setExpDoc(id) {
  const doc = expDocs[id];
  if (!doc) return;
  setPreview("expDocTitle","expDocImg","expDocDownload",...doc);
  $("expDocTabs").style.display = id.startsWith("cnc") ? "flex" : "none";
  [["tabIntern","cnc-intern"],["tabExp","cnc-exp"]].forEach(([tab,key]) => {
    $(tab).classList.toggle("active",id===key);
    $(tab).setAttribute("aria-pressed",String(id===key));
  });
}
function openExpDoc(id) { if (expDocs[id]) { setExpDoc(id); showModal("expDocModal"); } }
function switchExpTab(type) { setExpDoc(type==="intern"?"cnc-intern":"cnc-exp"); }
function closeExpDoc() { if (activeModal?.id === "expDocModal") hideModal(); }
document.querySelectorAll(".modal-overlay").forEach(modal => {
  modal.addEventListener("click", e => { if(e.target===modal) hideModal(); });
});
document.querySelectorAll(".cert-card").forEach(el => {
  el.addEventListener("keydown",e => {if (e.key==="Enter" || e.key===" ") {e.preventDefault(); el.click();}});
});
document.addEventListener("keydown", e => {
  if (e.key==="Escape") { if(activeModal) hideModal(); else if(reading) closeReader(); else if(free) toggleMap(false); }
  if (e.key==="Tab" && activeModal) {
    const focusable = [...activeModal.querySelectorAll("button,a[href]")].filter(el => el.getClientRects().length);
    const first=focusable[0], last=focusable.at(-1);
    if (e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus();}
    else if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus();}
  }
});


const asset=file=>"assets/"+file;
const places=[
 // link, heading, artwork, map position, category, summary, detail, section, optional item
 ['home','Vedant Thorat','photo.jpeg',0,0,'Navi Mumbai, India','I build web apps, analyse digital evidence and teach Python. Scroll to explore my work.','M.Sc. IT student · Pillai College','about'],
 ['skills','Tech stack','stack.webp',1.78,-.78,'Skills','I work across the frontend, backend and database, and use Python to explore data.','React · Next.js · Node.js · Java · SQL','skills'],
 ['development','Web development','studio.webp',3.37,.36,'Internship','I worked on full stack web applications at CNC WebWorld Technologies.','Nov 2025 – Feb 2026 · Navi Mumbai','experience',1],
 ['forensics','Digital forensics','vault.webp',2.75,2.14,'Analyst','At CyberTech Sniffer, I collected and analysed digital evidence and documented the chain of custody.','Cellebrite UFED · FTK · EnCase','experience',0],
 ['teaching','Python teaching','classroom.webp',.86,1.88,'Part-time instructor','I taught students to write Python programs, work with classes and visualise data through practical exercises.','OOP · NumPy · Pandas · Matplotlib','experience',2],
 ['projects','Selected work','work.webp',-.99,1.46,'Project collection','Explore my network dashboard, digital evidence project, web apps and game.','Five projects · Development and forensics','projects'],
 ['netpulse','NetPulse','net.webp',-2.1,2.85,'Network monitoring','Track device uptime, inspect latency charts and manage connectivity alerts in a dashboard that refreshes automatically.','React · FastAPI · MySQL','projects',0],
 ['ai-digital-evidence','AI Digital Evidence','evidence.webp',-3.64,2.48,'Digital forensics','Our team project registers evidence, verifies file hashes and records the chain of custody from acquisition to reporting.','Python · SHA-256 · ADB','projects',1],
 ['evenzaa','Evenzaa','shop.webp',-3.91,.87,'Web application','A place for small businesses to list products, manage profiles and keep their catalogue up to date.','React.js · Node.js · MySQL','projects',2],
 ['quickevent','QuickEvent Hub','event.webp',-2.59,-.01,'Rental platform','A booking flow for party rentals with product listings and separate dashboards for each role.','Java · JSP · Servlets · MySQL','projects',3],
 ['oxo','O-X-O','board.webp',-1.55,-1.4,'Game project','A tic-tac-toe game that checks for a winner after each turn and lets players reset the board.','HTML · CSS · Java Servlets','projects',4],
 ['credentials','Certificates','award.webp',-.22,-2.38,'Credentials','View my six certificates in full stack development, IT, analytics, typing and productivity tools.','Java Full Stack · Power BI · Deloitte Forage','certifications'],
 ['contact','Get in touch','mail.webp',1.65,-2.82,'Contact','I’m open to full-time roles in development, digital forensics and IT. Reach me by email or phone.','Navi Mumbai, Maharashtra','contact']
 ].map(([id,name,file,x,y,tag,summary,fact,section,item])=>({id,name,file,x,y,tag,summary,fact,section,item}));
const map=$("map"),reader=$("reader"),canvas=$("water"),ctx=canvas.getContext("2d");
const narrow=matchMedia("(max-width:730px), (max-aspect-ratio:4/5)");
const landscape=matchMedia("(max-height:540px) and (orientation:landscape)");
const buttons=[],marks=[],last=places.length-1;
let free=false,reading=false,focusBack,at=-1,w,h,small,scheduled=false,drag,base,scale=1,dx=0,dy=0,skipClick=false;
let anim=null,frame=0,cardHeight=0,cam=null,travel=0;
const card=$("card");
const github=Array.from(document.querySelectorAll(".project-card"),c=>c.querySelector(".project-link")?.href);
const lerpView=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),u:mix(a.u,b.u,t)});
function view(i,overview=free) {
 if(overview){const u=base*scale;return {x:w/2+.27*u+dx,y:h/2-.03*u+dy,u}}
 const available=Math.max(100,h-cardHeight-144);
 const u=small?Math.min(w*.89,available*1.03):Math.min(w*.54,h*.81,790);
 return {x:(small?w/2:w*(i%2?.706:.294))-places[i].x*u,
 y:(small?59+available*.48:h*.48)-places[i].y*u,u};
}
function flight(from,to,t){
 const middle=4*t*(1-t);
 const u=Math.exp(mix(Math.log(from.u),Math.log(to.u),t))*(1-.21*middle);
 const x=w/2-mix((w/2-from.x)/from.u,(w/2-to.x)/to.u,t)*u;
 const y=h/2-mix((h/2-from.y)/from.u,(h/2-to.y)/to.u,t)*u;
 return {x,y,u};
}
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
const num=i=>String(i+1).padStart(2,"0");
function finish(){
 cancelAnimationFrame(frame);
 if(anim)setStop(anim.to);
 anim=null;travel=0;cam=view(at);paint();
}
function transition(k,from=cam,overview=false){
 cancelAnimationFrame(frame);
 if(!full||!from){setStop(k);finish();return}
 const duration=overview?880:Math.abs(k-at)>1?980:830;
 anim={startFade:travel,from,to:k,elapsed:0,previous:performance.now(),duration,overview};
 frame=requestAnimationFrame(tick);
}
function go(i,direct=false){
 if(reading)closeReader();
 const k=(i+places.length)%places.length;
 if(free){toggleMap(false,k);return}
 if(anim&&anim.to===k)return;
 if(!anim&&at===k&&!direct)return;
 transition(k);
}
function tick(now){
 if(!anim)return;
 const a=anim;
 // Cap a delayed frame so a busy tab cannot swallow the whole journey.
 a.elapsed+=clip(now-a.previous,0,34);a.previous=now;
 const t=clip(a.elapsed/a.duration);
 if(t>=.5)setStop(a.to);
 travel=a.overview?(free?1:1-smooth(t)):Math.max(a.startFade*(1-t),Math.sin(Math.PI*t));
 if(t>=1){finish();return}
 cam=flight(a.from,view(a.to),smooth(t));paint();
 frame=requestAnimationFrame(tick);
}
places.forEach(({id,name,file},i)=>{
 const b=document.createElement("button"),m=document.createElement("button");
 b.setAttribute("aria-label",name);b.className=i===0?"me":"";
 const img=new Image();img.alt="";img.src=asset(file);img.draggable=false;
 const layer=document.createElement("div");layer.className="detail d-"+id;
 layer.setAttribute("aria-hidden","true");
 layer.innerHTML=id==="development"?'<b>const app =</b><b>  build();</b><b>app.run();</b>':'<i></i><i></i><i></i>';
 const label=document.createElement("span");label.textContent=name;b.append(img,layer,label);
 b.style.animationDelay=(-i*.27)+"s";b.title=name;
 b.onclick=e=>{if((skipClick&&e?.detail)||anim)return;if(!free&&at===i)read(i);else go(i,true)};
 m.title=name;m.setAttribute("aria-label",name);m.onclick=()=>go(i,true);
 $("islands").append(b);$("rail").append(m);buttons.push(b);marks.push(m);
});
function setStop(k){
 if(at===k)return;
 if(at>=0)buttons[at].classList.remove("current");
 at=k;buttons[k].classList.add("current");card.classList.toggle("left",k%2===1);card.scrollTop=0;
 const {id,name,tag,summary,fact,section,item}=places[k];
 $("copy").innerHTML='<small>'+tag+'</small><h'+(k?2:1)+'>'+name+'</h'+(k?2:1)+'><p>'+summary+'</p><strong>'+fact+'</strong>';
 $("inside").textContent=section==="projects"?(item==null?"All projects":"Project details"):({about:"About me",skills:"All skills",experience:"View experience",certifications:"View certificates",contact:"Contact me"})[section];
 if(id==="teaching")$("inside").textContent="Teaching details";
 if(id==="development")$("inside").textContent="View internship";
 const url=section==="projects"&&item!=null?github[item]:null;
 $("repo").hidden=!url;
 if(url)$("repo").href=url;
 $("advance").textContent=k===last?"Home ↗":k===0?"Start tour →":"Next →";
 $("counter").textContent=num(k)+" / "+places.length;
 marks.forEach((m,j)=>m.setAttribute('aria-current',String(k===j)));
 cardHeight=$("card").offsetHeight; $("card").classList.toggle("scrollable",$("card").scrollHeight>cardHeight);
 try{history.replaceState(null,"","#"+id)}catch{}
}
function layout(){
 w=map.clientWidth;h=map.clientHeight;small=narrow.matches&&!landscape.matches;
 base=Math.max(16,Math.min((w-24)/8.65,(h-144)/7.2));
 cardHeight=card.offsetHeight;card.classList.toggle("scrollable",card.scrollHeight>cardHeight);
 if(!free){scale=1;dx=dy=0}
 cam=view(at);paint();
}
function point(i,t){
 const a=places[i],b=places[Math.min(i+1,last)];
 return [mix(a.x,b.x,t)+.16*Math.sin(Math.PI*t)*(b.y-a.y),mix(a.y,b.y,t)-.16*Math.sin(Math.PI*t)*(b.x-a.x)];
}
// Reuse the chart geometry rather than rebuilding thousands of points during each frame.
const routePath=new Path2D();
routePath.moveTo(0,0);
for(let n=0;n<last;n++)for(let v=1;v<=32;v++)routePath.lineTo(...point(n,v/32));
const borders=places.map(({x,y},j)=>[0,1,2].map(q=>{
 const shape=new Path2D();
 for(let l=0;l<=80;l++){
  const angle=l*Math.PI/40,r=.47+.039*q+.017*Math.sin(5*angle+j)+.012*Math.cos(8*angle);
  shape.lineTo(x+r*Math.cos(angle),y+.09+r*.77*Math.sin(angle));
 }
 shape.closePath();return shape;
}));
// Draw the route and coastlines once. Move this single layer with the islands.
const density=210;
function bake(){
 canvas.width=9*density;canvas.height=7.2*density;
 ctx.setTransform(density,0,0,density,4.8*density,3.6*density);
 ctx.lineWidth=.004;ctx.strokeStyle="#3581979a";ctx.setLineDash([.013,.018]);
 ctx.stroke(routePath);ctx.setLineDash([]);
 borders.forEach(rings=>rings.forEach((ring,q)=>{
  ctx.lineWidth=.0035;ctx.strokeStyle=["#26758477","#47869e4d","#47869e2b"][q];
  if(!q){ctx.fillStyle="#ecfffa99";ctx.fill(ring)}ctx.stroke(ring);
 }));
}
function paint(){
 scheduled=false;
 if(!cam)return;
 const {x:ox,y:oy,u}=cam;
 const fade=clip((travel-.12)/.78);
 card.style.opacity=1-smooth(fade);
 card.style.translate=(small?0:(at%2?-1:1)*fade*22)+"px "+(small?fade*15:0)+"px";
 canvas.style.transform="translate3d("+(ox-4.8*u)+"px,"+(oy-3.6*u)+"px,0) scale("+(u/density)+")";
 places.forEach((a,j)=>{
  const sx=ox+a.x*u,sy=oy+a.y*u,button=buttons[j];
  const visible=sx>-u*.55&&sx<w+u*.55&&sy>-u*.58&&sy<h+u*.58;
  if(button.hidden===visible)button.hidden=!visible;
  if(!visible)return;
  button.style.transform="translate3d("+(sx-200)+"px,"+(sy-200)+"px,0) scale("+(u/400)+")";
  const label=button.lastChild;
  label.hidden=!free||!!anim;
  if(!label.hidden){
   const text=u<92?num(j):a.name;
   if(label.textContent!==text)label.textContent=text;
   label.style.transform="translateX(-50%) scale("+(400/u)+")";
  }
  button.tabIndex=free||j===at?0:-1;
 });
}
function render(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{if(!anim)cam=view(at);paint()})}}
function toggleMap(value,k=at){
 const from=cam;free=value;map.classList.toggle("free",value);
 ["card","dock","rail"].forEach(id=>$(id).hidden=value);
 $("resume").hidden=$("zoom").hidden=!value;
 $("overview").textContent=value?"Tour":"Map";
 $("tip").textContent=value?"Drag to explore · Select an island":"Scroll to travel · Select an island";
 dx=dy=0;scale=1;
 if(!free){setStop(k);cardHeight=card.offsetHeight;card.style.opacity=0}
 transition(k,from,true);
}
function pan(x,y){
 dx=clip(x,-base*scale*3,base*scale*3);dy=clip(y,-base*scale*3,base*scale*3);render();
}
map.addEventListener("pointerdown",e=>{
 skipClick=false;
 if(free&&anim)finish();
 if(!free){
   if(e.pointerType==="mouse"||anim||e.target.closest(".mast,#rail,#dock,.actions"))return;
   if(e.target.closest("#card")&&$("card").scrollHeight>$("card").clientHeight+1)return;
   drag={tour:true,x:e.clientX,y:e.clientY,id:e.pointerId,from:cam};return
 }
 if(e.target!==map&&!e.target.closest("#water,#islands"))return;
 drag={x:e.clientX,y:e.clientY,a:dx,b:dy,id:e.pointerId};
});
window.addEventListener("pointermove",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(drag.tour){
  if(Math.abs(y)>9)skipClick=true;
  if(full&&Math.abs(y)>Math.abs(x)){
    const amount=Math.min(.44,Math.abs(y)/Math.max(h*.72,200));
    const dest=clip(at-Math.sign(y),0,last);
    if(dest!==at){cam=flight(drag.from,view(dest),amount);travel=Math.sin(Math.PI*amount);if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
  }
  return
 }
 if(Math.hypot(x,y)>5){skipClick=true;pan(drag.a+x,drag.b+y)}
});
window.addEventListener("pointerup",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;
 const y=d.y-e.clientY;
 if(d.tour&&Math.abs(y)>32&&Math.abs(y)>Math.abs(e.clientX-d.x)){
  skipClick=true;go(clip(at+Math.sign(y),0,last))
 }else if(d.tour&&travel)transition(at);
});
window.addEventListener("pointercancel",()=>{if(drag?.tour&&travel)transition(at);drag=null;skipClick=false});
function zoom(mult){
 const prev=scale;scale=clip(scale*mult,.85,4);pan(dx*scale/prev,dy*scale/prev);
}
// Discrete mouse wheels and high-resolution trackpads both advance a stop.
let wheelTime=-1000,wheelSum=0,latched=false;
map.addEventListener("wheel",e=>{
 if(e.ctrlKey||reading)return;
 if(free){e.preventDefault();if(anim)finish();zoom(Math.exp(-e.deltaY*.001));return}
 if(!e.deltaY)return;
 if(e.target.closest("#card")&&$("card").scrollHeight>$("card").clientHeight+1){
  const card=$("card");
  if((e.deltaY>0&&card.scrollTop+card.clientHeight<card.scrollHeight-2)||(e.deltaY<0&&card.scrollTop>0))return;
 }
 e.preventDefault();
 const now=performance.now();
 const reverse=latched&&Math.sign(wheelSum)!==Math.sign(e.deltaY)&&Math.abs(e.deltaY)>4;
 if(now-wheelTime>180||reverse){latched=false;wheelSum=0}
 wheelTime=now;
 if(latched)return;
 wheelSum+=e.deltaY*(e.deltaMode?36:1);
 if(Math.abs(wheelSum)<20)return;
 latched=true;
 const dir=Math.sign(wheelSum);
 if(anim&&!reverse&&now-anim.previous<60&&anim.elapsed<anim.duration*.65)return;
 go(clip((anim?anim.to:at)+dir,0,last));
},{passive:false});
$("plus").onclick=()=>zoom(1.3);$("minus").onclick=()=>zoom(1/1.3);
$("overview").onclick=()=>toggleMap(!free);$("resume").onclick=()=>toggleMap(false);
$("home").onclick=()=>go(0);$("next").onclick=$("advance").onclick=()=>go(at+1);$("prev").onclick=()=>go(at-1);
$("inside").onclick=()=>read(at);$("list").onclick=$("all").onclick=()=>read(-1);
function read(index){
 if(!reading)focusBack=document.activeElement;
 if(anim)finish();reading=true;map.inert=true;document.body.style.overflow="hidden";
 reader.hidden=false;reader.classList.add("open");reader.classList.toggle("focused",index>=0);
 const {section,item}=places[index]||{};
 const sections=[...reader.querySelectorAll("section")];
 const single=index>=0 && sections.some(el=>el.id===section);
 sections.forEach(el=>el.hidden=single&&el.id!==section);
 for(const selector of [".exp-card",".project-card"])reader.querySelectorAll(selector).forEach((el,j)=>el.hidden=single&&item!=null&&item!==j);
 reader.querySelector("footer").hidden=index>=0;
 $("jumpbar").hidden=index>=0;
 $("all").hidden=index<0;reader.scrollTop=0;$("closeReader").focus({preventScroll:true});
}
function closeReader(){
 if(full&&reader.animate){
 const out=reader.animate([{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(16px)"}],{duration:200,easing:"ease-out"});
 out.onfinish=()=>{if(!reading)reader.hidden=true};
 }else reader.hidden=true;
 map.inert=false;reading=false;document.body.style.overflow=free?"hidden":"";
 focusBack?.focus({preventScroll:true});paint()
}
$("closeReader").onclick=closeReader;
document.addEventListener("keydown",e=>{
 if(e.repeat||reading||activeModal||e.altKey||e.metaKey||e.ctrlKey)return;
 if(free){if(e.key.startsWith("Arrow")){e.preventDefault();pan(dx+(e.key==="ArrowLeft"?80:e.key==="ArrowRight"?-80:0),dy+(e.key==="ArrowUp"?80:e.key==="ArrowDown"?-80:0))}return}
 const keys={ArrowRight:at+1,ArrowDown:at+1,PageDown:at+1,ArrowLeft:at-1,ArrowUp:at-1,PageUp:at-1,Home:0,End:last};
 if(Object.hasOwn(keys,e.key)){e.preventDefault();go(keys[e.key])}
});
reader.querySelectorAll("section").forEach(section=>{
 const b=document.createElement("button");
 b.textContent=section.querySelector("h2").textContent;
 b.onclick=()=>{reader.scrollTo({top:section.offsetTop-reader.querySelector(".readerbar").offsetHeight-$("jumpbar").offsetHeight,behavior:full?"smooth":"auto"})};
 $("jumpbar").append(b)
});
const findHash=()=>Math.max(0,places.findIndex(p=>"#"+p.id===location.hash));
const initial=findHash();
reader.hidden=true;reader.querySelector(".readerbar").hidden=false;map.hidden=false;
if("scrollRestoration" in history)history.scrollRestoration="manual";
bake();setStop(initial);layout();
window.addEventListener("resize",layout);
window.addEventListener("hashchange",()=>go(findHash(),true));

