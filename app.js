'use strict';
const $=id=>document.getElementById(id);
const PW=1080;
const FORMATS={'4:5':1350,'1:1':1080,'3:4':1440};
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const PAPERS={sugar:['Sugar paper','#93a7b0'],kraft:['Kraft','#b3926b'],graph:['Graph paper','#f4f7f8'],black:['Black card','#232625'],moss:['Moss','#7c8f6f'],pink:['Pink card','#e2a9b0']};
const STYLES={print:'White border',taped:'Taped',plain:'Plain cut'};
const calmMotion=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=a=>{a>>>=0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const newSeed=()=>Math.random()*4294967296>>>0;
const icon=n=>`<svg class="od-icon" aria-hidden="true"><use href="#${n}"/></svg>`;
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const HAND='"Reenie Beanie","Bradley Hand","Segoe Print",cursive';

/* ============================================================
   1. Sample photos: small scenes drawn in code, one per seed
   ============================================================ */
const hs=(h,s,l,a=1)=>`hsl(${h} ${s}% ${l}% / ${a})`;
const noise=(()=>{const c=mkCanvas(256,256),x=c.getContext('2d'),d=x.createImageData(256,256),R=rng(7);for(let i=0;i<d.data.length;i+=4){const v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=26}x.putImageData(d,0,0);return c})();
function vgrad(c,y0,y1,stops){const g=c.createLinearGradient(0,y0,0,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function glow(c,x,y,r,a,b){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function disc(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function oval(c,x,y,a,b,f,t=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,t,0,7);c.fill()}
function ridge(c,w,h,y,amp,f,R,jag=0){const a=R()*9,b=R()*9,k=1+R()*2;c.fillStyle=f;c.beginPath();c.moveTo(0,h);for(let i=0;i<=40;i++){const t=i/40;c.lineTo(t*w,y-amp*(.5*Math.sin(t*k*3+a)+.3*Math.sin(t*k*7+b)+jag*(R()-.5)))}c.lineTo(w,h);c.fill()}
const seasonOf=m=>m===11||m<2?0:m<5?1:m<8?2:3;
function sky(c,w,h,R,q,time){
  const j=R()*14-7;
  const S={day:[hs(208+j,[34,55,72,48][q],[62,58,50,56][q]),hs(202+j,[24,45,62,36][q],[84,82,80,80][q])],
    dusk:[hs(250+j,34,36),hs(342+j,48,58),hs(24+j,84,68)],dawn:[hs(216+j,36,62),hs(330+j,42,80),hs(38+j,72,82)],night:[hs(228+j,48,9),hs(222+j,42,24)]}[time];
  c.fillStyle=vgrad(c,0,h*.75,S);c.fillRect(0,0,w,h)}
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const LAND=[[210,14,72],[98,34,42],[84,40,36],[30,56,44]];
const SCENES={
  hills(c,w,h,R,q){const t=pick(R,['day','dawn','dusk']);sky(c,w,h,R,q,t);const sx=w*(.2+R()*.6);glow(c,sx,h*.38,h*.5,hs(45,95,90,.8),hs(45,95,80,0));disc(c,sx,h*.36,h*.035,hs(48,100,94));const L=LAND[q];
    for(let i=0;i<5;i++)ridge(c,w,h,h*(.46+i*.12),h*(.2-i*.025),hs(L[0]+(4-i)*(q===3?-2:16),L[1]*(.4+i*.16),L[2]+(4-i)*8-(q?i*3:-i*4)),R,i<2?.22:.05)},
  sea(c,w,h,R,q){const t=pick(R,q===2?['day','dusk']:['dusk','dawn']);sky(c,w,h,R,q,t);const y=h*(.42+R()*.14),sx=w*(.3+R()*.4);glow(c,sx,y,w*.55,hs(36,96,80,.75),hs(20,90,70,0));if(t!=='day')disc(c,sx,y-h*.05,h*.05,hs(44,100,88));
    c.fillStyle=vgrad(c,y,h,t==='day'?[hs(192,60,46),hs(178,52,62)]:[hs(226,30,46),hs(212,38,24)]);c.fillRect(0,y,w,h);
    for(let i=0;i<46;i++){const k=R(),yy=y+k*k*(h-y)*.85+2,l=w*(.03+k*.13);c.fillStyle=hs(40,90,88,.12+R()*.3);c.fillRect(sx+(R()-.5)*w*(.12+k*.7)-l/2,yy,l,h*(.002+k*.005))}
    c.fillStyle=hs(36,42,t==='day'?76:38);c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.9);c.quadraticCurveTo(w*.5,h*(.82+R()*.1),w,h*.96);c.lineTo(w,h);c.fill()},
  forest(c,w,h,R,q){sky(c,w,h,R,q,pick(R,['day','dawn']));for(let L=0;L<4;L++){const n=7+L*2,l=[70,52,36,20][L];for(let i=0;i<n;i++){const x=(i+R())*w/n,b=h*(.72+L*.1),H=h*(.3+R()*.22+L*.06),W=H*.2;
      if(q===3||(q===1&&R()<.4)){const hu=q===3?14+R()*34:96;c.fillStyle=hs(24,24,l*.6);c.fillRect(x-W*.07,b-H*.6,W*.14,H*.8);for(let k=0;k<5;k++)disc(c,x+(R()-.5)*W*1.4,b-H*(.5+R()*.4),W*(.45+R()*.3),hs(hu,q===3?66:36,l*.7+18,.9))}
      else{c.fillStyle=q?hs(140,26,l*.75):hs(200,14,l+6);for(let k=0;k<4;k++){const yy=b-H*(1-k*.22),ww=W*(.4+k*.3);c.beginPath();c.moveTo(x,yy);c.lineTo(x+ww,yy+H*.34);c.lineTo(x-ww,yy+H*.34);c.fill()}}}}
    if(q===0){ridge(c,w,h,h*.9,h*.04,hs(208,24,93),R);for(let i=0;i<60;i++)disc(c,R()*w,R()*h,h*(.002+R()*.005),'#ffffffc0')}},
  field(c,w,h,R,q){sky(c,w,h,R,q,pick(R,['day','day','dusk']));const y=h*(.4+R()*.15);ridge(c,w,h,y,h*.05,hs(q===3?36:120,24,48),R);c.fillStyle=vgrad(c,y,h,q===3?[hs(42,58,58),hs(32,52,36)]:q===0?[hs(208,20,88),hs(210,24,76)]:[hs(86,42,52),hs(110,40,28)]);c.fillRect(0,y+h*.02,w,h);const hu=pick(R,[350,48,280,16,205]);
    if(q)for(let i=0;i<260;i++){const k=Math.pow(R(),.6),yy=y+h*.04+k*(h-y),r=h*(.002+k*k*.016);disc(c,R()*w,yy,r,hs(hu+R()*18,80,58+R()*22,.95));}},
  clouds(c,w,h,R,q){sky(c,w,h,R,q,pick(R,['day','dusk','dawn','day']));for(let k=0;k<4;k++){const x=R()*w,y=h*(.2+R()*.65),S=w*(.1+R()*.14);for(let i=0;i<16;i++){const a=(R()-.5)*3;glow(c,x+a*S,y-Math.cos(a)*S*.35*R(),S*(.4+R()*.55),hs(30,60,98,.62),hs(30,50,96,0))}}},
  city(c,w,h,R,q){const t=pick(R,['day','dusk','dawn']);sky(c,w,h,R,q,t);for(let L=0;L<3;L++){let x=-w*.05;while(x<w){const W=w*(.06+R()*.1),H=h*(.22+R()*.38-L*.05),l=t==='day'?70-L*18:46-L*14,hu=pick(R,[210,18,34,200]);c.fillStyle=hs(hu,18,l);c.fillRect(x,h-H-h*(.18-L*.09),W,h);if(L)for(let yy=h-H-h*(.18-L*.09)+h*.02;yy<h;yy+=h*.032)for(let xx=x+W*.12;xx<x+W*.85;xx+=W*.2){c.fillStyle=R()<.3?hs(44,80,74,.8):hs(210,20,l-12,.6);c.fillRect(xx,yy,W*.1,h*.016)}x+=W+w*.006}}},
  night(c,w,h,R){c.fillStyle=vgrad(c,0,h,[hs(232,42,8),hs(262,34,20),hs(18,40,22)]);c.fillRect(0,0,w,h);let x=0;while(x<w){const W=w*(.08+R()*.1),H=h*(.3+R()*.4);c.fillStyle=hs(230,28,8+R()*6);c.fillRect(x,h-H,W,H);for(let yy=h-H+h*.02;yy<h;yy+=h*.03)for(let xx=x+W*.1;xx<x+W*.85;xx+=W*.18)if(R()<.42){c.fillStyle=hs(pick(R,[40,46,200,30]),80,66,.9);c.fillRect(xx,yy,W*.1,h*.014)}x+=W}
    for(let i=0;i<26;i++){const r=w*(.012+R()*.05);disc(c,R()*w,h*(.5+R()*.5),r,hs(pick(R,[8,38,190,320,48]),90,62,.16+R()*.32))}},
  moon(c,w,h,R,q){sky(c,w,h,R,q,'night');for(let i=0;i<130;i++)disc(c,R()*w,R()*h*.8,h*(.0008+R()*.0024),hs(50,40,96,.3+R()*.7));if(q===0||R()<.3)for(let i=0;i<26;i++){const x=w*(i/26);c.fillStyle=vgrad(c,h*.1,h*.7,[hs(150,80,60,0),hs(152,74,56,.2+R()*.2),hs(180,70,50,0)]);c.fillRect(x,h*(.08+.1*Math.sin(i*.5)),w/18,h*.6)}else{const x=w*(.25+R()*.5);glow(c,x,h*.3,h*.35,hs(48,50,88,.35),hs(48,50,80,0));disc(c,x,h*.3,h*.075,hs(48,50,92))}ridge(c,w,h,h*.76,h*.13,hs(226,34,13),R,.2);ridge(c,w,h,h*.9,h*.06,hs(228,34,7),R,.08)},
  plate(c,w,h,R,q){const s=Math.min(w,h),hu=pick(R,[205,24,150,350,40]);c.fillStyle=hs(hu,26,pick(R,[30,56,78]));c.fillRect(0,0,w,h);for(let i=0;i<9;i++){c.fillStyle=hs(hu,26,50,.13);c.fillRect(0,h*i/9,w,h*.045);c.fillRect(w*i/9,0,w*.045,h)}
    const x=w*(.42+R()*.16),y=h*(.44+R()*.12),r=s*.37;disc(c,x+s*.02,y+s*.03,r*1.02,'#0004');disc(c,x,y,r,hs(40,14,95));disc(c,x,y,r*.76,hs(40,12,90));const fh=[[8,30,48],[90,110,350],[8,48,100],[24,36,90]][q];
    for(let i=0;i<34;i++){const a=R()*7,d=Math.sqrt(R())*r*.56;const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d,z=r*(.09+R()*.12);oval(c,X+z*.15,Y+z*.2,z*1.3,z*.8,'#0003',a);oval(c,X,Y,z*1.3,z*.8,hs(pick(R,fh)+R()*10,60+R()*20,42+R()*20),a)}
    c.save();c.translate(x+r*1.14,y);c.fillStyle='#d9dedd';c.fillRect(0,-r*.7,s*.018,r*1.5);c.fillRect(-s*.012,-r*.8,s*.042,r*.34);c.restore()},
  coffee(c,w,h,R){const s=Math.min(w,h);c.fillStyle=vgrad(c,0,h,[hs(26,34,48),hs(22,36,32)]);c.fillRect(0,0,w,h);for(let i=0;i<14;i++){c.fillStyle=hs(20,40,22,.16);c.fillRect(0,R()*h,w,h*.008)}const x=w*(.4+R()*.2),y=h*(.42+R()*.16),r=s*.27,hu=pick(R,[200,350,150,40]);disc(c,x+r*.15,y+r*.2,r*1.4,'#0004');disc(c,x,y,r*1.38,hs(hu,24,88));c.strokeStyle=hs(hu,30,80);c.lineWidth=r*.2;c.beginPath();c.arc(x+r*1.05,y-r*.25,r*.3,0,7);c.stroke();disc(c,x,y,r,hs(hu,24,96));disc(c,x,y,r*.86,hs(24,58,30));for(let i=5;i>0;i--){oval(c,x,y-r*.02*i,r*.12*i,r*.105*i,i%2?hs(32,58,76):hs(24,54,40))}
    const b=s*.3;c.save();c.translate(w*.1,h*.86);c.rotate(-.3);c.fillStyle=hs(hu+160,34,46);c.fillRect(-b,-b*.5,b*1.6,b*1.2);c.fillStyle='#fff9';c.fillRect(-b*.7,-b*.2,b*.8,b*.05);c.restore()},
  portrait(c,w,h,R,q){const hu=pick(R,[[205,220,190],[100,330,60],[196,46,14],[20,32,350]][q]),s=Math.min(w,h);c.fillStyle=vgrad(c,0,h,[hs(hu,38,66),hs(hu+20,40,44)]);c.fillRect(0,0,w,h);for(let i=0;i<12;i++)glow(c,R()*w,R()*h*.8,s*(.08+R()*.2),hs(hu+R()*50,60,82,.34),hs(hu,50,80,0));
    const x=w*(.4+R()*.2),y=h*.42,r=s*.17,sk=pick(R,[[24,52,80],[24,46,64],[22,44,46],[20,42,30]]),hr=pick(R,[hs(20,30,13),hs(26,46,30),hs(38,54,58),hs(12,52,34),hs(220,8,22)]),cl=hs(R()*360,44,48),long=R()<.5;
    if(long)oval(c,x,y+r*.65,r*1.24,r*1.95,hr);oval(c,x,h*1.08,r*2.7,h*1.08-y-r*1.55,cl);c.fillStyle=hs(sk[0],sk[1],sk[2]-9);c.fillRect(x-r*.36,y+r*.7,r*.72,r*1.05);oval(c,x,y+r*1.75,r*.36,r*.2,hs(sk[0],sk[1],sk[2]-9));oval(c,x,y,r*.86,r*1.12,hs(...sk));c.fillStyle=hr;c.beginPath();c.ellipse(x,y-r*.25,r*1.02,r*1.05,0,Math.PI,0);c.quadraticCurveTo(x+r*.2,y-r*.62,x-r*1.02,y-r*.2);c.fill();if(R()<.3)oval(c,x,y-r*1.1,r*1.6,r*.22,hs(40,44,62))},
  facade(c,w,h,R){const hu=pick(R,[12,44,200,340,160,30]);c.fillStyle=hs(hu,46,62);c.fillRect(0,0,w,h);const nx=2+Math.floor(R()*3),W=w/nx,ny=Math.max(2,Math.round(h/(W*1.35))),H=h/ny,sh=hs(hu+170,34,38);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=i*W+W*.3,y=j*H+H*.2,a=W*.4,b=H*.58;c.fillStyle='#0002';c.fillRect(x+W*.05,y+H*.05,a,b);c.fillStyle='#f5f6f4';c.fillRect(x-W*.03,y-H*.03,a+W*.06,b+H*.05);c.fillStyle=vgrad(c,y,y+b,[hs(206,36,40),hs(204,40,68)]);c.fillRect(x,y,a,b);c.fillStyle='#f5f6f4';c.fillRect(x+a/2-W*.01,y,W*.02,b);c.fillStyle=sh;c.fillRect(x-W*.18,y,W*.14,b);c.fillRect(x+a+W*.04,y,W*.14,b)}c.fillStyle='#1a203040';c.beginPath();c.moveTo(0,0);c.lineTo(w*(.3+R()*.6),0);c.lineTo(0,h*(.6+R()*.5));c.fill()},
  bloom(c,w,h,R,q){const s=Math.min(w,h),bg=[200,120,140,28][q];c.fillStyle=vgrad(c,0,h,[hs(bg,28,38),hs(bg+20,34,20)]);c.fillRect(0,0,w,h);for(let i=0;i<22;i++)disc(c,R()*w,R()*h,s*(.03+R()*.1),hs(bg+R()*50,44,54,.16));const hu=pick(R,[345,46,275,14,320,55]);for(let f=0;f<3;f++){const x=w*(.24+f*.27+R()*.08),y=h*(.28+R()*.46),r=s*(f===1?.3:.17);c.strokeStyle=hs(110,34,30);c.lineWidth=s*.014;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*.06,h*.8,x,h);c.stroke();for(let L=0;L<2;L++)for(let k=0;k<9;k++){const a=k/9*6.283+L*.35;oval(c,x+Math.cos(a)*r*(.58-L*.2),y+Math.sin(a)*r*(.58-L*.2),r*(.44-L*.1),r*.22,hs(hu,72,56+L*12+R()*8),a)}disc(c,x,y,r*.2,hs(44,80,48))}},
  road(c,w,h,R,q){sky(c,w,h,R,q,pick(R,['day','dusk']));const y=h*.5,L=LAND[q];ridge(c,w,h,y+h*.02,h*.16,hs(L[0]+90,16,54),R,.18);c.fillStyle=vgrad(c,y,h,[hs(L[0],L[1],L[2]+12),hs(L[0],L[1],L[2]-6)]);c.fillRect(0,y,w,h);const x=w*(.4+R()*.2);c.fillStyle=hs(220,8,34);c.beginPath();c.moveTo(x-w*.012,y);c.lineTo(x+w*.012,y);c.lineTo(w*.86,h);c.lineTo(w*.1,h);c.fill();for(let i=0;i<7;i++){const a=Math.pow(i/7,2),b=Math.pow((i+.5)/7,2),X=k=>x+(w*.48-x)*k,W=k=>w*(.001+k*.014);c.fillStyle='#f3efd8';c.beginPath();c.moveTo(X(a)-W(a),y+a*h*.5);c.lineTo(X(a)+W(a),y+a*h*.5);c.lineTo(X(b)+W(b),y+b*h*.5);c.lineTo(X(b)-W(b),y+b*h*.5);c.fill()}},
  beach(c,w,h,R){c.fillStyle=vgrad(c,0,h,[hs(186,62,40),hs(176,54,62)]);c.fillRect(0,0,w,h);const e=(o,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(w,0);c.lineTo(w*(.5+o),0);for(let i=0;i<=20;i++){const t=i/20;c.lineTo(w*(.5+o-.2*t+.03*Math.sin(t*14+o*20)),h*t)}c.lineTo(w,h);c.fill()};e(-.05,'#ffffff80');e(-.01,'#ffffffd0');e(.025,hs(38,44,66));e(.07,hs(40,52,80));const s=Math.min(w,h);for(let i=0;i<7;i++){const x=w*(.62+R()*.34),y=h*(.08+i*.135),r=s*.055,hu=pick(R,[4,46,205,340]);disc(c,x+r*.4,y+r*.4,r,'#0003');for(let k=0;k<8;k++){c.fillStyle=k%2?'#fff':hs(hu,74,54);c.beginPath();c.moveTo(x,y);c.arc(x,y,r,k*.7854,(k+1)*.7854);c.fill()}}}
};
const LABELS={hills:'Hills',sea:'The sea',forest:'Trees',field:'A field',clouds:'Clouds',city:'City skyline',night:'City at night',moon:'Night sky',plate:'Dinner',coffee:'Coffee',portrait:'Portrait',facade:'Windows',bloom:'Flowers',road:'Open road',beach:'Beach'};
const BY_SEASON=[['hills','forest','night','moon','coffee','plate','portrait','city','clouds','facade','night'],['field','bloom','hills','portrait','coffee','facade','city','clouds','bloom','road','plate'],['beach','sea','field','beach','portrait','plate','sea','road','facade','clouds','bloom','night'],['forest','forest','hills','road','coffee','city','portrait','plate','sea','night','field','clouds']];
function paintSample(ph,edge){const W=ph.ar>=1?edge:edge*ph.ar,H=W/ph.ar,cv=mkCanvas(W,H),c=cv.getContext('2d'),w=cv.width,h=cv.height,R=rng(ph.seed);
  SCENES[ph.scene](c,w,h,R,seasonOf(ph.month));
  const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.56);v.addColorStop(0,'#0000');v.addColorStop(1,'#0a0c1838');c.fillStyle=v;c.fillRect(0,0,w,h);
  const q=seasonOf(ph.month);c.fillStyle=['#7fa6d010','#ffe6c00c','#ffd08014','#ff9a4a14'][q];c.fillRect(0,0,w,h);
  c.fillStyle=c.createPattern(noise,'repeat');c.globalAlpha=.6;c.fillRect(0,0,w,h);return cv}
