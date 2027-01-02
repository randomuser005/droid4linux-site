const releaseLabel = document.querySelector('.release-label');
const defaultLabel = releaseLabel.textContent;
const refreshInterval = 15 * 60 * 1000;
let nextCheck = 0;
let releaseTimer;

async function refreshRelease() {
  if (document.hidden || Date.now() < nextCheck) return;
  nextCheck = Date.now() + refreshInterval;
  clearTimeout(releaseTimer);
  releaseTimer = setTimeout(refreshRelease, refreshInterval);

  try {
    const response = await fetch('https://api.github.com/repos/randomuser005/droid4linux/releases/latest', {
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error('GitHub indisponível');
    const release = await response.json();
    if (typeof release.tag_name !== 'string' || !release.tag_name.trim() || release.draft || release.prerelease) {
      throw new Error('Versão inválida');
    }
    releaseLabel.textContent = `${release.tag_name.trim()} disponível`;
  } catch {
    // O link para a versão mais recente continua disponível mesmo sem a API.
    releaseLabel.textContent = defaultLabel;
  }
}

refreshRelease();
document.addEventListener('visibilitychange', refreshRelease);

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const gallery = document.querySelector('.gallery');
const slides = gallery.querySelectorAll('.display img');
const caption = gallery.querySelector('.caption span');
let current = 0;
const dots = Array.from(slides, (slide, index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', slide.dataset.label);
  button.addEventListener('click', () => showSlide(index));
  gallery.querySelector('.dots').append(button);
  return button;
});

function showSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
    if (i === current) dots[i].setAttribute('aria-current', 'true');
    else dots[i].removeAttribute('aria-current');
  });
  caption.textContent = slides[current].dataset.label;
}
showSlide(0);
gallery.querySelector('.prev').addEventListener('click', () => showSlide(current - 1));
gallery.querySelector('.next').addEventListener('click', () => showSlide(current + 1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showSlide(current - 1);
  if (event.key === 'ArrowRight') showSlide(current + 1);
});

const dialog = document.querySelector('dialog');
function enlarge(image) {
  const full = dialog.querySelector('img');
  full.src = image.getAttribute('src');
  full.alt = image.alt;
  dialog.showModal();
}
gallery.querySelector('.screen').addEventListener('click', () => enlarge(slides[current]));
document.querySelector('.preview').addEventListener('click', () => enlarge(document.querySelector('.preview img')));
dialog.addEventListener('click', event => {
  if (!event.target.matches('img')) dialog.close();
});

const commands = document.querySelector('.terminal code');
const feedback = document.querySelector('.terminal span');
let timer;
document.querySelector('.terminal button').addEventListener('click', async () => {
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(commands.textContent);
    feedback.textContent = 'Comandos copiados!';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(commands);
    feedback.textContent = 'Copie os comandos selecionados.';
  }
  timer = setTimeout(() => feedback.textContent = '', 3000);
});
