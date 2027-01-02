const el = id => document.getElementById(id);
const theme = el('theme');
const root = document.documentElement;
const header = document.querySelector('header');
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 4);
}
window.addEventListener('scroll', updateHeader, {passive:true});
updateHeader();
function updateThemeLabel() {
  theme.title = root.dataset.theme === 'dark' ? '切換至淺色模式' : '切換至深色模式';
  theme.setAttribute('aria-label', theme.title);
}
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateThemeLabel();
  try { localStorage.setItem('cuetap.appearance', root.dataset.theme); } catch {}
};
updateThemeLabel();
const word = el('word');
function define(open) {
  el('definition').hidden = !open;
  word.setAttribute('aria-expanded', String(open));
  el('tip').textContent = '點選 appointment，' + (open ? '收起詞義' : '查看詞義');
}
word.onclick = () => define(el('definition').hidden);
el('try').onclick = () => {
  define(true);
  el('example').scrollIntoView({block:'center'});
  word.focus({preventScroll:true});
};
const gallery = [
  ['lookup','點字查詞'],
  ['japanese','日文讀音與翻譯'],
  ['context','語境詞義'],
  ['grammar','句子精講']
];
const viewer = el('viewer');
const pan = viewer.querySelector('.pan');
const img = pan.querySelector('img');
let current = 0;
function zoom(big) {
  pan.classList.toggle('big',big);
  el('zoom').textContent = big ? '還原' : '放大';
  pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2;
  pan.scrollTop = (pan.scrollHeight - pan.clientHeight) * (current < 2 ? .9 : .5);
}
function show(index) {
  current = index;
  const [key,title] = gallery[current];
  el('viewer-title').textContent = title;
  viewer.querySelector('.controls').hidden = current === 0;
  el('index').textContent = current + ' / ' + (gallery.length - 1);
  img.alt = title+' 原始畫面';
  img.src = 'images/'+key+'.png';
  if (!viewer.open) viewer.showModal();
  zoom(false);
}
document.querySelectorAll('[data-image]').forEach(button => {
  button.onclick = () => show(gallery.findIndex(([name])=>name===button.dataset.image));
});
el('zoom').onclick = () => zoom(!pan.classList.contains('big'));
el('dismiss').onclick = () => viewer.close();
function step(direction) {
  if (current === 0) return;
  const count = gallery.length - 1;
  show(1 + (current - 1 + direction + count) % count);
}
el('prev').onclick = () => step(-1);
el('next').onclick = () => step(1);
viewer.onkeydown = event => {
  if (pan.classList.contains('big')) return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
};
let start;
pan.addEventListener('touchstart', e => {
  start = e.touches.length === 1 && !pan.classList.contains('big') ? e.touches[0] : null;
}, {passive:true});
pan.addEventListener('touchend', e => {
  if (!start || e.touches.length) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) step(dx < 0 ? 1 : -1);
}, {passive:true});
viewer.onclick = event => {
  if (event.target === viewer) viewer.close();
};
