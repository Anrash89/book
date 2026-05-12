const pages = [
  { src: 'assets/page-01.webp', title: 'Обложка' },
  { src: 'assets/page-02.webp', title: 'Привет, это мой друг Зайка' },
  { src: 'assets/page-03.webp', title: 'Глазки, ушки, носик, животик' },
  { src: 'assets/page-04.webp', title: 'А где же хвостик?' },
  { src: 'assets/page-05.webp', title: 'Пенёк' },
  { src: 'assets/page-06.webp', title: 'Найди морковки' },
  { src: 'assets/page-07.webp', title: 'Животик полный' },
  { src: 'assets/page-08.webp', title: 'Горшочек' },
  { src: 'assets/page-09.webp', title: 'Магазин с попами' },
  { src: 'assets/page-10.webp', title: 'Найди хозяина' },
  { src: 'assets/page-11.webp', title: 'Зайка нашёл хвостик' },
  { src: 'assets/page-12.webp', title: 'Сначала штанишки' },
  { src: 'assets/page-13.webp', title: 'Пи-пи и ка-ка' },
  { src: 'assets/page-14.webp', title: 'Надеть штанишки' },
  { src: 'assets/page-15.webp', title: 'Моем ручки' },
  { src: 'assets/page-16.webp', title: 'С мылом' },
  { src: 'assets/page-17.webp', title: 'Финал' },
];

const pageImage = document.getElementById('pageImage');
const pageCard = document.getElementById('pageCard');
const layer = document.getElementById('interactiveLayer');
const progressFill = document.getElementById('progressFill');
const pageCounter = document.getElementById('pageCounter');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const prevBottom = document.getElementById('prevBottom');
const nextBottom = document.getElementById('nextBottom');
const restartBtn = document.getElementById('restartBtn');
const soundBtn = document.getElementById('soundBtn');

let index = 0;
let soundOn = false;
let touchStartX = 0;

function tinySound(freq = 660, duration = 0.08) {
  if (!soundOn) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.06;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.stop(ctx.currentTime + duration);
  } catch(e) {}
}

function showToast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

function renderInteractive() {
  layer.innerHTML = '';

  // Страница с морковками
  if (index === 5) {
    const points = [
      ['16%','86%'], ['88%','17%'], ['77%','70%'], ['39%','84%'], ['83%','44%']
    ];
    let found = 0;
    points.forEach(([left, top], i) => {
      const btn = document.createElement('button');
      btn.className = 'hotspot carrot';
      btn.style.left = left;
      btn.style.top = top;
      btn.textContent = '🥕';
      btn.setAttribute('aria-label', `Морковка ${i+1}`);
      btn.onclick = () => {
        if (btn.classList.contains('done')) return;
        btn.classList.add('done');
        found++;
        tinySound(700 + found * 70, .1);
        showToast(found < points.length ? `Нашли ${found} из ${points.length}!` : 'Все морковки найдены! Молодец!');
      };
      layer.appendChild(btn);
    });
  }

  // Страница с горшочком — отворот
  if (index === 7) {
    const flap = document.createElement('button');
    flap.className = 'flap';
    flap.innerHTML = 'Открыть<br>окошко';
    flap.onclick = () => {
      flap.classList.toggle('open');
      flap.innerHTML = flap.classList.contains('open') ? 'Горшочек —<br>это решение!' : 'Открыть<br>окошко';
      tinySound(520, .12);
    };
    layer.appendChild(flap);
  }

  // Страница с мылом — пузыри
  if (index === 15) {
    for (let i = 0; i < 12; i++) {
      const b = document.createElement('button');
      b.className = 'bubble';
      const size = 18 + Math.random() * 28;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${24 + Math.random() * 58}%`;
      b.style.top = `${18 + Math.random() * 55}%`;
      b.style.animationDelay = `${Math.random() * 1.8}s`;
      b.setAttribute('aria-label', 'Лопнуть пузырёк');
      b.onclick = () => {
        b.classList.add('pop');
        tinySound(820 + Math.random() * 220, .06);
        setTimeout(() => b.remove(), 300);
      };
      layer.appendChild(b);
    }
  }

  // Финал
  if (index === pages.length - 1) {
    const btn = document.createElement('button');
    btn.className = 'hotspot';
    btn.style.left = '50%';
    btn.style.bottom = '7%';
    btn.style.transform = 'translateX(-50%)';
    btn.textContent = '👏 Похлопать Зайке';
    btn.onclick = () => {
      tinySound(880, .09);
      showToast('Ура! Зайка молодец!');
    };
    layer.appendChild(btn);
  }
}

function updateButtons() {
  const atStart = index === 0;
  const atEnd = index === pages.length - 1;
  prevBtn.disabled = atStart;
  prevBottom.disabled = atStart;
  nextBtn.disabled = atEnd;
  nextBottom.disabled = atEnd;
  progressFill.style.width = `${((index + 1) / pages.length) * 100}%`;
  pageCounter.textContent = `${index + 1} / ${pages.length} — ${pages[index].title}`;
}

function goTo(newIndex, direction = 'next') {
  if (newIndex < 0 || newIndex >= pages.length || newIndex === index) return;
  pageCard.classList.remove('turn-next','turn-prev');
  void pageCard.offsetWidth;
  pageCard.classList.add(direction === 'next' ? 'turn-next' : 'turn-prev');
  index = newIndex;
  tinySound(direction === 'next' ? 620 : 420, .07);
  setTimeout(() => {
    pageImage.src = pages[index].src;
    pageImage.alt = pages[index].title;
    updateButtons();
    renderInteractive();
  }, 180);
}

function init() {
  pages.forEach(p => { const img = new Image(); img.src = p.src; });
  pageImage.src = pages[index].src;
  pageImage.alt = pages[index].title;
  updateButtons();
  renderInteractive();
}

prevBtn.onclick = () => goTo(index - 1, 'prev');
nextBtn.onclick = () => goTo(index + 1, 'next');
prevBottom.onclick = () => goTo(index - 1, 'prev');
nextBottom.onclick = () => goTo(index + 1, 'next');
restartBtn.onclick = () => goTo(0, 'prev');
soundBtn.onclick = () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? '🔊' : '🔈';
  tinySound(720, .1);
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === ' ') goTo(index + 1, 'next');
  if (e.key === 'ArrowLeft') goTo(index - 1, 'prev');
  if (e.key === 'Home') goTo(0, 'prev');
});

document.querySelector('.stage').addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });
document.querySelector('.stage').addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].screenX - touchStartX;
  if (Math.abs(dx) < 40) return;
  dx < 0 ? goTo(index + 1, 'next') : goTo(index - 1, 'prev');
}, { passive: true });

init();
