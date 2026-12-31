'use strict';
/* Keeps the strip in this browser (IndexedDB), so closing the tab loses nothing.
   Photos are stored as print-size working copies; the originals are never touched. */
const Store=(()=>{
  let opening=null;
  const open=()=>opening||=new Promise((ok,no)=>{const r=indexedDB.open('yearstrip',1);
    r.onupgradeneeded=()=>{r.result.createObjectStore('photos',{keyPath:'id'});r.result.createObjectStore('state')};
    r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();opening=null};ok(r.result)};r.onerror=()=>{opening=null;no(r.error)}});
  async function run(mode,fn){const db=await open();return new Promise((ok,no)=>{const t=db.transaction(['photos','state'],mode),out=fn(t.objectStore('photos'),t.objectStore('state'));t.oncomplete=()=>ok(out);t.onerror=t.onabort=()=>no(t.error)})}
  return{
    replace:list=>run('readwrite',(p,s)=>{p.clear();s.clear();list.forEach(x=>p.put(x))}),
    add:list=>run('readwrite',p=>{list.forEach(x=>p.put(x))}),
    saveState:o=>run('readwrite',(p,s)=>{s.put(o,'now')}),
    prune:ids=>run('readwrite',p=>{ids.forEach(id=>p.delete(id))}),
    clear:()=>run('readwrite',(p,s)=>{p.clear();s.clear()}),
    async load(){const r=await run('readonly',(p,s)=>[p.getAll(),s.get('now')]);return{photos:r[0].result,state:r[1].result||null}}
  }})();
