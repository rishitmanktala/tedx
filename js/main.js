import { SPEAKERS, ORGANIZERS } from './data.js';

const rosterEl = document.getElementById('speakers-list');
const teamGrid = document.getElementById('organizers-grid');
const dialog = document.getElementById('speaker-dialog');

const spotlightImg = document.getElementById('spotlight-img');
const spotlightQuote = document.getElementById('spotlight-quote');
const spotlightQuoteText = document.getElementById('spotlight-quote-text');
const spotlightMeta = document.getElementById('spotlight-meta');
const spotlightName = document.getElementById('spotlight-name');
const spotlightRole = document.getElementById('spotlight-role');
const spotlightExcerpt = document.getElementById('spotlight-excerpt');
const spotlightBioBtn = document.getElementById('spotlight-bio-btn');
const spotlightUrl = document.getElementById('spotlight-url');

let activeSpeakerIdx = 0;

function appendFormattedText(container, text) {
  container.replaceChildren();
  const parts = text.split(/(\*[^*]+\*)/g);
  parts.forEach((part) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      const em = document.createElement('em');
      em.textContent = part.slice(1, -1);
      container.appendChild(em);
    } else if (part) {
      container.appendChild(document.createTextNode(part));
    }
  });
}

function renderSpeakers() {
  rosterEl.innerHTML = SPEAKERS.map((speaker, idx) => `
    <li>
      <button
        type="button"
        class="roster-row ${idx === 0 ? 'is-active' : ''}"
        data-idx="${idx}"
        aria-pressed="${idx === 0}"
      >
        <span class="roster-num">${speaker.number}</span>
        <span class="roster-main">
          ${speaker.photo
            ? `<img class="roster-thumb" src="${speaker.photo}" alt="" loading="lazy">`
            : `<span class="roster-thumb roster-thumb-fallback" aria-hidden="true">${speaker.initials}</span>`}
          <span class="roster-text">
            <span class="roster-name">${speaker.name}</span>
            <span class="roster-role">${speaker.role}</span>
          </span>
        </span>
        <span class="roster-arrow" aria-hidden="true">→</span>
      </button>
    </li>
  `).join('');
}

function updateSpotlight(index) {
  const speaker = SPEAKERS[index];
  if (!speaker) return;

  activeSpeakerIdx = index;

  rosterEl.querySelectorAll('.roster-row').forEach((row, idx) => {
    const isActive = idx === index;
    row.classList.toggle('is-active', isActive);
    row.setAttribute('aria-pressed', String(isActive));
  });

  const firstParagraph = speaker.bio.split('\n\n')[0];

  if (speaker.photo) {
    spotlightImg.src = speaker.photo;
    spotlightImg.alt = `${speaker.name}, ${speaker.role}`;
    spotlightImg.hidden = false;
    spotlightQuote.hidden = true;
    spotlightExcerpt.hidden = false;
    appendFormattedText(spotlightExcerpt, firstParagraph);
  } else {
    spotlightImg.removeAttribute('src');
    spotlightImg.hidden = true;
    appendFormattedText(spotlightQuoteText, firstParagraph);
    spotlightQuote.hidden = false;
    spotlightExcerpt.textContent = '';
    spotlightExcerpt.hidden = true;
  }

  spotlightMeta.textContent = `${speaker.number} · ${speaker.domain || 'Speaker'}`;
  spotlightName.textContent = speaker.name;
  spotlightRole.textContent = speaker.role;
  spotlightUrl.href = speaker.url;
}

function renderOrganizers() {
  teamGrid.innerHTML = ORGANIZERS.map((member) => `
    <article class="team-member">
      <div class="team-photo-wrap">
        <img src="${member.photo}" alt="${member.name}, ${member.role}" loading="lazy">
      </div>
      <div class="team-info">
        <p class="team-role">${member.role}</p>
        <h3 class="team-name">${member.name}</h3>
        <p class="team-loc">${member.location}</p>
        <a class="team-link" href="${member.profileUrl}" target="_blank" rel="noopener noreferrer">Organizer Profile ↗</a>
      </div>
    </article>
  `).join('');
}

function openSpeaker(index) {
  const speaker = SPEAKERS[index];
  if (!speaker) return;

  const photo = document.getElementById('dialog-photo');
  if (speaker.photo) {
    photo.src = speaker.photo;
    photo.alt = `${speaker.name}, ${speaker.role}`;
    photo.hidden = false;
  } else {
    photo.removeAttribute('src');
    photo.hidden = true;
  }

  document.getElementById('dialog-num').textContent = speaker.number;
  document.getElementById('dialog-domain').textContent = speaker.domain || 'Speaker';
  document.getElementById('dialog-role').textContent = speaker.role;
  document.getElementById('dialog-name').textContent = speaker.name;
  document.getElementById('dialog-link').href = speaker.url;

  const bio = document.getElementById('dialog-bio');
  bio.replaceChildren();
  speaker.bio.split('\n\n').forEach((paragraph) => {
    const p = document.createElement('p');
    appendFormattedText(p, paragraph.trim());
    bio.appendChild(p);
  });

  dialog.showModal();
}

renderSpeakers();
updateSpotlight(0);
renderOrganizers();

rosterEl.addEventListener('mouseover', (e) => {
  const row = e.target.closest('.roster-row[data-idx]');
  if (row) updateSpotlight(Number(row.dataset.idx));
});

rosterEl.addEventListener('focusin', (e) => {
  const row = e.target.closest('.roster-row[data-idx]');
  if (row) updateSpotlight(Number(row.dataset.idx));
});

const desktopSpotlightMQ = window.matchMedia('(min-width: 1025px)');

rosterEl.addEventListener('click', (e) => {
  const row = e.target.closest('.roster-row[data-idx]');
  if (row) {
    const idx = Number(row.dataset.idx);
    updateSpotlight(idx);
    if (!desktopSpotlightMQ.matches) {
      openSpeaker(idx);
    }
  }
});

rosterEl.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const row = e.target.closest('.roster-row[data-idx]');
  if (!row) return;

  e.preventDefault();
  const idx = Number(row.dataset.idx);
  const nextIdx = e.key === 'ArrowDown'
    ? (idx + 1) % SPEAKERS.length
    : (idx - 1 + SPEAKERS.length) % SPEAKERS.length;
  const nextRow = rosterEl.querySelector(`.roster-row[data-idx="${nextIdx}"]`);
  if (nextRow) nextRow.focus();
});

spotlightBioBtn.addEventListener('click', () => openSpeaker(activeSpeakerIdx));

document.getElementById('dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

const menu = document.getElementById('mobile-menu');
const menuBtn = document.getElementById('menu-btn');

menuBtn.addEventListener('click', () => {
  menu.showModal();
  menuBtn.setAttribute('aria-expanded', 'true');
});

menu.addEventListener('close', () => {
  menuBtn.setAttribute('aria-expanded', 'false');
});

document.getElementById('menu-close').addEventListener('click', () => menu.close());
menu.addEventListener('click', (e) => {
  if (e.target === menu || e.target.tagName === 'A') menu.close();
});
