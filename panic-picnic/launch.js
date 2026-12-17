'use strict';
// An iPhone can require a tap *in the document that owns the audio*.
// Use the Arcade card tap to start the band and keep this document alive.
// The real link still works without JS, in new tabs and when offline.
(()=>{
  const card=document.querySelector('a[href="panic-picnic/"]');
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!card||!Audio||!window.fetch||location.protocol!=='https:')return;
  const url=card.href;
  // WebKit can reuse the reloaded home document on Forward.
  window.addEventListener('popstate',()=>{
    if(card.isConnected&&location.href===url)location.reload()
  });
  let loading=false;
  card.addEventListener('click',async event=>{
    if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||!navigator.onLine)return;
    if(loading){event.preventDefault();return}
    try{
      if(JSON.parse(localStorage.getItem('picnic-settings'))?.music===false)return
    }catch{}
    let audio;
    try{audio=new Audio();audio.resume().catch(()=>{})}catch{return}
    event.preventDefault();loading=true;
    const request=new AbortController(),description=card.querySelector('.d'),label=description.textContent;
    function cancel(){
      request.abort();audio.close().catch(()=>{});
      loading=false;card.removeAttribute('aria-busy');description.textContent=label
    }
    window.addEventListener('pagehide',cancel,{once:true});
    card.setAttribute('aria-busy','true');
    description.textContent='Opening Panic Picnic…';
    try{
      const response=await fetch(url,{cache:'no-cache',signal:request.signal});
      if(!response.ok||response.url!==url)throw Error('Game unavailable');
      const page=new DOMParser().parseFromString(await response.text(),'text/html');
      const scripts=Array.from(page.scripts);
      if(!scripts.some(s=>s.dataset.worker)||scripts.some(s=>!s.hasAttribute('src')))throw Error('Use standalone game');
      for(const s of scripts)s.remove();
      if(request.signal.aborted)return;
      history.pushState({picnicLaunch:true},'',url);
      window.removeEventListener('pagehide',cancel);
      window.picnicAudio=audio;
      document.head.replaceChildren(...page.head.childNodes);
      document.body.replaceChildren(...page.body.childNodes);
      // Fetch in parallel but execute the same files in the same order as
      // a direct visit. No second copy of the bundle or its version list.
      let failed=false;
      for(const source of scripts){
        const tag=document.createElement('script');
        tag.async=false;
        tag.src=source.getAttribute('src');
        if(source.dataset.worker)tag.dataset.worker=source.dataset.worker;
        tag.onerror=()=>{if(!failed){failed=true;location.reload()}};
        document.body.append(tag)
      }
    }catch{
      if(request.signal.aborted)return;
      window.removeEventListener('pagehide',cancel);cancel();location.assign(url)
    }
  })
})();
