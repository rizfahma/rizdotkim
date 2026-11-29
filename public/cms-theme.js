// New editors start in light mode; retain any explicit saved theme preference.
(()=>{try{if(!localStorage.getItem('emdash-theme')){localStorage.setItem('emdash-theme','light');document.documentElement.dataset.mode='light'}}catch{document.documentElement.dataset.mode='light'}})();
// React's internal router would otherwise open EmDash's unused comment store.
document.addEventListener('click',event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const link=event.target instanceof Element?event.target.closest('a'):null;if(link&&new URL(link.href,location.href).pathname==='/_emdash/admin/comments'){event.preventDefault();event.stopPropagation();location.assign('/admin/')}},true);
