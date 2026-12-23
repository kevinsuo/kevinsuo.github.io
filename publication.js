(() => {
  const search = document.querySelector('.publication-search');
  const input = search.querySelector('input');
  const clear = search.querySelector('button');
  const status = search.querySelector('[role="status"]');
  const years = document.querySelector('.publication-years');

  // Keep the HTML bibliography as the single source for both reading and search.
  const normalize = (text) => text.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[\s.,:–—-]+/g, ' ').trim();
  const groups = Array.from(document.querySelectorAll('.publication-year'), (section) => ({
    section,
    link: years.querySelector(`a[href="#${section.id}"]`),
    papers: Array.from(section.querySelectorAll('li'), (item) => {
      // Exclude generic download labels such as “Paper” from keyword matches.
      const fields = item.querySelectorAll('h3, p, .paper-links a:first-child, .paper-links .paper-highlight');
      return { item, text: normalize(Array.from(fields, (field) => field.textContent).join(' ')) };
    })
  }));

  function filter() {
    const terms = normalize(input.value).split(' ');
    let count = 0;
    for (const { section, link, papers } of groups) {
      let matches = 0;
      for (const { item, text } of papers) {
        item.hidden = !terms.every((term) => text.includes(term));
        if (!item.hidden) matches++;
      }
      section.hidden = matches === 0;
      if (link) link.hidden = section.hidden;
      count += matches;
    }
    clear.hidden = input.value.length === 0;
    years.hidden = count === 0;
    status.textContent = count === 0
      ? 'No matches. Try fewer keywords.'
      : `${count} ${count === 1 ? 'publication' : 'publications'}`;
  }

  function reset() {
    input.value = '';
    input.focus();
    filter();
  }

  input.addEventListener('input', filter);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.isComposing) reset();
  });
  clear.addEventListener('click', reset);
  search.hidden = false;
  filter();
})();
