const projects = window.portfolioProjects;
const grid = document.querySelector('#project-grid');
const filters = document.querySelector('#filters');
const dialog = document.querySelector('#project-dialog');
let opener;

const petReactionTimes = { peek: 1000, companion: 1300, loaf: 1250, nap: 3000, yarn: 1400 };
for (const cat of document.querySelectorAll('[data-pet]')) {
  let reactionTimer;
  cat.addEventListener('click', () => {
    clearTimeout(reactionTimer);
    cat.classList.remove('is-reacting');
    // Flush the old animation so a second tap replays it.
    cat.getBoundingClientRect();
    cat.classList.add('is-reacting');
    reactionTimer = setTimeout(() => cat.classList.remove('is-reacting'), petReactionTimes[cat.dataset.pet]);
  });
}

function element(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function showTags(container, tags) {
  container.replaceChildren(...tags.map(tag => element('span', 'tag', tag)));
}

function showScreenshots(screenshots = []) {
  const gallery = dialog.querySelector('.project-gallery');
  gallery.hidden = screenshots.length === 0;
  const [firstScreenshot] = screenshots;
  gallery.classList.toggle('project-gallery-portrait', firstScreenshot?.height > firstScreenshot?.width);
  gallery.querySelector('.project-gallery-grid').replaceChildren(...screenshots.map(screenshot => {
    const figure = element('figure', 'project-shot');
    const link = element('a', 'project-shot-link');
    link.href = screenshot.src;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', `Open full-size screenshot: ${screenshot.caption}`);
    const image = element('img', 'project-shot-image');
    image.src = screenshot.src;
    image.alt = screenshot.alt;
    image.width = screenshot.width;
    image.height = screenshot.height;
    image.loading = 'lazy';
    link.append(image);
    figure.append(link, element('figcaption', 'project-shot-caption', screenshot.caption));
    return figure;
  }));
}

function openProject(project, button) {
  opener = button;
  dialog.dataset.cat = project.detailsCat ?? '';
  dialog.querySelector('#dialog-category').textContent = project.category;
  dialog.querySelector('#dialog-title').textContent = project.title;
  dialog.querySelector('#dialog-date').textContent = project.date ?? '';
  dialog.querySelector('#dialog-role').textContent = project.role ?? '';
  dialog.querySelector('#dialog-description').textContent = project.details || project.summary;
  showTags(dialog.querySelector('#dialog-tags'), project.tags);
  const links = dialog.querySelector('#dialog-links');
  links.replaceChildren();
  for (const [label, url] of [['View source', project.repository], ['Open demo', project.demo]]) {
    if (!url) continue;
    const link = element('a', 'primary', label);
    link.href = url;
    links.append(link);
  }
  showScreenshots(project.screenshots);
  const certificate = dialog.querySelector('#certificate');
  certificate.hidden = !project.certificate;
  if (project.certificate) {
    const { title, description, image, alt } = project.certificate;
    certificate.querySelector('h3').textContent = title;
    certificate.querySelector('p').textContent = description;
    certificate.querySelector('a').href = image;
    const preview = certificate.querySelector('img');
    preview.alt = alt;
    preview.src = image;
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}

function projectCard(project) {
  const card = element('article', 'card');
  const art = element('canvas', 'card-art');
  art.width = 136;
  art.height = 54;
  art.setAttribute('aria-hidden', 'true');
  window.drawProject(art, project.illustration);
  const content = element('div', 'card-content');
  const label = element('p', 'card-category', project.category);
  const title = element('h3', '', project.title);
  content.append(label, title);
  card.append(art, content);
  if (project.teaser) {
    card.classList.add('card-teaser');
    return card;
  }
  const description = element('p', 'card-description', project.summary);
  const tags = element('div', 'tags');
  showTags(tags, project.tags);
  const details = element('button', 'details', 'View details');
  details.type = 'button';
  details.toggleAttribute('data-has-certificate', Boolean(project.certificate));
  details.setAttribute('aria-label', `View details for ${project.title}`);
  details.addEventListener('click', () => openProject(project, details));
  const actions = element('div', 'card-actions');
  if (project.repository) {
    const source = element('a', 'primary', 'View on GitHub');
    source.href = project.repository;
    actions.append(source);
  }
  actions.append(details);
  if (project.date) content.append(element('p', 'card-date', project.date));
  if (project.role) content.append(element('p', 'card-role', project.role));
  content.append(description, tags, actions);
  return card;
}

function render(category) {
  const visible = category === 'All' ? projects : projects.filter(project => project.category === category);
  grid.replaceChildren(...visible.map(projectCard));
  if (!visible.length) grid.append(element('p', 'empty', 'Projects will appear here when they’re added.'));
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button.textContent === category));
  document.querySelector('#filter-status').textContent = `${visible.length} ${visible.length === 1 ? 'project' : 'projects'} shown.`;
}

const categories = [...new Set(projects.map(project => project.category))];
if (categories.length > 1) {
  for (const category of ['All', ...categories]) {
    const button = element('button', 'filter', category);
    button.type = 'button';
    button.addEventListener('click', () => render(category));
    filters.append(button);
  }
}
dialog.addEventListener('close', () => opener?.focus());
render('All');

const arrivalUrl = new URL(location.href);
const arrivingFromResume = arrivalUrl.searchParams.get('from') === 'resume'
  && (!arrivalUrl.hash || arrivalUrl.hash === '#projects');

const startScreen = document.querySelector('#site-start');
const releaseStartup = () => document.documentElement.classList.remove('start-screen-pending');
let hasStarted = false;
try {
  hasStarted = sessionStorage.getItem('portfolio-started') === 'yes';
} catch {
  // The title screen still works when browser storage is disabled.
}

if (typeof startScreen.showModal === 'function' && !arrivalUrl.hash && !arrivingFromResume && !hasStarted) {
  startScreen.addEventListener('close', () => {
    try {
      sessionStorage.setItem('portfolio-started', 'yes');
    } catch {
      // Dismissing the dialog does not depend on browser storage.
    }
    document.querySelector('#main').focus({ preventScroll: true });
    releaseStartup();
  }, { once: true });
  startScreen.showModal();
} else {
  releaseStartup();
}

if (arrivingFromResume) {
  document.querySelector('#projects').scrollIntoView({ block: 'start' });
  arrivalUrl.searchParams.delete('from');
  arrivalUrl.hash = '';
  history.replaceState(history.state, '', arrivalUrl);
} else if (!arrivalUrl.hash) {
  history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', event => {
    if (!event.persisted && !location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, { once: true });
}

function openCertificateLink() {
  if (location.hash === '#certificate' && !dialog.open) {
    if (!grid.querySelector('[data-has-certificate]')) render('All');
    grid.querySelector('[data-has-certificate]')?.click();
  }
}

window.addEventListener('hashchange', openCertificateLink);
openCertificateLink();