function makeSamples(n=150){const R=rng(2026),out=[];let last='';for(let i=0;i<n;i++){const d=new Date(2026,0,1+Math.floor((i+R()*.9)/n*365),12,i%60),m=d.getMonth();let k;do k=pick(R,BY_SEASON[seasonOf(m)]);while(k===last);last=k;
  const r=R(),ar=k==='portrait'?pick(R,[2/3,.8,1]):r<.44?1.5:r<.52?4/3:r<.7?2/3:r<.82?.8:1;out.push({id:'s'+i,sample:true,scene:k,seed:Math.floor(R()*1e9),month:m,ar,t:+d,label:LABELS[k]})}return out}

/* ---------- photo library: mini + thumb always, full size on demand ---------- */
const lib=new Map(),hi=new Map(),hiWait=new Map();const HI_MAX=60,HI_EDGE=1350,THUMB=384,KEEP_EDGE=1600;let exact=false;
const shrink=(src,w,h,edge)=>{const k=Math.min(1,edge/Math.max(w,h)),c=mkCanvas(w*k,h*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);return c};
async function decode(file){try{const b=await createImageBitmap(file,{imageOrientation:'from-image'});return{src:b,w:b.width,h:b.height,free(){b.close&&b.close()}}}catch(e){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();return{src:im,w:im.naturalWidth,h:im.naturalHeight,free(){URL.revokeObjectURL(u)}}}catch(e2){URL.revokeObjectURL(u);throw e2}}}
let hiChain=Promise.resolve();
function loadHi(id){if(hi.has(id)){const c=hi.get(id);hi.delete(id);hi.set(id,c);return Promise.resolve(c)}if(hiWait.has(id))return hiWait.get(id);
  const p=hiChain.then(async()=>{const ph=lib.get(id);if(!ph)return null;await new Promise(r=>setTimeout(r));let c;if(ph.sample)c=paintSample(ph,HI_EDGE);else{const d=await decode(ph.file);c=shrink(d.src,d.w,d.h,HI_EDGE);d.free()}hi.set(id,c);while(hi.size>HI_MAX)hi.delete(hi.keys().next().value);return c});
  hiChain=p.catch(()=>{});const q=p.catch(()=>{const t=lib.get(id)?.thumb||null;if(t)hi.set(id,t);return t}).finally(()=>hiWait.delete(id));hiWait.set(id,q);return q}
function imageFor(id,px){const ph=lib.get(id);if(px<=110&&!exact)return ph.mini;if(px<=THUMB*(exact?1:1.35))return ph.thumb;const h=hi.get(id);if(h)return h;if(!hiWait.has(id))loadHi(id).then(()=>touchPhoto(id));return ph.thumb}

/* ============================================================
   2. Auto-placement: seeded, page-aware, cut-aware
   ============================================================ */
let S={pages:20,format:'4:5',paper:'sugar',style:'print',mess:38,months:true,title:true,titleText:'my year in pics',locks:[],sort:'date',undated:[],dates:{},stars:[],plain:[]};
let items=[];
const HT=(s=S)=>FORMATS[s.format];
const DENS={calm:{w:.5,hero:.41,fill:.55},regular:{w:1,hero:.34,fill:.92},dense:{w:1.35,hero:.28,fill:1}};
/* Keep a print clear of a cut, or make it cross properly. */
function fixX(x,hw,need=.3,ends=true){const T=S.pages*PW,G=14;for(let pass=0;pass<2;pass++){const l=x-hw,r=x+hw;for(let k=Math.max(1,Math.ceil((l-G)/PW));k<S.pages&&k*PW<=r+G;k++){const a=k*PW-l,b=r-k*PW;if(Math.min(a,b)<need*2*hw){x+=a<b?a+G:-(b+G);break}}}
  return ends?clamp(x,hw+16,Math.max(hw+16,T-hw-16)):x}
/* Final position of a print = stored spot + messiness. */
function poseOf(it){const m=S.mess/100,H=HT(),r=it.jr*(it.hero?m*5:m*14)+it.ur,a=Math.abs(r*Math.PI/180),hw=(it.w*Math.cos(a)+it.h*Math.sin(a))/2,hh=(it.w*Math.sin(a)+it.h*Math.cos(a))/2;let x=it.x,y=it.y;
  if(!it.moved){const j=it.hero?0:32*m;x=fixX(x+it.jx*j,hw);y=2*hh+28>H?H/2:clamp(y+it.jy*j,hh+14,H-hh-14)}
  return{id:it.id,x,y,w:it.w,h:it.h,r,hw,hh,z:it.z,hero:it.hero}}
const lap=(a,b,kx=1)=>{const w=Math.min(a.x+a.w/2,b.x+b.w*kx/2)-Math.max(a.x-a.w/2,b.x-b.w*kx/2),h=Math.min(a.y+a.h/2,b.y+b.h*kx/2)-Math.max(a.y-a.h/2,b.y-b.h*kx/2);return w>0&&h>0?w*h:0};
const titleBox=()=>({x:PW/2,y:HT()-150,w:800,h:200,solid:true});
/* Each month gets its own pages when there are enough to go round, so no photo sits under another month's label. */
function partition(p0,p1,ids,R,one){
  const runs=[];if(!one&&S.sort==='date')for(const id of ids){const k=monthOf(id),l=runs.at(-1);l&&l.k===k?l.n++:runs.push({k,n:1,p:1})}
  if(runs.length<2||runs.length>p1-p0)return split(p0,p1,ids.length,R,one);
  const load=(r,i)=>r.n/(r.p-(i===0&&p0===0&&S.title?.5:0));
  for(let k=p1-p0-runs.length;k>0;k--){let b=0;runs.forEach((r,i)=>{if(load(r,i)>load(runs[b],b))b=i});runs[b].p++}
  let p=p0;return runs.flatMap(r=>{const g=split(p,p+r.p,r.n,R,r.p===1);p+=r.p;return g})}
