(function(){var SUN='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',K="etrog-theme",d=document.documentElement;
function dev(){return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}
function cur(){var s;try{s=localStorage.getItem(K)}catch(e){}return s==="dark"||s==="light"?s:dev()}
function apply(){d.setAttribute("data-theme",cur());var b=document.getElementById("themeBtn");if(b){var dk=cur()==="dark";b.innerHTML=dk?SUN:MOON;b.setAttribute("aria-label",dk?"מעבר למצב בהיר":"מעבר למצב כהה")}}
apply();
window.addEventListener("DOMContentLoaded",function(){apply();var b=document.getElementById("themeBtn");if(b)b.onclick=function(){try{localStorage.setItem(K,cur()==="dark"?"light":"dark")}catch(e){}apply()}});
if(window.matchMedia)try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",apply)}catch(e){}
})();
