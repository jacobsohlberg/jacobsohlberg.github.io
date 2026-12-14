'use strict';

// Plain fragment links also work when all sections are shown without JavaScript.
const panels = [...document.querySelectorAll('main > .panel')];
if (panels.length) {
  const links = document.querySelectorAll('.site-header nav a');
  let active = panels[0];

  function selectSection(event) {
    const target = document.getElementById(location.hash.slice(1));
    const section = target?.closest('.panel');
    if (section) active = section;
    else if (!target) active = panels[0];

    for (const panel of panels) panel.hidden = panel !== active;
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }

    // Deep links can point to a story inside a previously hidden section.
    if (event && section) {
      if (target !== section) target.tabIndex = -1;
      target.focus({preventScroll: true});
      target.scrollIntoView();
    }
  }

  document.body.classList.add('section-navigation');
  selectSection();
  window.addEventListener('hashchange', selectSection);
}

const search = document.querySelector('#publication-search');
if (search) {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/þ/g, 'th').replace(/ð/g, 'd');
  const sections = document.querySelectorAll('.catalog');
  const entries = [...document.querySelectorAll('.catalog article')].map(entry => ({
    entry,
    text: normalize([...entry.querySelectorAll('.pub-year, h3, p')].map(el => el.textContent).join(' '))
  }));
  function filterPublications() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const {entry, text} of entries) {
      entry.hidden = !terms.every(term => text.includes(term));
      if (!entry.hidden) count++;
    }
    for (const section of sections) {
      section.hidden = !section.querySelector('article:not([hidden])');
    }
    document.getElementById('result-count').textContent =
      count + (count === 1 ? ' publication' : ' publications');
    document.getElementById('no-results').hidden = count !== 0;
  }
  document.querySelector('.filter-bar').hidden = false;
  search.addEventListener('input', filterPublications);
  window.addEventListener('pageshow', filterPublications);
  for (const link of document.querySelectorAll('.page-heading nav a')) {
    link.addEventListener('click', () => {
      if (document.getElementById(link.hash.slice(1)).hidden) {
        search.value = '';
        filterPublications();
      }
    });
  }
  filterPublications();
}

const printButton = document.querySelector('.print-button');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}
