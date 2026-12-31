'use strict';
/* Works out when a photo was taken, from most to least trustworthy:
   camera data, a date in the file name, then its number next to dated neighbours.
   Every result says where it came from: 'exif' | 'whatsapp' | 'name' | 'number' | null. */
(function(root){
const MIN_YEAR=1990;
function make(y,mo,d,h=12,mi=0,s=0){y=+y;mo=+mo;d=+d;h=+h;mi=+mi;s=+s;if(y<MIN_YEAR||y>2099||h>23||mi>59||s>59)return null;const t=new Date(y,mo-1,d,h,mi,s);return t.getFullYear()===y&&t.getMonth()===mo-1&&t.getDate()===d?+t:null}

const stem=name=>name.replace(/\.[^.]+$/,'');
const DATE=/(?<!\d)((?:19|20)\d\d)([-_.]?)(\d\d)\2(\d\d)(?!\d)/;
const PACKED=/(?<!\d)(20\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(?!\d)/;
/* A time straight after the date: "_182205", " at 6.22.05 PM", " a las 18.22.05", "-18-22-05" */
const TIME=/^(?:\s+(?:at|a las?|a la\(s\))\s+|[\s_T-]+)(\d{1,2})[-_.:]?(\d\d)[-_.:]?(\d\d)?\d*\s*([ap])?\.?\s*(?:m\b)?/i;

function fromName(name){
  const n=stem(name);let m;
  if((m=n.match(/IMG-(\d{4})(\d\d)(\d\d)-WA(\d+)/i))){const t=make(m[1],m[2],m[3]);return t===null?null:{t:t+Math.min(+m[4],9999)*1000,src:'whatsapp'}}
  const src=/whatsapp/i.test(n)||/(^|-)PHOTO-\d{4}-/.test(n)?'whatsapp':'name';
  if((m=n.match(PACKED))){const t=make(...m.slice(1));if(t!==null)return{t,src}}
  if(!(m=n.match(DATE)))return null;
  const day=make(m[1],m[3],m[4]);if(day===null)return null;
  const c=n.slice(m.index+m[0].length).match(TIME);
  if(c){let h=+c[1];if(c[4]&&h<=12)h=h%12+(/p/i.test(c[4])?12:0);const t=make(m[1],m[3],m[4],h,c[2],c[3]||0);if(t!==null)return{t,src}}
  return{t:day,src}}

/* Gives {t,u}: t is the wall-clock date (which month it belongs to), u the real moment, using the camera's time zone.
   Two cameras on one trip can disagree on t, so u is what puts them in order. */
/* EXIF "date taken" from the start of a JPEG or HEIC. Export and edit dates are ignored on purpose. */
function tiffDate(v,b){
  const end=v.byteLength,mark=v.getUint16(b);if(mark!==0x4949&&mark!==0x4D4D)return null;const le=mark===0x4949;
  const u2=p=>v.getUint16(p,le),u4=p=>v.getUint32(p,le);
  const find=(ifd,tag)=>{const n=u2(ifd);for(let i=0;i<n;i++){const e=ifd+2+i*12;if(e+12>end)return 0;if(u2(e)===tag)return u4(e+8)}return 0};
  const ex=find(b+u4(b+4),0x8769);if(!ex)return null;
  const text=(tag,n)=>{const p=find(b+ex,tag);if(!p||b+p+n>end)return'';let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(v.getUint8(b+p+i));return s};
  for(const[tag,zone]of[[0x9003,0x9011],[0x9004,0x9012]]){const s=text(tag,19);
    const m=s.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/);if(m){const t=make(...m.slice(1));if(t!==null){const z=text(zone,6).match(/^([+-])(\d\d):(\d\d)$/);return{t,u:z?Date.UTC(m[1],m[2]-1,m[3],m[4],m[5],m[6])-(z[1]==='-'?-1:1)*(z[2]*60+ +z[3])*60000:t}}}}
  return null}
function fromExif(buffer){
  const v=new DataView(buffer),n=v.byteLength;
  try{
    if(n>4&&v.getUint16(0)===0xFFD8){let o=2;while(o+10<n){const mk=v.getUint16(o);if((mk&0xFF00)!==0xFF00||mk===0xFFDA)break;if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966)return tiffDate(v,o+10);o+=2+v.getUint16(o+2)}return null}
    for(let i=0;i+20<n;i++)if(v.getUint8(i)===0x45&&v.getUint32(i)===0x45786966&&v.getUint16(i+4)===0){const t=tiffDate(v,i+6);if(t!==null)return t}
  }catch(e){/* damaged or cut-off header: treat as no date */}
  return null}

/* Undated DSC_0412 goes beside DSC_0410 and DSC_0415 when those have camera dates. */
function fillByNumber(list,reach=50){
  const parse=p=>{const m=stem(p.name).match(/^(.*?)(\d{3,6})$/);return m&&{p,key:m[1].toLowerCase(),n:+m[2]}};
  const groups=new Map();
  for(const p of list)if(p.src==='exif'){const k=parse(p);if(k)(groups.get(k.key)||groups.set(k.key,[]).get(k.key)).push(k)}
  for(const p of list){if(p.t!==null)continue;const k=parse(p),g=k&&groups.get(k.key);if(!g)continue;
    let lo=null,hi=null;for(const o of g){if(o.n<=k.n&&k.n-o.n<=reach&&(!lo||o.n>lo.n))lo=o;if(o.n>=k.n&&o.n-k.n<=reach&&(!hi||o.n<hi.n))hi=o}
    if(lo&&hi){if(lo.p.t>hi.p.t)continue;p.t=hi.n===lo.n?lo.p.t:Math.round(lo.p.t+(hi.p.t-lo.p.t)*(k.n-lo.n)/(hi.n-lo.n))}
    else if(lo)p.t=lo.p.t+(k.n-lo.n)*1000;else if(hi)p.t=hi.p.t-(hi.n-k.n)*1000;else continue;
    const by=(lo||hi).p;p.u=p.t+((by.u??by.t)-by.t);p.src='number'}
  return list}

async function dateOf(file){
  const t=fromExif(await file.slice(0,524288).arrayBuffer());
  if(t!==null)return{...t,src:'exif'};
  const n=fromName(file.name);return n?{...n,u:n.t}:{t:null,u:null,src:null}}

/* Writes "date taken" into a JPEG that has none, so photo apps sort exported pages in swipe order. */
function withDate(jpeg,ms){
  const d=new Date(ms),two=n=>String(n).padStart(2,'0'),text=`${d.getFullYear()}:${two(d.getMonth()+1)}:${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}\0`;
  /* Marker, length and "Exif", then a TIFF block at T: IFD0 (DateTime, Exif pointer), Exif IFD (taken, digitized), three dates. */
  const T=10,seg=new Uint8Array(T+128),v=new DataView(seg.buffer),entry=(o,tag,type,n,val)=>{v.setUint16(T+o,tag);v.setUint16(T+o+2,type);v.setUint32(T+o+4,n);v.setUint32(T+o+8,val)};
  v.setUint16(0,0xFFE1);v.setUint16(2,seg.length-2);v.setUint32(4,0x45786966);v.setUint16(T,0x4D4D);v.setUint16(T+2,42);v.setUint32(T+4,8);
  v.setUint16(T+8,2);entry(10,0x0132,2,20,68);entry(22,0x8769,4,1,38);
  v.setUint16(T+38,2);entry(40,0x9003,2,20,88);entry(52,0x9004,2,20,108);
  for(const at of[68,88,108])for(let i=0;i<20;i++)seg[T+at+i]=text.charCodeAt(i);
  const out=new Uint8Array(jpeg.length+seg.length);out.set(jpeg.subarray(0,2));out.set(seg,2);out.set(jpeg.subarray(2),2+seg.length);return out}

const api={fromName,fromExif,fillByNumber,dateOf,withDate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PhotoDates=api;
})(globalThis);
