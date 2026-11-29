// New editors start in light mode; retain any explicit saved theme preference.
(()=>{try{if(!localStorage.getItem('emdash-theme')){localStorage.setItem('emdash-theme','light');document.documentElement.dataset.mode='light'}}catch{document.documentElement.dataset.mode='light'}})();