function split(p0,p1,n,R,one){if(one)return[{p0,p1,d:n/(p1-p0)<5?'calm':n/(p1-p0)>9?'dense':'regular',n}];
  const gs=[];let p=p0,last='';while(p<p1){const cover=p===0&&S.title,two=!cover&&p+1<p1&&R()<.34;let d=cover?'calm':R()<.2?'calm':R()<.42?'dense':'regular';if(d===last&&d!=='regular')d='regular';gs.push({p0:p,p1:p+(two?2:1),d});last=d;p+=two?2:1}
  const W=gs.reduce((a,g)=>a+(g.w=DENS[g.d].w*(g.p1-g.p0)),0);let left=n;gs.forEach(g=>{const e=n*g.w/W;g.n=Math.floor(e);g.f=e-g.n;left-=g.n});[...gs].sort((a,b)=>b.f-a.f).slice(0,left).forEach(g=>g.n++);
  if(n>=gs.length)gs.forEach(g=>{if(!g.n){const big=gs.reduce((a,b)=>b.n>a.n?b:a);big.n--;g.n=1}});return gs}
function layoutRun({p0,p1,ids,kept,seed,one=false,force=null,avoid=null,at=null}){
  const R=rng(seed),H=HT(),m=S.mess/100,lo=p0*PW,hi=p1*PW,out=[],C=45,cols=Math.ceil(S.pages*PW/C),rows=Math.ceil(H/C),grid=new Uint8Array(cols*rows),cross={};
  const cells=(q,fn)=>{const a=clamp(Math.floor((q.x-q.w/2)/C),0,cols),b=clamp(Math.ceil((q.x+q.w/2)/C),0,cols),c=clamp(Math.floor((q.y-q.h/2)/C),0,rows),d=clamp(Math.ceil((q.y+q.h/2)/C),0,rows);for(let j=c;j<d;j++)for(let i=a;i<b;i++)fn(j*cols+i)};
  const mark=q=>cells(q,i=>{grid[i]=1});const fresh=q=>{let n=0,f=0;cells(q,i=>{n++;if(!grid[i])f++});return n?f/n:0};
  const cutOf=q=>{const k=Math.ceil((q.x-q.hw)/PW);return k>0&&k<S.pages&&k*PW<q.x+q.hw?k:0};
  /* Cost of sitting on the wrong side of an earlier or later photo. Mixing up months costs far more than shuffling within one. */
  const rank=new Map([...new Set([...kept.map(i=>i.id),...ids])].sort(byTime).map((id,i)=>[id,i])),mon=new Map([...rank.keys()].map(id=>[id,S.sort==='date'?monthOf(id):0]));
  const wrongSide=q=>{const r=rank.get(q.id),mo=mon.get(q.id);let c=0;for(const o of put){if(!o.id||Math.abs(o.x-q.x)>2*PW)continue;const d=rank.get(o.id)<r?o.x-q.x:q.x-o.x;if(mon.get(o.id)!==mo){if(d>0)c+=5+d/PW*12}else if(d>260)c+=(d-260)/PW*3}return c};
  const put=[];const add=q=>{q.cov=0;put.push(q);mark(q);const k=q.hw?cutOf(q):0;if(k)cross[k]=(cross[k]||0)+1};
  kept.forEach(it=>{const q=poseOf(it);if(q.x+q.hw>lo-PW&&q.x-q.hw<hi+PW)add(q)});if(p0===0&&S.title)add(titleBox());
  const base=id=>({id,x:0,y:0,w:0,h:0,hero:false,jr:(R()*2-1),jx:R()*2-1,jy:R()*2-1,ur:0,z:0,lock:false,moved:false,ts:Math.floor(R()*1e9)});
  const size=(it,A,mw,mh)=>{const ar=clamp(lib.get(it.id).ar,.45,2.4);let w=Math.sqrt(A*ar),h=w/ar;const k=Math.min(1,mw/w,mh/h);it.w=w*k;it.h=h*k};
  let used=0;
  for(const g of partition(p0,p1,ids,R,one)){
    const list=ids.slice(used,used+g.n);used+=g.n;if(!list.length)continue;
    const gx=g.p0*PW,gw=(g.p1-g.p0)*PW,D=DENS[g.d],spread=g.p1-g.p0>1;
    let hero=null;const taken=put.some(q=>q.hero&&lap(q,{x:gx+gw/2,y:H/2,w:gw,h:H})>gw*H*.13);
    /* Highlights the user picked are always big. Otherwise choose one, skipping any they made smaller. */
    const big=list.filter(id=>id===force||(S.stars.includes(id)&&id!==avoid)),many=big.length>1;
    if(!big.length&&!taken){let c=list.filter(id=>id!==avoid&&!S.plain.includes(id));if(spread){const mid=c.filter(id=>{const f=(list.indexOf(id)+.5)/list.length;return f>.2&&f<.8});if(mid.length)c=mid;const l=c.filter(id=>lib.get(id).ar>1.1);if(l.length)c=l}if(c.length)big.push(pick(R,c))}
    for(const hid of big){const it=base(hid),ex=gx+(list.indexOf(hid)+.5)/list.length*gw;it.hero=true;let A=D.hero*PW*H*(spread?1.55:1)/[1,1.6,2.3,3][Math.min(big.length,4)-1],best=null,bc=1e9;
      for(let t=0;t<5&&bc>8;t++,A*=.78){size(it,A,spread?1300:900,H*.7);for(let k=0;k<70;k++){
          it.x=at&&hid===force?at.x+(R()-.5)*PW*.7*(k/70):many?gx+R()*gw:spread?gx+PW+(R()-.5)*.34*it.w:gx+gw*(.3+R()*.4);it.y=at&&hid===force?at.y+(R()-.5)*H*.7*(k/70):H*(.26+R()*.48);
          const q=poseOf(it);let c=q.x-q.hw<lo||q.x+q.hw>hi?60:0;for(const o of put){const v=lap(q,o);if(!v)continue;if(o.solid)c+=6+v/3e4;else if(o.hero)c+=9+v/2e4;else c+=lap(o,q,.62)/9e3+v/(o.w*o.h)*4}
          c-=Math.abs(q.y-H/2)/H*1.5;c+=wrongSide(q)+(q.x<gx||q.x>=gx+gw?40:0)+(spread&&!many?0:Math.abs(q.x-ex)/gw*1.5);if(at&&hid===force)c+=Math.hypot(q.x-at.x,q.y-at.y)/PW*2;if(c<bc){bc=c;best={x:it.x,y:it.y,w:it.w,h:it.h}}}}
      Object.assign(it,best);hero=poseOf(it);add(hero);it.z=1000+used;out.push(it)}
    const rest=list.filter(id=>!big.includes(id));if(!rest.length)continue;
    let free=0;cells({x:gx+gw/2,y:H/2,w:gw-2,h:H},i=>{if(!grid[i])free++});
    const each=clamp(free*C*C*(rest.length<4?.9:D.fill)/rest.length,40000,rest.length<4?330000:215000);
    const order=rest.map((id,i)=>({id,ex:gx+(i+.5)/rest.length*gw,A:each*(.68+R()*.72)})).sort((a,b)=>b.A-a.A);
    for(const o of order){const it=base(o.id);let best=null,bc=1e9,bad=true;
      for(let t=0;t<6&&bad;t++){size(it,o.A*Math.pow(.76,t),rest.length<4?760:620,H*.46);const area=it.w*it.h;
        for(let k=0;k<190;k++){it.x=gx+R()*gw;it.y=R()*H;if(m<.05){it.x=Math.round(it.x/30)*30;it.y=Math.round(it.y/30)*30}
          const q=poseOf(it);let c=t*.4,tot=0,hit=false;if(q.x-q.hw<lo||q.x+q.hw>hi){c+=60;hit=true}
          for(const p of put){if(Math.abs(p.x-q.x)>(p.w+q.w)/2+60)continue;const v=lap(q,p);if(p.hero){const mid=lap({x:q.x,y:q.y,w:2*q.hw,h:2*q.hh},p,.66);if(mid){c+=20+mid/area*20;hit=true}}if(!v)continue;
            if(p.solid){c+=8+v/area*20;hit=true}else{tot+=v/area;if(!p.hero){const f=v/Math.min(area,p.w*p.h);if(f>.28)c+=(f-.28)*16;if(p.cov+v/(p.w*p.h)>.42)c+=4}}}
          const want=.03+.2*m;c+=Math.abs(tot-want)*2+(tot>.45?4:0)-fresh(q)*2.4;
          if(hero&&g.d==='calm')c+=Math.hypot(q.x-hero.x,q.y-hero.y)/H*1.4;c+=Math.abs(q.x-o.ex)/gw*(spread?2.2:.9)+wrongSide(q)+(q.x<gx||q.x>=gx+gw?40:0);
          const ct=cutOf(q);if(ct)c+=(cross[ct]||0)>=2?1.4:-.25;
          if(c<bc){bc=c;bad=hit;best={x:it.x,y:it.y,w:it.w,h:it.h}}}}
      Object.assign(it,best);const q=poseOf(it);for(const p of put)if(!p.solid){const v=lap(q,p);if(v)p.cov=(p.cov||0)+v/(p.w*p.h)}add(q);
      it.z=(bad||R()<.45?0:2000)+out.length;out.push(it)}
  }
  return out}
/* A date the user set wins over the one we found. null means nobody knows. */
const tOf=id=>S.dates[id]??lib.get(id).t;
const natural=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
const byName=(a,b)=>natural.compare(lib.get(a).name||a,lib.get(b).name||b)||(a<b?-1:a>b?1:0);
const monthOf=id=>{const t=tOf(id);if(t===null)return 1e9;const d=new Date(t);return d.getFullYear()*12+d.getMonth()};
/* By month on the calendar, then by the real moment, so cameras set to different time zones line up. */
const uOf=id=>S.dates[id]??lib.get(id).u??lib.get(id).t??0;
const byTime=(a,b)=>S.sort==='name'?byName(a,b):monthOf(a)-monthOf(b)||uOf(a)-uOf(b)||byName(a,b);
const SRC={whatsapp:'WhatsApp date: when it was sent, not taken',number:'Date estimated from its file number'};
const doubt=id=>S.dates[id]===undefined?SRC[lib.get(id).src]||'':'';
const shortDate=id=>{const t=tOf(id);return t===null?'Add date':new Date(t).toLocaleDateString('en',{month:'short',day:'numeric'})};
const homeOf=q=>clamp(Math.floor(q.x/PW),0,S.pages-1);
const touches=(q,p)=>q.x+q.hw>p*PW&&q.x-q.hw<(p+1)*PW;
function normZ(){[...items].sort((a,b)=>a.z-b.z).forEach((it,i)=>it.z=i+1)}
/* Everything goes on the strip except photos with no date, which wait in S.undated (unless file names set the order). */
function layoutEverything(ids){S.undated=S.sort==='date'?ids.filter(id=>tOf(id)===null):[];layoutAll(ids.filter(id=>!S.undated.includes(id)))}
function layoutAll(ids){items=layoutRun({p0:0,p1:S.pages,ids:[...ids].sort(byTime),kept:[],seed:newSeed()});normZ()}
function shuffleStrip(extra=new Map()){const kept=[],free=[];for(const it of items)(it.lock||S.locks.some(p=>touches(poses.get(it.id),p))?kept:free).push(it);if(!free.length&&!extra.size)return false;
  let out=[...kept],p=0;while(p<S.pages){if(S.locks.includes(p)){p++;continue}let e=p;while(e<S.pages&&!S.locks.includes(e))e++;const ids=free.filter(it=>{const h=homeOf(poses.get(it.id));return h>=p&&h<e}).map(i=>i.id);for(const[id,q]of extra)if(q>=p&&q<e)ids.push(id);ids.sort(byTime);out.push(...layoutRun({p0:p,p1:e,ids,kept:out,seed:newSeed()}));p=e}
  items=out;normZ();return true}
function shufflePage(p){const free=items.filter(it=>{const q=poses.get(it.id);return!it.lock&&q.x-q.hw>=p*PW-1&&q.x+q.hw<=(p+1)*PW+1});if(!free.length)return false;const kept=items.filter(i=>!free.includes(i));
  items=[...kept,...layoutRun({p0:p,p1:p+1,ids:free.map(i=>i.id).sort(byTime),kept,seed:newSeed(),one:true})];normZ();return true}
/* Adds photos next to their neighbours in time, disturbing only the pages they land on. Locked pages stay put. */
const allLocked=()=>S.locks.length>=S.pages;
function placePhotos(ids){if(!items.length){layoutAll(ids);return}
  const near=p=>{for(let d=0;d<S.pages;d++)for(const q of[p-d,p+d])if(q>=0&&q<S.pages&&!S.locks.includes(q))return q;return p};
  const there=items.map(i=>i.id).sort(byTime),to=new Map(),load=Array(S.pages).fill(0);for(const it of items)load[homeOf(poses.get(it.id))]++;
  for(const id of ids){let p=0;for(const o of there){if(byTime(o,id)>0){if(S.sort==='date'&&monthOf(o)===monthOf(id)&&!there.some(k=>monthOf(k)===monthOf(id)&&byTime(k,id)<0))p=homeOf(poses.get(o));break}p=homeOf(poses.get(o))}p=near(p);to.set(id,p);load[p]++}
  if([...to.values()].some(p=>load[p]>12)){shuffleStrip(to);return}
  for(const p of new Set(to.values())){const free=items.filter(it=>{const q=poses.get(it.id);return q&&!it.lock&&q.x-q.hw>=p*PW-1&&q.x+q.hw<=(p+1)*PW+1}),kept=items.filter(i=>!free.includes(i));
    items=[...kept,...layoutRun({p0:p,p1:p+1,ids:[...free.map(i=>i.id),...[...to].filter(e=>e[1]===p).map(e=>e[0])].sort(byTime),kept,seed:newSeed(),one:true})]}
  normZ()}
