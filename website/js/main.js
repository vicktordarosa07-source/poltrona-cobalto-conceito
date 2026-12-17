(()=>{
  const config = window.DOBRA_SITE || {};
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const journey = document.querySelector('.journey');
  const chair = document.querySelector('#chair-viewer');
  const chairProgress = document.querySelector('#chair-progress');
  const lampSection = document.querySelector('.lamp-section');
  const lampStage = document.querySelector('#lamp-stage');
  const lampObject = document.querySelector('#lamp-object');
  const lampViewer = document.querySelector('#lamp-viewer');
  const lampHitTarget = document.querySelector('#lamp-hit-target');
  const lampModeButtons = [...document.querySelectorAll('[data-lamp-mode]')];
  const lampToggleButtons = [...document.querySelectorAll('[data-lamp-toggle], #lamp-story-light-toggle')];
  const lampReset = document.querySelector('[data-lamp-reset]');
  const lampInstructions = document.querySelector('#lamp-instructions');
  const lampLightStatus = document.querySelector('#lamp-light-status');
  const dialog = document.querySelector('#contact-dialog');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const header = document.querySelector('.topbar');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const lampChapters = [...document.querySelectorAll('[data-lamp-chapter]')];
  let lampMode = 'move';
  let drag = null;
  let suppressClick = false;
  let lightOn = false;
  let orientation = { roll: 0, pitch: 0, yaw: 0 };
  let lampScrollProgress = 0;
  let scrollFrame = 0;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const reduced = () => motionPreference.matches;

  function updateChair(progress) {
    if (!chair) return;
    const distance = matchMedia('(max-width: 800px)').matches ? '164%' : '112%';
    if (chair.classList.contains('model-ready')) {
      const angle = 218 + (reduced() ? 0 : progress * 360);
      chair.cameraOrbit = `${angle}deg 72deg ${distance}`;
      chair.style.transform = reduced() ? '' : `translate3d(0, ${progress * 7}vh, 0)`;
    }
    if (chairProgress) chairProgress.style.height = `${progress * 100}%`;
  }

  function updateLampScroll(progress) {
    lampScrollProgress = progress;
    if (lampViewer && lampStage?.classList.contains('model-ready') && !reduced()) {
      const angle = 32 + progress * 360 + orientation.yaw;
      const distance = matchMedia('(max-width: 800px)').matches ? '142%' : '112%';
      lampViewer.cameraOrbit = `${angle}deg 78deg ${distance}`;
    }
    const fill = document.querySelector('#lamp-progress-fill');
    if (fill) fill.style.height = `${progress * 100}%`;
  }

  function handleScroll() {
    scrollFrame = 0;
    if (journey) {
      const range = Math.max(1, journey.offsetHeight - innerHeight);
      const progress = clamp(-journey.getBoundingClientRect().top / range, 0, 1);
      updateChair(progress);
    }
    if (lampSection) {
      const range = Math.max(1, lampSection.offsetHeight - innerHeight);
      const progress = clamp(-lampSection.getBoundingClientRect().top / range, 0, 1);
      updateLampScroll(progress);
    }
  }

  function requestScrollUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(handleScroll);
  }

  function setLampMode(mode) {
    lampMode = mode;
    lampModeButtons.forEach(button => {
      const active = button.dataset.lampMode === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (lampInstructions) {
      lampInstructions.textContent = mode === 'move'
        ? 'Arraste para mover o abajur. Use as setas para posicioná-lo.'
        : 'Arraste para girar e inclinar até de ponta-cabeça. Use as setas; Shift acelera.';
    }
    lampHitTarget?.setAttribute('aria-label', mode === 'move'
      ? 'Abajur 3D. Clique para acender ou apagar a luz. Arraste para mover.'
      : 'Abajur 3D. Clique para acender ou apagar a luz. Arraste para girar e inclinar, inclusive de ponta-cabeça.');
  }

  function setLampLight(on) {
    lightOn = Boolean(on);
    lampSection?.classList.toggle('is-lit', lightOn);
    if (lampViewer && lampStage?.classList.contains('model-ready')) lampViewer.exposure = lightOn ? '1.42' : '1.08';
    lampHitTarget?.setAttribute('aria-pressed', String(lightOn));
    lampToggleButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(lightOn));
      if (button.matches('[data-lamp-toggle]')) {
        button.classList.toggle('is-active', lightOn);
        button.setAttribute('aria-label', `${lightOn ? 'Apagar' : 'Acender'} a luz do abajur`);
      } else {
        button.innerHTML = `${lightOn ? 'Apagar a luz' : 'Acender a luz'} <span aria-hidden="true">↗</span>`;
      }
    });
    if (lampLightStatus) lampLightStatus.textContent = lightOn
      ? (matchMedia('(max-width: 800px)').matches ? 'Luz acesa · iluminação simulada.' : 'Luz acesa. O brilho e a iluminação do cenário são simulados.')
      : 'Luz apagada.';
  }

  function setOrientation() {
    if (!lampViewer || !lampStage?.classList.contains('model-ready')) return;
    const angle = 32 + lampScrollProgress * 360 + orientation.yaw;
    const distance = matchMedia('(max-width: 800px)').matches ? '142%' : '112%';
    lampViewer.cameraOrbit = `${angle}deg 78deg ${distance}`;
    lampViewer.style.setProperty('--lamp-pitch', `${orientation.pitch}deg`);
  }

  function moveLampTo(clientX, clientY) {
    const bounds = lampStage.getBoundingClientRect();
    const objectWidth = lampObject.getBoundingClientRect().width;
    const objectHeight = lampObject.getBoundingClientRect().height;
    const halfX = Math.min(objectWidth * .44, bounds.width * .47);
    const halfY = Math.min(objectHeight * .44, bounds.height * .46);
    const x = clamp(clientX - bounds.left, halfX, bounds.width - halfX);
    const y = clamp(clientY - bounds.top, halfY, bounds.height - halfY);
    lampObject.style.setProperty('--lamp-x', `${(x / bounds.width) * 100}%`);
    lampObject.style.setProperty('--lamp-y', `${(y / bounds.height) * 100}%`);
  }

  lampModeButtons.forEach(button => button.addEventListener('click', () => setLampMode(button.dataset.lampMode)));
  lampToggleButtons.forEach(button => button.addEventListener('click', () => setLampLight(!lightOn)));
  lampReset?.addEventListener('click', () => {
    lampObject?.style.removeProperty('--lamp-x');
    lampObject?.style.removeProperty('--lamp-y');
    orientation = { roll: 0, pitch: 0, yaw: 0 };
    setOrientation();
    setLampMode('move');
  });

  lampHitTarget?.addEventListener('pointerdown', event => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    lampHitTarget.setPointerCapture(event.pointerId);
    lampObject.classList.add('lamp-dragging');
  });
  lampHitTarget?.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) {
      if (lampMode === 'move') {
        const bounds = lampStage.getBoundingClientRect();
        const currentX = bounds.left + bounds.width * (parseFloat(getComputedStyle(lampObject).left) / bounds.width);
        const currentY = bounds.top + bounds.height * (parseFloat(getComputedStyle(lampObject).top) / bounds.height);
        moveLampTo(currentX + dx, currentY + dy);
      } else {
        orientation.yaw = (orientation.yaw + dx * .72) % 360;
        orientation.pitch += dy * .72;
        setOrientation();
      }
      drag.x = event.clientX;
      drag.y = event.clientY;
    }
  });
  function finishDrag(event) {
    if (!drag || (event && drag.id !== event.pointerId)) return;
    suppressClick = drag.moved;
    drag = null;
    lampObject?.classList.remove('lamp-dragging');
  }
  lampHitTarget?.addEventListener('pointerup', finishDrag);
  lampHitTarget?.addEventListener('pointercancel', finishDrag);
  lampHitTarget?.addEventListener('click', event => {
    if (suppressClick) {
      suppressClick = false;
      event.preventDefault();
      return;
    }
    setLampLight(!lightOn);
  });
  lampHitTarget?.addEventListener('keydown', event => {
    const step = event.shiftKey ? 8 : 2;
    const turn = event.shiftKey ? 45 : 15;
    let handled = true;
    if (lampMode === 'move') {
      const bounds = lampStage.getBoundingClientRect();
      const objectBounds = lampObject.getBoundingClientRect();
      const left = parseFloat(getComputedStyle(lampObject).left) || bounds.width * .72;
      const top = parseFloat(getComputedStyle(lampObject).top) || bounds.height * .55;
      const minX = Math.min(objectBounds.width / 2, bounds.width / 2);
      const maxX = bounds.width - minX;
      const minY = Math.min(objectBounds.height / 2, bounds.height / 2);
      const maxY = bounds.height - minY;
      if (event.key === 'ArrowLeft') lampObject.style.setProperty('--lamp-x', `${clamp(left - bounds.width * step / 100, minX, maxX) / bounds.width * 100}%`);
      else if (event.key === 'ArrowRight') lampObject.style.setProperty('--lamp-x', `${clamp(left + bounds.width * step / 100, minX, maxX) / bounds.width * 100}%`);
      else if (event.key === 'ArrowUp') lampObject.style.setProperty('--lamp-y', `${clamp(top - bounds.height * step / 100, minY, maxY) / bounds.height * 100}%`);
      else if (event.key === 'ArrowDown') lampObject.style.setProperty('--lamp-y', `${clamp(top + bounds.height * step / 100, minY, maxY) / bounds.height * 100}%`);
      else handled = false;
    } else {
      if (event.key === 'ArrowLeft') orientation.yaw -= turn;
      else if (event.key === 'ArrowRight') orientation.yaw += turn;
      else if (event.key === 'ArrowUp') orientation.pitch -= turn;
      else if (event.key === 'ArrowDown') orientation.pitch += turn;
      else handled = false;
      if (handled) setOrientation();
    }
    if (handled) event.preventDefault();
  });
  setLampMode('move');

  document.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', () => {
    const digits = String(config.whatsappNumber || '').replace(/\D/g, '');
    if (digits.length >= 10) {
      const product = button.dataset.product === 'abajur' ? 'o abajur' : 'a Poltrona Cobalto 01';
      const message = encodeURIComponent(`Olá! Gostaria de saber mais sobre ${product}.`);
      window.open(`https://wa.me/${digits}?text=${message}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (dialog?.showModal) dialog.showModal();
  }));
  document.querySelectorAll('[data-dialog-close], .dialog-close').forEach(button => button.addEventListener('click', () => dialog?.close()));
  dialog?.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  chair?.addEventListener('load', () => {
    chair.classList.add('model-ready');
    requestScrollUpdate();
  });
  chair?.addEventListener('error', () => chair.classList.add('model-error'));
  lampViewer?.addEventListener('load', () => {
    lampStage?.classList.add('model-ready');
    setOrientation();
    if (lightOn) lampViewer.exposure = '1.42';
    requestScrollUpdate();
  });
  lampViewer?.addEventListener('error', () => lampStage?.classList.add('model-error'));

  const activateOnView = (elements, className = 'is-active') => {
    if (!('IntersectionObserver' in window)) {
      elements.forEach(element => element.classList.add(className));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle(className, entry.isIntersecting));
    }, { threshold: .24, rootMargin: '-9% 0px -13% 0px' });
    elements.forEach(element => observer.observe(element));
  };
  activateOnView([...chapters, ...lampChapters]);

  if ('IntersectionObserver' in window && lampSection) {
    const headerObserver = new IntersectionObserver(entries => {
      const inLamp = entries.some(entry => entry.isIntersecting);
      header?.classList.toggle('is-dark', inLamp);
      if (themeColor) themeColor.content = inLamp ? '#11131b' : '#e9e7df';
    }, { threshold: .08 });
    headerObserver.observe(lampSection);
  }

  if ('IntersectionObserver' in window && lampSection && lampViewer) {
    const modelPreloadObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        lampViewer.loading = 'eager';
        modelPreloadObserver.disconnect();
      }
    }, { rootMargin: '1800px 0px' });
    modelPreloadObserver.observe(lampSection);
  }

  addEventListener('scroll', requestScrollUpdate, { passive: true });
  addEventListener('resize', requestScrollUpdate, { passive: true });
  motionPreference.addEventListener?.('change', requestScrollUpdate);
  requestScrollUpdate();
})();
