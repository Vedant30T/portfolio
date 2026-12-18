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
 motionUI();if(anim)finish();positionIntro();if(stories&&at!==0)updateStory();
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
  
  if (e.key==="Escape") { if(activeModal) hideModal(); else if(reading) closeReader(); else if(free) toggleMap(false); else if(stories)toggleStory(false); }
  if (e.key==="Tab" && activeModal) {
    const focusable = [...activeModal.querySelectorAll("button,a[href]")].filter(el => el.getClientRects().length);
    const first=focusable[0], last=focusable.at(-1);
    if (e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus();}
    else if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus();}
  }
});


// Animated portfolio scenes. Only the currently selected scene lives in the DOM.
let stories=false;
const studio=$("studio");
function storyArt(i){
 const colors=["#ffc984","#60ecdc","#7ddcff","#62ffc4","#ffcc68","#ff9e91","#62ecff","#b2a4ff","#ff96c9","#ffb570","#7df7d5","#ffcb69","#8ce8fe"];
 const ink="#0a1933",a=colors[i],paper="#fcf7e8";
 const many=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join("");
 const box=(x,y,w,h,c,r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const line=(d,c,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const label=(x,y,t,size=22,c=paper)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" fill="${c}">${t}</text>`;
 const atXY=(x,y,body,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
 const move=(cls,body,delay=0)=>`<g class="${cls}" style="animation-delay:${-delay}s">${body}</g>`;
 const palette=['#ff7699','#7bdde6','#ffbe5e','#997af6','#68dbae'];
 function person(x,y,s,n,job){
  const skin=['#cf8152','#ffcb95','#92513a','#f4aa76'][n%4],shirt=palette[n%5],hair='#231934';
  const dance=job==='dance',type=job==='type',teach=job==='teach';
  const arm=side=>{
   const end=job==='crew'?[35,-65+side*12]:type?[side*21+25,-44]:dance?[side*45,-135]:teach&&side>0?[62,-104]:[side*27,-37];
   const fore=line('M'+side*16+' -82 L'+(side*32)+' '+(dance?-106:-55)+' L'+end.join(' '),skin,11)+dot(...end,6.5,skin);
   return move(dance?'cheer':type?'tapKeys':teach&&side>0?'pointAt':'restArm',fore+(i===4&&side===1?line('M62 -104L84 -127',paper,2):''),n*.17+side*.4);
  };
  const face=dot(0,-109,20,hair)+(n%2?dot(-14,-119,12,hair)+box(-22,-110,38,30,hair):'')+box(-6,-98,12,15,skin)+dot(2,-107,16,skin)+
  '<path d="M-15 -108Q-19 -128 0 -128Q17 -127 19 -114Q8 -111 -1 -117L-11 -107Z" fill="'+hair+'"/>'+dot(-3,-107,1.7,ink)+dot(10,-107,1.7,ink)+line("M1 -100 Q5 -97 9 -101",hair,1.5);
  const legs=job==='crew'?[-1,1].map(side=>move(side<0?'footA':'footB',line('M'+9*side+' -42l'+5*side+' 42',ink,14)+line('M'+(14*side-5)+' 0h15',paper,7))).join(''):line("M-9 -42L-15 0M10 -42L16 0",ink,14)+line("M-19 0h14M12 0h14",paper,7);
  return atXY(x,y,'<ellipse cx="0" cy="4"  rx="35" ry="6" fill="#03132566"/>'+legs+move(dance?'groove':'breatheBody',arm(-1)+box(-21,-89,42,52,shirt,12)+face+arm(1),n*.19),s);
 }
 const display=body=>'<g class="consoleIn">'+box(127,66,466,267,"#587397",22)+box(133,72,454,254,ink,17)+box(145,84,430,231,"#163554",10)+body+"</g>";
 const desk=box(81,360,554,18,"#d58c62")+box(100,376,20,71,ink)+box(604,376,20,71,ink);
 const operator=(x,n)=>person(x,424,1.35,n,'type')+atXY(x+3,311,box(-30,0,84,47,'#8eafd0',5)+dot(12,23,5,paper)+box(-38,44,99,5,paper));
 const keys=(x,y,n)=>many(n,j=>atXY(x,y+j*22,move('codeWrite',box(0,0,74+(j*47)%134,8,[a,'#fff','#9bafff'][j%3],4),3-j*.31)));
 const celebrate=many(30,j=>atXY(70+j*81%580,10,move('confetti',box(0,0,5+j%4,10,palette[j%5],1),j*.37)));
 const nodes=[[213,160],[334,120],[475,143],[508,250],[350,274],[207,241]];
 const links=many(6,j=>'<g class="signals">'+line('M360 204L'+nodes[j].join(' '),a,3)+'</g>'+move('litNode',dot(...nodes[j],13,a),j*.29));
  const ring=(x,y,r,c,w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
 const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
 const stars=many(40,j=>move('twinkle18',dot(45+j*119%620,45+j*67%350,j%3+1,'#a7ecff'),j*.26));
 const pane=(x,y,w,h)=>box(x,y,w,h,'#a7dcff',17)+box(x+4,y+4,w-8,h-8,'#102342',14);
 const rear=(x,y,n)=>atXY(x,y,box(-73,-51,146,18,'#c17954')+box(-48,-93,96,54,'#101f36')+box(-42,-87,84,39,'#29577a')+line('M-31 -74h38M-31 -63h59','#75e7e9',4)+box(-39,-65,78,72,palette[n],26)+move('headTilt',dot(0,-86,34,'#241e33')+(n===1?dot(-25,-104,17,'#241e33')+box(-34,-86,68,46,'#241e33',21):''),n*.6)+box(-46,-32,92,49,'#274366',16)+box(-39,-25,78,30,'#395677',10));
 const planet=(x,y,r,c)=>dot(x,y,r,c)+oval(x,y,r*1.45,r*.18,'#ffffff52');
 const room=(c)=>box(56,45,608,327,c,30)+box(56,335,608,42,'#0c1737',10)+line('M65 335H655','#92e2fd',3);

 // Local origin at the shoes. Mirror the figure, leaving labels readable.
 function cast(x,y,k,dir,role,color,action='',woman=false){
  const hair='#201b35',skin=woman?'#ffba8b':'#ffc695',gold='#ffcf66',off=role==='police',grad=role==='graduate',lab=role==='lab';
  const suit=off?'#294473':lab?'#e9f6ff':color;
  const hat=off?'<path d="M-35 -178L-42 -193L0 -206L42 -191L32 -174Z" fill="#15284e"/>'+box(-31,-181,76,8,'#101c39',4)+dot(9,-191,7,gold):
    grad?'<path d="M-55 -184L0 -206L55 -184L0 -164Z" fill="#111a33" stroke="#efbe59" stroke-width="3"/>'+line('M-44 -182v47',gold,3)+dot(-44,-135,5,gold):'';
  const head=(woman?dot(-29,-161,19,hair)+box(-35,-164,54,62,hair,18):'')+dot(0,-151,33,hair)+dot(6,-147,29,skin)+dot(-20,-147,7,skin)+
   '<path fill="#201b35" d="M-28 -143Q-42 -179 -8 -184Q26 -192 36 -159Q20 -158 9 -168Q-5 -155 -17 -158L-18 -140Z"/>'+
   dot(5,-146,3.2,hair)+dot(25,-146,3.2,hair)+line('M10 -135q6 6 13 -1','#9c433a',2.7)+
   (lab||role==='boy'?ring(4,-146,9,hair,2.5)+ring(26,-146,9,hair,2.5)+line('M13 -146h4M-5 -146l-14 -3',hair,2):'')+hat;
  const legs=[-1,1].map((side,n)=>move(n?'strideR':'strideL',line('M'+12*side+' -56l'+5*side+' 49','#152342',17)+line('M'+(17*side-6)+' -5h19',paper,10))).join('');
  const collar=off?box(-26,-74,52,7,hair)+box(-6,-75,13,9,gold,2)+label(12,-92,'★',17,gold):
    lab?'<path d="M-14 -117L1 -77L16 -117Z" fill="#1680a3"/>'+box(-19,-91,15,19,'#5ea6cf',2)+line('M-16 -79h9',paper,3):
    grad?line('M-21 -112L0 -79L21 -112',gold,6):line('M-12 -114Q0 -95 12 -114','#ffffffa6',5);
  const extended=['handoff','take','offer'].includes(action);
  const arm=action==='point'?'M23 -101L48 -117L62 -151':extended?'M23 -101L46 -86L76 -99':
    action==='waveHi'?'M23 -101L49 -78L57 -134':'M23 -101L43 -77L52 -57';
  const hand=action==='point'?[62,-151]:extended?[76,-99]:action==='waveHi'?[57,-134]:[52,-57];
  return atXY(x,y,'<g transform="scale('+dir+' 1)">'+oval(0,0,49,7,'#09132a55')+legs+
    line('M-22 -102L-36 -75L-24 -57',suit,17)+dot(-24,-57,9,skin)+box(-28,-118,57,66,suit,13)+collar+
    move('nod19',head,x*.023)+move('arm19 '+action,line(arm,suit,18)+dot(...hand,9,skin))+'</g>',k);
 }
 const ribbon=(x,y,w,text,c)=>box(x-w/2,y-24,w,42,c,20)+label(x,y+4,text,19,ink);
 const bulbs=many(13,j=>move('twinkle18',dot(83+j*46,54+Math.sin(j*Math.PI/12)*28,5,'#ffdd88'),j*.47));
 const flags=line('M70 52Q360 112 650 52','#f7d791',2)+bulbs;
 let art='';
 switch(i){
 case 0:{
  const city=many(34,j=>{
    const x=j*33-49,y=297-(j*67%105);
    return box(x,y,31,340-y,['#332d51','#303859','#202e50'][j%3],2)+
      many(3,k=>many(5,m=>((m+j*7+k*5)%4&&y+m*15<319)?box(x+5+k*8,y+6+m*15,3.4,6,(m+j)%3?'#ffba6a':'#82dfef',1):''));
  });
  const cable=line('M-55 296 Q96 300 154 154 Q259 406 399 154 Q487 308 710 296','#ffe2b2',2)+
    many(17,j=>line('M'+(154+j*14.4)+' '+(155+Math.sin(Math.PI*j/17)*120)+'V302','#ffe7c390',1.3))+
    many(2,j=>atXY(154+245*j,154,line('M-11 177L0 -11L11 177M-5 70H5M-8 116H8','#123450',7)+line('M-12 177L-1 -11L10 177','#ffda8a',2)+dot(0,-12,3,'#ff8c57')));
  art='<defs><linearGradient id="dusk" x2="0%" y2="100%"><stop stop-color="#07132e"/><stop offset=".35" stop-color="#504783"/><stop offset=".65" stop-color="#ff8668"/><stop offset="1" stop-color="#ffcd83"/></linearGradient><linearGradient id="bay" x2="0%" y2="100%"><stop stop-color="#644372"/><stop offset="1" stop-color="#06142a"/></linearGradient><radialGradient id="aura"><stop stop-color="#ffbb59"/><stop offset="1" stop-color="#ff7150" stop-opacity="0"/></radialGradient></defs>'+
    box(-600,-30,2000,370,'url(#dusk)',0)+dot(244,218,159,'url(#aura)')+dot(244,218,74,'#ffda90')+
    many(45,j=>dot(j*83%720,22+j*41%152,j%3*.5+.45,'#fff3dcaa'))+
    move('flyBy',line('M47 126q10 -11 20 0q10 -11 20 0M93 102q8 -8 16 0q8 -8 16 0',ink,3))+
    city+box(-600,333,2000,210,'url(#bay)',0)+
    many(65,j=>move('sparkBay',line('M'+(j*47%780-23)+' '+(340+j*13%114)+'h'+(j%6*5+4),j%3?'#eea37585':'#7fd0fc80',1.7),j*.31))+
    cable+box(-100,302,930,8,'#13203b')+line('M-100 302H780','#ffd097',2)+
    move('traffic',dot(13,299,2.7,'white')+box(17,296,14,6,'#fc7653',2)+dot(34,299,2,'#fff'))+
    box(-600,414,2000,80,'#0c1c38',0)+line('M-70 413H900','#fcac78',3)+
    many(19,j=>line('M'+(j*50-75)+' 416l'+(j-7)*11+' 70','#273251',1.6));
  break;
 }
 case 1:{
  const chips=['React','Python','Java','SQL','Git','Node.js'];
  art=stars+many(3,j=>'<ellipse cx="360" cy="228" rx="259" ry="108" fill="none" stroke="#97ebff66" stroke-width="2" transform="rotate('+(j-1)*34+' 360 228)"/>')+
    move('coreSpin',many(12,j=>'<g transform="rotate('+30*j+' 360 228)">'+box(353,142,14,22,'#94ffeb',5)+'</g>')+ring(360,228,62,'#71efdf',4))+
    dot(360,228,55,'#102947')+label(360,238,'&lt;/&gt;',34,'#adfffa')+
    many(6,j=>{const x=360+249*Math.cos(j*Math.PI/3),y=228+176*Math.sin(j*Math.PI/3);return line('M360 228L'+x+' '+y,'#ffffff26',2)+
    atXY(x,y,move('chip18',box(-58,-30,116,60,'#051636',15)+box(-55,-27,110,54,palette[j%5],13)+label(0,8,chips[j],23,ink),6-j))+
    '<circle r="6" fill="#fff"><animateMotion dur="2.4s" begin="'+j*.4+'s" repeatCount="indefinite" path="M'+x+' '+y+'L360 228"/></circle>'});
  break;
 }
 case 2:{
  const page=box(0,0,237,248,'#fff6dd',16)+box(12,14,213,38,'#1f386d')+dot(34,33,9,'#ffb367')+
   move('loadFirst',box(12,63,213,87,'#55bcbf')+dot(180,89,15,'#fff0a1')+'<path d="M15 148L90 79L160 148L192 119L222 148Z" fill="#225571"/>')+
   many(3,j=>move('loadFirst',box(13+j*73,161,65,64,palette[j],10)+line('M'+(23+j*73)+' 208h42',paper,5),-j*.45-.8));
  art=stars+pane(58,90,261,267)+label(189,139,'index.html',21,a)+keys(83,169,7)+move('shipCode',label(350,230,'➜',40,'#ffdf82'))+atXY(387,90,page)+
   move('pointer18','<path d="M526 243l12 47 9 -16 15 15 8 -9 -16 -14 15 -7Z" fill="white" stroke="#183459" stroke-width="3"/>')+
   move('loadFirst',box(243,381,234,46,'#85efd2',22)+label(360,412,'✓  Published',22,ink),-2.2);break;
 }
 case 3:{
  const print=many(7,j=>'<path d="M'+(273+j*5)+' 186q-14 -'+(100-j*7)+' '+(38-j*3)+' -'+(74-j*5)+'t'+(30-j*3)+' 73" fill="none" stroke="#81ffee" stroke-width="2.5"/>');
  art=room('#183554')+pane(159,49,417,176)+label(367,86,'DIGITAL FORENSICS',21,a)+print+
    box(384,111,147,81,'#193e50')+label(456,140,'SHA-256',19,paper)+move('hashOK',label(456,173,'✓ Match',21,'#8ef8c5'))+
    move('labScan',box(235,105,133,3,'#fff088'))+
    cast(115,383,1.24,1,'police',ink,'offer')+cast(293,389,.99,-1,'lab',ink,'offer')+cast(582,391,1.1,-1,'lab',ink,'point',true)+
    box(185,298,344,20,'#92b8cf')+box(199,318,316,74,'#0b2037')+ribbon(357,358,282,'Evidence intake','#aae9ed')+
    move('bag19',box(174,222,51,67,'#c2faff',5)+box(179,228,41,6,'#f37769')+box(187,239,25,42,ink,4)+box(190,243,19,29,'#5497bd',2)+dot(199,277,2,paper))+
    box(366,242,118,57,'#477093')+dot(425,269,9,'#98f2ff')+box(355,292,140,7,'#d5e9ff')+
    label(111,425,'Police',19)+label(420,425,'Digital forensic analysts',19);break;
 }
 case 4:{
  art=room('#87523c')+box(139,59,490,225,'#ffd794',9)+box(148,68,472,206,'#123e3b')+
   label(385,110,'Python lab',26,'#ffdf85')+label(380,154,'for n in range(5):',23)+label(393,188,'print(n * n)',21)+
   many(5,j=>move('resultStep',label(266+j*56,239,String(j*j),27,a),-j*.45))+
   person(119,355,1.54,2,'teach')+
   rear(245,420,0)+rear(407,420,1)+rear(569,420,3)+move('ask18',line('M593 371l19 -23 11 -46','#ffbb83',13)+dot(623,300,10,'#ffbb83'));break;
 }
 case 5:{
  const icons=[line('M-47 0h19l10 -25 20 51 14 -39 9 13h22',ink,6),
   '<path d="M-30 -25L0 -35L30 -25V0Q29 22 0 35Q-30 22 -30 0Z" fill="#22365a"/>'+line('M-14 0l10 9 17 -19',paper,5),
   box(-32,-30,64,60,ink)+box(-26,-11,52,35,paper)+label(0,18,'★',29,'#df8251')];
  art=stars+box(47,262,626,12,'#987cbe')+oval(360,413,306,23,'#100e2e')+
   many(3,j=>atXY(74+j*197,75,move('gallery'+j,pane(0,0,178,176)+box(9,10,160,102,palette[j],10)+atXY(89,62,icons[j])+label(89,149,['NetPulse','AI Evidence','Evenzaa'][j],23))))+
   move('tourBoy',cast(73,410,.99,1,'boy','#4e9bec','point'))+
   many(3,j=>atXY(163+j*197,47,move('pick'+j,dot(0,0,18,'#7effca')+line('M-8 0l6 6 10 -12',ink,4))));
  break;
 }
 case 6:{
  art=stars+many(2,j=>atXY(109+j*502,217,box(-48,-93,96,184,ink)+many(4,k=>box(-40,-82+42*k,80,36,'#315681')+move('litNode',dot(-26,-64+k*42,5,'#7effc2'),k*.5)+line('M-10 '+(-64+k*42)+'h37','#94bccf',4))))+
    pane(190,70,340,258)+label(360,120,'NetPulse',31,a)+many(5,j=>line('M213 '+(153+j*32)+'h294','#2e5173',1))+
    '<g class="tracePulse">'+line('M211 221H245L273 170L310 275L341 141L385 255L412 196L434 221H511',a,5)+'</g>'+
    line('M109 310V379H611V310','#498bb6',5)+move('packet18',box(97,367,26,23,'#81ffdd',6))+move('pulse18',ring(611,379,20,a));break;
 }
 case 7:{
  art=stars+many(3,j=>atXY(80,68+j*112,box(0,0,154,75,'#26254c')+label(77,46,['Hash','Metadata','Custody'][j],20)+
   '<g class="signals">'+line('M154 38L256 '+(149-j*112),'#90d6ff',3)+'</g>'))+
    '<path d="M355 107L466 68L577 107V205Q576 299 466 344Q355 299 355 205Z" fill="#342775" stroke="#c3adff" stroke-width="6"/>'+
    many(3,j=>move('bootChip',dot(465,128+j*59,11,palette[j]),-j*.55))+
    move('verifiedTick',dot(466,199,71,'#55ecc6')+line('M430 198l24 24 48 -53',ink,14))+
    label(457,403,'Integrity checks',26);break;
 }
 case 8:{
  const speaker=x=>atXY(x,241,box(-34,0,68,113,'#100d29',7)+box(-29,5,58,103,'#343053',5)+dot(0,29,16,ink)+dot(0,29,8,'#a0efff')+dot(0,77,25,ink)+move('litNode',dot(0,77,14,'#ed769e'))+dot(-18,117,6,ink)+dot(18,117,6,ink));
  const rig=many(7,j=>atXY(119+j*80,88,box(-14,-9,28,19,ink,4)+dot(0,7,8,'#ffdb9a')));
  const crew=(x,n)=>person(x,361,1,n,'crew')+box(x-22,231,44,12,'#ffd46d')+box(x-24,241,53,5,'#ff9b41');
  const beams='<g class="beam"><path d="M116 100L200 363H390Z" fill="#ffe87955"/></g><g class="beam reverse"><path d="M592 100L300 363H507Z" fill="#85edff66"/></g>';
  const show=person(245,355,.98,1,'dance')+person(475,355,.98,0,'dance')+person(360,355,1.08,4,'teach')+box(300,291,121,71,'#24204c')+many(9,j=>move('activity',box(313+j*11,303,6,42,palette[j%5]),j*.23));
  const audience=many(9,j=>person(61+j*75,451+j%2*9,.85+j%3*.09,j,'dance'));
  art=box(38,361,644,25,'#100f2d')+box(51,365,618,4,'#ffcb85')+
    many(2,j=>atXY(84+j*530,76,line('M0 285V0H20V285M0 0L20 38L0 76L20 114L0 152L20 190L0 228L20 266','#adb4d8',5)))+
    move('raiseRig',box(77,73,566,24,'#332b53')+rig)+
    move('screenIn',box(105,103,508,249,'#311944',9)+box(113,111,492,232,'#722773')+label(360,185,'Evenzaa',58)+line('M240 202H480','#ffc785',3))+
    move('showTime',beams+show)+
    move('rollLeft',speaker(136))+move('rollRight',speaker(584))+
    move('crewLeft',crew(74,2))+move('crewRight','<g transform="translate(720 0) scale(-1 1)">'+crew(74,1)+'</g>')+
    move('guestsIn',audience)+move('showTime',many(18,j=>move('equalizer',box(110+j*28,367,18,9,palette[j%5],3),j*.37)))+move('finale',celebrate)+
    move('setupTitle',label(360,49,'STAGE SETUP',22,'#ffe1a8'))+
    move('liveTitle',label(360,49,'●  LIVE',22,'#ffd7da'))+
    move('finale',label(360,49,'THANK YOU!',26,'#ffeaad'));
  break;
 }
 case 9:{
  art=stars+flags+box(154,110,410,222,'#ffdc9c')+many(9,j=>box(140+j*49,101,49,51,j%2?'#fff0c9':'#ef7259',14))+
   label(360,185,'QuickEvent Hub',27,ink)+box(165,227,387,84,'#653649')+
   cast(360,333,.53,1,'vendor','#fc8268','waveHi',true)+box(138,286,445,77,'#aa5053')+
   many(3,j=>box(169+j*129,193,124,30,'#ffe8b6')+label(231+j*129,214,['Tent','Lights','Seats'][j],17,ink))+
   cast(94,367,.83,1,'boy','#3c92c4','waveHi')+cast(617,373,.92,-1,'guest','#ef819b','',true)+
   move('queue19',cast(190,427,.78,1,'guest','#82dbbe','',true)+cast(290,433,.82,1,'boy','#ff885e','offer'))+
   move('ticket19',box(339,323,47,29,'#fff7b7',3)+label(362,345,'✓',21,ink))+
   move('guests19',cast(466,425,.86,1,'guest','#a38af2','waveHi',true)+cast(556,426,.71,1,'boy','#ffc24e'))+
   move('book19',ribbon(471,257,145,'✓ Booked','#84f4c7'));break;
 }
 case 10:{
  const cells=[0,1,4,2,8];
  art=stars+pane(218,65,284,284)+line('M313 76V338M407 76V338M230 160H490M230 254H490','#648aab',4)+
   cells.map((n,j)=>atXY(266+n%3*94,113+Math.floor(n/3)*94,move('turn'+j,j%2?ring(0,0,25,'#ffa891',10):line('M-21 -21L21 21M21 -21L-21 21','#7bfad0',10)))).join('')+
   cast(106,375,1.13,1,'boy','#159e9a','playX')+cast(614,375,1.13,-1,'player','#e57865','playO',true)+
   many(2,j=>atXY(j?548:172,319,box(-26,0,52,35,ink)+move(j?'padO':'padX',box(-24,-12,48,29,j?'#ffab81':'#7df9ca')+label(0,10,j?'O':'X',21,ink))))+
   move('turnX',ribbon(112,106,137,'X turn','#7bfad0'))+move('turnO',ribbon(606,106,137,'O turn','#ffa891'))+
   move('win18',line('M230 77L490 337','#ffdd7b',6)+ribbon(360,404,161,'X wins!','#ffe490')+celebrate);break;
 }
 case 11:{
  const scroll=box(278,209,164,104,'#df9f41',6)+box(282,213,156,96,'#fff6d8',3)+box(288,219,144,84,'#eac67d',2)+box(290,221,140,80,'#fffbee',2)+label(360,248,'Certificate',21,ink)+
    line('M309 261h102M309 273h62','#81a1ba',3)+line('M306 291l9 -8 -3 9 20 -5',ink,2)+dot(401,284,12,'#ffb52e')+label(401,289,'★',14,ink);
  art=stars+many(2,j=>atXY(j?648:72,36,'<path d="M0 0L'+(j?-280:280)+' 355H0Z" fill="#ffdfa717"/>'+box(-14,0,28,352,'#842e54')+box(-18,22,36,13,'#ffdc8d')))+
   flags+label(360,122,'Award ceremony',29,'#ffdc88')+box(58,369,604,28,'#a95849')+box(43,396,634,23,'#edaf61')+
   move('present19',cast(194,371,1.1,1,'host','#316999','handoff',true))+
   move('accept19',cast(526,371,1.1,-1,'graduate','#353568','take'))+
   move('scroll19',scroll)+move('applause19',celebrate+many(5,j=>atXY(376+j*45,154+j%2*21,move('twinkle18',label(0,0,'✦',25,'#ffdf7b'),j*.4))));
  break;
 }
 case 12:{
  const mail=box(-31,-20,62,40,paper,5)+line('M-29 -16L0 4L29 -16','#ee745b',4);
  art=stars+planet(517,108,45,'#ffbd91')+many(16,j=>box(35+j*42,373-(j*37%96),38,120,'#111a3a')+box(44+j*42,387-(j*37%96),8,10,'#ffce79'))+
   '<path d="M225 301Q366 13 546 210" fill="none" stroke="#b6ecff" stroke-width="3" stroke-dasharray="5 9"/>'+
   cast(142,410,1.13,1,'boy','#418bf3','waveHi')+box(49,326,273,15,'#a96854')+box(64,341,15,71,ink)+box(295,341,15,71,ink)+
   box(156,262,131,64,'#506caa')+label(222,305,'@',32)+box(144,321,153,7,'#bce6ff')+
   pane(477,159,148,228)+box(489,183,124,178,'#bce5f4')+box(532,168,38,6,'#7f9bcd')+dot(550,373,6,paper)+
   move('mail19',atXY(225,301,mail))+move('hello19',box(81,94,192,57,paper,22)+label(177,131,'Hello, Vedant!',22,ink))+
   move('reply19',dot(551,244,32,'#178a81')+line('M535 243l12 13 19 -25',paper,6)+label(551,307,'Delivered',20,ink)+box(278,80,169,58,'#93f3ce',23)+label(362,117,'Let’s talk!',22,ink));
  break;
 }
 }
 return `<svg viewBox="0 0 720 470" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <ellipse cx="360" cy="410" rx="322" ry="36" fill="#030b2055"/>
 ${many(28,j=>dot(53+j*83%626,35+j*107%310,j%3+1,'#ffffff66'))}
 <g class="episode ep${i}">${art}</g></svg>`;
}
// The figure is articulated in local coordinates. A shared timeline drives
// the hands, rope and real HTML card, so the grip survives viewport changes.
let introFrame=0, introStart=0, introActive=false;
const actor=$('actor');
function resetIntro(){
 cancelAnimationFrame(introFrame);introActive=false;
 actor.style.display='none';$('backBeach').style.opacity='';$('backBeach').style.pointerEvents='';card.style.setProperty('--pull','0px');
}
function startIntro(){
 resetIntro();
 if(!stories||at!==0||free)return;
 actor.style.display='block';
 introActive=true;introStart=performance.now();
 positionIntro();
}
let anchor=0,floorY=0,unit=1,cardTravel=0,handle=220;
function positionIntro(){
 if(!introActive)return;
 const top=small?(card.offsetTop||h-123-cardHeight):(card.offsetTop||h*.5)-cardHeight*.5;
 anchor=small?w*.54:(card.offsetLeft||w*.60);
 floorY=small?top:Math.min(h*.84,top+cardHeight*.98);
 unit=small?Math.min(w/390,Math.max(80,top-94)/345):Math.min(w/760,h/515,(floorY-74)/343);
 unit=Math.max(.38,unit*.84);
 handle=Math.min(220,(floorY-top-24)/unit);
 cardTravel=w-(small?(w-(card.offsetWidth||w*.92))/2:anchor)+24;
 const horizon=studio.querySelector('svg');const extent=(small?top:h)*1.0;const span=470*w/extent;horizon.setAttribute('viewBox',[(small?245:span*.32)-span/2,0,span,470].join(' '));horizon.style.height=extent+'px';horizon.style.top=extent/2+'px';
 cancelAnimationFrame(introFrame);pose(performance.now());
}
function pose(now){
 if(!introActive)return;
 const t=full?Math.max(0,(now-introStart)/1000):10;
 const e=(a,b)=>smooth(clip((t-a)/(b-a)));
 const walk=clip(t/3.25),arrive=walk*.75+smooth(walk)*.25;
 const grip=e(3.14,3.64),pull=e(3.88,5.18),release=e(5.17,5.55);
 const strain=e(3.57,4.1)-e(4.9,5.32),reach=e(6.32,6.96),lift=e(6.99,7.69),rest=e(7.6,8.43);
 const bend=reach-lift,shift=cardTravel*(1-pull)-unit*10*Math.sin(Math.PI*e(5.17,5.51));
 card.style.setProperty('--pull',shift+'px');
 const u=unit,sign=$('backBeach'),sw=small?Math.min(136,w*.36):Math.max(114,Math.min(202,174*u)),sh=sw*98/212;
 const end=small?w*.7:anchor-65*u,land=small?w*.76:anchor-sw*.53-4;
 const wait=small?w*.28:land-sw*.55-87*u;
 const start=small?w*.14:Math.max(w*.13,wait-246*u);
 const x=mix(mix(start,small?w*.67:anchor-42*u,arrive),wait,pull)+reach*(land-wait-69*u)+rest*(end-land+69*u);
 const y=floorY;
 const angle=arrive*(small?6:10)*Math.PI-pull*4*Math.PI+reach*2*Math.PI+rest*2*Math.PI;
 const step=clip(e(0,.25)-e(2.94,3.25)+Math.sin(pull*Math.PI)+Math.sin(reach*Math.PI)+Math.sin(rest*Math.PI));
 const hip=96+Math.abs(Math.sin(angle))*5*step-16*strain-48*bend;
 const lean=grip*8-32*strain-8*release+23*bend+rest*13;
 const drop=clip((t-5.65)/.64),bounce=Math.sin(Math.PI*e(6.29,6.6));
 const high=small?Math.max(110,y-260*u):Math.max(82,y-cardHeight-28);
 const sx=mix(mix(small?land:anchor+sw*.52,land,e(5.25,5.84)),end-Math.max(78*u,sw*.48+18*u),rest);
 const sy=mix(high,y-sh*.47,drop*drop)-bounce*13*u-lift*91*u-rest*8*u;
 const rot=-10+drop*17-14*lift;
 sign.style.setProperty('--bx',sx-sw/2+'px');sign.style.setProperty('--by',sy-sh/2+'px');
 sign.style.setProperty('--bw',sw+'px');sign.style.setProperty('--turn',rot+'deg');
 sign.style.opacity=e(5.21,5.55);
 sign.style.pointerEvents=t>5.55?'auto':'none';
 const pen=(d,c,r)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+r+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
 const circ=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const skin='#ffc596',coat='#3082dc',hair='#242039',ink='#172345';
 function leg(side){
  const dx=side*Math.sin(angle)*step,up=Math.max(0,side*Math.cos(angle))*step;
  const foot=side*(18+15*strain)+dx*32-rest*(side===1?21:10),fy=-10-17*up;
  return pen('M'+11*side+' '+(-hip)+'L'+(side*15+dx*19+24*bend+16*up)+' '+(-hip*.57-11*up)+'L'+foot+' '+fy,side<0?'#192748':'#263e69',23)+pen('M'+foot+' '+(fy-4)+'l12 4h-16','#fff7dc',15)+pen('M'+(foot-9)+' '+(fy+6)+'h27','#72dff7',5);
 }
 const flex=grip-release,handX=mix(28+24*Math.sin(angle)*step,93-35*strain,flex);
 const hx=(sx-x)/u,hy=(sy-y+sh*.36)/u;
 const rightX=mix(mix(handX,hx,reach),65,rest),rightY=mix(mix(-hip+4,-127+14*strain,flex),hy,reach)*(1-rest)-rest*123;
 const leftX=mix(mix(-31-23*Math.sin(angle)*step,handX-20,flex),Math.max(hx,-92),rest);
 const leftY=mix(mix(-hip+3,-118+14*strain,flex),hy,rest);
 const arm=(s,tx,ty)=>{
  const ax=s*21+lean*.91,ay=-hip-45+s*lean*.32;
  return pen('M'+ax+' '+ay+'L'+((ax+tx)*.5+s*8)+' '+((ay+ty)*.5+16)+'L'+tx+' '+ty,s>0?coat:'#1f61b6',20)+circ(tx,ty,10,skin)
 };
 const rx=(anchor+shift-x)/u,ry=small?0:-125;
 const rope=flex>0?'<g opacity="'+flex+'">'+pen('M'+(handX-21)+' -115 Q'+(handX+rx)/2+' '+((-127+ry)/2+38*(1-strain))+' '+rx+' '+ry,'#ffda87',5)+circ(rx,ry,8,'#ffab49')+'</g>':'';
 const head='<g transform="translate(1 -100) rotate('+(-lean*.55)+')">'+
 circ(-37,3,9,skin)+circ(37,3,9,skin)+circ(0,0,40,skin)+
 '<path fill="#211e35" d="M-38 6Q-52 -12 -41 -31L-49 -30Q-41 -49 -13 -47L-22 -55Q6 -57 24 -44Q50 -41 42 0L32 -17Q24 -14 13 -26Q4 -12 -25 -13L-31 4Z"/>'+
 pen('M-32 -33Q-18 -45 1 -40','#433c61',5)+
 '<g fill="none" stroke="#25233c" stroke-width="3"><rect x="-32" y="-7" width="30" height="22" rx="9"/><rect x="4" y="-7" width="30" height="22" rx="9"/><path d="M-2 0H4M-32 -2L-38 -5M34 -2L39 -5"/></g>'+
 [-15,19].map(j=>circ(j,4,5,hair)+circ(j+1,2,1.8,'white')+circ(j*1.32,20,4.5,'#f6967c')).join('')+
 pen('M-6 21Q1 30 10 20','#803938',3)+'</g>';
 const body='<g transform="translate(0 '+(-hip)+') rotate('+lean+')"><path d="M-29 1L-30 -45Q-27 -68 0 -63Q30 -65 30 -43L29 1Z" fill="#347fea" stroke="#193d7e" stroke-width="3"/>'+pen('M-23 -55Q-4 -30 24 -55','#84efff',10)+pen('M-6 -40v14M6 -40v11','white',3)+'<path d="M-15 -21H15L21 -7H-21Z" fill="#1754a7"/>'+head+'</g>';
 actor.innerHTML='<g opacity="'+e(0,.35)+'" transform="translate('+x+' '+y+') scale('+u+')"><ellipse rx="56" ry="6" fill="#08112977"/>'+rope+leg(-1)+leg(1)+body+arm(-1,leftX,leftY)+arm(1,rightX,rightY)+'</g>';
 if(t<8.5)introFrame=requestAnimationFrame(pose);
}
function updateStory(){
 if(!stories)return;
 studio.innerHTML=storyArt(at);
 if(!full)studio.querySelector('svg').pauseAnimations?.();
 map.setAttribute('data-story',places[at].id);
}
function toggleStory(value){
 if(reading||activeModal)return;
 if(anim)finish();
 if(free)toggleMap(false,at);
 stories=value;
 map.classList.toggle('stories',stories);
 $('backBeach').hidden=!stories;

 resetIntro();if(stories)updateStory();else studio.innerHTML='';
 waterHint();layout();startIntro();
}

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
 ['evenzaa','Evenzaa','shop.webp',-3.91,.87,'Event management','Find vendors for an event by browsing service categories. Vendors can register and create a business listing.','Next.js · Express · TiDB Cloud','projects',2],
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
function along(a,b,t){
 const n=places.length;
 let distance=(b-a)%n;
 if(distance>n/2)distance-=n;
 if(distance< -n/2)distance+=n;
 return a+distance*t;
}
function advanceTour(dir){
 if(!reading&&!free)go(at+dir);
}
function startBeach(){
 if(stories)toggleStory(false);
 go(0);
}

const lerpView=(a,b,t)=>({z:along(a.z,b.z,t),x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),u:mix(a.u,b.u,t)});
function view(i,overview=free) {
 if(overview){const u=base*scale;return {z:i,x:w/2+.27*u+dx,y:h/2-.03*u+dy-(small?30:0),u}}
 const available=Math.max(90,h-cardHeight-(small?205:144));
 const u=small?Math.min(w*.89,available*1.03):Math.min(w*.54,h*.81,790);
 return {z:i,x:(small?w/2:w*(i%2?.706:.294))-places[i].x*u,
 y:(small?80+available*.5:h*.48)-places[i].y*u,u};
}
function flight(from,to,t){
 const middle=4*t*(1-t);
 const u=Math.exp(mix(Math.log(from.u),Math.log(to.u),t))*(1-(small ? .09 : .19)*middle);
 const x=w/2-mix((w/2-from.x)/from.u,(w/2-to.x)/to.u,t)*u;
 const y=h/2-mix((h/2-from.y)/from.u,(h/2-to.y)/to.u,t)*u;
 return {x,y,u,z:along(from.z,to.z,t)};
}
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
const num=i=>String(i+1).padStart(2,"0");
const wrap=i=>(i+places.length)%places.length;
let pending=0;
function finish(){
 cancelAnimationFrame(frame);
 if(anim)setStop(anim.to);
 anim=null;travel=0;cam=view(at);paint();
 const step=pending;pending=0;
 if(step&&!free&&!reading)advanceTour(step);
}
function transition(k,from=cam,overview=false,start=0,speed=0,back=false){
 cancelAnimationFrame(frame);
 pending=0;anim=null;
 if(!full||!from){setStop(k);finish();return}
 const distance=Math.min(Math.abs(k-at),places.length-Math.abs(k-at));
 const duration=back?260:overview?680:distance>1?820:start?
   clip(620*(1-start)-speed*85,290,590):small?650:740;
 anim={from,origin:at,to:k,elapsed:0,previous:performance.now(),duration,overview,
   start,back,fade:travel,target:view(k),slope:clip(speed*duration/1000/(1-start),0,2.25)};
 frame=requestAnimationFrame(tick);
}
function go(i,direct=false){
 if(reading)closeReader();
 const k=wrap(i);
 if(free){toggleMap(false,k);return}
 if(anim&&anim.to===k)return;
 if(!anim&&at===k&&!direct)return;
 transition(k,cam,false,0,0,!!anim&&at===k);
}
function tick(now){
 if(!anim)return;
 const a=anim;
 a.elapsed+=clip(now-a.previous,0,42);a.previous=now;
 const t=clip(a.elapsed/a.duration);
 if(t>=1){finish();return}
 // Continue the same path at the release velocity, easing to rest.
 const p=a.start+(1-a.start)*(smooth(t)+a.slope*t*(1-t)*(1-t));
 if(p>=.5)setStop(a.to);
 // Blend in the newly measured card height without a jump at the midpoint.
 const end=p<.5?a.target:lerpView(a.target,view(a.to),smooth(2*p-1));
 travel=a.overview?(free?1:1-smooth(t)):a.back?a.fade*(1-smooth(t)):Math.sin(Math.PI*p);
 cam=flight(a.from,end,p);paint();
 frame=requestAnimationFrame(tick);
}
// Coastline and shallow reef. The two foam crests travel toward shore in sequence.
function tideLayer(i){
 const base=document.createElement('div');
 base.className="tide";
 base.setAttribute("aria-hidden","true");
 const curve="M-191 -14 C-190 -70 -154 -81 -128 -118 S-61 -174 -19 -166 S50 -183 90 -157 S134 -118 160 -76 S202 -21 187 26 S156 69 144 105 S87 160 43 155 S-19 183 -67 163 S-96 134 -138 114 S-193 47 -191 -14Z";
 const shell=(content,cls)=>`<svg class="${cls}" viewBox="-240 -240 480 480" focusable="false">${content}</svg>`;
 const crest=shell(`<path d="${curve}" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-dasharray="94 9 12 5 38 2 4 11 66 28"/>
  <path d="${curve}" transform="scale(1.023)" fill="none" stroke="#eeffff" stroke-width="1.8" stroke-dasharray="18 11 2 4 6 8 45 50"/>`,"crest");
 const palm=`<ellipse cx="0" cy="2" rx="19" ry="5" fill="#a66c3e" opacity=".3"/>
 <path fill="#995a32" d="M-4 2 Q1 -20 -14 -40 Q6 -24 4 2Z"/>
 <g transform="translate(-12 -37)">
 <path fill="#126b62" d="M0 0Q-26 -12 -32 11Q-15 2 0 0Q-15 7 -9 25Q-4 9 0 0Q13 6 17 19Q21 1 0 0"/>
 <path fill="#159975" d="M0 0Q-18 -23 -32 -6Q-19 -9 0 0Q1 -27 22 -22Q8 -15 0 0Q22 -15 31 3Q15 -2 0 0"/>
 <path fill="#60c878" d="M0 0Q-20 -18 -9 -29Q1 -20 0 0Q10 -13 24 -7Q10 -9 0 0"/>
 </g>`;
 const sign=i%2?-1:1;
 base.innerHTML=shell(`<defs>
  <linearGradient id="sand${i}" x2=".4" y2="1"><stop stop-color="#fff9d7"/><stop offset=".67" stop-color="#ffe4a6"/><stop offset="1" stop-color="#e9ad64"/></linearGradient>
 </defs>
 <g transform="scale(${sign} 1)">
 <path d="${curve}" transform="scale(1.155)" fill="#46cfce" fill-opacity=".51" stroke="#cefffa" stroke-opacity=".6" stroke-width="2"/>
 <path d="${curve}" transform="scale(1.084)" fill="#8ef0db" stroke="#ddfff8" stroke-width="3"/>
 <path d="${curve}" fill="url(#sand${i})" stroke="#fff9e8" stroke-width="6"/>
 <path d="${curve}" transform="scale(.953)" fill="none" stroke="#fff5cc" stroke-width="4" stroke-dasharray="70 44 5 14"/>
 <g transform="translate(-152 64) scale(.98 1.2)">${palm}</g>
 <g transform="translate(152 42) scale(-.74 .94)">${palm}</g>
 <g fill="#b28b64"><ellipse cx="-157" cy="70" rx="8" ry="5"/><ellipse cx="-143" cy="71" rx="4" ry="3"/><ellipse cx="143" cy="49" rx="6" ry="4"/></g>
 </g>`,"sand")+crest+crest;
 return base;
}
places.forEach(({id,name,file},i)=>{
 const b=document.createElement("button"),m=document.createElement("button");
 b.setAttribute("aria-label",name);b.className=i===0?"me":"";
 const img=new Image();img.alt="";img.decoding="async";img.src=asset(file);img.draggable=false;
 const layer=document.createElement("div");layer.className="detail d-"+id;
 layer.setAttribute("aria-hidden","true");
 layer.innerHTML=id==="development"?'<b>const app =</b><b>  build();</b><b>app.run();</b>':'<i></i><i></i><i></i>';
 const label=document.createElement("span");label.textContent=name;b.append(tideLayer(i));
 b.append(img,layer,label);
 b.style.animationDelay=(-i*.27)+"s";b.title=name;
 b.onclick=e=>{if((skipClick&&e?.detail)||anim)return;if(!free&&at===i)read(i);else go(i,true)};
 m.title=name;m.setAttribute("aria-label",name);m.onclick=()=>go(i,true);
 $("islands").append(b);$("rail").append(m);buttons.push(b);marks.push(m);
});
function setStop(k){
 if(at===k)return;
 if(at>=0)buttons[at].classList.remove("current");
 resetIntro();at=k;updateStory();map.setAttribute("data-bank",k%2?"right":"left");buttons[k].classList.add("current");card.classList.toggle("left",k%2===1);card.scrollTop=0;
 const {id,name,tag,summary,fact,section,item}=places[k];
 $("copy").innerHTML='<small>'+tag+'</small><h'+(k?2:1)+'>'+name+'</h'+(k?2:1)+'><p>'+(k?summary:'<span class="introWide">'+summary+'</span><span class="introPhone">I build full-stack web apps, analyse digital evidence and teach Python.</span>')+'</p><strong>'+fact+'</strong>';
 $("inside").textContent=section==="projects"?(item==null?"All projects":"Project details"):({about:"About me",skills:"All skills",experience:"View experience",certifications:"View certificates",contact:"Contact me"})[section];
 if(id==="teaching")$("inside").textContent="Teaching details";
 if(id==="development")$("inside").textContent="View internship";
 const url=section==="projects"&&item!=null?github[item]:null;
 $("repo").hidden=!url;
 if(url)$("repo").href=url;
 $("advance").textContent=k===last?"Home ↗":k===0?"Start tour →":"Next →";
 $("counter").textContent=num(k)+" / "+places.length;
 marks.forEach((m,j)=>m.setAttribute('aria-current',String(k===j)));
 cardHeight=$("card").offsetHeight; $("card").classList.toggle("scrollable",card.scrollHeight>card.clientHeight+1);
 if(stories&&at===0)startIntro();
 try{history.replaceState(null,"","#"+id)}catch{}
}
function lockViewport(){
 if(map.scrollTop)map.scrollTop=0;
 if(map.scrollLeft)map.scrollLeft=0;
}
map.addEventListener("scroll",lockViewport,{passive:true});
function layout(){
 lockViewport();
 drag=null;pending=0;if(anim)finish();travel=0;
 w=map.clientWidth;h=map.clientHeight;small=narrow.matches&&!landscape.matches;
 const dark=small||landscape.matches;
 map.classList.toggle("compact",small);
 map.classList.toggle("widePhone",landscape.matches);
 if(night!==dark){
   night=dark;density=night?144:210;
   map.classList.toggle("night",night);bake();
 }
 base=Math.max(16,Math.min((w-24)/8.65,(h-(small?215:144))/7.2));
 cardHeight=card.offsetHeight;card.classList.toggle("scrollable",card.scrollHeight>card.clientHeight+1);
 if(!free){scale=1;dx=dy=0}
 cam=view(at);paint();positionIntro();
}
function point(i,t){
 const a=places[i],b=places[Math.min(i+1,last)];
 return [mix(a.x,b.x,t)+.16*Math.sin(Math.PI*t)*(b.y-a.y),mix(a.y,b.y,t)-.16*Math.sin(Math.PI*t)*(b.x-a.x)];
}
// Reuse the chart geometry rather than rebuilding thousands of points during each frame.
const routePath=new Path2D();
routePath.moveTo(0,0);
for(let n=0;n<last;n++)for(let v=1;v<=32;v++)routePath.lineTo(...point(n,v/32));
// Draw the route once. Move this single layer with the islands.
let night,density;
function bake(){
 canvas.width=9*density;canvas.height=7.2*density;
 canvas.style.width=canvas.width+"px";canvas.style.height=canvas.height+"px";
 ctx.setTransform(density,0,0,density,4.8*density,3.6*density);
 ctx.lineWidth=.004;ctx.strokeStyle="#08667fb0";ctx.setLineDash([.013,.018]);
 ctx.stroke(routePath);ctx.setLineDash([]);

}
function paint(){
 scheduled=false;
 if(!cam)return;
 const {x:ox,y:oy,u}=cam;
 const sign=$('sceneToggle');
 sign.hidden=stories||free||at!==0||travel>.28;
 if(!sign.hidden){
  sign.style.left=Math.min(w*.93-(small?64:94),ox+u*.32)+'px';
  sign.style.top=(oy+u*.29)+'px';
  sign.style.opacity=1-travel/.28;
 }
 const storyTour=stories&&!free;
 const fade=storyTour?clip((travel-.57)/.39):clip((travel-.12)/.78);
 card.style.opacity=1-smooth(fade);
 card.style.translate="calc(var(--pull, 0px) + "+(small?0:(at%2?-1:1)*fade*22)+"px) "+(small?fade*15:0)+"px";
 if(storyTour){
   studio.style.opacity=1-fade;actor.style.opacity=1-fade;
   if(stories&&small){const space=Math.max(88,h-cardHeight-210);studio.style.setProperty("--art-height",space+"px");studio.style.setProperty("--art-center",(80+space/2)+"px")}
   return;
 }
 canvas.style.transform="translate3d("+(ox-4.8*u)+"px,"+(oy-3.6*u)+"px,0) scale("+(u/density)+")";
 places.forEach((a,j)=>{
  const sx=ox+a.x*u,sy=oy+a.y*u,button=buttons[j];
  const visible=sx>-u*.55&&sx<w+u*.55&&sy>-u*.58&&sy<h+u*.58;
  if(button.hidden===visible)button.hidden=!visible;
  if(!visible)return;
  button.style.opacity="";button.style.pointerEvents="";
  button.style.transform="translate3d("+(sx-200)+"px,"+(sy-200)+"px,0) scale("+(u/400)+")";
  const label=button.lastChild;
  if(label.hidden!==(!free||!!anim))label.hidden=!free||!!anim;
  if(!label.hidden){
   const text=u<92?num(j):a.name;
   if(label.textContent!==text)label.textContent=text;
   label.style.transform="translateX(-50%) scale("+(400/u)+")";
  }
  const tab=free||j===at?0:-1;if(button.tabIndex!==tab)button.tabIndex=tab;
 });
}
function render(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{if(!anim)cam=view(at);paint()})}}
function toggleMap(value,k=at){
 pending=0;drag=null;
 resetIntro();const from=cam;free=value;map.classList.toggle("free",value);
 ["card","dock","rail"].forEach(id=>$(id).hidden=value);
 $("resume").hidden=$("zoom").hidden=!value;
 $("overview").textContent=value?"Tour":"Map";
 waterHint();
 dx=dy=0;scale=1;
 if(!free){setStop(k);cardHeight=card.offsetHeight;card.classList.toggle("scrollable",card.scrollHeight>card.clientHeight+1);card.style.opacity=0}
 if(!free&&stories&&at===0)startIntro();
 transition(k,from,true);
}
function pan(x,y){
 dx=clip(x,-base*scale*3,base*scale*3);dy=clip(y,-base*scale*3,base*scale*3);render();
}
map.addEventListener("click",e=>{
 if(skipClick&&e.detail){e.preventDefault();e.stopPropagation();skipClick=false}
},true);
map.addEventListener("pointerdown",e=>{
 if(e.isPrimary===false||reading)return;
 skipClick=false;
 if(free&&anim)finish();
 if(!free){
   if(e.pointerType==="mouse"||e.target.closest(".mast,#rail,#dock,#motion"))return;
   if(e.target.closest("#card")&&card.scrollHeight>card.clientHeight+1)return;
   drag={tour:true,x:e.clientX,y:e.clientY,id:e.pointerId,from:cam,
     busy:anim,prev:e.clientY,time:performance.now(),speed:0,amount:0,dir:0};
   return
 }
 if(e.target!==map&&!e.target.closest("#water,#islands"))return;
 drag={x:e.clientX,y:e.clientY,a:dx,b:dy,id:e.pointerId};
});
window.addEventListener("pointermove",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(drag.tour){
  if(Math.abs(y)>8)skipClick=true;
  if(drag.busy||!full||(!drag.dir&&Math.abs(y)<=Math.abs(x)))return;
  const now=performance.now(),span=Math.max(280,h*.83);
  const v=(drag.prev-e.clientY)*1000/span/Math.max(8,now-drag.time);
  drag.speed=.38*drag.speed+.62*v;drag.prev=e.clientY;drag.time=now;
  drag.dir=-Math.sign(y);

  drag.amount=.48*Math.tanh(Math.abs(y)/(.48*span));
  cam=flight(drag.from,view(wrap(at+drag.dir)),drag.amount);
  travel=Math.sin(Math.PI*drag.amount);
  if(!scheduled){scheduled=true;requestAnimationFrame(paint)}
  return
 }
 if(Math.hypot(x,y)>5){skipClick=true;pan(drag.a+x,drag.b+y)}
},{passive:true});
window.addEventListener("pointerup",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;
 if(!d.tour)return;
 const y=d.y-e.clientY,dir=Math.sign(y);
 if(Math.abs(y)>24&&Math.abs(y)>Math.abs(e.clientX-d.x)){
  skipClick=true;
  if(d.busy){
   if(anim&&anim.to===wrap(anim.origin+dir))pending=dir;
   else go(d.busy.to+dir);
   return
  }
  const speed=performance.now()-d.time<85?Math.max(0,d.speed*dir):0;

  if(d.dir===dir&&d.amount)transition(wrap(at+dir),d.from,false,d.amount,speed);
  else advanceTour(dir);
 }else if(!d.busy&&travel)transition(at,cam,false,0,0,true);
});
window.addEventListener("pointercancel",()=>{
 if(drag?.tour&&!drag.busy&&travel)transition(at,cam,false,0,0,true);
 drag=null;skipClick=false
});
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
 if(anim){
   if(reverse){const target=anim.origin;pending=0;go(target,true)}
   else pending=dir;
   return
 }
 advanceTour(dir);
},{passive:false});
$("plus").onclick=()=>zoom(1.3);$("minus").onclick=()=>zoom(1/1.3);
$("overview").onclick=()=>toggleMap(!free);$("resume").onclick=()=>toggleMap(false);
$("home").onclick=startBeach;
$("next").onclick=()=>advanceTour(1);
$("advance").onclick=()=>at===last?startBeach():advanceTour(1);
$("prev").onclick=()=>advanceTour(-1);
$("inside").onclick=()=>read(at);$("list").onclick=$("all").onclick=()=>read(-1);
function read(index){
 pending=0;drag=null;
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
 if(e.key.toLowerCase()==="d"){toggleStory(!stories);return}
 if(free){if(e.key.startsWith("Arrow")){e.preventDefault();pan(dx+(e.key==="ArrowLeft"?80:e.key==="ArrowRight"?-80:0),dy+(e.key==="ArrowUp"?80:e.key==="ArrowDown"?-80:0))}return}
 const keys={ArrowRight:at+1,ArrowDown:at+1,PageDown:at+1,ArrowLeft:at-1,ArrowUp:at-1,PageUp:at-1,Home:0,End:last};
 if(Object.hasOwn(keys,e.key)){
  e.preventDefault();
  if(e.key==="Home")startBeach();
  else if(e.key==="End")go(last);
  else advanceTour(keys[e.key]-at)
 }
});
reader.querySelectorAll("section").forEach(section=>{
 const b=document.createElement("button");
 b.textContent=section.querySelector("h2").textContent;
 b.onclick=()=>{reader.scrollTo({top:section.offsetTop-reader.querySelector(".readerbar").offsetHeight-$("jumpbar").offsetHeight,behavior:full?"smooth":"auto"})};
 $("jumpbar").append(b)
});
const findHash=()=>Math.max(0,places.findIndex(p=>"#"+p.id===location.hash));
const initial=0;
reader.hidden=true;reader.querySelector(".readerbar").hidden=false;map.hidden=false;
if("scrollRestoration" in history)history.scrollRestoration="manual";
setStop(initial);layout();
window.addEventListener("resize",layout);
window.addEventListener("hashchange",()=>go(findHash(),true));



function waterHint(){
 $('tip').textContent=free?'Select an island':stories?'Scroll through the stories':'Scroll to explore';
}
$('sceneToggle').onclick=()=>toggleStory(true);
$('backBeach').onclick=()=>toggleStory(false);