function setDates(ids,y,m,d){if(S.sort==='date'&&allLocked()){toast('Every page is locked. Unlock one first.');return false}
  return change(()=>{ids=[...ids].sort(byName);ids.forEach((id,i)=>S.dates[id]=+new Date(y,m,d,12,0,i));if(S.sort!=='date')return;
    const stay=new Set(items.filter(it=>ids.includes(it.id)&&(it.lock||S.locks.some(p=>touches(poses.get(it.id),p)))).map(i=>i.id)),move=ids.filter(id=>!stay.has(id));if(!move.length)return;
    items=items.filter(i=>!move.includes(i.id));S.undated=S.undated.filter(id=>!move.includes(id));placePhotos(move)})}
function reflowAround(id,big){const it=items.find(i=>i.id===id),q=poses.get(id),p=homeOf(q);
  if(S.locks.some(k=>touches(q,k))||it.lock){const k=big?1.55:.62;it.hero=big;const f=Math.min(k,(HT()*.75)/it.h,1000/it.w);it.x=q.x;it.y=q.y;it.w*=f;it.h*=f;return}
  let a=p,b=p+1;for(const o of items)if(o.hero){const h=poses.get(o.id);if(touches(h,p))while(a>0&&h.x-h.hw<a*PW&&!S.locks.includes(a-1))a--;if(touches(h,p))while(b<S.pages&&h.x+h.hw>b*PW&&!S.locks.includes(b))b++}
  const free=items.filter(i=>{const h=poses.get(i.id);return!i.lock&&homeOf(h)>=a&&homeOf(h)<b&&!S.locks.some(k=>touches(h,k))}),kept=items.filter(i=>!free.includes(i));
  items=[...kept,...layoutRun({p0:a,p1:b,ids:free.map(i=>i.id).sort(byTime),kept,seed:newSeed(),one:b-a<3,force:big?id:null,avoid:big?null:id,at:big?{x:q.x,y:q.y}:null})];normZ()}

/* ============================================================
   3. Drawing: one scene, shared by editor, preview and export
   ============================================================ */
let poses=new Map(),order=[],labels=[],anim=null;
const scratch=mkCanvas(1,1).getContext('2d');
function derive(){poses=new Map(items.map(it=>[it.id,poseOf(it)]));order=[...items].sort((a,b)=>a.z-b.z);labels=S.months?monthLabels():[]}
/* One label per month, in the emptiest spot near its first photo. Covering the middle of a photo, where faces are, costs the most. */
function monthLabels(){const seen=new Set(),out=[],H=HT(),all=[...poses.values()];scratch.font=`76px ${HAND}`;
  for(const id of items.map(i=>i.id).sort(byTime)){const t=tOf(id);if(t===null)continue;const d=new Date(t),k=d.getFullYear()*12+d.getMonth();if(seen.has(k))continue;seen.add(k);
    const text=MONTHS[d.getMonth()],p=Math.min(...items.filter(i=>monthOf(i.id)===k).map(i=>homeOf(poses.get(i.id))))*PW,w=scratch.measureText(text).width+64,h=78,A=w*h,near=all.filter(o=>o.x+o.hw>p&&o.x-o.hw<p+PW);let best=null,bc=1e9;
    for(let i=0;i<=14;i++)for(let j=0;j<=26;j++){const b={x:p+w/2+24+(PW-w-48)*i/14,y:h/2+16+(H-h-32)*j/26,w,h};let c=(b.x-p)/PW*.9+b.y/H*.35;
      for(const o of near){const v=lap(b,o);if(v)c+=v/A*1.2+lap(b,{x:o.x,y:o.y,w:o.w*.72,h:o.h*.8})/A*(o.hero?14:9)}
      for(const o of out)if(lap(b,o,1.2))c+=50;if(S.title&&lap(b,titleBox(),1.05))c+=50;if(c<bc){bc=c;best=b}}
    out.push({...best,text,r:((k*37)%7-3)*.9})}return out}
const fibre=(()=>{const c=mkCanvas(540,540),x=c.getContext('2d'),R=rng(11);for(let i=0;i<2600;i++){x.strokeStyle=R()<.5?'#ffffff16':'#00000012';x.lineWidth=.6+R();const a=R()*7,l=3+R()*11,X=12+R()*516,Y=12+R()*516;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}return c})();
function tape(c,x,y,w,h,r,seed){const R=rng(seed),k=R();c.save();c.translate(x,y);c.rotate(r);c.shadowColor='transparent';c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w/2,-h/2);for(let i=1;i<=5;i++)c.lineTo(w/2-(i%2?h*.09:0),-h/2+h*i/5);c.lineTo(-w/2,h/2);for(let i=1;i<=5;i++)c.lineTo(-w/2+(i%2?h*.09:0),h/2-h*i/5);c.closePath();
  if(k<.6){c.fillStyle='#ece7cfcc';c.fill();c.fillStyle='#ffffff40';c.fillRect(-w*.46,-h*.3,w*.92,h*.16)}else{const f=k<.76?['#d9483be0','#ffffffb0']:k<.9?['#3d7ea6e0','#ffffffa0']:['#f0c23ce6','#ffffff90'];c.fillStyle=f[0];c.fill();c.save();c.clip();c.fillStyle=f[1];for(let i=-w/2;i<w/2+h;i+=h*.42){c.beginPath();c.moveTo(i,-h/2);c.lineTo(i+h*.14,-h/2);c.lineTo(i-h*.36,h/2);c.lineTo(i-h*.5,h/2);c.fill()}c.restore()}c.restore()}
function drawPrint(c,it,q,sc,fast,style=S.style){const w=q.w,h=q.h,px=Math.max(w,h)*sc;c.save();c.translate(q.x,q.y);c.rotate(q.r*Math.PI/180);
  if(px>34){if(fast){c.fillStyle='#10181530';c.fillRect(-w/2+5,-h/2+9,w,h)}else{c.shadowColor='rgba(14,20,18,.42)';c.shadowBlur=(it.hero?26:17)*sc;c.shadowOffsetY=(it.hero?11:7)*sc;c.shadowOffsetX=2*sc}}
  const b=style==='print'?clamp(Math.min(w,h)*.046,9,26):0;c.fillStyle=b?'#fcfcfa':'#8a9290';c.fillRect(-w/2,-h/2,w,h);c.shadowColor='transparent';
  const im=imageFor(it.id,px),iw=w-2*b,ih=h-2*b,k=Math.max(iw/im.width,ih/im.height),sw=iw/k,sh=ih/k;c.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,-iw/2,-ih/2,iw,ih);
  if(px>90&&style!=='plain'){const R=rng(it.ts),t=style==='taped'?(it.hero||R()<.4?2:1):it.hero?2:R()<.2?1:0,L=clamp(Math.min(w,h)*.34,80,170),T=L*.31;
    if(t===2){tape(c,-w/2+L*.16,-h/2+L*.16,L,T,-.78+R()*.2,it.ts+1);tape(c,w/2-L*.16,-h/2+L*.16,L,T,.78-R()*.2,it.ts+1)}else if(t)tape(c,(R()-.5)*w*.3,-h/2,L,T,(R()-.5)*.24,it.ts+2)}
  c.restore()}
function drawPaper(c,x0,w,H,sc){c.fillStyle=PAPERS[S.paper][1];c.fillRect(x0,0,w,H);if(S.paper==='graph'&&sc>.1){c.fillStyle='#8fb6cc70';const l=Math.max(1.5,1/sc);for(let x=Math.ceil(x0/54)*54;x<=x0+w;x+=54)c.fillRect(x-l/2,0,l,H);for(let y=27;y<H;y+=54)c.fillRect(x0,y,w,l)}if(sc>.12){c.fillStyle=c.createPattern(fibre,'repeat');c.fillRect(x0,0,w,H)}}
function drawTitle(c,sc){const t=S.titleText.trim();if(!S.title||!t)return;const b=titleBox();c.save();c.translate(b.x,b.y);c.rotate(-.03);c.font=`190px ${HAND}`;const w0=c.measureText(t).width,k=Math.min(1,690/w0),w=Math.max(300,w0*k+110),h=190;c.shadowColor='rgba(14,20,18,.4)';c.shadowBlur=16*sc;c.shadowOffsetY=7*sc;c.fillStyle='#fdfdfb';c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w/2,-h/2);const R=rng(5);for(let i=1;i<=10;i++)c.lineTo(w/2-R()*9,-h/2+h*i/10);c.lineTo(-w/2,h/2);for(let i=1;i<=10;i++)c.lineTo(-w/2+R()*9,h/2-h*i/10);c.fill();c.shadowColor='transparent';c.fillStyle='#1a2421';c.textAlign='center';c.textBaseline='middle';c.scale(k,k);c.fillText(t,0,6);c.restore();tape(c,b.x-w/2+20,b.y-h/2+14,130,40,-.6,12);}
function drawMonth(c,l){c.save();c.translate(l.x,l.y);c.rotate(l.r*Math.PI/180);tape(c,0,0,l.w,l.h,0,3);c.fillStyle='#efead6';c.fillRect(-l.w/2+8,-l.h/2,l.w-16,l.h);c.fillStyle='#1a2421';c.font=`76px ${HAND}`;c.textAlign='center';c.textBaseline='middle';c.fillText(l.text,0,3);c.restore()}
/* Draws the part of the strip starting at x0 (strip units) that is w units wide. */
function drawStrip(c,x0,w,sc,P=poses,fast=false){const H=HT();c.setTransform(sc,0,0,sc,-x0*sc,0);c.imageSmoothingQuality='high';drawPaper(c,x0,w,H,sc);
  for(const it of order){const q=P.get(it.id);if(q&&q.x+q.hw+50>x0&&q.x-q.hw-50<x0+w)drawPrint(c,it,q,sc,fast)}
  if(x0<PW)drawTitle(c,sc);for(const l of labels)if(l.x+l.w>x0&&l.x-l.w<x0+w)drawMonth(c,l)}

/* ============================================================
   4. Editor
   ============================================================ */
let view='empty',scale=.3,pw=324,ph=405,padX=40,top0=60,tiles=[],hits=new Map(),sel=null,swapFrom=null,raf=0,zoomT=0,mapT=0,holdPaint=false;
const stage=$('stage'),strip=$('strip'),dpr=()=>Math.min(2,window.devicePixelRatio||1);
const selEl=document.createElement('div');selEl.className='sel';selEl.hidden=true;selEl.innerHTML=`<b title="Drag to rotate">${icon('cw')}</b><u title="Drag to resize"></u>`;
function buildStrip(){strip.textContent='';tiles=[];hits.clear();for(let p=0;p<S.pages;p++){const el=document.createElement('div');el.className='page';el.innerHTML=`<canvas></canvas><div class="hd"><button class="no" data-act="page" data-p="${p}" aria-label="Zoom to page ${p+1}">${p+1}</button><button class="sh" data-act="shuffle" data-p="${p}" aria-label="Shuffle page ${p+1}" title="Shuffle this page">${icon('shuffle')}</button><button class="lk" data-act="lock" data-p="${p}"></button></div>`;strip.append(el);tiles.push({el,cv:el.querySelector('canvas'),dirty:true});
    if(p){const c=document.createElement('div');c.className='cut';c.dataset.k=p;strip.append(c)}}strip.append(selEl);syncLocks()}
