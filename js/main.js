const languageButtons = [...document.querySelectorAll('.lang-option')];
const links = [...document.querySelectorAll('.section-link')];
const sections = [...document.querySelectorAll('.main section[id]')];
let preferredSection = location.hash.slice(1);

function setLanguage(language) {
    const lang = language === 'ko' ? 'ko' : 'en';
    document.querySelectorAll('[data-en]').forEach(element => {
        if (element.dataset[lang] != null) element.textContent = element.dataset[lang];
    });
    languageButtons.forEach(button => {
        const active = button.dataset.lang === lang;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* Language switching also works without storage. */ }
    updateActive();
}

// Highlight the sidebar link of the section currently being read.
function updateActive() {
    if (!sections.length) return;
    const marker = window.innerHeight * 0.3;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    let current = sections[0];
    for (const section of sections) {
        if (section.getBoundingClientRect().top <= marker) current = section;
    }
    if (atBottom) {
        // A short last section cannot always reach the marker; keep a clicked one if it is on screen.
        const preferred = sections.find(section => section.id === preferredSection);
        const top = preferred?.getBoundingClientRect().top;
        current = preferred && top >= 0 && top < window.innerHeight ? preferred : sections[sections.length - 1];
    }
    links.forEach(link => {
        const active = link.dataset.sec === current.id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    });
}

languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
links.forEach(link => link.addEventListener('click', () => { preferredSection = link.dataset.sec; }));
window.addEventListener('hashchange', () => {
    preferredSection = location.hash.slice(1);
    updateActive();
});
let scrollFrame = 0;
window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateActive();
    });
}, { passive: true });
window.addEventListener('resize', updateActive);

let savedLanguage = 'en';
try { savedLanguage = localStorage.getItem('lang') || 'en'; } catch { /* Use English by default. */ }
setLanguage(savedLanguage);
