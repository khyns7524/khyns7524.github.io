const $ = s => document.querySelectorAll(s);
// 전체 화면의 다크/라이트 설정. 기본은 라이트
let page = 'home';
let choice = null;
try { choice = localStorage.getItem('theme'); } catch {}
const isDark = () => choice === 'dark';
function paint() {
  const night = isDark();
  document.body.classList.toggle('dark', night);
  themeIcon.src = `images/${night ? 'moon' : 'sun'}.svg`;
  theme.setAttribute('aria-label', night ? '라이트 모드로 전환' : '다크 모드로 전환');
}
theme.onclick = () => animate(() => {
  choice = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', choice); } catch {}
  paint();
});
function show() {
  const id = ['study','works','about'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  $('main section').forEach(s => s.hidden = s.id !== id);
  $('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  page = id;
  paint();
  scrollTo(0,0);
}
// 지원하지 않는 브라우저는 애니메이션 없이 바로 전환
function animate(update) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || still) update();
  else document.startViewTransition(update);
}
addEventListener('hashchange', () => animate(show));
show();

let cat = 'all';
function filter() {
  const menu = works.classList.contains('menu');
  const terms = [...$('.term:checked')].map(c => c.value);
  let n = 0;
  $('.cards li').forEach(li => {
    // 필터는 메뉴 보기에서만 적용
    const ok = !menu || ((cat === 'all' || li.dataset.cat === cat) && terms.includes(li.dataset.term));
    li.hidden = !ok; if (ok) n++;
  });
  count.textContent = n;
}
toggle.onclick = () => animate(() => {
  const on = works.classList.toggle('menu');
  toggle.setAttribute('aria-pressed', on);
  toggle.setAttribute('aria-label', on ? '갤러리 보기로 전환' : '필터 보기로 전환');
  icon.src = `images/${on ? 'grid' : 'sliders'}.svg`;
  filter();
});
$('.cat').forEach(b => b.onclick = () => {
  cat = b.dataset.cat;
  $('.cat').forEach(x => x.classList.toggle('on', x === b));
  animate(filter);
});
$('.term').forEach(c => c.onchange = () => animate(filter));
// 주소에 #works 등이 붙어 열려도 맨 위(상단 바)부터 보이게 함
addEventListener('load', () => setTimeout(() => scrollTo(0, 0)));
