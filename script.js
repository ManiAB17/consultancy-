document.addEventListener('DOMContentLoaded', () => {

  /* ---------- AOS (animate on scroll) ---------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  AOS.init({
    duration: 700,
    easing: 'ease-out-cubic',
    once: true,
    offset: 80,
    disable: reduceMotion
  });

  /* ---------- Navbar: solid background after scroll + active link ---------- */
  const nav = document.getElementById('mainNav');
  const toTop = document.getElementById('toTop');
  const links = document.querySelectorAll('#mainNav .nav-link');
  const sections = [...links].map(l => document.querySelector(l.getAttribute('href')));

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 500);

    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= 120) current = i; });
    links.forEach((l, i) => l.classList.toggle('active', i === current));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Close mobile menu after clicking a link
  const menu = document.getElementById('navMenu');
  document.querySelectorAll('#mainNav a[href^="#"]').forEach(a => {
    a.addEventListener('click', () => {
      if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });

  /* ---------- Region checker in the hero ---------- */
  const advice = {
    europe: 'Europe often rewards skilled workers who learn the local language. We would start with a Europass CV and a language plan.',
    gulf:   'Gulf hiring is fast and employer-led. We would start with a Gulf-style CV and a check that every offer and contract is genuine.',
    anglo:  'These countries use points systems and licensed sponsors. We would start with a language test target and a skills or licence check.',
    unsure: 'No problem. We would compare 3 countries for your profession, budget and timeline, then build your roadmap.'
  };
  const result = document.getElementById('stageResult');
  document.querySelectorAll('.stage-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.stage-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      result.textContent = advice[btn.dataset.stage];
    });
  });

  /* ---------- Animated counters (run once when visible) ---------- */
  const counters = document.querySelectorAll('.counter');
  const runCounter = el => {
    const target = +el.dataset.target;
    if (reduceMotion) { el.textContent = target.toLocaleString(); return; }
    const duration = 1500;
    const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(p * target).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  counters.forEach(c => io.observe(c));

  /* ---------- Job listings (edit this array to add or remove jobs) ---------- */
  const jobs = [
    { title: 'Staff Nurse',              company: 'City Hospital',        country: 'Germany',        field: 'Healthcare',   salary: '€2,800–3,400 / month', exp: '2+ years',  type: 'Full-time' },
    { title: 'Software Developer',       company: 'TechNova GmbH',        country: 'Germany',        field: 'IT',           salary: '€50,000–65,000 / year', exp: '3+ years',  type: 'Full-time' },
    { title: 'Registered Nurse',         company: 'Maple Care Group',     country: 'Canada',         field: 'Healthcare',   salary: 'CA$70,000–85,000 / year', exp: '2+ years', type: 'Full-time' },
    { title: 'Heavy Truck Driver',       company: 'NorthRoad Logistics',  country: 'Canada',         field: 'Construction', salary: 'CA$55,000–70,000 / year', exp: '2+ years', type: 'Full-time' },
    { title: 'Care Worker',              company: 'Brightwell Care',      country: 'United Kingdom', field: 'Healthcare',   salary: '£24,000–28,000 / year', exp: '1+ year',   type: 'Full-time' },
    { title: 'Data Analyst',             company: 'Finlytics Ltd',        country: 'United Kingdom', field: 'IT',           salary: '£38,000–48,000 / year', exp: '3+ years',  type: 'Full-time' },
    { title: 'Electrician',              company: 'Southern Build Co.',   country: 'Australia',      field: 'Construction', salary: 'A$75,000–95,000 / year', exp: '3+ years', type: 'Full-time' },
    { title: 'Civil Engineer',           company: 'Horizon Projects',     country: 'Australia',      field: 'Engineering',  salary: 'A$85,000–105,000 / year', exp: '4+ years', type: 'Full-time' },
    { title: 'Hotel Front Office Executive', company: 'Palm Crest Hotels', country: 'UAE / Gulf',    field: 'Hospitality',  salary: 'AED 4,000–5,500 / month', exp: '1+ year',  type: 'Contract' },
    { title: 'Site Supervisor',          company: 'Gulf Structures',      country: 'UAE / Gulf',     field: 'Construction', salary: 'AED 6,000–8,000 / month', exp: '5+ years', type: 'Contract' },
    { title: 'Mechanical Design Engineer', company: 'Rhein Machines AG',  country: 'Germany',        field: 'Engineering',  salary: '€55,000–70,000 / year', exp: '3+ years',  type: 'Full-time' },
    { title: 'Staff Nurse',              company: 'Al Noor Medical',      country: 'UAE / Gulf',     field: 'Healthcare',   salary: 'AED 6,500–9,000 / month', exp: '2+ years', type: 'Contract' }
  ];

  const jobList = document.getElementById('jobList');
  const noJobs = document.getElementById('noJobs');
  const searchEl = document.getElementById('jobSearch');
  const countryEl = document.getElementById('jobCountry');
  const fieldEl = document.getElementById('jobField');

  const esc = str => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function renderJobs() {
    const q = searchEl.value.trim().toLowerCase();
    const list = jobs.filter(j =>
      (!q || (j.title + ' ' + j.company).toLowerCase().includes(q)) &&
      (!countryEl.value || j.country === countryEl.value) &&
      (!fieldEl.value || j.field === fieldEl.value)
    );

    jobList.innerHTML = list.map(j => `
      <div class="col-md-6 col-lg-4">
        <article class="job-card">
          <span class="job-tag">${esc(j.field)}</span>
          <h3>${esc(j.title)}</h3>
          <div class="job-company">${esc(j.company)}</div>
          <ul class="job-meta">
            <li><i class="bi bi-geo-alt"></i>${esc(j.country)}</li>
            <li><i class="bi bi-cash-coin"></i>${esc(j.salary)}</li>
            <li><i class="bi bi-briefcase"></i>${esc(j.exp)} experience · ${esc(j.type)}</li>
          </ul>
          <button type="button" class="btn btn-accent consult-btn"
            data-title="${esc(j.title)}" data-company="${esc(j.company)}" data-country="${esc(j.country)}">
            Consult now
          </button>
        </article>
      </div>`).join('');

    noJobs.classList.toggle('d-none', list.length > 0);
  }

  [searchEl, countryEl, fieldEl].forEach(el => el.addEventListener('input', renderJobs));
  renderJobs();

  // "Consult now": pre-fill the booking form and scroll to it
  jobList.addEventListener('click', e => {
    const btn = e.target.closest('.consult-btn');
    if (!btn) return;
    document.getElementById('country').value = btn.dataset.country;
    document.getElementById('profession').value = btn.dataset.title;
    document.getElementById('message').value =
      `I would like a consultation about the ${btn.dataset.title} role (${btn.dataset.company}, ${btn.dataset.country}).`;
    document.getElementById('book').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(() => document.getElementById('name').focus({ preventScroll: true }), 600);
  });

  /* ---------- Plan buttons pre-fill the form ---------- */
  const message = document.getElementById('message');
  document.querySelectorAll('[data-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      message.value = `I'm interested in the ${btn.dataset.plan} plan.`;
    });
  });

  /* ---------- Booking form validation ---------- */
  const form = document.getElementById('bookingForm');
  const success = document.getElementById('formSuccess');

  form.addEventListener('submit', e => {
    e.preventDefault();
    success.classList.add('d-none');

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      form.querySelector(':invalid').focus();
      return;
    }

    // TODO: send the data to your server or a form service here, e.g.
    // fetch('/api/book', { method: 'POST', body: new FormData(form) })
    const data = {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone.value,
      country: form.country.value,
      profession: form.profession.value,
      experience: form.experience.value,
      message: form.message.value
    };
    console.log('Booking request:', data);

    form.reset();
    form.classList.remove('was-validated');
    success.classList.remove('d-none');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
});