function syncLocks(){tiles.forEach((t,p)=>{const on=S.locks.includes(p),b=t.el.querySelector('.lk');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',`Lock page ${p+1}`);b.title=on?'Unlock this page':'Keep this page when shuffling';b.innerHTML=icon(on?'lock':'unlock');const s=t.el.querySelector('.sh');s.setAttribute('aria-disabled',on);s.title=on?'Unlock this page to shuffle it':'Shuffle this page'})}
const limits=()=>{const W=stage.clientWidth,h=stage.clientHeight,fit=(h-104)/HT();const all=Math.min((W-80)/(S.pages*PW),fit);return{all,fit,max:Math.max(1,fit)}};
function setScale(s,cx=stage.clientWidth/2,keep=true){const L=limits();s=clamp(s,L.all,L.max);const u=(stage.scrollLeft+cx-padX)/pw;const uy=(stage.scrollTop+stage.clientHeight/2-top0)/ph;
  pw=Math.max(8,s>L.all*1.001?Math.round(s*PW):Math.floor(s*PW));scale=pw/PW;ph=Math.round(HT()*scale);const W=stage.clientWidth,h=stage.clientHeight,T=pw*S.pages;padX=Math.max(40,(W-T)/2);const full=Math.max(h,ph+104);top0=Math.round((full-ph)/2+14);
  $('sizer').style.cssText=`width:${T+2*padX}px;height:${full}px`;strip.style.cssText=`left:${padX}px;top:${top0}px;width:${T}px;height:${ph}px;--paper:${PAPERS[S.paper][1]}`;strip.classList.toggle('tiny',pw<112);
  tiles.forEach((t,p)=>{t.el.style.left=p*pw+'px';t.el.style.width=pw+'px';t.dirty=true});strip.querySelectorAll('.cut').forEach(c=>c.style.left=c.dataset.k*pw+'px');
  if(keep){stage.scrollLeft=u*pw+padX-cx;stage.scrollTop=uy*ph+top0-h/2}
  $('zoom').value=100*Math.log(scale/L.all)/Math.log(L.max/L.all)||0;placeHits();
  holdPaint=true;clearTimeout(zoomT);zoomT=setTimeout(()=>{holdPaint=false;schedule()},70);onScroll()}
function placeHit(it){const q=poses.get(it.id),e=hits.get(it.id);if(!e||!q)return;e.style.cssText=`width:${q.w*scale}px;height:${q.h*scale}px;z-index:${it.z};transform:translate(${(q.x-q.w/2)*scale}px,${(q.y-q.h/2)*scale}px) rotate(${q.r}deg)`}
function placeHits(){const live=new Set(items.map(i=>i.id));for(const[id,e]of hits)if(!live.has(id)){e.remove();hits.delete(id)}
  const ordered=[...items].sort((a,b)=>byTime(a.id,b.id));if(sel&&!live.has(sel))sel=null;const first=sel||ordered[0]?.id;
  for(const it of ordered){let e=hits.get(it.id);if(!e){e=document.createElement('div');e.className='hit';e.setAttribute('role','button');e.dataset.id=it.id;hits.set(it.id,e);strip.append(e)}
    const t=tOf(it.id),d=new Date(t),why=doubt(it.id),inner=(it.lock?`<span class="pin">${icon('lock')}</span>`:'')+(why?`<span class="src" title="${why}">${icon('clock')}</span>`:'')+(S.stars.includes(it.id)?`<span class="star">${icon('star')}</span>`:'');e.tabIndex=it.id===first?0:-1;e.setAttribute('aria-pressed',it.id===sel);e.setAttribute('aria-label',`${lib.get(it.id).label}, ${t===null?'no date':MONTHS[d.getMonth()]+' '+d.getDate()}${why?' ('+why+')':''}, page ${homeOf(poses.get(it.id))+1}${S.stars.includes(it.id)?', highlighted':it.hero?', big':''}${it.lock?', locked':''}`);
    if(e.inner!==inner){e.inner=inner;e.innerHTML=inner}placeHit(it)}placeSel()}
function placeSel(){const q=sel&&poses.get(sel);selEl.hidden=!q;if(!q){$('tools').hidden=true;return}selEl.style.cssText=`width:${q.w*scale}px;height:${q.h*scale}px;transform:translate(${(q.x-q.w/2)*scale}px,${(q.y-q.h/2)*scale}px) rotate(${q.r}deg)`;placeTools()}
function placeTools(){const t=$('tools'),q=sel&&poses.get(sel);if(!q||drag||swapFrom||view!=='edit'){t.hidden=true;return}const W=stage.clientWidth,h=stage.clientHeight,x=padX+q.x*scale-stage.scrollLeft,a=top0+(q.y-q.hh)*scale-stage.scrollTop,b=top0+(q.y+q.hh)*scale-stage.scrollTop,off=x+q.hw*scale<0||x-q.hw*scale>W;t.hidden=off;if(off)return;
  const w=t.offsetWidth,H=t.offsetHeight;let y=a-H-12;if(y<6)y=b+52;if(y+H>h-6)y=clamp(a+10,6,h-H-6);t.style.transform=`translate(${clamp(x-w/2,8,W-w-8)}px,${y}px)`}
function fillTools(){const it=items.find(i=>i.id===sel);if(!it)return;const B=(a,ic,l,c='')=>`<button class="icon-btn ${c}" data-tool="${a}" aria-label="${l}" data-tip="${l}">${icon(ic)}</button>`;
  const f=document.activeElement?.dataset?.tool;$('tools').innerHTML=`<button class="btn quiet date" data-tool="date" aria-label="Change date, ${shortDate(sel)}" data-tip="${doubt(sel)||'Change date'}">${icon(doubt(sel)?'clock':'cal')}${shortDate(sel)}</button><hr>`+B('star','star',S.stars.includes(sel)?'Stop keeping it big':it.hero?'Keep it big':'Highlight',S.stars.includes(sel)?'on filled':'')+(it.hero?B('hero','small','Make smaller'):'')+B('swap','swap','Swap')+B('ccw','ccw','Rotate left')+B('cw','cw','Rotate right')+B('front','front','Bring forward')+'<hr>'+B('lock',it.lock?'lock':'unlock',it.lock?'Unlock':'Lock',it.lock?'on':'')+B('remove','trash','Remove');if(f)$('tools').querySelector(`[data-tool="${f}"]`)?.focus()}
function select(id,{focus=false,reveal=false}={}){if(sel!==id){closeStep();const o=hits.get(sel);if(o){o.setAttribute('aria-pressed',false);o.tabIndex=id?-1:0}}sel=id;const e=hits.get(id);if(e){hits.forEach(x=>x.tabIndex=-1);e.tabIndex=0;e.setAttribute('aria-pressed',true);fillTools();if(focus)e.focus({preventScroll:true});if(reveal){const q=poses.get(id),l=padX+(q.x-q.hw)*scale,r=padX+(q.x+q.hw)*scale;if(l<stage.scrollLeft+20||r>stage.scrollLeft+stage.clientWidth-20)goTo(q.x/PW)}}placeSel()}

function visible(){const a=clamp(Math.floor((stage.scrollLeft-padX)/pw)-1,0,S.pages-1),b=clamp(Math.floor((stage.scrollLeft+stage.clientWidth-padX)/pw)+1,0,S.pages-1);return[a,b]}
function paintTile(p,P,fast){const t=tiles[p],d=dpr(),w=Math.round(pw*d),h=Math.round(ph*d);if(t.cv.width!==w||t.cv.height!==h){t.cv.width=w;t.cv.height=h}drawStrip(t.cv.getContext('2d'),p*PW,PW,w/PW,P,fast);t.dirty=false}
function schedule(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(now){raf=0;if(view!=='edit')return;const[a,b]=visible();
  if(anim){const t=clamp((now-anim.t0)/anim.ms,0,1),e=1-Math.pow(1-t,3);if(t<1){const cur=new Map();for(const[id,q]of poses){const o=anim.from.get(id);if(!o){cur.set(id,q);continue}const f=k=>o[k]+(q[k]-o[k])*e;cur.set(id,{...q,x:f('x'),y:f('y'),w:f('w'),h:f('h'),r:f('r'),hw:f('hw'),hh:f('hh')})}for(let p=a;p<=b;p++)paintTile(p,cur,anim.fast);tiles.forEach(t=>t.dirty=true);schedule();return}anim=null;tiles.forEach(t=>t.dirty=true)}
  if(holdPaint)return;const t0=performance.now();let more=false;for(let p=a;p<=b;p++)if(tiles[p].dirty){if(performance.now()-t0>14){more=true;break}paintTile(p,poses,false)}
  if(pw>260)tiles.forEach((t,p)=>{if((p<a-3||p>b+3)&&t.cv.width>1){t.cv.width=t.cv.height=1;t.dirty=true}});if(more)schedule()}
function dirtyPose(q){if(q)for(let p=Math.max(0,Math.floor((q.x-q.hw-60)/PW));p<=Math.min(S.pages-1,Math.floor((q.x+q.hw+60)/PW));p++)tiles[p].dirty=true}
function touchPhoto(id){const q=poses.get(id);if(!q)return;if(tiles.length)dirtyPose(q);if(view==='edit')schedule();if(view==='swipe'){for(const c of sw.cv)if(touches(q,c.p))c.ready=false;swPaint()}if(view==='export')touchThumb(q)}
function refresh(from){derive();placeHits();fillTools();placeTools();syncLocks();syncPanel();tiles.forEach(t=>t.dirty=true);if(from&&!calmMotion.matches){let n=0;for(const[id,q]of poses){const o=from.get(id);if(o&&['x','y','w','h','r'].some(k=>Math.abs(o[k]-q[k])>.5))n++}if(n)anim={from,t0:performance.now(),ms:380,fast:n>10}}schedule();mapSoon()}

/* navigator */
let mapS=.05;
function drawMap(){const cv=$('mapCv'),W=$('map').clientWidth,H=HT();if(!W)return;mapS=Math.min((W-8)/(S.pages*PW),64/H);const w=Math.floor(S.pages*PW*mapS),h=Math.round(H*mapS),d=dpr();cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';const c=cv.getContext('2d');drawStrip(c,0,S.pages*PW,cv.width/(S.pages*PW),poses,true);c.setTransform(d,0,0,d,0,0);for(let p=1;p<S.pages;p++){const x=Math.round(p*w/S.pages);c.fillStyle='#fff';for(let y=0;y<h;y+=5)c.fillRect(x-.5,y,1,3)}
  for(const p of S.locks){const x=(p+1)*w/S.pages-7;disc(c,x,7,5.500,'#fff');disc(c,x,7,3.500,'#cf2f26')}moveWin()}
const mapSoon=()=>{saveSoon();clearTimeout(mapT);mapT=setTimeout(drawMap,60)};
const nowPage=()=>clamp(Math.floor((stage.scrollLeft+stage.clientWidth/2-padX)/pw),0,S.pages-1);
function moveWin(){const k=mapS*PW/pw,T=S.pages*PW*mapS,l=clamp((stage.scrollLeft-padX)*k,0,T),r=clamp((stage.scrollLeft+stage.clientWidth-padX)*k,0,T);$('win').style.width=Math.max(8,r-l)+'px';$('win').style.transform=`translateX(${l}px)`;const p=nowPage(),m=$('mapIn'),a=clamp(Math.round((stage.scrollLeft-padX)/pw)+1,1,S.pages),b=clamp(Math.round((stage.scrollLeft+stage.clientWidth-padX)/pw),a,S.pages);$('pgNow').textContent=a===b?`Page ${a} of ${S.pages}`:`Pages ${a}–${b} of ${S.pages}`;m.setAttribute('aria-valuemax',S.pages);m.setAttribute('aria-valuenow',p+1);m.setAttribute('aria-valuetext',`Page ${p+1} of ${S.pages}`)}
function onScroll(){moveWin();placeTools();schedule()}
function goTo(page,smooth=true){stage.scrollTo({left:padX+page*pw-stage.clientWidth/2,behavior:smooth&&!calmMotion.matches?'smooth':'auto'})}
stage.addEventListener('scroll',onScroll,{passive:true});
stage.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();setScale(scale*Math.exp(-e.deltaY*.008),e.clientX-stage.getBoundingClientRect().left)}else if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&stage.scrollHeight<=stage.clientHeight+1){e.preventDefault();stage.scrollLeft+=e.deltaMode?e.deltaY*32:e.deltaY}},{passive:false});
{const m=$('mapIn');let on=false;const go=e=>goTo((e.clientX-m.getBoundingClientRect().left)/(PW*mapS),false);m.addEventListener('pointerdown',e=>{on=true;m.setPointerCapture(e.pointerId);go(e)});m.addEventListener('pointermove',e=>on&&go(e));for(const t of['pointerup','pointercancel'])m.addEventListener(t,()=>on=false);
  m.addEventListener('keydown',e=>{const p=nowPage(),k={ArrowRight:p+1,ArrowUp:p+1,ArrowLeft:p-1,ArrowDown:p-1,PageDown:p+4,PageUp:p-4,Home:0,End:S.pages-1}[e.key];if(k!==undefined){e.preventDefault();e.stopPropagation();goTo(clamp(k,0,S.pages-1)+.5,false)}})}
$('zoom').oninput=e=>{const L=limits();setScale(L.all*Math.pow(L.max/L.all,e.target.value/100))};
$('zIn').onclick=()=>setScale(scale*1.25);$('zOut').onclick=()=>setScale(scale/1.25);$('zAll').onclick=()=>setScale(0);
function onePage(p=nowPage()){setScale(limits().fit);goTo(p+.5,false)}$('zPage').onclick=()=>onePage();

/* history */
let past=[],future=[],step=null;
const snap=()=>JSON.stringify({S,items});
function closeStep(){step=null}
function remember(key=null){if(key&&step===key)return;past.push(snap());if(past.length>100)past.shift();future=[];step=key;syncHist()}
function syncHist(){$('undoBtn').disabled=!past.length;$('redoBtn').disabled=!future.length}
function travel(a,b,word){if(!a.length)return;cancelSwap();b.push(snap());const from=poses,shape=S.pages+S.format,o=JSON.parse(a.pop());S=o.S;items=o.items;step=null;if(S.pages+S.format!==shape){derive();buildStrip();setScale(scale);refresh()}else refresh(from);syncHist();say(word)}
$('undoBtn').onclick=()=>travel(past,future,'Undone');$('redoBtn').onclick=()=>travel(future,past,'Redone');
function change(fn,msg){remember();const from=poses;if(fn()===false){past.pop();syncHist();return false}refresh(from);if(msg)say(msg);return true}
const say=t=>{$('live').textContent='';requestAnimationFrame(()=>$('live').textContent=t)};
let toastT=0;function toast(text,act,fn){$('toastText').textContent=text;const b=$('toastAct');b.hidden=!act;b.textContent=act||'';b.onclick=()=>{$('toast').hidden=true;fn&&fn()};$('toast').hidden=false;say(text);clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,act?7000:3500)}

