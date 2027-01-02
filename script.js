const $ = s => document.querySelectorAll(s);
// 전체 화면의 다크/라이트 설정. 기본은 라이트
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
// 지원하지 않는 브라우저는 애니메이션 없이 바로 전환
function animate(update) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || still) update();
  else document.startViewTransition(update);
}
paint();

// 상단 바 높이를 재고, 지금 보이는 영역의 메뉴를 표시
const header = document.querySelector('header');
function measure() {
  document.documentElement.style.setProperty('--head', header.offsetHeight + 'px');
}
const isStudy = () => location.hash === '#study';
function spy() {
  if (isStudy()) { $('nav a').forEach(a => a.removeAttribute('aria-current')); return; }
  const line = header.offsetHeight + innerHeight * 0.3;
  let id = 'home';
  $('main section').forEach(s => { if (!s.hidden && s.getBoundingClientRect().top <= line) id = s.id; });
  if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) id = 'works';
  $('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', spy, { passive: true });
addEventListener('resize', () => { measure(); spy(); });
addEventListener('load', () => { measure(); spy(); });
measure();
spy();
// 첫 화면이 다시 보일 때마다 제목 글자 등장 효과 재생
new IntersectionObserver(([e]) => home.classList.toggle('play', e.isIntersecting)).observe(home);

// Works와 Study 갤러리는 각자 따로 동작
document.querySelectorAll('.gallery').forEach(gallery => {
  const find = s => gallery.querySelector(s);
  const findAll = s => gallery.querySelectorAll(s);
  const toggle = find('.toggle');
  let cat = 'all';
  function filter() {
    const menu = gallery.classList.contains('menu');
    const terms = [...findAll('.term:checked')].map(c => c.value);
    let n = 0;
    findAll('.cards li').forEach(li => {
      // 필터는 메뉴 보기에서만 적용
      const ok = !menu || ((cat === 'all' || li.dataset.cat === cat) && (!find('.term') || terms.includes(li.dataset.term)));
      li.hidden = !ok; if (ok) n++;
    });
    find('.count').textContent = n;
  }
  toggle.onclick = () => animate(() => {
    const on = gallery.classList.toggle('menu');
    toggle.setAttribute('aria-pressed', on);
    toggle.setAttribute('aria-label', on ? '갤러리 보기로 전환' : '필터 보기로 전환');
    find('.icon').src = `images/${on ? 'grid' : 'sliders'}.svg`;
    filter();
  });
  findAll('.cat').forEach(b => b.onclick = () => {
    cat = b.dataset.cat;
    findAll('.cat').forEach(x => x.classList.toggle('on', x === b));
    animate(filter);
  });
  findAll('.term').forEach(c => c.onchange = () => animate(filter));
});

// #study일 때는 Study만, 그 외에는 원페이지(Home, About, Works)를 표시
function route() {
  const study = isStudy();
  $('main section').forEach(s => s.hidden = (s.id === 'study') !== study);
  book.toggleAttribute('aria-current', study);
}
addEventListener('hashchange', () => {
  const wasStudy = !document.getElementById('study').hidden;
  route();
  if (isStudy()) scrollTo({ top: 0, behavior: 'instant' });
  else if (wasStudy) document.getElementById(location.hash.slice(1) || 'home')?.scrollIntoView({ behavior: 'instant' });
  spy();
});
route();
spy();
