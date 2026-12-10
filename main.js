const projects = window.portfolioProjects;
const projectLog = document.querySelector('#projects');
const projectLogHeader = projectLog.querySelector('.section-head');
const grid = document.querySelector('#project-grid');
const filters = document.querySelector('#filters');
const dialog = document.querySelector('#project-dialog');
let opener;

function element(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function showTags(container, tags) {
  container.replaceChildren(...tags.map(tag => element('span', 'tag', tag)));
}

function openProject(project, button) {
  opener = button;
  projectLogVisibility.disconnect();
  projectLog.classList.remove('project-log-entering');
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
  content.append(label, title);
  if (project.date) content.append(element('p', 'card-date', project.date));
  if (project.role) content.append(element('p', 'card-role', project.role));
  content.append(description, tags, actions);
  card.append(art, content);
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

function openCertificateLink() {
  if (location.hash === '#certificate' && !dialog.open) {
    if (!grid.querySelector('[data-has-certificate]')) render('All');
    grid.querySelector('[data-has-certificate]')?.click();
  }
}

const projectLogVisibility = new IntersectionObserver(([entry], observer) => {
  if (location.hash !== '#projects' || dialog.open || entry.intersectionRatio < 0.5) return;
  observer.disconnect();
  projectLog.classList.add('project-log-entering');
}, { threshold: 0.5 });

function updateProjectLogEntrance() {
  projectLogVisibility.disconnect();
  projectLog.classList.remove('project-log-entering');
  if (location.hash === '#projects' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    projectLogVisibility.observe(projectLogHeader);
  }
}

grid.addEventListener('animationend', event => {
  if (event.target === grid && event.animationName === 'project-log-reveal') {
    projectLog.classList.remove('project-log-entering');
  }
});

for (const link of document.querySelectorAll('a[href="#projects"]')) {
  link.addEventListener('click', () => {
    if (location.hash === '#projects') updateProjectLogEntrance();
  });
}

window.addEventListener('hashchange', () => {
  updateProjectLogEntrance();
  openCertificateLink();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) updateProjectLogEntrance();
});
updateProjectLogEntrance();
openCertificateLink();