/* photo actions */
const tool={
  date(){askDate(sel)},
  star(){const it=items.find(i=>i.id===sel),id=sel,on=S.stars.includes(id);change(()=>{S.stars=S.stars.filter(x=>x!==id);S.plain=S.plain.filter(x=>x!==id);if(on)return;S.stars.push(id);if(!it.hero)reflowAround(id,true)});select(id);toast(on?'Shuffle can change this one again':'Highlighted. It stays big when you shuffle.')},
  hero(){const it=items.find(i=>i.id===sel),id=sel;if(!it.hero)return tool.star();change(()=>{S.stars=S.stars.filter(x=>x!==id);if(!S.plain.includes(id))S.plain.push(id);reflowAround(id,false)},'Made smaller');select(id)},
  swap(){swapFrom=sel;strip.classList.add('swapping');$('swapHint').hidden=false;placeTools()},
  ccw(){spin(-4)},cw(){spin(4)},
  front(){const q=poses.get(sel);change(()=>{const it=items.find(i=>i.id===sel),over=items.filter(o=>o.z>it.z&&lap(q,poses.get(o.id)));if(!over.length)return false;it.z=Math.max(...over.map(o=>o.z))+.5;normZ()},'Moved forward')||toast('Already on top')},
  lock(){change(()=>{const it=items.find(i=>i.id===sel),q=poses.get(sel);it.lock=!it.lock;if(it.lock&&!it.moved){it.x=q.x;it.y=q.y;it.jx=it.jy=0;it.moved=true}});const on=items.find(i=>i.id===sel).lock;say(on?'Photo locked':'Photo unlocked')},
  remove(){const id=sel,p=homeOf(poses.get(id));change(()=>{items=items.filter(i=>i.id!==id);sel=null});toast(`Removed from page ${p+1}`,'Undo',()=>$('undoBtn').click());hits.values().next().value?.focus({preventScroll:true})}};
function spin(d){remember('spin'+sel);const it=items.find(i=>i.id===sel);it.ur+=d;const o=poses.get(sel);derive();dirtyPose(o);dirtyPose(poses.get(sel));placeHit(it);placeSel();schedule();mapSoon()}
function cancelSwap(){if(!swapFrom)return;swapFrom=null;strip.classList.remove('swapping');$('swapHint').hidden=true;placeTools()}
function doSwap(b){const a=swapFrom;cancelSwap();if(a===b)return;change(()=>{const A=items.find(i=>i.id===a),B=items.find(i=>i.id===b),area=[A.w*A.h,B.w*B.h];for(const k of['x','y','hero','jr','jx','jy','ur','z','ts','moved'])[A[k],B[k]]=[B[k],A[k]];const sa=S.stars.includes(a),sb=S.stars.includes(b);if(sa!==sb)S.stars=[...S.stars.filter(x=>x!==a&&x!==b),sa?b:a];if(A.hero)S.plain=S.plain.filter(x=>x!==a);if(B.hero)S.plain=S.plain.filter(x=>x!==b);const fit=(it,ar)=>{const r=clamp(lib.get(it.id).ar,.45,2.4);it.w=Math.sqrt(ar*r);it.h=it.w/r;const k=Math.min(1,HT()*.75/it.h);it.w*=k;it.h*=k};fit(A,area[1]);fit(B,area[0])},'Photos swapped');select(a)}
$('swapCancel').onclick=cancelSwap;
$('tools').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b&&sel)tool[b.dataset.tool]()});
function doShuffle(){if(!items.length)return;cancelSwap();if(change(shuffleStrip,'Strip shuffled')===false)toast('Everything is locked. Unlock a page to shuffle it.')}
$('shufBtn').onclick=doShuffle;

/* dates: fix one photo, or give undated ones a month */
let dateFor=null;
function askDate(id){dateFor=id;const t=tOf(id),d=new Date(t??Date.now()),z=n=>String(n).padStart(2,'0');$('dateIn').value=t===null?'':`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`;$('dateWhy').textContent=doubt(id)?doubt(id)+'.':S.sort==='date'?'The photo moves next to others from that day.':'';$('dateDlg').showModal()}
$('dateForm').onsubmit=e=>{e.preventDefault();const[y,m,d]=$('dateIn').value.split('-').map(Number);if(!y)return;$('dateDlg').close();const id=dateFor;if(setDates([id],y,m-1,d)===false)return;select(id,{focus:true,reveal:true});say(`Date changed to ${shortDate(id)}`)};
const und={open:false,sel:new Set(),year:0};
function usualYear(){const n={};for(const it of items){const t=tOf(it.id);if(t!==null){const y=new Date(t).getFullYear();n[y]=(n[y]||0)+1}}return+(Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||new Date().getFullYear())}
function syncUnd(){const ids=S.undated,n=ids.length;$('undBtn').hidden=!n||view!=='edit';$('undBtn').textContent=`${n} without a date`;$('undBtn').setAttribute('aria-expanded',und.open);if(!n)und.open=false;$('und').hidden=!und.open;if(!und.open)return;
  und.sel=new Set([...und.sel].filter(id=>ids.includes(id)));und.year||=usualYear();$('undYear').textContent=und.year;const g=$('undGrid');
  if(g.dataset.ids!==ids.join()){g.dataset.ids=ids.join();g.textContent='';for(const id of ids){const p=lib.get(id),b=document.createElement('button'),c=mkCanvas(p.thumb.width/2,p.thumb.height/2);c.getContext('2d').drawImage(p.thumb,0,0,c.width,c.height);b.dataset.id=id;b.title=p.name;b.setAttribute('aria-label',p.label);b.append(c);g.append(b)}}
  for(const b of g.children)b.setAttribute('aria-pressed',und.sel.has(b.dataset.id));const k=und.sel.size;$('undAll').textContent=k===n?'Select none':'Select all';$('undHelp').textContent=k?`${k} selected. Now pick the month.`:'Select photos, then pick their month.';document.querySelectorAll('#undMonths button').forEach(b=>b.disabled=!k)}
$('undMonths').innerHTML=MONTHS.map((m,i)=>`<button class="btn" data-m="${i}" aria-label="${m}">${m.slice(0,3)}</button>`).join('');
$('undBtn').onclick=()=>{und.open=!und.open;syncUnd()};$('undClose').onclick=()=>{und.open=false;syncUnd();$('undBtn').focus()};
$('undGrid').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id;und.sel.has(id)?und.sel.delete(id):und.sel.add(id);syncUnd()};
$('undAll').onclick=()=>{und.sel=new Set(und.sel.size===S.undated.length?[]:S.undated);syncUnd()};
$('undPrev').onclick=()=>{und.year--;syncUnd()};$('undNext').onclick=()=>{und.year++;syncUnd()};
$('undMonths').onclick=e=>{const b=e.target.closest('button');if(!b||!und.sel.size)return;const ids=[...und.sel],m=+b.dataset.m;if(setDates(ids,und.year,m,15)===false)return;toast(`${ids.length} placed in ${MONTHS[m]}`);goTo(poses.get(ids[0]).x/PW)};
$('undName').onclick=()=>repage(S.pages,S.format,'name');

/* pointer: select, drag, rotate, pan */
let drag=null;
const at=e=>{const r=strip.getBoundingClientRect();return{x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale}};
strip.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const p=+b.dataset.p;if(b.dataset.act==='page')onePage(p);else if(b.dataset.act==='shuffle'){if(S.locks.includes(p))return toast(`Page ${p+1} is locked`);if(change(()=>shufflePage(p),`Page ${p+1} shuffled`)===false)toast('Nothing to shuffle here. These photos are locked or cross a cut.')}else{change(()=>{S.locks=S.locks.includes(p)?S.locks.filter(x=>x!==p):[...S.locks,p].sort((a,b)=>a-b)});say(S.locks.includes(p)?`Page ${p+1} locked`:`Page ${p+1} unlocked`)}});
stage.addEventListener('dblclick',e=>{if(strip.classList.contains('tiny'))onePage(clamp(Math.floor(at(e).x/PW),0,S.pages-1))});
stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;const p=at(e),r=stage.getBoundingClientRect();if(e.clientY>r.top+stage.clientHeight)return;
  if(e.target.closest('.sel b')){e.preventDefault();const q=poses.get(sel);drag={mode:'spin',id:sel,a:Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI,ur:items.find(i=>i.id===sel).ur};stage.setPointerCapture(e.pointerId);return}
  if(e.target.closest('.sel u')){e.preventDefault();const q=poses.get(sel);drag={mode:'size',id:sel,d:Math.max(20,Math.hypot(p.x-q.x,p.y-q.y)),w:q.w,h:q.h};stage.setPointerCapture(e.pointerId);return}
  const h=e.target.closest('.hit');if(h){if(swapFrom){e.preventDefault();doSwap(h.dataset.id);return}select(h.dataset.id);drag={mode:'move',id:h.dataset.id,p,cx:e.clientX,cy:e.clientY,on:false}}
  else{if(e.pointerType==='touch')return;document.activeElement?.blur?.();cancelSwap();if(sel)select(null);drag={mode:'pan',cx:e.clientX,cy:e.clientY,l:stage.scrollLeft,t:stage.scrollTop};strip.classList.add('panning')}
  stage.setPointerCapture(e.pointerId);if(!h)e.preventDefault()});
function dragTo(){const d=drag;if(!d||d.mode!=='move'||!d.on)return;const p=at(d.e),it=items.find(i=>i.id===d.id),o=poses.get(d.id);it.x=clamp(d.x+p.x-d.p.x,0,S.pages*PW);it.y=clamp(d.y+p.y-d.p.y,0,HT());dirtyPose(o);const q=poseOf(it);poses.set(it.id,q);dirtyPose(q);placeHit(it);placeSel();schedule()}
function edgeRun(){const d=drag;if(!d||d.mode!=='move'||!d.on)return;const r=stage.getBoundingClientRect(),v=d.e.clientX<r.left+50?-14:d.e.clientX>r.right-50?14:0;if(v){stage.scrollLeft+=v;dragTo()}requestAnimationFrame(edgeRun)}
stage.addEventListener('pointermove',e=>{const d=drag;if(!d)return;if(d.mode==='pan'){stage.scrollLeft=d.l-(e.clientX-d.cx);stage.scrollTop=d.t-(e.clientY-d.cy);return}
  if(d.mode==='size'){const p=at(e),q=poses.get(d.id),it=items.find(i=>i.id===d.id);if(!d.on){d.on=true;remember();it.x=q.x;it.y=q.y;it.jx=it.jy=0;it.moved=true}
    const k=clamp(Math.hypot(p.x-q.x,p.y-q.y)/d.d,Math.max(140/d.w,140/d.h),Math.min(1700/d.w,HT()*.96/d.h));it.w=d.w*k;it.h=d.h*k;const n=poseOf(it);dirtyPose(q);poses.set(d.id,n);dirtyPose(n);placeHit(it);placeSel();schedule();return}
  if(d.mode==='spin'){const p=at(e),q=poses.get(d.id),it=items.find(i=>i.id===d.id);if(!d.on){d.on=true;remember()}it.ur=d.ur+Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI-d.a;const n=poseOf(it);dirtyPose(q);poses.set(d.id,n);dirtyPose(n);placeHit(it);placeSel();schedule();return}
  d.e=e;if(!d.on){if(Math.hypot(e.clientX-d.cx,e.clientY-d.cy)<4)return;d.on=true;remember();const it=items.find(i=>i.id===d.id),q=poses.get(d.id);it.x=d.x=q.x;it.y=d.y=q.y;it.jx=it.jy=0;it.moved=true;$('tools').hidden=true;requestAnimationFrame(edgeRun)}dragTo()});
function endDrag(e){const d=drag;if(!d)return;drag=null;strip.classList.remove('panning');if(d.mode==='pan')return;if(d.on){const it=items.find(i=>i.id===d.id);if(d.mode==='move'&&!e.altKey){const q=poses.get(d.id),x=fixX(q.x,q.hw,.16,false);if(Math.abs(x-q.x)>1){it.x=x;toast('Nudged clear of the cut')}}refresh();}hits.get(d.id)?.focus({preventScroll:true});placeTools()}
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
strip.addEventListener('keydown',e=>{const h=e.target.closest('.hit');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();swapFrom?doSwap(h.dataset.id):select(h.dataset.id)}});
strip.addEventListener('focusin',e=>{const h=e.target.closest('.hit');if(h&&!drag&&h.matches(':focus-visible')){const x=poses.get(h.dataset.id).x*scale+padX;if(x<stage.scrollLeft||x>stage.scrollLeft+stage.clientWidth)goTo(poses.get(h.dataset.id).x/PW,false)}});

