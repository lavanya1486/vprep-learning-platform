const courseGroups = {
  programme: [
    { label: 'Programme Core', className: 'pCore' },
    { label: 'Programme Elective', className: 'pElective' }
  ],
  'university-core': [
    { label: 'Natural Science Core', className: 'UniCore-NSE' },
    { label: 'Basic Engineering Sciences Core', className: 'uniCore-BESC' },
    { label: 'Skill Development Courses', className: 'uniCore-SDC' },
    { label: 'Humanities, Social Science and Management Core', className: 'uniCore-HSMC' },
    { label: 'Projects and Internships', className: 'uniCore-Proj_Internships' }
  ],
  'university-elective': [
    { label: 'Natural Science Elective', className: 'uniElective-NSE' },
    { label: 'Multidisciplinary Elective', className: 'uniElective-ME' },
    { label: 'Humanities, Social Sciences and Management Elective', className: 'uniElective-HSME' },
    { label: 'Open Electives', className: 'uniElective-OP' }
  ],
  'non-graded': [
    { label: 'Non-Graded Mandatory Courses', className: 'NonGraded' }
  ]
};

const courseClassNames = Object.values(courseGroups)
  .flat()
  .map(group => group.className);

function getCourseContainers(className) {
  return [...document.querySelectorAll(`.${className}`)]
    .filter(element => !element.classList.contains('set'));
}

function clearCourseResults() {
  courseClassNames.forEach(className => {
    document.querySelectorAll(`.${className}`).forEach(element => {
      element.classList.remove('show');
    });
  });
  document.querySelectorAll('.set').forEach(card => {
    const link = card.closest('a');
    if (link) link.classList.remove('search-hidden');
  });
}

function showSet(setName) {
  clearCourseResults();
  document.querySelectorAll(`.${setName}`).forEach(element => {
    element.classList.add('show');
  });

  const emptyState = document.getElementById('courseEmptyState');
  if (emptyState) emptyState.hidden = true;
  const noResults = document.getElementById('noCourseResults');
  if (noResults) noResults.hidden = true;
}

function renderSubcategories(category) {
  const tabs = document.getElementById('subcategoryTabs');
  if (!tabs) return;

  tabs.replaceChildren();
  (courseGroups[category] || []).forEach(group => {
    const button = document.createElement('button');
    button.className = 'subcategory-chip';
    button.type = 'button';
    button.textContent = group.label;
    button.dataset.courseSet = group.className;
    button.addEventListener('click', () => {
      tabs.querySelectorAll('.subcategory-chip').forEach(chip => {
        chip.classList.toggle('active', chip === button);
        chip.setAttribute('aria-pressed', String(chip === button));
      });
      showSet(group.className);
      const target = document.getElementById('autoScroll');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    button.setAttribute('aria-pressed', 'false');
    tabs.appendChild(button);
  });
}

function filterCourses(query) {
  const searchStatus = document.getElementById('courseSearchStatus');
  const emptyState = document.getElementById('courseEmptyState');
  const noResults = document.getElementById('noCourseResults');
  clearCourseResults();

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    if (searchStatus) searchStatus.textContent = '';
    if (noResults) noResults.hidden = true;
    if (emptyState) emptyState.hidden = false;
    document.querySelectorAll('.subcategory-chip.active').forEach(chip => {
      showSet(chip.dataset.courseSet);
    });
    return;
  }

  let matchCount = 0;
  document.querySelectorAll('.set').forEach(card => {
    const matches = card.textContent.toLowerCase().includes(normalizedQuery);
    const link = card.closest('a');
    if (link) link.classList.toggle('search-hidden', !matches);
    if (!matches) return;

    matchCount += 1;
    const className = courseClassNames.find(name => card.classList.contains(name));
    if (className) {
      card.classList.add('show');
      getCourseContainers(className).forEach(container => container.classList.add('show'));
    }
  });

  if (searchStatus) {
    searchStatus.textContent = `${matchCount} course${matchCount === 1 ? '' : 's'} found`;
  }
  if (emptyState) emptyState.hidden = true;
  if (noResults) noResults.hidden = matchCount > 0;
}

function toggleMenu() {
  const navLinks = document.querySelector('.navLinks');
  const navAuth = document.querySelector('.navAuth');
  const hamburger = document.querySelector('.hamburger');
  if (navLinks) navLinks.classList.toggle('active');
  if (navAuth) navAuth.classList.toggle('active');
  if (hamburger) {
    const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!isExpanded));
    hamburger.setAttribute('aria-label', isExpanded ? 'Open navigation menu' : 'Close navigation menu');
  }
}

function applyTheme(isDark) {
  document.body.classList.toggle('dark-theme', isDark);
  const button = document.getElementById('themeToggle');
  if (!button) return;
  button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  button.innerHTML = `<i class="fa-solid ${isDark ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const categoryTabs = document.querySelectorAll('.category-tab');
  categoryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      categoryTabs.forEach(categoryTab => {
        const isSelected = categoryTab === tab;
        categoryTab.classList.toggle('active', isSelected);
        categoryTab.setAttribute('aria-selected', String(isSelected));
      });

      const search = document.getElementById('courseSearch');
      if (search) search.value = '';
      clearCourseResults();
      renderSubcategories(tab.dataset.category);
      filterCourses('');
    });
  });

  renderSubcategories('programme');

  const search = document.getElementById('courseSearch');
  if (search) search.addEventListener('input', () => filterCourses(search.value));

  document.querySelectorAll('.navLinks a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      document.querySelector('.navLinks')?.classList.remove('active');
      document.querySelector('.navAuth')?.classList.remove('active');
      const hamburger = document.querySelector('.hamburger');
      if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  document.querySelectorAll('.faq-question').forEach(question => {
    question.setAttribute('role', 'button');
    question.setAttribute('tabindex', '0');
    question.setAttribute('aria-expanded', 'false');
    const toggleQuestion = () => {
      const isExpanded = question.parentElement.classList.toggle('active');
      question.setAttribute('aria-expanded', String(isExpanded));
    };
    question.addEventListener('click', toggleQuestion);
    question.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleQuestion();
      }
    });
  });

  const hamburger = document.querySelector('.hamburger');
  if (hamburger) hamburger.addEventListener('click', toggleMenu);

  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('vprep-theme') === 'dark';
  applyTheme(savedTheme);
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = !document.body.classList.contains('dark-theme');
      localStorage.setItem('vprep-theme', isDark ? 'dark' : 'light');
      applyTheme(isDark);
    });
  }
});
