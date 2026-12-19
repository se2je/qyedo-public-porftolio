(() => {
  const tabs = document.querySelector('.service-tabs');
  const buttons = Array.from(tabs.querySelectorAll('button'));
  const panels = buttons.map(button => document.getElementById('service-' + button.dataset.service));

  function selectService(index, animate = true) {
    buttons.forEach((button, i) => {
      const selected = i === index;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
      panels[i].classList.toggle('is-entering', selected && animate);
    });
  }

  tabs.setAttribute('role', 'tablist');
  buttons.forEach((button, i) => {
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', button.id);
    button.addEventListener('click', () => selectService(i));
    button.addEventListener('keydown', event => {
      const offset = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      let target;
      if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = buttons.length - 1;
      else if (offset) target = (i + offset + buttons.length) % buttons.length;
      else return;

      event.preventDefault();
      selectService(target);
      buttons[target].focus();
    });
  });
  selectService(0, false);
  tabs.hidden = false;

  const brief = document.querySelector('.brief');
  const projectType = document.getElementById('project-type');
  const description = document.getElementById('project-description');

  brief.addEventListener('submit', event => {
    event.preventDefault();
    const lines = ['Привет, Виталий! Хочу обсудить проект.'];
    if (projectType.value) lines.push('Формат: ' + projectType.selectedOptions[0].textContent + '.');
    if (description.value.trim()) lines.push(description.value.trim());

    const telegram = new URL('https://t.me/qyedo');
    telegram.searchParams.set('text', lines.join('\n\n'));
    window.location.assign(telegram.href);
  });
  document.querySelectorAll('[data-project]').forEach(link => {
    link.addEventListener('click', () => {
      projectType.value = link.dataset.project;
    });
  });
  brief.hidden = false;
  document.querySelector('.contact-fallback').hidden = true;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (motion.matches) return;
        entry.target.animate(
          [{ opacity: 0.3, transform: 'translateY(25px)' }, { opacity: 1, transform: 'none' }],
          { duration: 720, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        );
      });
    }, { threshold: 0.13 });

    document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
  }

  const progress = document.querySelector('.scroll-progress');
  let scheduled = false;
  function paintProgress() {
    scheduled = false;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const position = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
    progress.style.transform = 'scaleX(' + position + ')';
  }

  function queueProgress() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(paintProgress);
  }

  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', queueProgress);
  document.fonts.ready.then(queueProgress);
  tabs.addEventListener('click', queueProgress);
  paintProgress();
})();