/* look controls */
$('papers').innerHTML=Object.entries(PAPERS).map(([k,[n,c]])=>`<label class="sw" title="${n}" style="background:${c}${k==='graph'?' linear-gradient(#8fb6cc 1px,transparent 1px) 0 0/7px 7px':''}"><input type="radio" name="paper" value="${k}" aria-label="${n}"></label>`).join('');
$('styles').innerHTML=Object.entries(STYLES).map(([k,n])=>`<label><input type="radio" name="style" value="${k}">${n}</label>`).join('');
document.querySelectorAll('.fmt').forEach(f=>f.innerHTML=Object.entries({'4:5':'4:5','1:1':'Square','3:4':'3:4'}).map(([k,n])=>`<label><input type="radio" name="${f.dataset.name}" value="${k}">${n}</label>`).join(''));
function syncPanel(){document.querySelectorAll('[name=paper]').forEach(r=>r.checked=r.value===S.paper);document.querySelectorAll('[name=style]').forEach(r=>r.checked=r.value===S.style);const m=$('mess');m.value=S.mess;m.setAttribute('aria-valuetext',S.mess<20?'Tidy':S.mess<55?'Relaxed':S.mess<80?'Messy':'Chaotic');$('months').checked=S.months;$('titleOn').checked=S.title;const t=$('titleText');if(document.activeElement!==t||t.value.trim()!==S.titleText.trim())t.value=S.titleText;t.disabled=!S.title;$('setupBtn').textContent=`${S.pages} pages, ${S.format==='1:1'?'square':S.format}${S.sort==='name'?', by file name':''}`;syncUnd();strip.style.setProperty('--paper',PAPERS[S.paper][1]);$('car').style.setProperty('--paper',PAPERS[S.paper][1])}
$('papers').onchange=e=>change(()=>{S.paper=e.target.value});$('styles').onchange=e=>change(()=>{S.style=e.target.value});
$('mess').oninput=e=>{remember('mess');S.mess=+e.target.value;anim=null;refresh()};$('mess').onchange=closeStep;
$('months').onchange=e=>change(()=>{S.months=e.target.checked});
$('titleOn').onchange=e=>change(()=>{S.title=e.target.checked;if(!S.locks.includes(0)&&items.length)shufflePage(0)});
$('titleText').oninput=e=>{remember('title');S.titleText=e.target.value;tiles[0].dirty=true;schedule();mapSoon()};$('titleText').onblur=closeStep;

/* ============================================================
   5. Getting photos in
   ============================================================ */
