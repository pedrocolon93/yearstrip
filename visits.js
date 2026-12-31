'use strict';
/* Counts visits and exports on the hosted copy: the word "visit" or "export", and whether
   it's this browser's first visit today. Nothing about the photos or the person is sent.
   A copy opened from a folder or localhost sends nothing. */
globalThis.countVisit=event=>{
  if(location.protocol!=='https:'||navigator.webdriver)return;
  let first=false;
  if(event==='visit')try{const d=new Date(),day=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;first=localStorage.getItem('yearstrip-day')!==day;localStorage.setItem('yearstrip-day',day)}catch{}
  try{navigator.sendBeacon('/visit',JSON.stringify({event,first}))}catch{}
};
countVisit('visit');
