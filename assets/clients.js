(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function setupTabs(list, targetId, onSelect = () => {}) {
    const buttons = Array.from(list.querySelectorAll('button'));
    const panels = buttons.map(button => document.getElementById(targetId(button)));

    function select(index, animate = true) {
      buttons.forEach((button, i) => {
        const selected = i === index;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
        panels[i].classList.toggle('is-entering', selected && animate);
      });
      onSelect(panels[index]);
    }

    list.setAttribute('role', 'tablist');
    buttons.forEach((button, i) => {
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', button.id);
      button.addEventListener('click', () => select(i));
      button.addEventListener('keydown', event => {
        const offset = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        let target;
        if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = buttons.length - 1;
        else if (offset) target = (i + offset + buttons.length) % buttons.length;
        else return;

        event.preventDefault();
        select(target);
        buttons[target].focus();
      });
    });

    select(0, false);
    return id => {
      const index = panels.findIndex(panel => panel.id === id);
      if (index >= 0) select(index);
    };
  }

  const tabs = document.querySelector('.service-tabs');
  setupTabs(tabs, button => 'service-' + button.dataset.service);
  tabs.hidden = false;

  const demo = document.querySelector('.demo-stage');
  const contactLink = document.querySelector('[data-demo-contact]');
  const formats = {
    'example-site': ['business', 'Хочу такой сайт'],
    'example-store': ['shop', 'Обсудить магазин'],
    'example-crm': ['automation', 'Обсудить CRM'],
    'example-bot': ['bot', 'Обсудить бота']
  };
  const openDemo = setupTabs(demo.querySelector('.demo-tabs'), button => button.dataset.target, panel => {
    const [format, label] = formats[panel.id];
    contactLink.dataset.project = format;
    contactLink.firstChild.nodeValue = label + ' ';
    if (!motion.matches && panel.classList.contains('is-entering') && panel.animate) {
      panel.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
  });
  demo.querySelector('.demo-dock').hidden = false;

  document.querySelectorAll('[data-demo-open]').forEach(link => {
    link.addEventListener('click', () => openDemo(link.dataset.demoOpen));
  });

  const booking = document.querySelector('.site-preview-form');
  const time = document.getElementById('demo-time');
  const bookingStatus = document.getElementById('demo-booking');
  booking.addEventListener('submit', event => {
    event.preventDefault();
    bookingStatus.value = 'Запись выбрана: ' + time.value.toLowerCase();
  });
  time.addEventListener('change', () => { bookingStatus.value = ''; });
  booking.querySelectorAll(':disabled').forEach(control => { control.disabled = false; });

  const buy = document.getElementById('demo-buy');
  const cart = document.getElementById('demo-cart');
  buy.addEventListener('click', () => {
    const inCart = buy.getAttribute('aria-pressed') === 'true';
    buy.setAttribute('aria-pressed', String(!inCart));
    buy.firstChild.nodeValue = inCart ? 'В корзину ' : 'В корзине ';
    buy.querySelector('span').textContent = inCart ? '+' : '✓';
    cart.value = inCart ? '0' : '1';
  });

  const deal = document.getElementById('demo-deal');
  const next = document.getElementById('demo-deal-next');
  const dealStatus = document.getElementById('demo-deal-status');
  const lanes = Array.from(demo.querySelectorAll('[data-lane]'));
  const nextLabels = ['В работу', 'Завершить', 'Вернуть в новые'];
  let laneIndex = 0;
  next.addEventListener('click', () => {
    laneIndex = (laneIndex + 1) % lanes.length;
    const lane = lanes[laneIndex];
    lane.append(deal);
    next.firstChild.nodeValue = nextLabels[laneIndex] + ' ';
    dealStatus.value = 'Заявка теперь в колонке «' + lane.querySelector('h3').textContent + '».';
    next.focus({ preventScroll: true });
    if (!motion.matches && deal.animate) {
      deal.animate([{ opacity: 0.4, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], 290);
    }
  });

  const botQuestions = demo.querySelectorAll('[data-bot]');
  const question = document.getElementById('demo-question');
  const reply = document.getElementById('demo-reply');
  const replies = {
    schedule: 'Сегодня есть места на 18:30. Завтра можно прийти в 09:00 или 19:00.',
    price: 'Пробное занятие стоит 700 ₽. Коврик и инвентарь включены.',
    book: 'Могу предложить сегодня в 18:30. В рабочем боте здесь можно подтвердить запись.'
  };
  botQuestions.forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      botQuestions.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      question.textContent = button.textContent;
      question.hidden = false;
      reply.textContent = replies[button.dataset.bot];
      if (!motion.matches && reply.animate) {
        reply.animate([{ opacity: 0.4, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], 250);
      }
    });
  });

  const device = demo.querySelector('.demo-device');
  const tiltAvailable = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 681px)');
  device.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !tiltAvailable.matches || motion.matches) return;
    const bounds = demo.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    device.style.setProperty('--tilt-x', (6 - y * 8) + 'deg');
    device.style.setProperty('--tilt-y', (-11 + x * 14) + 'deg');
  });
  function resetTilt() {
    device.style.removeProperty('--tilt-x');
    device.style.removeProperty('--tilt-y');
  }
  device.addEventListener('pointerleave', resetTilt);
  tiltAvailable.addEventListener('change', resetTilt);
  motion.addEventListener('change', resetTilt);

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
  function paintProgress() {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const position = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
    progress.style.transform = 'scaleX(' + position + ')';
  }

  window.addEventListener('scroll', paintProgress, { passive: true });
  new ResizeObserver(paintProgress).observe(document.body);
  paintProgress();
})();
