const menu = document.querySelector('.menu');
const navigation = document.querySelector('#nav-links');
const toggles = Array.from(navigation.querySelectorAll('.toggle'));

function setDropdown(toggle, open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.nextElementSibling.hidden = !open;
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
  if (!open) toggles.forEach(toggle => setDropdown(toggle, false));
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
toggles.forEach(toggle => toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'false';
  toggles.forEach(item => setDropdown(item, item === toggle && open));
}));
document.addEventListener('click', event => {
  if (!event.target.closest('.nav')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = toggles.find(toggle => toggle.getAttribute('aria-expanded') === 'true');
  if (open) {
    setDropdown(open, false);
    open.focus();
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const activities = {
  welcome: 'Start with a hello song and give each child a chance to share how they’re feeling.',
  art: 'Paint with bright colours, sort shapes or build a tower with a friend.',
  story: 'Look at a picture book together and guess what might happen next.',
  goodbye: 'Pack up, share a favourite moment and say goodbye until next time.'
};

const dayButtons = document.querySelectorAll('[data-day]');
dayButtons.forEach(button => button.addEventListener('click', () => {
  dayButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  const title = button.querySelector('strong') || button;
  document.querySelector('#day-title').textContent = title.textContent.trim();
  document.querySelector('#day-copy').textContent = activities[button.dataset.day];
}));

const photos = document.querySelectorAll('[data-photo]');
const filters = document.querySelectorAll('[data-filter]');
filters.forEach(filter => filter.addEventListener('click', () => {
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === filter)));
  photos.forEach(photo => {
    photo.hidden = filter.dataset.filter !== 'all' && photo.dataset.photo !== filter.dataset.filter;
  });
}));

const lightbox = document.querySelector('#lightbox');
photos.forEach(photo => photo.addEventListener('click', () => {
  const image = lightbox.querySelector('img');
  image.src = photo.dataset.src;
  image.alt = photo.querySelector('img').alt;
  lightbox.querySelector('h3').textContent = photo.dataset.caption;
  lightbox.showModal();
}));

const form = document.querySelector('#visit-form');
if (form) {
  const { parent, program, date } = form.elements;
  const programFromLink = new URLSearchParams(location.search).get('program');
  if (Array.from(program.options).some(option => option.value === programFromLink)) {
    program.value = programFromLink;
  }

  const now = new Date();
  date.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const result = document.querySelector('#form-result');
  form.addEventListener('input', () => {
    parent.setCustomValidity('');
    result.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = parent.value.trim();
    if (!name) {
      parent.setCustomValidity('Enter your name.');
      parent.reportValidity();
      return;
    }
    const preferred = new Date(date.value + 'T00:00:00').toLocaleDateString('en-IN', { dateStyle: 'long' });
    const interest = program.value === 'undecided' ? 'to discuss available programs' : 'to ask about ' + program.selectedOptions[0].textContent;
    result.textContent = name + ' would like to visit on ' + preferred + ' ' + interest + '. Call the centre to confirm a time.';
    result.hidden = false;
  });
}

const slides = Array.from(document.querySelectorAll('[data-slide]'));
const storybookHero = document.querySelector('.storybook-hero');
slides.forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  slides.forEach(item => {
    const active = button === item;
    item.setAttribute('aria-pressed', String(active));
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
  storybookHero.classList.toggle('show-photo', button.dataset.slide === 'friends');
}));

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('reveal-pending');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('main .section').forEach(section => {
    if (section.getBoundingClientRect().top >= window.innerHeight) {
      section.classList.add('reveal-ready', 'reveal-pending');
      observer.observe(section);
    }
  });
}

const eventTabs = Array.from(document.querySelectorAll('.event-tabs [role="tab"]'));
function selectEvent(tab) {
  eventTabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
}

eventTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectEvent(tab));
  tab.addEventListener('keydown', event => {
    const targets = {
      ArrowLeft: (index - 1 + eventTabs.length) % eventTabs.length,
      ArrowRight: (index + 1) % eventTabs.length,
      Home: 0,
      End: eventTabs.length - 1
    };
    const next = eventTabs[targets[event.key]];
    if (!next) return;
    event.preventDefault();
    selectEvent(next);
    next.focus();
  });
});

const eventLightbox = document.querySelector('#event-lightbox');
document.querySelectorAll('[data-event-image]').forEach(photo => {
  photo.addEventListener('click', () => {
    const image = eventLightbox.querySelector('.event-image');
    image.className = 'event-image ' + photo.dataset.eventImage;
    image.setAttribute('aria-label', photo.dataset.caption);
    eventLightbox.querySelector('h3').textContent = photo.dataset.caption;
    eventLightbox.showModal();
  });
});

const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const fields = contactForm.elements;
  const contactResult = document.querySelector('#contact-result');
  contactForm.addEventListener('input', () => {
    fields.name.setCustomValidity('');
    fields.phone.setCustomValidity('');
    fields.message.setCustomValidity('');
    contactResult.hidden = true;
  });
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = fields.name.value.trim();
    const phone = fields.phone.value.trim();
    const message = fields.message.value.trim();
    if (!name) {
      fields.name.setCustomValidity('Enter your name.');
      fields.name.reportValidity();
      return;
    }
    if (!/^\+?[\d ()-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
      fields.phone.setCustomValidity('Enter a valid phone number.');
      fields.phone.reportValidity();
      return;
    }
    if (!message) {
      fields.message.setCustomValidity('Enter a message.');
      fields.message.reportValidity();
      return;
    }
    const email = fields.email.value.trim();
    const lines = ['Enquiry preview', name + ' · ' + phone, email, fields.topic.value, message];
    contactResult.textContent = lines.filter(Boolean).join('\n');
    contactResult.hidden = false;
  });
}


const edgeIllustrations = document.querySelectorAll('[data-edge-art]');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const edgeObserver = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.remove('pending');
      target.classList.add('visible');
      edgeObserver.unobserve(target);
    });
  }, { threshold: 0.12 });
  edgeIllustrations.forEach(illustration => {
    illustration.classList.add('pending');
    edgeObserver.observe(illustration);
  });
}

const announcement = document.querySelector('.school-announcement');
if (announcement) {
  const toggle = announcement.querySelector('.notice-toggle');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function updateNoticeMotion() {
    announcement.classList.toggle('notice-moving', !motionPreference.matches);
    toggle.hidden = motionPreference.matches;
  }
  toggle.addEventListener('click', () => {
    const paused = announcement.classList.toggle('notice-paused');
    toggle.setAttribute('aria-label', paused ? 'Resume announcements' : 'Pause announcements');
    toggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  });
  updateNoticeMotion();
  motionPreference.addEventListener('change', updateNoticeMotion);
}
