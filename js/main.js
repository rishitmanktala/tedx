import { SPEAKERS, ORGANIZERS } from './data.js?v=2';

const speakersList = document.getElementById('speakers-list');
const teamGrid = document.getElementById('organizers-grid');
const dialog = document.getElementById('speaker-dialog');

speakersList.innerHTML = SPEAKERS.map((s, i) => `
  <article class="speaker-row ${s.photo ? '' : 'no-photo'}">
    <span class="speaker-num">${s.number}</span>
    <div>
      <p class="speaker-role">${s.role}</p>
      <h3 class="speaker-name">
        <button type="button" data-idx="${i}">${s.name}</button>
      </h3>
      <p class="speaker-excerpt">${s.bio.split('\n\n')[0]}</p>
      <div class="speaker-actions">
        <button type="button" data-idx="${i}">Read bio</button>
        <a href="${s.url}" target="_blank" rel="noopener noreferrer">Website ↗</a>
      </div>
    </div>
    ${s.photo ? `<img class="speaker-photo" src="${s.photo}" alt="${s.name}, ${s.role}" loading="lazy">` : ''}
  </article>
`).join('');

teamGrid.innerHTML = ORGANIZERS.map((o) => `
  <article class="team-member">
    <img src="${o.photo}" alt="${o.name}, ${o.role}" loading="lazy">
    <p class="team-role">${o.role}</p>
    <h3 class="team-name">${o.name}</h3>
    <p class="team-loc">${o.location}</p>
    <a class="team-link" href="${o.profileUrl}" target="_blank" rel="noopener noreferrer">Organizer Profile ↗</a>
  </article>
`).join('');

function openSpeaker(index) {
  const s = SPEAKERS[index];
  if (!s) return;

  const photo = document.getElementById('dialog-photo');
  if (s.photo) {
    photo.src = s.photo;
    photo.alt = `${s.name}, ${s.role}`;
    photo.hidden = false;
  } else {
    photo.removeAttribute('src');
    photo.hidden = true;
  }

  document.getElementById('dialog-num').textContent = s.number;
  document.getElementById('dialog-role').textContent = s.role;
  document.getElementById('dialog-name').textContent = s.name;
  document.getElementById('dialog-link').href = s.url;

  const bio = document.getElementById('dialog-bio');
  bio.replaceChildren();
  s.bio.split('\n\n').forEach((text) => {
    const p = document.createElement('p');
    p.textContent = text.trim();
    bio.appendChild(p);
  });

  dialog.showModal();
}

speakersList.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-idx]');
  if (btn) openSpeaker(Number(btn.dataset.idx));
});

document.getElementById('dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

// Mobile menu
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