let draft={pages:20,format:'4:5',sort:'date'},busy=false,fileN=0;
function syncDraft(){document.querySelectorAll('.pagesOut').forEach(o=>o.textContent=draft.pages);document.querySelectorAll('.fmt input').forEach(r=>r.checked=r.value===draft.format);document.querySelectorAll('[name=sort]').forEach(r=>r.checked=r.value===draft.sort);document.querySelectorAll('[data-step]').forEach(b=>b.disabled=+b.dataset.step<0?draft.pages<=2:draft.pages>=20);$('cells').innerHTML=Array(draft.pages).fill(`<i style="height:${22*FORMATS[draft.format]/PW}px"></i>`).join('')}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{draft.pages=clamp(draft.pages+ +b.dataset.step,2,20);syncDraft()});
document.querySelectorAll('.fmt').forEach(f=>f.onchange=e=>{draft.format=e.target.value;syncDraft()});
function setBusy(on,text='',k=0){busy=on;$('dzIdle').hidden=on;$('dzBusy').hidden=!on;$('busyText').textContent=text;$('busyBar').style.transform=`scaleX(${k})`;if(view==='edit'&&on)toast(text)}
const breathe=()=>new Promise(r=>setTimeout(r));
function begin(list){if(list[0].sample)persist=false;lib.clear();hi.clear();list.forEach(p=>lib.set(p.id,p));S={...S,...draft,locks:[],undated:[],dates:{},stars:[],plain:[]};und.open=false;und.year=0;past=[];future=[];sel=null;swapFrom=null;step=null;derive0();layoutEverything(list.map(p=>p.id));openEditor()}
function derive0(){items=[];poses=new Map();order=[];labels=[]}
function openEditor(){derive();buildStrip();go('edit');setScale(limits().fit*.82,0,false);stage.scrollLeft=0;refresh();syncHist()}
$('sampleBtn').onclick=async()=>{if(busy)return;const list=makeSamples();let t=performance.now();for(let i=0;i<list.length;i++){const p=list[i];p.thumb=paintSample(p,THUMB);p.mini=shrink(p.thumb,p.thumb.width,p.thumb.height,96);if(performance.now()-t>40){setBusy(true,`Developing ${i+1} of ${list.length}`,i/list.length);await breathe();t=performance.now()}}setBusy(false);begin(list)};
const jpegOf=(src,w,h,edge,q)=>{const k=Math.min(1,edge/Math.max(w,h)),c=mkCanvas(w*k,h*k),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('encode')),'image/jpeg',q))};
const count=(n,one,many)=>`${n} ${n===1?one:many}`;
async function addFiles(files){files=[...files].filter(f=>f.type.startsWith('image/')||/\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(f.name));if(busy)return;if(!files.length)return toast('No photos in there. Try JPEG, PNG or WebP.');
  const own=view!=='empty'&&[...lib.values()].some(p=>!p.sample),have=new Set(own?[...items.map(i=>i.id),...S.undated].map(id=>lib.get(id).key):[]),keyOf=f=>`${f.name}|${f.size}|${f.lastModified}`;
  const queue=files.filter(f=>{const k=keyOf(f);return have.has(k)?false:have.add(k)}),total=queue.length;if(!total)return toast('Those photos are already here.');
  const got=[];let bad=0,n=0;setBusy(true,`Reading 1 of ${total}`,0);
  await Promise.all([0,1,2].map(async()=>{let f;while((f=queue.shift())){try{const when=await PhotoDates.dateOf(f),d=await decode(f),thumb=shrink(d.src,d.w,d.h,THUMB),big=Math.max(d.w,d.h)>KEEP_EDGE||!/^image\/(jpeg|png|webp)$/.test(f.type),work=big?await jpegOf(d.src,d.w,d.h,KEEP_EDGE,.93):f;
    got.push({id:'f'+(fileN++),file:work,ar:d.w/d.h,...when,name:f.name,key:keyOf(f),label:f.name.replace(/\.[^.]+$/,'').replace(/[<>"&]/g,''),thumb,mini:shrink(thumb,thumb.width,thumb.height,96),thumbBlob:await jpegOf(thumb,thumb.width,thumb.height,THUMB,.88)});d.free()}catch(e){bad++}n++;setBusy(true,`Reading ${n} of ${total}`,n/total);await breathe()}}));
  setBusy(false);$('toast').hidden=true;if(!got.length)return toast(`Couldn't open ${bad===1?'that file':'those files'}. Try JPEG, PNG or WebP.`);
  PhotoDates.fillByNumber([...(own?[...lib.values()].filter(p=>p.src==='exif'):[]),...got]);
  if(!own){if(items.length&&view!=='empty')draft={pages:S.pages,format:S.format,sort:S.sort};persist=true;keepPhotos(got,true);begin(got)}
  else{go('edit');got.forEach(p=>lib.set(p.id,p));keepPhotos(got);const ids=got.map(p=>p.id),dated=S.sort==='name'?ids:ids.filter(id=>tOf(id)!==null);
    change(()=>{S.undated=[...S.undated,...ids.filter(id=>!dated.includes(id))];if(allLocked())S.locks=[];if(dated.length)placePhotos(dated)})}
  const lost=got.filter(p=>S.undated.includes(p.id)).length,wa=got.filter(p=>p.src==='whatsapp').length,all=items.length+S.undated.length,want=Math.max(2,Math.ceil(all/7.5));
  if(lost){und.open=true;und.sel.clear();syncUnd()}
  const msg=[bad&&`${count(bad,"file couldn't","files couldn't")} be opened.`,`${count(got.length-lost,'photo','photos')} placed${S.sort==='date'?' by date':''}.`,lost&&`${count(lost,'needs','need')} a month.`,wa&&`${count(wa,'uses its','use their')} WhatsApp date.`].filter(Boolean).join(' ');
  if(all<S.pages*3&&want<S.pages)toast(`${msg} That's thin for ${S.pages} pages.`,`Use ${want} pages`,()=>repage(want,S.format));else toast(msg,'OK')}

/* ---------- autosave ---------- */
let persist=false,saveT=0,dirty=false,warned=false;
const savedNote=t=>{$('saved').textContent=t};
function saveFailed(e){console.warn('Autosave failed',e);savedNote('Not saved');if(!warned){warned=true;toast("This browser couldn't save your strip. Export before you close the tab.",'OK')}}
function keepPhotos(list,fresh=false){navigator.storage?.persist?.().catch(()=>{});const rows=list.map(({id,file,thumbBlob,ar,t,u,src,name,key,label})=>({id,file,thumbBlob,ar,t,u,src,name,key,label}));list.forEach(p=>delete p.thumbBlob);Store[fresh?'replace':'add'](rows).catch(saveFailed)}
function saveNow(){clearTimeout(saveT);if(!persist||!dirty)return;dirty=false;Store.saveState({S,items,fileN}).then(()=>{if(!dirty)savedNote('Saved')},saveFailed)}
function saveSoon(){if(!persist)return savedNote('');dirty=true;savedNote('Saving…');clearTimeout(saveT);saveT=setTimeout(saveNow,500)}
addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
async function restore(){let d;try{d=await Store.load()}catch(e){return}if(!d.photos.length)return;
  setBusy(true,'Opening your strip',0);const ok=[];for(const[i,p]of d.photos.entries()){try{const b=await createImageBitmap(p.thumbBlob),thumb=shrink(b,b.width,b.height,THUMB);b.close();delete p.thumbBlob;ok.push({...p,thumb,mini:shrink(thumb,thumb.width,thumb.height,96)})}catch(e){/* skip a damaged photo */}if(i%10===9)setBusy(true,'Opening your strip',i/d.photos.length)}
  setBusy(false);if(!ok.length)return;persist=true;fileN=Math.max(...ok.map(p=>+p.id.slice(1)))+1;
  if(!d.state)return begin(ok);
  ok.forEach(p=>lib.set(p.id,p));S={...S,...d.state.S};S.undated=S.undated.filter(id=>lib.has(id));fileN=Math.max(fileN,d.state.fileN||0);derive0();items=d.state.items.filter(i=>lib.has(i.id));
  const used=new Set([...items.map(i=>i.id),...S.undated]),gone=[...lib.keys()].filter(id=>!used.has(id));gone.forEach(id=>lib.delete(id));if(gone.length)Store.prune(gone).catch(()=>{});openEditor()}
$('file').onchange=e=>{addFiles(e.target.files);e.target.value=''};$('pickBtn').onclick=$('addBtn').onclick=()=>$('file').click();
let dragN=0;const hasFiles=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
addEventListener('dragenter',e=>{if(!hasFiles(e))return;e.preventDefault();dragN++;view==='empty'?$('dz').classList.add('over'):$('veil').hidden=false});
addEventListener('dragover',e=>{if(hasFiles(e))e.preventDefault()});const dragOff=()=>{dragN=0;$('veil').hidden=true;$('dz').classList.remove('over')};
addEventListener('dragleave',e=>{if(hasFiles(e)&&--dragN<=0)dragOff()});addEventListener('drop',e=>{if(!hasFiles(e))return;e.preventDefault();dragOff();addFiles(e.dataTransfer.files)});
function repage(pages,format,sort=S.sort){remember();const ids=[...items.map(i=>i.id),...S.undated];S.pages=pages;S.format=format;S.sort=sort;S.locks=[];layoutEverything(ids);openEditor();say(`Laid out on ${pages} pages`)}
$('setupBtn').onclick=()=>{draft={pages:S.pages,format:S.format,sort:S.sort};syncDraft();$('setupDlg').showModal()};
$('setupOk').onclick=()=>{$('setupDlg').close();if(draft.pages!==S.pages||draft.format!==S.format||draft.sort!==S.sort)repage(draft.pages,draft.format,draft.sort)};
$('sorts').onchange=e=>{draft.sort=e.target.value};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('resetBtn').onclick=()=>{$('setupDlg').close();$('resetDlg').showModal()};
$('resetOk').onclick=()=>{$('resetDlg').close();past=[];future=[];sel=null;derive0();lib.clear();hi.clear();draft={pages:20,format:'4:5',sort:'date'};persist=false;clearTimeout(saveT);Store.clear().catch(()=>{});syncDraft();go('empty');drawArt();$('pickBtn').focus()};
$('helpBtn').onclick=()=>$('helpDlg').showModal();

/* start screen: a blank strip with the first few prints already down */
let art=null;
function drawArt(){const cv=$('dzArt'),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;const d=dpr();cv.width=w*d;cv.height=h*d;const c=cv.getContext('2d'),sc=cv.height/1350,U=cv.width/sc;
  if(!art){const R=rng(3);art=[['sea',1.5,6],['bloom',.8,3],['forest',.67,0],['portrait',.8,9],['city',1.5,10],['hills',1.5,1],['plate',1,8],['beach',.67,7]].map(([scene,ar,month],i)=>{const p={id:'art'+i,sample:true,scene,ar,month,seed:900+i*17,t:0};p.thumb=paintSample(p,640);p.mini=p.thumb;return{p,ts:Math.floor(R()*1e9)}})}
  c.setTransform(sc,0,0,sc,0,0);const keep=S.paper;S.paper='sugar';drawPaper(c,0,U,1350,sc);S.paper=keep;
  const spots=[[430,480,860,-3],[820,930,360,6],[170,1040,430,-7],[-20,120,300,5],[U-470,850,880,2.500],[U-840,400,380,-6],[U-190,330,430,5],[U-40,1130,300,-8]];
  spots.forEach(([x,y,A,r],i)=>{const a=art[i],W=a.p.ar>=1?A:A*a.p.ar,hero=A>800;lib.set(a.p.id,a.p);hi.set(a.p.id,a.p.thumb);drawPrint(c,{id:a.p.id,hero,ts:a.ts},{x,y,w:W,h:W/a.p.ar,r},sc,false,'print')});
  for(let x=(U/2)%PW-PW/2;x<U;x+=PW)for(let y=0;y<1350;y+=44){c.fillStyle='#fff';c.fillRect(x,y,5,26)}
  art.forEach(a=>{lib.delete(a.p.id);hi.delete(a.p.id)})}

/* ============================================================
   6. Swipe preview
   ============================================================ */
const sw={i:0,cv:[],W:1};
function openSwipe(p){sw.i=clamp(p,0,S.pages-1);const car=$('car');car.style.aspectRatio=`${PW}/${HT()}`;$('track').textContent='';$('dots').innerHTML='<i></i>'.repeat(S.pages);sw.W=car.clientWidth;sw.cv=Array.from({length:S.pages},(_,p)=>{const c=document.createElement('canvas');c.style.left=p*sw.W+'px';c.style.width=sw.W+'px';$('track').append(c);return{el:c,p,ready:false}});$('cap').textContent=S.title?S.titleText:'';swTo(sw.i,false);car.focus({preventScroll:true})}
let swQ=0;function swPaint(){if(!swQ)swQ=setTimeout(()=>{swQ=0;if(view!=='swipe')return;const n=[...sw.cv].filter(c=>!c.ready).sort((a,b)=>Math.abs(a.p-sw.i)-Math.abs(b.p-sw.i))[0];if(!n)return;const d=dpr(),w=Math.round(sw.W*d),h=Math.round(sw.W*HT()/PW*d);n.el.width=w;n.el.height=h;drawStrip(n.el.getContext('2d'),n.p*PW,PW,w/PW);n.ready=true;swPaint()},0)}
function swTo(i,smooth=true){sw.i=clamp(i,0,S.pages-1);const t=$('track');t.style.transition=smooth&&!calmMotion.matches?'transform 300ms cubic-bezier(.2,.8,.3,1)':'none';t.style.transform=`translate3d(${-sw.i*sw.W}px,0,0)`;[...$('dots').children].forEach((d,k)=>d.classList.toggle('on',k===sw.i));$('sCount').textContent=`${sw.i+1}/${S.pages}`;$('sPrev').disabled=sw.i===0;$('sNext').disabled=sw.i===S.pages-1;swPaint()}
{const car=$('car');let d=null;car.addEventListener('pointerdown',e=>{if(e.button)return;d={x:e.clientX,t:performance.now(),dx:0};car.setPointerCapture(e.pointerId);$('track').style.transition='none'});
  car.addEventListener('pointermove',e=>{if(!d)return;let x=e.clientX-d.x;d.dx=x;if((sw.i===0&&x>0)||(sw.i===S.pages-1&&x<0))x*=.3;$('track').style.transform=`translate3d(${-sw.i*sw.W+x}px,0,0)`});
  const up=()=>{if(!d)return;const v=d.dx/Math.max(1,performance.now()-d.t),far=Math.abs(d.dx)>sw.W*.25||(Math.abs(v)>.35&&Math.abs(d.dx)>12);const n=far?-Math.sign(d.dx):0;d=null;swTo(sw.i+n)};car.addEventListener('pointerup',up);car.addEventListener('pointercancel',up)}
$('sPrev').onclick=()=>swTo(sw.i-1);$('sNext').onclick=()=>swTo(sw.i+1);$('sEdit').onclick=()=>{const p=sw.i;go('edit');onePage(p)};

/* ============================================================
   7. Export: real JPEGs in a real ZIP
   ============================================================ */
const nameOf=p=>`year-in-pics-${String(p+1).padStart(2,'0')}.jpg`;
/* Photo apps sort by date taken: page 1 is the oldest, the last page is when Export was opened. ZIP times count in twos, so pages sit 2 s apart. */
let madeAt=0;const pageTime=p=>madeAt-(S.pages-1-p)*2000;
let job=0,zip=null,thumbsQ=new Set(),thumbT=0;
function openExport(){job++;madeAt=Math.floor(Date.now()/2000)*2000;zip=null;xState('idle');$('xErr').hidden=true;$('xHead').textContent=`${S.pages} pages, ready to post`;$('xSize').textContent=`${PW} × ${HT()} pixels`;$('xCount').textContent=items.length;$('xUnd').hidden=!S.undated.length;$('xUnd').textContent=`${count(S.undated.length,"photo has","photos have")} no date and ${S.undated.length===1?"isn't":"aren't"} on the strip yet.`;
  $('thumbs').innerHTML=Array.from({length:S.pages},(_,p)=>`<li><button data-p="${p}" aria-label="Download page ${p+1} only"><canvas width="${270}" height="${Math.round(270*HT()/PW)}"></canvas><span>${String(p+1).padStart(2,'0')}${icon('down')}</span></button></li>`).join('');for(let p=0;p<S.pages;p++)thumbsQ.add(p);runThumbs()}
function runThumbs(){if(thumbT)return;thumbT=setTimeout(()=>{thumbT=0;if(view!=='export'){thumbsQ.clear();return}const p=thumbsQ.values().next().value;if(p===undefined)return;thumbsQ.delete(p);const c=$('thumbs').children[p]?.querySelector('canvas');if(c)drawStrip(c.getContext('2d'),p*PW,PW,c.width/PW);runThumbs()},0)}
function touchThumb(q){for(let p=0;p<S.pages;p++)if(touches(q,p)&&HT()*.25*q.h>0&&Math.max(q.w,q.h)*.25>THUMB*1.35)thumbsQ.add(p);if(thumbsQ.size)runThumbs()}
function xState(s){$('xIdle').hidden=s!=='idle';$('xBusy').hidden=s!=='busy';$('xDone').hidden=s!=='done'}
async function renderJpeg(p){await document.fonts.ready;const c=mkCanvas(PW,HT()),x=c.getContext('2d'),need=items.filter(it=>touches(poses.get(it.id),p)&&Math.max(it.w,it.h)>THUMB).map(i=>i.id);for(const id of need)await loadHi(id);exact=true;try{drawStrip(x,p*PW,PW,1)}finally{exact=false}const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(!b)throw new Error('encode');return PhotoDates.withDate(new Uint8Array(await b.arrayBuffer()),pageTime(p))}
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[i]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^c>>>8;return(c^0xFFFFFFFF)>>>0}
function makeZip(files){const parts=[],cent=[];let off=0,cs=0;const enc=new TextEncoder();
  for(const f of files){const at=new Date(f.t),time=at.getHours()<<11|at.getMinutes()<<5|at.getSeconds()>>1,date=(at.getFullYear()-1980)<<9|(at.getMonth()+1)<<5|at.getDate(),n=enc.encode(f.name),crc=crc32(f.data),z=f.data.length,common=v=>{v.d.setUint16(v.o,20,true);v.d.setUint16(v.o+2,0,true);v.d.setUint16(v.o+4,0,true);v.d.setUint16(v.o+6,time,true);v.d.setUint16(v.o+8,date,true);v.d.setUint32(v.o+10,crc,true);v.d.setUint32(v.o+14,z,true);v.d.setUint32(v.o+18,z,true);v.d.setUint16(v.o+22,n.length,true)};
    const l=new DataView(new ArrayBuffer(30));l.setUint32(0,0x04034b50,true);common({d:l,o:4});parts.push(l.buffer,n,f.data);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);common({d:c,o:6});c.setUint32(42,off,true);cent.push(c.buffer,n);cs+=46+n.length;off+=30+n.length+z}
  const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob([...parts,...cent,e.buffer],{type:'application/zip'})}
function save(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
$('xGo').onclick=async()=>{const me=++job,out=[];xState('busy');$('xErr').hidden=true;$('xStop').focus();const prog=p=>{$('xBar').style.transform=`scaleX(${p/S.pages})`;$('xProg').setAttribute('aria-valuenow',Math.round(p/S.pages*100));$('xText').textContent=p<S.pages?`Making page ${p+1} of ${S.pages}`:'Packing the ZIP'};document.querySelectorAll('.thumbs .done').forEach(e=>{e.classList.remove('done');e.querySelector('use').setAttribute('href','#down')});
  try{for(let p=0;p<S.pages;p++){prog(p);await breathe();const data=await renderJpeg(p);if(me!==job)return;out.push({name:nameOf(p),data,t:pageTime(p)});const t=$('thumbs').children[p].firstChild;t.classList.add('done');t.querySelector('use').setAttribute('href','#check')}
    prog(S.pages);await breathe();if(me!==job)return;zip=makeZip(out);save(zip,'year-in-pics.zip');countVisit('export');$('xInfo').textContent=`${S.pages} JPEGs in year-in-pics.zip, ${(zip.size/1048576).toFixed(1)} MB. Unzip it before you post.`;xState('done');$('xAgain').focus()}
  catch(e){if(me!==job)return;xState('idle');$('xErr').textContent="That didn't work. Your browser may be low on memory. Close some tabs and try again.";$('xErr').hidden=false}};
$('xStop').onclick=()=>{job++;xState('idle');$('xGo').focus();say('Export cancelled')};$('xAgain').onclick=()=>zip&&save(zip,'year-in-pics.zip');$('xBack').onclick=()=>go('edit');
$('thumbs').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const p=+b.dataset.p;b.disabled=true;try{save(new Blob([await renderJpeg(p)],{type:'image/jpeg'}),nameOf(p));toast(`Page ${p+1} saved`)}catch(err){toast(`Couldn't make page ${p+1}. Try again.`)}b.disabled=false});

/* ============================================================
   8. Views, keys, start
   ============================================================ */
let kept=[0,0];
function go(v){const from=view,p=view==='edit'&&items.length?clamp(Math.round((stage.scrollLeft-padX)/pw),0,S.pages-1):view==='swipe'?sw.i:0;if(view==='edit'){cancelSwap();kept=[stage.scrollLeft,stage.scrollTop]}if(view==='export'&&v!=='export')job++;view=v;for(const n of['empty','edit','swipe','export'])$('v-'+n).hidden=n!==v;const on=v!=='empty';$('tabs').hidden=$('setupBtn').hidden=!on;$('editTools').hidden=v!=='edit';if(!on)$('toast').hidden=true;document.querySelectorAll('[data-go]').forEach(b=>b.dataset.go===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));syncPanel();
  if(v==='edit'){if(from!=='edit'&&tiles.length===S.pages){[stage.scrollLeft,stage.scrollTop]=kept}tiles.forEach(t=>t.dirty=true);schedule();mapSoon();placeSel()}if(v==='swipe')openSwipe(p);if(v==='export')openExport()}
$('tabs').onclick=e=>{const b=e.target.closest('[data-go]');if(b&&b.dataset.go!==view)go(b.dataset.go)};
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const el=e.target,typing=el.matches?.('input:not([type=range]):not([type=radio]):not([type=checkbox])'),ctl=el.matches?.('input'),mod=e.ctrlKey||e.metaKey,k=e.key.length===1?e.key.toLowerCase():e.key;
  if(view==='swipe'){if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();swTo(sw.i+(k==='ArrowRight'?1:-1))}return}
  if(view!=='edit')return;if(mod&&!typing){if(k==='z'){e.preventDefault();$(e.shiftKey?'redoBtn':'undoBtn').click()}else if(k==='y'){e.preventDefault();$('redoBtn').click()}return}
  if(typing){if(k==='Enter'||k==='Escape')el.blur();return}if(mod||e.altKey)return;
  if(k==='Escape'){if(swapFrom)cancelSwap();else if(sel)select(null);return}
  if(k===','||k==='.'){const ids=items.map(i=>i.id).sort(byTime);if(!ids.length)return;const here=ids.findIndex(id=>homeOf(poses.get(id))===nowPage()),i=sel?ids.indexOf(sel)+(k==='.'?1:-1):Math.max(0,here);if(swapFrom)return;select(ids[clamp(i,0,ids.length-1)],{focus:true,reveal:true});return}
  if(k==='s'){doShuffle();return}if(k==='+'||k==='='){setScale(scale*1.25);return}if(k==='-'){setScale(scale/1.25);return}
  if(k.startsWith('Arrow')&&!ctl&&!el.closest?.('[role=slider]')){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];e.preventDefault();if(sel&&!swapFrom){remember('nudge'+sel);const it=items.find(i=>i.id===sel),q=poses.get(sel),n=e.shiftKey?48:12;it.x=clamp(q.x+d[0]*n,0,S.pages*PW);it.y=clamp(q.y+d[1]*n,0,HT());it.jx=it.jy=0;it.moved=true;const r=poseOf(it);dirtyPose(q);poses.set(sel,r);dirtyPose(r);placeHit(it);placeSel();schedule();mapSoon()}else if(d[0])goTo(clamp(nowPage()+d[0],0,S.pages-1)+.5);return}
  if(sel&&!swapFrom){if(k==='b')tool.hero();else if(k==='l')tool.lock();else if((k==='Delete'||k==='Backspace')&&!ctl){e.preventDefault();tool.remove()}}});
let rsT=0;addEventListener('resize',()=>{clearTimeout(rsT);rsT=setTimeout(()=>{if(view==='empty')drawArt();if(view==='edit'){setScale(scale);drawMap()}if(view==='swipe')openSwipe(sw.i)},80)});
syncDraft();syncPanel();syncHist();drawArt();
Promise.all([document.fonts.load(`76px "Reenie Beanie"`),document.fonts.load('600 16px "Bricolage Grotesque"')]).then(()=>{if(items.length)refresh()}).catch(()=>{});
restore();
