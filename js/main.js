import { SPEAKERS, ORGANIZERS } from './data.js';

const speakersList = document.getElementById('speakers-list');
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
 * Render the 9 speakers as a hairline-ruled editorial directory.
 * Speakers with photos show an inline portrait; speakers without photos stay pure typography.
 */
function renderSpeakers() {
  const fragment = document.createDocumentFragment();

  SPEAKERS.forEach((speaker, index) => {
    const row = document.createElement('article');
    row.className = speaker.photo ? 'speaker-row' : 'speaker-row speaker-row--text-only';
    row.setAttribute('role', 'listitem');

    const firstParagraph = speaker.bio.split('\n\n')[0];
    const photoMarkup = speaker.photo
      ? `<figure class="speaker-row__photo-wrap">
          <img
            class="speaker-row__photo"
            src="${speaker.photo}"
            alt="${speaker.name}, ${speaker.role}"
            width="420"
            height="315"
            loading="lazy"
          >
        </figure>`
      : '';

    row.innerHTML = `
      <span class="speaker-row__num">${speaker.number}</span>
      <div class="speaker-row__content">
        <p class="speaker-row__role">${speaker.role}</p>
        <h3 class="speaker-row__name">
          <button type="button" class="speaker-row__name-btn" data-speaker-index="${index}">
            ${speaker.name}
          </button>
        </h3>
        <p class="speaker-row__excerpt">${firstParagraph}</p>
        <div class="speaker-row__actions">
          <button type="button" class="speaker-row__bio-btn" data-speaker-index="${index}">
            Read bio
          </button>
          <a
            class="speaker-row__ext"
            href="${speaker.url}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Website ↗
          </a>
        </div>
      </div>
      ${photoMarkup}
    `;

    fragment.appendChild(row);
  });

  speakersList.appendChild(fragment);
}

/**
 * Render the 5 organizing team members in an unboxed editorial grid.
 */
function renderOrganizers() {
  const fragment = document.createDocumentFragment();

  ORGANIZERS.forEach((org) => {
    const item = document.createElement('article');
    item.className = 'organizer-item';
    item.setAttribute('role', 'listitem');

    item.innerHTML = `
      <img
        class="organizer-item__photo"
        src="${org.photo}"
        alt="${org.name}, ${org.role}"
        width="320"
        height="320"
        loading="lazy"
      >
      <p class="organizer-item__role">${org.role}</p>
      <h3 class="organizer-item__name">${org.name}</h3>
      <p class="organizer-item__location">${org.location}</p>
      <a
        class="organizer-item__link"
        href="${org.profileUrl}"
        target="_blank"
        rel="noopener noreferrer"
      >
        Organizer Profile ↗
      </a>
    `;

    fragment.appendChild(item);
  });

  organizersGrid.appendChild(fragment);
}

/**
 * Open the native <dialog> modal with a speaker's full biography.
 */
function openSpeakerModal(index) {
  const speaker = SPEAKERS[index];
  if (!speaker) return;

  dialogNumber.textContent = speaker.number;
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

speakersList.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-speaker-index]');
  if (!btn) return;
  openSpeakerModal(Number(btn.dataset.speakerIndex));
});

dialogCloseBtn.addEventListener('click', () => {
  speakerDialog.close();
});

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
