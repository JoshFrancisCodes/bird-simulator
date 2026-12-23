// The game moved to a folder named after its version (see README). A page that still asks for this file is an old copy, so fetch a new one.
const n = +sessionStorage.getItem('moved') || 0;
if (n < 4) { sessionStorage.setItem('moved', n + 1); location.replace(location.pathname + '?r=' + Date.now().toString(36) + location.hash); }
else { const p = document.getElementById('wait'); if (p) p.textContent = 'A new version is on its way. Please try again in a few minutes.'; }
