const test=require('node:test'),assert=require('node:assert/strict');
const{fromName,fromExif,fillByNumber,dateOf,withDate}=require('../dates.js');
const at=(...a)=>+new Date(a[0],a[1]-1,...a.slice(2));

test('WhatsApp names',()=>{
  assert.deepEqual(fromName('WhatsApp Image 2026-03-14 at 18.22.05.jpeg'),{t:at(2026,3,14,18,22,5),src:'whatsapp'});
  assert.deepEqual(fromName('WhatsApp Image 2026-03-14 at 6.22.05 PM (1).jpeg'),{t:at(2026,3,14,18,22,5),src:'whatsapp'});
  assert.deepEqual(fromName('Imagen de WhatsApp 2026-03-14 a las 18.22.05.jpg'),{t:at(2026,3,14,18,22,5),src:'whatsapp'});
  assert.deepEqual(fromName('00000012-PHOTO-2026-03-14-18-22-05.jpg'),{t:at(2026,3,14,18,22,5),src:'whatsapp'});
  const a=fromName('IMG-20260314-WA0007.jpg'),b=fromName('IMG-20260314-WA0012.jpg');
  assert.equal(new Date(a.t).toDateString(),new Date(2026,2,14).toDateString());assert.equal(a.src,'whatsapp');assert.ok(a.t<b.t);
});
test('phone and screenshot names',()=>{
  assert.equal(fromName('IMG_20260314_182205.jpg').t,at(2026,3,14,18,22,5));
  assert.equal(fromName('PXL_20260314_182205123.jpg').t,at(2026,3,14,18,22,5));
  assert.equal(fromName('20260314182205.jpg').t,at(2026,3,14,18,22,5));
  assert.equal(fromName('Screenshot 2026-03-14 at 12.05.09\u202fAM.png').t,at(2026,3,14,0,5,9));
  assert.deepEqual(fromName('2026-03-14 beach.jpg'),{t:at(2026,3,14,12),src:'name'});
  assert.equal(fromName('2026-03-14-2.jpg').t,at(2026,3,14,12));
});
test('names without a real date',()=>{
  for(const n of['IMG_4821.JPG','DSC_0412.jpg','2026-13-40.jpg','20260231.jpg','a1b2c3d4-e5f6.jpg','photo 1234567890123.jpg'])assert.equal(fromName(n),null,n);
});
function jpeg(date,{le=true,xmpFirst=false,tag=0x9003}={}){
  const x=Buffer.alloc(6+8+18+18+20);x.write('Exif\0\0',0,'latin1');const T=6,w2=(v,o)=>le?x.writeUInt16LE(v,T+o):x.writeUInt16BE(v,T+o),w4=(v,o)=>le?x.writeUInt32LE(v,T+o):x.writeUInt32BE(v,T+o);
  x.write(le?'II':'MM',T);w2(42,2);w4(8,4);w2(1,8);w2(0x8769,10);w2(4,12);w4(1,14);w4(26,18);w2(1,26);w2(tag,28);w2(2,30);w4(20,32);w4(44,36);x.write(date+'\0',T+44,'latin1');
  const seg=b=>{const h=Buffer.from([0xFF,0xE1,0,0]);h.writeUInt16BE(b.length+2,2);return Buffer.concat([h,b])};
  const parts=[Buffer.from([0xFF,0xD8])];if(xmpFirst)parts.push(seg(Buffer.from('http://ns.adobe.com/xap/1.0/\0<x/>')));parts.push(seg(x),Buffer.alloc(16));return Buffer.concat(parts)}
const ab=b=>new Uint8Array(b).buffer;
test('camera date',()=>{
  const want=at(2026,7,4,9,8,7);
  for(const o of[{},{le:false},{xmpFirst:true},{tag:0x9004}])assert.deepEqual(fromExif(ab(jpeg('2026:07:04 09:08:07',o))),{t:want,u:want});
  assert.equal(fromExif(ab(jpeg('2026:07:04 09:08:07',{tag:0x9999}))),null);
  assert.equal(fromExif(ab(jpeg('0000:00:00 00:00:00'))),null);
  assert.equal(fromExif(ab(jpeg('2026:07:04 09:08:07').subarray(0,40))),null);
  assert.equal(fromExif(new ArrayBuffer(0)),null);
});
test('camera date beats the name, and file date is never used',async()=>{
  assert.deepEqual(await dateOf(new File([jpeg('2026:07:04 09:08:07')],'WhatsApp Image 2026-09-01 at 10.00.00.jpeg')),{t:at(2026,7,4,9,8,7),u:at(2026,7,4,9,8,7),src:'exif'});
  assert.deepEqual(await dateOf(new File(['x'],'IMG_4821.JPG',{lastModified:at(2026,12,30)})),{t:null,u:null,src:null});
});
test('numbers fall between dated neighbours',()=>{
  const d=(name,t,src=t===null?null:'exif')=>({name,t,src});
  const l=fillByNumber([d('DSC_0410.jpg',1000000),d('DSC_0414.jpg',5000000),d('DSC_0411.jpg',null),d('dsc_0416.jpg',null),d('DSC_0900.jpg',null),d('IMG_0412.jpg',null)]);
  assert.deepEqual([l[2].t,l[2].src],[2000000,'number']);assert.equal(l[3].t,5002000);assert.equal(l[4].t,null);assert.equal(l[5].t,null);
  const wrap=fillByNumber([d('A0001.jpg',9000),d('A0009.jpg',10),d('A0005.jpg',null)]);assert.equal(wrap[2].t,null);
});
test('time zone puts two cameras in true order',()=>{
  const zoned=(date,zone)=>{const b=Buffer.alloc(6+100);b.write('Exif\0\0',0,'latin1');const T=6,w2=(v,o)=>b.writeUInt16LE(v,T+o),w4=(v,o)=>b.writeUInt32LE(v,T+o);b.write('II',T);w2(42,2);w4(8,4);w2(1,8);w2(0x8769,10);w2(4,12);w4(1,14);w4(26,18);w2(2,26);
    w2(0x9003,28);w2(2,30);w4(20,32);w4(60,36);w2(0x9011,40);w2(2,42);w4(7,44);w4(82,48);b.write(date+'\0',T+60,'latin1');b.write(zone+'\0',T+82,'latin1');const h=Buffer.from([0xFF,0xD8,0xFF,0xE1,0,0]);h.writeUInt16BE(b.length+2,4);return fromExif(ab(Buffer.concat([h,b,Buffer.alloc(16)])))};
  const sony=zoned('2026:11:01 22:23:44','-04:00'),phone=zoned('2026:11:01 22:30:00','+09:00');
  assert.equal(sony.u,Date.UTC(2026,10,2,2,23,44));assert.equal(sony.t,at(2026,11,1,22,23,44));assert.ok(phone.u<sony.u);
});
test('exported pages carry their date',()=>{
  const plain=Uint8Array.from([0xFF,0xD8,0xFF,0xE0,0,4,1,2,0xFF,0xD9]),t=at(2026,12,31,23,59,58),out=withDate(plain,t);
  assert.deepEqual(fromExif(ab(Buffer.concat([out,Buffer.alloc(16)]))),{t,u:t});
  assert.deepEqual([...out.subarray(0,2),...out.subarray(out.length-8)],[...plain]);
});
