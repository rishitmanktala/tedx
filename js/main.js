import { SPEAKERS, ORGANIZERS } from './data.js';

const speakersGrid = document.getElementById('speakers-grid');
const organizersGrid = document.getElementById('organizers-grid');
const speakerDialog = document.getElementById('speaker-dialog');
const dialogNumber = document.getElementById('dialog-speaker-number');
const dialogPhoto = document.getElementById('dialog-speaker-photo');
const dialogRole = document.getElementById('dialog-speaker-role');
const dialogName = document.getElementById('dialog-speaker-name');
const dialogBio = document.getElementById('dialog-speaker-bio');
const dialogLink = document.getElementById('dialog-speaker-link');
const dialogCloseBtn = document.getElementById('dialog-close-btn');

/**
 * Render the 9 speaker editorial cards into #speakers-grid.
 */
function renderSpeakers() {
  const fragment = document.createDocumentFragment();

  SPEAKERS.forEach((speaker, index) => {
    const card = document.createElement('article');
    card.className = 'speaker-card';
    card.setAttribute('role', 'listitem');

    const firstParagraph = speaker.bio.split('\n\n')[0];

    const plateContent = speaker.photo
      ? `<img
          class="speaker-card__photo"
          src="${speaker.photo}"
          alt="${speaker.name}, ${speaker.role}"
          width="480"
          height="300"
          loading="lazy"
        >`
      : `<svg class="speaker-card__kintsugi" viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M0 155 Q 88 120, 148 92 T 320 35" stroke="#B8860B" stroke-width="1.35"/>
          <path d="M95 0 Q 125 65, 148 92 T 210 200" stroke="#B8860B" stroke-width="0.9" stroke-dasharray="4 3"/>
          <circle cx="148" cy="92" r="2.5" fill="#B8860B"/>
        </svg>
        <span class="speaker-card__initials" aria-hidden="true">${speaker.initials}</span>`;

    card.innerHTML = `
      <div class="speaker-card__plate">
        ${plateContent}
        <span class="speaker-card__fig">FIG. ${speaker.number}</span>
      </div>
      <p class="speaker-card__role">${speaker.role}</p>
      <h3 class="speaker-card__name">${speaker.name}</h3>
      <p class="speaker-card__excerpt">${firstParagraph}</p>
      <div class="speaker-card__actions">
        <button type="button" class="speaker-card__btn" data-speaker-index="${index}">
          READ FULL PROFILE →
        </button>
        <a
          class="speaker-card__ext"
          href="${speaker.url}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="External link for ${speaker.name}"
        >
          LINK ↗
        </a>
      </div>
    `;

    fragment.appendChild(card);
  });

  speakersGrid.appendChild(fragment);
}

/**
 * Render the 5 organizing team cards with their real TEDx profile photos.
 */
function renderOrganizers() {
  const fragment = document.createDocumentFragment();

  ORGANIZERS.forEach((org) => {
    const card = document.createElement('article');
    card.className = 'organizer-card';
    card.setAttribute('role', 'listitem');

    card.innerHTML = `
      <div class="organizer-card__photo-wrap">
        <img
          class="organizer-card__photo"
          src="${org.photo}"
          alt="Portrait of ${org.name}, ${org.role}"
          width="320"
          height="320"
          loading="lazy"
        >
      </div>
      <p class="organizer-card__role">${org.role}</p>
      <h3 class="organizer-card__name">${org.name}</h3>
      <p class="organizer-card__location">${org.location}</p>
      <a
        class="organizer-card__link"
        href="${org.profileUrl}"
        target="_blank"
        rel="noopener noreferrer"
      >
        ORGANIZER PROFILE ↗
      </a>
    `;

    fragment.appendChild(card);
  });

  organizersGrid.appendChild(fragment);
}

/**
 * Open the native <dialog> modal with a speaker's full biography.
 */
function openSpeakerModal(index) {
  const speaker = SPEAKERS[index];
  if (!speaker) return;

  dialogNumber.textContent = `FIG. ${speaker.number}`;
  const dialogMedia = dialogPhoto.parentElement;
  if (speaker.photo) {
    dialogPhoto.src = speaker.photo;
    dialogPhoto.alt = `${speaker.name}, ${speaker.role}`;
    dialogMedia.hidden = false;
  } else {
    dialogPhoto.removeAttribute('src');
    dialogPhoto.alt = '';
    dialogMedia.hidden = true;
  }
  dialogRole.textContent = speaker.role;
  dialogName.textContent = speaker.name;
  dialogLink.href = speaker.url;

  dialogBio.replaceChildren();
  speaker.bio.split('\n\n').forEach((paragraphText) => {
    const p = document.createElement('p');
    p.textContent = paragraphText.trim();
    dialogBio.appendChild(p);
  });

  speakerDialog.showModal();
}

speakersGrid.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-speaker-index]');
  if (!btn) return;
  openSpeakerModal(Number(btn.dataset.speakerIndex));
});

dialogCloseBtn.addEventListener('click', () => {
  speakerDialog.close();
});

// Fallback light-dismiss for browsers without <dialog closedby="any"> support (e.g. Safari)
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  let pressedOutside = false;
  speakerDialog.addEventListener('pointerdown', (event) => {
    pressedOutside = isOutsideDialog(event, speakerDialog);
  });
  speakerDialog.addEventListener('pointerup', (event) => {
    if (pressedOutside && isOutsideDialog(event, speakerDialog)) {
      speakerDialog.close();
    }
  });
}

renderSpeakers();
renderOrganizers();

// Mobile Navigation Drawer
const drawer = document.getElementById('nav-drawer');
const drawerOpenBtn = document.getElementById('drawer-open');
const drawerCloseBtn = document.getElementById('drawer-close');

if (drawer && drawerOpenBtn && drawerCloseBtn) {
  const scroller = drawer.querySelector('.drawer__scroller');
  const sheet = drawer.querySelector('.drawer__sheet');

  function openDrawer() {
    drawer.showModal();
    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }

  function closeDrawer() {
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  }

  const visibleThreshold = 1 / Math.max(window.innerWidth, 1);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold) {
        if (drawer.open) drawer.close();
        drawerOpenBtn.setAttribute('aria-expanded', 'false');
      } else if (entry.intersectionRatio === 1) {
        drawerOpenBtn.setAttribute('aria-expanded', 'true');
      }
    },
    { root: drawer, threshold: [visibleThreshold, 1] },
  );
  observer.observe(sheet);

  drawerOpenBtn.addEventListener('click', openDrawer);
  drawerCloseBtn.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (event) => {
    if (!sheet.contains(event.target)) closeDrawer();
  });

  drawer.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  drawer.querySelectorAll('.drawer__link').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });
}
