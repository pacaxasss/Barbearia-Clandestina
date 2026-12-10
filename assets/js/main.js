    /*
     * MOTOR ACÚSTICO DA BARBEARIA CLANDESTINA
     * Gravações reais selecionadas:
     * 1. camera_shutter.mp3 -> Abertura de fotografias na Galeria
     * 2. steam.mp3          -> Serviços de Barboterapia / Vapor / Skincare
     * 3. click.mp3          -> Botões, sliders, menus e interações de interface
     */
    class BarberAudioEngine {
      constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.lastPlayedAt = {};
        this.fadeTimers = new WeakMap();

        // Apenas os novos ficheiros de som reais em assets/sounds/
        this.soundSources = {
          cameraShutter: 'assets/sounds/camera_shutter.mp3',
          steam: 'assets/sounds/steam.mp3',
          click: 'assets/sounds/click.mp3'
        };

        // Os ficheiros só são descarregados depois da primeira interação
        this.pools = {};
        for (const [key, path] of Object.entries(this.soundSources)) {
          this.pools[key] = {
            index: 0,
            instances: [path, path, path].map(src => {
              const a = new Audio();
              a.preload = 'none';
              a.src = src;
              return a;
            })
          };
        }
      }

      setMute(mute) {
        this.isMuted = Boolean(mute);
        if (this.isMuted) this.stopAll();
      }

      stopAll() {
        for (const pool of Object.values(this.pools)) {
          pool.instances.forEach(a => {
            try {
              const t = this.fadeTimers.get(a);
              if (t) clearInterval(t);
              a.pause();
              a.currentTime = 0;
            } catch (e) {}
          });
        }
      }

      // Reproduz gravação real com debounce de 70ms e fade-out opcional
      playReal(key, volume = 0.8, maxDuration = null) {
        if (this.isMuted) return;
        const now = performance.now();
        if (this.lastPlayedAt[key] && (now - this.lastPlayedAt[key]) < 70) return;
        this.lastPlayedAt[key] = now;

        const pool = this.pools[key];
        if (!pool) return;
        try {
          const a = pool.instances[pool.index];
          pool.index = (pool.index + 1) % pool.instances.length;

          const existingTimer = this.fadeTimers.get(a);
          if (existingTimer) clearInterval(existingTimer);

          a.pause();
          a.currentTime = 0;
          const targetVol = Math.min(1, Math.max(0, volume));
          a.volume = targetVol;

          const p = a.play();
          if (p !== undefined) {
            p.catch(() => {});
          }

          if (maxDuration && maxDuration > 0.35) {
            const fadeMs = 350;
            const startFadeDelay = Math.max(50, (maxDuration * 1000) - fadeMs);
            setTimeout(() => {
              const steps = 10;
              let step = 0;
              const fadeInterval = setInterval(() => {
                step++;
                const ratio = Math.max(0, 1 - (step / steps));
                try { a.volume = targetVol * ratio; } catch (e) {}
                if (step >= steps) {
                  clearInterval(fadeInterval);
                  try {
                    a.pause();
                    a.currentTime = 0;
                    a.volume = targetVol;
                  } catch (e) {}
                }
              }, fadeMs / steps);
              this.fadeTimers.set(a, fadeInterval);
            }, startFadeDelay);
          }
        } catch (e) {}
      }

      /* 1. OBTURADOR DE CÂMARA REAL (Galeria / Ampliar Fotografia) */
      playCameraShutter() {
        this.playReal('cameraShutter', 0.85);
      }

      /* 2. VAPOR QUENTE / OZONO (Barboterapia & Tratamento de Rosto) */
      playSteam(duration = 1.6) {
        this.playReal('steam', 0.5, duration);
      }

      playWaterSpray() {
        this.playSteam(1.6);
      }

      playSpray() {
        this.playSteam(1.6);
      }

      /* 3. CLIQUE MECÂNICO REAL (Botões, Sliders, Menu & Cards) */
      playClick() {
        this.playReal('click', 0.55);
      }

      playSwitch() {
        this.playClick();
      }

      /* Slots reservados (sons antigos removidos; prontos para novas gravações) */
      playRealScissors() {}
      playScissorsSnip() {}
      playHairCutClipper() {}
      playFoilShaver() {}
      playRazorStrop() {}
      playRazorScrape() {}
      playHeavyStamp() {}
      playImpact() {}
      startClipper() {}
      stopClipper() {}
      startShaver() {}
      stopShaver() {}
      playScissors() { this.playClick(); }
      playRazor() {}
      playStamp() {}
    }

    const sound = new BarberAudioEngine();

    /* ========================================================
       TELA DE CARREGAMENTO FLUIDA (PRELOADER COM PROGRESSO)
       ======================================================== */
    const introGate = document.getElementById('intro-gate');
    const assemblyStage = document.getElementById('assembly-stage');
    const partScissors = document.getElementById('part-scissors');
    const partClipper = document.getElementById('part-clipper');
    const partRazor = document.getElementById('part-razor');
    const partCrest = document.getElementById('part-crest');
    const partFinalLogo = document.getElementById('part-final-logo');
    const assemblyShockwave = document.getElementById('assembly-shockwave');
    const assemblyStepBadge = document.getElementById('assembly-step-badge');
    const preloaderProgressBar = document.getElementById('preloader-progress-bar');
    const preloaderPercentLabel = document.getElementById('preloader-percent-label');
    const flashEl = document.getElementById('camera-flash');

    let loaderInterval = null;
    let isLoaderFinished = false;

    function updatePreloaderProgress(percent, labelText) {
      if (preloaderProgressBar) preloaderProgressBar.style.width = `${percent}%`;
      if (preloaderPercentLabel) preloaderPercentLabel.textContent = `${Math.round(percent)}%`;
      if (assemblyStepBadge && labelText) assemblyStepBadge.textContent = labelText;
    }

    function setIntroScrollLock(locked) {
      document.documentElement.classList.toggle('intro-active', locked);
      document.body.classList.toggle('intro-active', locked);
    }

    function hideIntroGate() {
      if (introGate) introGate.style.display = 'none';
      setIntroScrollLock(false);
    }

    function runPreloader() {
      if (isLoaderFinished) return;
      if (loaderInterval) clearInterval(loaderInterval);
      setIntroScrollLock(true);

      // Reset dos elementos visuais
      if (assemblyStage) assemblyStage.classList.remove('intro-exit-zoom');
      if (assemblyShockwave) assemblyShockwave.classList.remove('fire');
      [partScissors, partClipper, partRazor, partCrest].forEach(p => {
        if (p) p.classList.remove('assembled', 'dissolved');
      });
      if (partFinalLogo) partFinalLogo.classList.remove('merged');

      updatePreloaderProgress(0, 'A PREPARAR AMBIENTE...');

      const totalDuration = 1600;
      const stepInterval = 25;
      const totalSteps = totalDuration / stepInterval;
      let currentStep = 0;

      loaderInterval = setInterval(() => {
        currentStep++;
        const progress = Math.min(100, (currentStep / totalSteps) * 100);

        // 1. A Tesoura de Precisão (15% - aprox. 240ms)
        if (progress >= 15 && partScissors && !partScissors.classList.contains('assembled')) {
          partScissors.classList.add('assembled');
          updatePreloaderProgress(progress, '[ 01 / 04: A TESOURA DE PRECISÃO ]');
          try { sound.playRealScissors(); } catch (e) {}
        }
        // 2. A Máquina de Corte / Clipper (38% - aprox. 610ms)
        if (progress >= 38 && partClipper && !partClipper.classList.contains('assembled')) {
          partClipper.classList.add('assembled');
          updatePreloaderProgress(progress, '[ 02 / 04: A MÁQUINA DE CORTE ]');
          try { sound.playHairCutClipper(0.8); } catch (e) {}
        }
        // 3. A Navalha Clássica (62% - aprox. 1s)
        if (progress >= 62 && partRazor && !partRazor.classList.contains('assembled')) {
          partRazor.classList.add('assembled');
          updatePreloaderProgress(progress, '[ 03 / 04: A NAVALHA CLÁSSICA ]');
          try { sound.playRazorStrop(); } catch (e) {}
        }
        // 4. O Brasão & Estrelas de Lealdade (82% - aprox. 1,3s)
        if (progress >= 82 && partCrest && !partCrest.classList.contains('assembled')) {
          partCrest.classList.add('assembled');
          updatePreloaderProgress(progress, '[ 04 / 04: O BRASÃO DE LEALDADE ]');
          try { sound.playWaterSpray(); } catch (e) {}
        }

        updatePreloaderProgress(progress);

        if (progress >= 100) {
          clearInterval(loaderInterval);
          finishPreloader();
        }
      }, stepInterval);
    }

    function finishPreloader() {
      if (isLoaderFinished) return;
      isLoaderFinished = true;
      if (loaderInterval) clearInterval(loaderInterval);

      updatePreloaderProgress(100, '[ MONTAGEM CONCLUÍDA: MODO CLANDESTINO ]');

      // Fusão dos 4 elementos no logotipo oficial consolidado
      [partScissors, partClipper, partRazor, partCrest].forEach(p => {
        if (p) p.classList.add('assembled', 'dissolved');
      });
      if (partFinalLogo) partFinalLogo.classList.add('merged');
      if (assemblyShockwave) assemblyShockwave.classList.add('fire');
      try { sound.playImpact(); } catch (e) {}

      // O logotipo final fica visível um instante
      setTimeout(() => {
        if (introGate) {
          introGate.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
          introGate.style.opacity = '0';
          introGate.style.pointerEvents = 'none';
          setTimeout(() => {
            hideIntroGate();
          }, 850);
        } else setIntroScrollLock(false);
      }, 1200);
    }

    function skipOrEnter(immediate = false) {
      if (immediate || isLoaderFinished) {
        if (loaderInterval) clearInterval(loaderInterval);
        isLoaderFinished = true;
        if (introGate) {
          introGate.style.transition = 'opacity 0.35s ease';
          introGate.style.opacity = '0';
          introGate.style.pointerEvents = 'none';
          setTimeout(() => {
            hideIntroGate();
          }, 400);
        } else setIntroScrollLock(false);
        return;
      }
      finishPreloader();
    }

    function replayIntro() {
      isLoaderFinished = false;
      if (!introGate) return;
      introGate.style.display = 'flex';
      introGate.style.pointerEvents = 'all';
      introGate.style.opacity = '1';
      setIntroScrollLock(true);
      runPreloader();
    }

    runPreloader();

    // Tecla ESC para saltar imediatamente
    window.addEventListener('keydown', (e) => {
      if (!isLoaderFinished && (e.key === 'Escape' || e.key === 'Enter')) {
        skipOrEnter(true);
      }
    });

    // Interatividade do Logo no Hero Section
    function pulseHeroLogo() {
      try {
        sound.playRazorStrop();
        setTimeout(() => sound.playRealScissors(), 150);
      } catch (e) {}
      const heroImg = document.getElementById('hero-logo-img');
      if (heroImg) {
        heroImg.classList.add('animate-vibrate-tool');
        setTimeout(() => heroImg.classList.remove('animate-vibrate-tool'), 600);
      }
    }

    // Garantir reprodução fluida e otimizada do vídeo de fundo da Hero Section
    (function initHeroBgVideo() {
      const heroVideo = document.getElementById('hero-bg-video');
      if (!heroVideo) return;

      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      heroVideo.playsInline = true;

      const tryPlayHeroVideo = () => {
        if (!heroVideo.src) return;
        if (heroVideo.paused) {
          const playPromise = heroVideo.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {});
          }
        }
      };

      const startHeroVideo = () => {
        tryPlayHeroVideo();
      };

      window.addEventListener('load', () => {
        startHeroVideo();
      }, { once: true });
      window.addEventListener('touchstart', startHeroVideo, { once: true, passive: true });
      window.addEventListener('click', startHeroVideo, { once: true, passive: true });

      if ('IntersectionObserver' in window) {
        const heroSection = document.getElementById('home');
        if (heroSection) {
          const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                startHeroVideo();
              } else if (!heroVideo.paused) {
                heroVideo.pause();
              }
            });
          }, { threshold: 0.05 });
          observer.observe(heroSection);
        }
      }
    })();

    // Ativação e desbloqueio automático do som permanente na primeira interação
    const unlockAudio = () => {
      Object.values(sound.pools).forEach(p => p.instances.forEach(a => { a.preload = 'auto'; }));
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('scroll', unlockAudio);
    };
    window.addEventListener('click', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    window.addEventListener('scroll', unlockAudio, { passive: true });

    /* ========================================================
       CURSOR SPOTLIGHT & HOVER TÁTIL (APENAS DESKTOP COM PONTEIRO FINO)
       ======================================================== */
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');

    if (!isTouchDevice) {
      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let ringX = mouseX;
      let ringY = mouseY;

      window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        document.documentElement.style.setProperty('--cursor-x', `${mouseX}px`);
        document.documentElement.style.setProperty('--cursor-y', `${mouseY}px`);

        if (cursorDot) {
          cursorDot.style.left = `${mouseX}px`;
          cursorDot.style.top = `${mouseY}px`;
        }
      });

      function loopCursor() {
        ringX += (mouseX - ringX) * 0.2;
        ringY += (mouseY - ringY) * 0.2;
        if (cursorRing) {
          cursorRing.style.left = `${ringX}px`;
          cursorRing.style.top = `${ringY}px`;
        }
        requestAnimationFrame(loopCursor);
      }
      loopCursor();
    }

    // Clique real e hover visual em botões e links
    document.querySelectorAll('.interactive-el, a, button').forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (cursorRing) cursorRing.classList.add('hovering');
      });
      el.addEventListener('click', () => {
        sound.playClick();
      });
      el.addEventListener('mouseleave', () => {
        if (cursorRing) cursorRing.classList.remove('hovering');
      });
    });



    /* ========================================================
       MODAL DE FOTOGRAFIA (AMPLIAÇÃO REAL)
       ======================================================== */
    const photoModal = document.getElementById('photo-modal');
    const modalPhotoImg = document.getElementById('modal-photo-img');
    const modalPhotoCaption = document.getElementById('modal-photo-caption');

    function openPhoto(src, caption) {
      sound.playCameraShutter();
      // Efeito de flash analógico
      if (flashEl) {
        flashEl.classList.add('flash');
        setTimeout(() => { flashEl.classList.remove('flash'); }, 70);
      }

      modalPhotoImg.src = src;
      modalPhotoCaption.textContent = caption;
      photoModal.classList.remove('hidden');
      photoModal.classList.add('flex');
    }

    function closePhoto() {
      sound.playClick();
      photoModal.classList.add('hidden');
      photoModal.classList.remove('flex');
    }

    photoModal.addEventListener('click', (e) => {
      if (e.target === photoModal) closePhoto();
    });

    /* ========================================================
       CONTROLADOR UNIFICADO DE SLIDERS HORIZONTAIS NO MOBILE
       (Equipa, Galeria, Cartão Cliente & Destaques da História)
       ======================================================== */
    const mobileSnapSliders = {};

    function setupMobileSnapSlider({ trackId, dotsId, prevBtnId, nextBtnId, counterId }) {
      const track = document.getElementById(trackId);
      if (!track) return;

      const dotsContainer = dotsId ? document.getElementById(dotsId) : null;
      const prevBtn = prevBtnId ? document.getElementById(prevBtnId) : null;
      const nextBtn = nextBtnId ? document.getElementById(nextBtnId) : null;
      const counterEl = counterId ? document.getElementById(counterId) : null;

      const getSlides = () => Array.from(track.children).filter(el => el.nodeType === 1);

      const getActiveIndex = () => {
        const slides = getSlides();
        if (slides.length === 0) return 0;
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        if (track.scrollLeft >= maxScroll - 8 && maxScroll > 0) return slides.length - 1;

        const trackRect = track.getBoundingClientRect();
        const centerX = trackRect.left + trackRect.width / 2;
        let closestIdx = 0;
        let minDistance = Infinity;
        slides.forEach((slide, idx) => {
          const rect = slide.getBoundingClientRect();
          const slideCenter = rect.left + rect.width / 2;
          const dist = Math.abs(slideCenter - centerX);
          if (dist < minDistance) {
            minDistance = dist;
            closestIdx = idx;
          }
        });
        return closestIdx;
      };

      const scrollToSlide = (idx) => {
        const slides = getSlides();
        if (!slides[idx]) return;
        const target = slides[idx];
        const left = target.offsetLeft - track.offsetLeft;
        track.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      };

      const renderDots = (total, activeIdx) => {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = Array.from({ length: total }, (_, i) => {
          const active = i === activeIdx;
          return `<button type="button" data-slide-idx="${i}" aria-label="Slide ${i + 1}" class="h-1.5 rounded-full transition-all duration-300 ${active ? 'bg-white w-5' : 'bg-neutral-700 w-1.5'}"></button>`;
        }).join('');

        dotsContainer.querySelectorAll('button[data-slide-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            try { if (window.sound) sound.playClick(); } catch (e) {}
            const idx = parseInt(btn.getAttribute('data-slide-idx'), 10);
            scrollToSlide(idx);
          });
        });
      };

      const updateUI = (rebuildDots = false) => {
        const slides = getSlides();
        const total = slides.length;
        const activeIdx = getActiveIndex();

        if (rebuildDots) {
          renderDots(total, activeIdx);
        } else if (dotsContainer) {
          const btns = dotsContainer.querySelectorAll('button[data-slide-idx]');
          if (btns.length !== total) {
            renderDots(total, activeIdx);
          } else {
            btns.forEach((btn, i) => {
              if (i === activeIdx) {
                btn.classList.add('bg-white', 'w-5');
                btn.classList.remove('bg-neutral-700', 'w-1.5');
              } else {
                btn.classList.remove('bg-white', 'w-5');
                btn.classList.add('bg-neutral-700', 'w-1.5');
              }
            });
          }
        }

        if (counterEl) {
          counterEl.textContent = `${String(total > 0 ? activeIdx + 1 : 0).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
        }
        if (prevBtn) prevBtn.disabled = activeIdx <= 0;
        if (nextBtn) nextBtn.disabled = activeIdx >= total - 1;
      };

      if (!mobileSnapSliders[trackId]) {
        mobileSnapSliders[trackId] = true;

        track.addEventListener('scroll', () => updateUI(false), { passive: true });
        window.addEventListener('resize', () => updateUI(false));

        if (prevBtn) {
          prevBtn.addEventListener('click', () => {
            try { if (window.sound) sound.playClick(); } catch (e) {}
            const idx = Math.max(0, getActiveIndex() - 1);
            scrollToSlide(idx);
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener('click', () => {
            try { if (window.sound) sound.playClick(); } catch (e) {}
            const slides = getSlides();
            const idx = Math.min(slides.length - 1, getActiveIndex() + 1);
            scrollToSlide(idx);
          });
        }
      }

      updateUI(true);
    }

    setupMobileSnapSlider({
      trackId: 'quemsomos-cards-slider',
      dotsId: 'quemsomos-mobile-dots'
    });

    setupMobileSnapSlider({
      trackId: 'cartao-cards-slider',
      dotsId: 'cartao-mobile-dots',
      counterId: 'cartao-mobile-counter'
    });

    /* ========================================================
       EQUIPA DE BARBEIROS (BASE DE DADOS)
       ======================================================== */
    // Tudo o que vem da base de dados é texto, nunca HTML nem código
    function esc(value) {
      return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
    }

    function safeUrl(url, fallback) {
      return /^https:\/\//i.test(url || '') ? url : fallback;
    }

    function resolvePhotoSrc(src) {
      if (!src) return '';
      if (src.startsWith('https://') || src.startsWith('assets/')) return src;
      return 'assets/images/' + src;
    }

    const siteData = { barbers: [], photos: [], services: [], feedbacks: [] };
    let barberCardCleanup = null;

    const DEFAULT_BARBER_POSITIONS = {
      'barber-1': 'object-[50%_32%]',
      'barber-2': 'object-[50%_28%]',
      'barber-3': 'object-[50%_36%]'
    };

    function loadLiveBarbers() {
      const container = document.getElementById('barbers-grid');
      const chairsCountBadge = document.getElementById('equipa-cadeiras-count');
      if (!container) return;
      if (barberCardCleanup) {
        barberCardCleanup();
        barberCardCleanup = null;
      }

      const barbers = siteData.barbers;

      if (chairsCountBadge) {
        const count = barbers.length;
        chairsCountBadge.textContent = `${count} ${count === 1 ? 'CADEIRA' : 'CADEIRAS'} EM ABRANTES`;
      }

      if (barbers.length === 0) {
        container.innerHTML = `
          <div class="col-span-full text-center py-12 border border-neutral-800 bg-[#121212] rounded-sm p-8">
            <i class="fa-solid fa-chair text-3xl text-neutral-600 mb-3 block"></i>
            <p class="font-title text-xl text-neutral-300 uppercase">Nenhum barbeiro ativo de momento</p>
            <p class="font-mono text-xs text-neutral-500 mt-1">Configura a tua equipa no painel de administração da Clandestina.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = barbers.map((barber, index) => {
        const staggerClass = `stagger-${(index % 3) + 1}`;
        const borderTop = barber.borderTopColor || (index === 0 ? 'border-t-white' : 'border-t-neutral-400');
        const safePhoto = esc(resolvePhotoSrc(barber.photo || 'assets/images/eduardo.jpeg'));
        const safePhotoPos = barber.photoPosition || DEFAULT_BARBER_POSITIONS[barber.id] || 'object-[50%_25%]';
        const safeName = esc(barber.name || 'Barbeiro');
        const safeChair = esc(barber.chair || `CADEIRA ${String(index + 1).padStart(2, '0')}`);
        const safeBadge = esc(barber.badge || barber.name || '');
        const safeSpecialty = esc(barber.specialty || '');
        const safeBooking = esc(safeUrl(barber.bookingUrl, 'https://buk.pt/barbearia-clandestina'));
        const number = String(index + 1).padStart(2, '0');
        const detailsId = `barber-card-details-${index + 1}`;

        return `
        <article onmouseenter="if(window.sound) sound.playRazorStrop()" class="barber-card ${index === 0 ? 'is-expanded' : ''} w-full reveal is-visible ${staggerClass} razor-sheen-card border border-neutral-800 border-t-2 ${esc(borderTop)} bg-[#121212] rounded-sm shadow-xl">
          <button type="button" class="barber-card-toggle" data-barber-name="${safeName}" aria-expanded="${index === 0}" aria-controls="${detailsId}" aria-label="Mostrar detalhes de ${safeName}">
            <img src="${safePhoto}" alt="" class="barber-card-image ${esc(safePhotoPos)}">
            <span class="barber-card-image-shade" aria-hidden="true"></span>
            <span class="barber-card-number" aria-hidden="true">${number}</span>
            <span class="barber-card-copy">
              <span class="barber-card-collapsed-label">${number} <span aria-hidden="true">•</span> ${safeName}</span>
              <span class="barber-card-expanded-info">
                <span class="barber-card-meta">
                  <span class="barber-card-badge">${safeBadge}</span>
                  <span class="barber-card-chair">${safeChair}</span>
                </span>
                <span class="barber-card-name">${safeName}</span>
                <span class="barber-card-specialty">${safeSpecialty}</span>
              </span>
            </span>
            <span class="barber-card-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>
          </button>
          <div id="${detailsId}" class="barber-card-details" aria-hidden="${index !== 0}" ${index !== 0 ? 'inert' : ''}>
            <div class="barber-card-details-inner">
              <a href="${safeBooking}" target="_blank" rel="noopener noreferrer" aria-label="Marcar com ${safeName}, ${safeChair}" onclick="if(window.sound) sound.playHairCutClipper(1.2)" class="barber-card-booking interactive-el w-full bg-neutral-900 hover:bg-white text-neutral-300 hover:text-black font-title uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-neutral-800 hover:border-white rounded-sm shadow-sm active:scale-95">
                <span><strong class="font-black">MARCAR</strong> ${safeChair}</span>
                <i class="fa-solid fa-scissors text-xs"></i>
              </a>
            </div>
          </div>
        </article>
        `;
      }).join('');

      barberCardCleanup = setupBarberCardAccordion(container);
    }

    function setupBarberCardAccordion(container) {
      const cards = Array.from(container.querySelectorAll('.barber-card'));
      const mobileQuery = window.matchMedia('(max-width: 767px)');
      const handlers = [];
      let activeCard = cards.find(card => card.classList.contains('is-expanded')) || cards[0];
      let scrollFrame = 0;

      const setCardExpanded = (card, expanded) => {
        card.classList.toggle('is-expanded', expanded);
        const toggle = card.querySelector('.barber-card-toggle');
        const details = card.querySelector('.barber-card-details');
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.setAttribute('aria-label', `${expanded ? 'Recolher' : 'Expandir'} detalhes de ${toggle.dataset.barberName}`);
        details.setAttribute('aria-hidden', String(!expanded));
        details.inert = !expanded;
      };

      const setMobileActiveCard = card => {
        if (!card) return;
        activeCard = card;
        cards.forEach(item => setCardExpanded(item, item === card));
      };

      const updateCenteredCard = () => {
        const centerY = window.innerHeight / 2;
        const band = window.innerHeight * 0.1;
        const candidates = cards
          .map(card => {
            const rect = card.getBoundingClientRect();
            return { card, center: rect.top + rect.height / 2, visible: rect.bottom > 0 && rect.top < window.innerHeight };
          })
          .filter(item => item.visible && Math.abs(item.center - centerY) <= band);

        if (!candidates.length) return;
        candidates.sort((a, b) => Math.abs(a.center - centerY) - Math.abs(b.center - centerY));
        setMobileActiveCard(candidates[0].card);
      };

      const scheduleCenteredCardUpdate = () => {
        if (!mobileQuery.matches || scrollFrame) return;
        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;
          updateCenteredCard();
        });
      };

      cards.forEach(card => {
        const toggle = card.querySelector('.barber-card-toggle');
        const handleToggle = () => {
          if (mobileQuery.matches) {
            setMobileActiveCard(card);
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            setCardExpanded(card, !card.classList.contains('is-expanded'));
          }
        };
        toggle.addEventListener('click', handleToggle);
        handlers.push({ toggle, handleToggle });
      });

      const syncResponsiveState = () => {
        if (mobileQuery.matches) {
          setMobileActiveCard(activeCard);
          scheduleCenteredCardUpdate();
        } else {
          cards.forEach(card => setCardExpanded(card, true));
        }
      };

      mobileQuery.addEventListener('change', syncResponsiveState);
      window.addEventListener('scroll', scheduleCenteredCardUpdate, { passive: true });
      window.addEventListener('resize', scheduleCenteredCardUpdate);
      syncResponsiveState();

      return () => {
        mobileQuery.removeEventListener('change', syncResponsiveState);
        window.removeEventListener('scroll', scheduleCenteredCardUpdate);
        window.removeEventListener('resize', scheduleCenteredCardUpdate);
        handlers.forEach(({ toggle, handleToggle }) => toggle.removeEventListener('click', handleToggle));
        if (scrollFrame) cancelAnimationFrame(scrollFrame);
      };
    }

    /* ========================================================
       SINCRONIZAÇÃO EM TEMPO REAL DA GALERIA (COM O DASHBOARD)
       - Ordenação com FIXADOS no topo absoluto
       - Limite inicial de 4 fotos com botão "VER MAIS"
       ======================================================== */
    let isGalleryExpanded = false;

    function toggleGalleryExpand() {
      isGalleryExpanded = !isGalleryExpanded;
      if (window.sound && typeof sound.playClick === 'function') {
        sound.playClick();
      }
      loadLiveGalleryPhotos();
      if (!isGalleryExpanded) {
        const galeriaSec = document.getElementById('galeria');
        if (galeriaSec) {
          galeriaSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
    window.toggleGalleryExpand = toggleGalleryExpand;

    function loadLiveGalleryPhotos() {
      const galleryGrid = document.getElementById('gallery-grid');
      const loadMoreContainer = document.getElementById('gallery-load-more-container');
      const loadMoreBtnText = document.getElementById('btn-gallery-toggle-text');
      const loadMoreBtnIcon = document.getElementById('btn-gallery-toggle-icon');
      if (!galleryGrid) return;

      const photos = siteData.photos;

      // Ordenar: Pinned no topo absoluto
      const sortedPhotos = [...photos].sort((a, b) => {
        const aPin = a.pinned ? 1 : 0;
        const bPin = b.pinned ? 1 : 0;
        return bPin - aPin;
      });

      const totalPhotos = sortedPhotos.length;
      let displayPhotos = sortedPhotos;

      if (totalPhotos > 4) {
        if (loadMoreContainer) loadMoreContainer.classList.remove('hidden');
        if (!isGalleryExpanded) {
          displayPhotos = sortedPhotos.slice(0, 4);
          if (loadMoreBtnText) loadMoreBtnText.textContent = `VER MAIS TRABALHOS REAIS (+${totalPhotos - 4})`;
          if (loadMoreBtnIcon) loadMoreBtnIcon.className = 'fa-solid fa-chevron-down text-xs transition-transform duration-300';
        } else {
          displayPhotos = sortedPhotos;
          if (loadMoreBtnText) loadMoreBtnText.textContent = 'VER MENOS FOTOS';
          if (loadMoreBtnIcon) loadMoreBtnIcon.className = 'fa-solid fa-chevron-up text-xs transition-transform duration-300';
        }
      } else {
        if (loadMoreContainer) loadMoreContainer.classList.add('hidden');
      }

      galleryGrid.innerHTML = displayPhotos.map((photo, index) => {
        const num = String(index + 1).padStart(2, '0');
        const staggerClass = `stagger-${(index % 4) + 1}`;
        const safeTitle = esc(photo.title || `REGISTO #${num}`);
        const safeCaption = esc(photo.caption || photo.title || '');
        const safeSrc = esc(resolvePhotoSrc(photo.src));
        const pinBadge = photo.pinned
          ? '<span class="px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-sm font-bold flex items-center gap-1 text-[9px] tracking-wider shrink-0 shadow-sm"><i class="fa-solid fa-thumbtack text-[9px]"></i> FIXADO</span>'
          : '';

        return `
        <div class="w-[80vw] sm:w-[58vw] md:w-auto shrink-0 snap-center md:snap-align-none reveal is-visible ${staggerClass} razor-sheen-card border border-neutral-800 bg-[#121212] hover:border-neutral-500 p-2.5 cursor-pointer group rounded-sm shadow-md transition-all relative" data-src="${safeSrc}" data-caption="${safeCaption}" onclick="openPhoto(this.dataset.src, this.dataset.caption)">
          <div class="aspect-square overflow-hidden bg-black relative rounded-sm">
            <img src="${safeSrc}" alt="${safeCaption}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center font-mono text-xs text-white uppercase tracking-wider">
              <span class="px-3 py-1 bg-black/90 border border-white text-white font-bold">[AMPLIAR FOTOGRAFIA]</span>
            </div>
            ${photo.pinned ? `<div class="absolute top-2 left-2 z-10">${pinBadge}</div>` : ''}
          </div>
          <div class="p-3 font-mono text-[11px] text-neutral-400 uppercase flex justify-between items-center gap-2">
            <span class="text-white font-bold whitespace-nowrap">REGISTO #${num}</span>
            <span class="truncate text-right">${safeTitle}</span>
          </div>
        </div>
        `;
      }).join('');

      setupMobileSnapSlider({
        trackId: 'gallery-grid',
        dotsId: 'gallery-mobile-dots',
        prevBtnId: 'gallery-mobile-prev',
        nextBtnId: 'gallery-mobile-next',
        counterId: 'gallery-mobile-counter'
      });
    }

    /* ========================================================
       SLIDER / CARROSSEL EM TEMPO REAL DOS FEEDBACKS (DO DASHBOARD)
       ======================================================== */
    let currentFeedbackSlide = 0;
    let feedbacksData = [];

    function getItemsPerView() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 640) return 2;
      return 1;
    }

    function getMaxFeedbackIndex() {
      const itemsPerView = getItemsPerView();
      return Math.max(0, feedbacksData.length - itemsPerView);
    }

    function updateFeedbacksSliderPosition() {
      const track = document.getElementById('feedbacks-track');
      const prevBtn = document.getElementById('feedback-prev-btn');
      const nextBtn = document.getElementById('feedback-next-btn');
      const counterCurrent = document.getElementById('feedback-counter-current');
      const counterTotal = document.getElementById('feedback-counter-total');
      const dotsContainer = document.getElementById('feedback-dots');

      if (!track || feedbacksData.length === 0) return;

      const itemsPerView = getItemsPerView();
      const maxIndex = getMaxFeedbackIndex();

      if (currentFeedbackSlide > maxIndex) {
        currentFeedbackSlide = maxIndex;
      }
      if (currentFeedbackSlide < 0) {
        currentFeedbackSlide = 0;
      }

      const firstCard = track.children[0];
      if (firstCard) {
        const gap = 24; // gap-6
        const cardWidth = firstCard.getBoundingClientRect().width;
        const offset = currentFeedbackSlide * (cardWidth + gap);
        track.style.transform = `translateX(-${offset}px)`;
      }

      if (prevBtn) {
        prevBtn.disabled = currentFeedbackSlide === 0;
      }
      if (nextBtn) {
        nextBtn.disabled = currentFeedbackSlide >= maxIndex;
      }

      if (counterCurrent) {
        counterCurrent.textContent = Math.min(feedbacksData.length, currentFeedbackSlide + itemsPerView);
      }
      if (counterTotal) {
        counterTotal.textContent = feedbacksData.length;
      }

      if (dotsContainer) {
        const totalDots = maxIndex + 1;
        dotsContainer.innerHTML = Array.from({ length: totalDots }, (_, i) => {
          const isActive = i === currentFeedbackSlide;
          return `
            <button type="button" onclick="goToFeedbackSlide(${i})" aria-label="Ir para grupo ${i + 1}" class="h-2 rounded-full transition-all duration-300 ${isActive ? 'w-8 bg-white' : 'w-2 bg-neutral-700 hover:bg-neutral-500'}"></button>
          `;
        }).join('');
      }
    }

    function slideFeedbacks(direction) {
      const maxIndex = getMaxFeedbackIndex();
      const newSlide = currentFeedbackSlide + direction;
      if (newSlide >= 0 && newSlide <= maxIndex) {
        currentFeedbackSlide = newSlide;
        if (window.sound && typeof sound.playClick === 'function') sound.playClick();
        updateFeedbacksSliderPosition();
      }
    }
    window.slideFeedbacks = slideFeedbacks;

    function goToFeedbackSlide(index) {
      const maxIndex = getMaxFeedbackIndex();
      currentFeedbackSlide = Math.max(0, Math.min(index, maxIndex));
      if (window.sound && typeof sound.playClick === 'function') sound.playClick();
      updateFeedbacksSliderPosition();
    }
    window.goToFeedbackSlide = goToFeedbackSlide;

    function loadLiveFeedbacks() {
      const track = document.getElementById('feedbacks-track');
      if (!track) return;

      const feedbacks = siteData.feedbacks;

      // Sem avaliações, a secção e as ligações para ela ficam escondidas
      const empty = feedbacks.length === 0;
      document.querySelectorAll('#feedbacks, a[href="#feedbacks"]').forEach(el => el.classList.toggle('hidden', empty));
      const average = document.getElementById('feedback-average');
      if (average && !empty) {
        const sum = feedbacks.reduce((total, f) => total + (Number(f.rating) || 5), 0);
        average.textContent = `${(sum / feedbacks.length).toFixed(1)} / 5.0`;
      }

      feedbacksData = feedbacks;

      track.innerHTML = feedbacks.map((fb, index) => {
        const staggerClass = `stagger-${(index % 4) + 1}`;
        const starsHtml = Array.from({ length: 5 }, (_, i) => {
          return i < (fb.rating || 5)
            ? '<i class="fa-solid fa-star text-white text-xs"></i>'
            : '<i class="fa-regular fa-star text-neutral-600 text-xs"></i>';
        }).join('');

        const initials = (fb.author || 'Cliente')
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map(w => w[0].toUpperCase())
          .join('') || 'C';

        const safeAuthor = esc(fb.author || 'Cliente');
        const safeTag = esc(fb.tag || 'Cliente Habitual');
        const safeDate = esc(fb.date || 'Recente');
        const safeText = esc(fb.text || '');

        return `
        <div onmouseenter="sound.playClick()" class="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 reveal is-visible ${staggerClass} razor-sheen-card border border-neutral-800 bg-[#121212] hover:border-neutral-500 p-6 sm:p-7 rounded-sm shadow-xl flex flex-col justify-between group transition-all">
          <div>
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-1.5 text-white">
                ${starsHtml}
              </div>
              
            </div>

            <i class="fa-solid fa-quote-left text-neutral-500 text-2xl mb-3 block"></i>

            <p class="font-sans text-sm text-neutral-200 leading-relaxed italic mb-6">
              "${safeText}"
            </p>
          </div>

          <div class="pt-4 border-t border-neutral-800/80 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-700 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 shadow-inner">
                ${esc(initials)}
              </div>
              <div>
                <h4 class="font-title text-xl text-white uppercase tracking-wider leading-none">${safeAuthor}</h4>
                <span class="font-mono text-[10px] text-neutral-400 block mt-1 uppercase">${safeTag}</span>
              </div>
            </div>

            <span class="font-mono text-[9px] text-neutral-500 uppercase shrink-0 text-right">
              ${safeDate}
            </span>
          </div>
        </div>
        `;
      }).join('');

      // Pequeno timeout para garantir que os elementos no DOM calcularam as suas dimensões
      setTimeout(updateFeedbacksSliderPosition, 50);
    }

    // Touch / Swipe support para o slider de feedbacks
    const feedbackViewport = document.getElementById('feedbacks-slider-viewport');
    if (feedbackViewport) {
      let touchStartX = 0;
      let touchEndX = 0;

      feedbackViewport.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      feedbackViewport.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 40) {
          if (diff > 0) {
            slideFeedbacks(1);
          } else {
            slideFeedbacks(-1);
          }
        }
      }, { passive: true });
    }

    window.addEventListener('resize', () => {
      updateFeedbacksSliderPosition();
    });

    /* ========================================================
       SLIDER HORIZONTAL DE SERVIÇOS & PREÇÁRIO DINÂMICO
       (Sincronizado em tempo real com o Dashboard)
       ======================================================== */
    let liveServicesData = [];
    const servicesSlider = document.getElementById('services-slider');
    const servicesPrevBtn = document.getElementById('services-prev');
    const servicesNextBtn = document.getElementById('services-next');
    const servicesCounter = document.getElementById('services-slider-counter');

    function getServiceCardStep() {
      if (!servicesSlider) return 320;
      const firstCard = servicesSlider.querySelector('.service-card-slide');
      if (!firstCard) return servicesSlider.clientWidth;
      const gap = 20; // 5 * 4px = 20px
      return firstCard.offsetWidth + gap;
    }

    function slideServices(direction) {
      if (!servicesSlider) return;
      try { if (window.sound) sound.playClick(); } catch (e) {}
      const step = getServiceCardStep();
      servicesSlider.scrollBy({ left: direction * step, behavior: 'smooth' });
    }

    function goToServiceSlide(index) {
      if (!servicesSlider) return;
      try { if (window.sound) sound.playClick(); } catch (e) {}
      const step = getServiceCardStep();
      servicesSlider.scrollTo({ left: index * step, behavior: 'smooth' });
    }

    function updateServicesSliderState() {
      if (!servicesSlider) return;
      const totalCards = liveServicesData.length;
      const step = getServiceCardStep();
      const scrollLeft = servicesSlider.scrollLeft;
      const maxScroll = servicesSlider.scrollWidth - servicesSlider.clientWidth;

      let activeIndex = Math.round(scrollLeft / (step || 1));
      if (activeIndex < 0) activeIndex = 0;
      if (activeIndex >= totalCards) activeIndex = totalCards - 1;

      if (servicesCounter) {
        servicesCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(totalCards).padStart(2, '0')}`;
      }

      if (servicesPrevBtn) {
        servicesPrevBtn.disabled = scrollLeft <= 6;
      }
      if (servicesNextBtn) {
        servicesNextBtn.disabled = scrollLeft >= maxScroll - 6;
      }

      const dots = document.querySelectorAll('.services-slider-dot');
      if (dots && dots.length) {
        dots.forEach((dot, idx) => {
          if (idx === activeIndex) {
            dot.classList.add('bg-white', 'w-6');
            dot.classList.remove('bg-neutral-800', 'w-2');
          } else {
            dot.classList.remove('bg-white', 'w-6');
            dot.classList.add('bg-neutral-800', 'w-2');
          }
        });
      }
    }

    function loadLiveServices() {
      const slider = document.getElementById('services-slider');
      const dotsContainer = document.getElementById('services-dots-container');
      if (!slider) return;

      const services = siteData.services;

      liveServicesData = services;

      slider.innerHTML = services.map((service, index) => {
        const isHighlighted = Boolean(service.highlighted);
        const safeName = esc(service.name || 'Serviço');
        const safeNumberTag = esc(service.numberTag || `#0${index + 1}`);
        const safeBadge = esc(service.badge || '');
        const safeDesc = esc(service.description || '');
        const safeNote = esc(service.note || '');
        const safePrice = Number(service.price) || 0;
        const safeBookingUrl = esc(safeUrl(service.bookingUrl, 'https://buk.pt/barbearia-clandestina'));
        const safeBookingText = service.bookingText ? esc(service.bookingText) : `MARCAR ${safeName}`;
        const soundAction = service.steam ? 'sound.playWaterSpray()' : '';

        if (isHighlighted) {
          return `
                    <div onmouseenter="${soundAction}" class="service-card-slide w-[85vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] xl:w-[calc(25%-15px)] shrink-0 snap-start razor-sheen-card border-2 border-white bg-[#141414] p-7 flex flex-col justify-between transition-all relative group cursor-pointer shadow-xl shadow-black/80 rounded-sm">
            <div>
              <div class="font-mono text-xs text-neutral-400 mb-4 flex items-center justify-between">
                <span class="font-bold text-white">${safeNumberTag}</span>
                <span class="text-[9px] font-mono text-neutral-400 group-hover:text-white transition-colors uppercase tracking-wider">${safeBadge}</span>
              </div>
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white text-black font-mono text-[9px] font-bold uppercase tracking-widest rounded-sm mb-3">
                <span>★ MAIS PEDIDO</span>
              </div>
              <h3 class="font-title text-3xl text-white uppercase mb-3">${safeName}</h3>
              <p class="text-xs text-neutral-300 leading-relaxed mb-6 font-sans">
                ${safeDesc}
              </p>
            </div>
            <div>
              <div class="font-title text-4xl text-white mb-5 border-t border-neutral-800 pt-4 flex items-baseline gap-2">
                <span class="text-white">${safePrice} €</span>
                ${safeNote ? `<span class="text-xs font-mono text-neutral-400 font-bold">${safeNote}</span>` : ''}
              </div>
              <a href="${safeBookingUrl}" target="_blank" rel="noopener noreferrer" onclick="if(window.sound) { ${soundAction} }" class="interactive-el w-full py-3.5 bg-white hover:bg-neutral-200 text-black font-title text-base uppercase tracking-wider transition-all shadow-md active:scale-95 rounded-sm flex items-center justify-center font-bold">
                ${safeBookingText}
              </a>
            </div>
          </div>
          `;
        }

        return `
                <div onmouseenter="${soundAction}" class="service-card-slide w-[85vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] xl:w-[calc(25%-15px)] shrink-0 snap-start razor-sheen-card border border-neutral-800 border-t-2 border-t-white bg-[#121212] hover:bg-[#161616] hover:border-neutral-600 p-7 flex flex-col justify-between transition-all group cursor-pointer shadow-lg rounded-sm">
          <div>
            <div class="font-mono text-xs text-neutral-400 mb-5 flex items-center justify-between">
              <span class="font-bold text-white">${safeNumberTag}</span>
              <span class="text-[9px] font-mono text-neutral-500 group-hover:text-neutral-300 transition-colors uppercase tracking-wider">${safeBadge}</span>
            </div>
            <h3 class="font-title text-3xl text-white uppercase mb-3">${safeName}</h3>
            <p class="text-xs text-neutral-400 leading-relaxed mb-6 font-sans">
              ${safeDesc}
            </p>
          </div>
          <div>
            <div class="font-title text-4xl text-white mb-5 border-t border-neutral-800 pt-4 flex items-baseline gap-2">
              <span>${safePrice} €</span>
              ${safeNote ? `<span class="text-xs font-mono text-neutral-500 font-normal">${safeNote}</span>` : ''}
            </div>
            <a href="${safeBookingUrl}" target="_blank" rel="noopener noreferrer" onclick="if(window.sound) { ${soundAction} }" class="interactive-el w-full py-3 bg-neutral-800 hover:bg-white text-white hover:text-black font-title text-base uppercase tracking-wider transition-colors rounded-sm flex items-center justify-center font-bold">
              ${safeBookingText}
            </a>
          </div>
        </div>
        `;
      }).join('');

      // Render Dots
      if (dotsContainer) {
        dotsContainer.innerHTML = Array.from({ length: services.length }, (_, i) => {
          return `<button onclick="goToServiceSlide(${i})" class="services-slider-dot h-1.5 rounded-full transition-all duration-300 ${i === 0 ? 'bg-white w-6' : 'bg-neutral-800 w-2'}" aria-label="Serviço ${i + 1}"></button>`;
        }).join('');
      }

      setTimeout(updateServicesSliderState, 60);
    }

    if (servicesSlider) {
      servicesSlider.addEventListener('scroll', updateServicesSliderState, { passive: true });
      window.addEventListener('resize', updateServicesSliderState);

      // Suporte para arrasto suave com o rato
      let isDragging = false;
      let dragStartX = 0;
      let dragScrollLeft = 0;

      servicesSlider.addEventListener('mousedown', (e) => {
        isDragging = true;
        dragStartX = e.pageX - servicesSlider.offsetLeft;
        dragScrollLeft = servicesSlider.scrollLeft;
      });

      window.addEventListener('mouseup', () => {
        isDragging = false;
      });

      servicesSlider.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - servicesSlider.offsetLeft;
        const walk = (x - dragStartX) * 1.4;
        servicesSlider.scrollLeft = dragScrollLeft - walk;
      });
    }

    // Exposição global de funções do slider
    window.slideServices = slideServices;
    window.goToServiceSlide = goToServiceSlide;

    /* ========================================================
       PLATAFORMA OFICIAL DE RESERVAS ONLINE (BUK.PT)
       ======================================================== */
    const BUK_URL = 'https://buk.pt/barbearia-clandestina';

    function openBookingPlatform(service = 'Geral', barber = '') {
      // Som correspondente ao serviço selecionado
      if (window.sound) {
        if (service && service.includes('Barba') && service.includes('Corte')) {
          sound.playWaterSpray();
          setTimeout(() => sound.playRazorStrop(), 320);
        } else if (service && (service.includes('Barboterapia') || service.includes('rosto') || service.includes('Tratamento'))) {
          sound.playWaterSpray();
        } else if (service && service.includes('Barba')) {
          sound.playRazorStrop();
        } else if (service && (service.includes('Corte') || service.includes('sénior'))) {
          sound.playHairCutClipper(1.2);
        } else {
          sound.playScissors();
        }
      }
      window.open(BUK_URL, '_blank', 'noopener,noreferrer');
    }

    // Compatibilidade reversa: redireciona diretamente para a plataforma Buk.pt
    function openBookingModal(service = 'Geral', barber = '') {
      openBookingPlatform(service, barber);
    }

    function closeBookingModal() {
      const modal = document.getElementById('booking-modal');
      if (modal) {
        if (window.sound) sound.playClick();
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    }

    window.BUK_URL = BUK_URL;
    window.openBookingPlatform = openBookingPlatform;
    window.openBookingModal = openBookingModal;
    window.closeBookingModal = closeBookingModal;

    /* ========================================================
       FEEDBACK VISUAL TÁTIL DO ÁUDIO (EQUALIZADOR & LÂMINA)
       ======================================================== */
    const audioStatusEl = document.getElementById('barber-audio-status');
    const scrollRazorIndicator = document.getElementById('scroll-razor-indicator');
    const topScrollFill = document.getElementById('top-scroll-fill');
    let eqTimer = null;

    function pulseAudioFeedback() {
      if (audioStatusEl) {
        audioStatusEl.classList.add('eq-active');
        clearTimeout(eqTimer);
        eqTimer = setTimeout(() => {
          audioStatusEl.classList.remove('eq-active');
        }, 300);
      }
      if (scrollRazorIndicator) {
        scrollRazorIndicator.classList.add('shaving');
        setTimeout(() => {
          scrollRazorIndicator.classList.remove('shaving');
        }, 160);
      }
    }

    /* ========================================================
       SCROLL CONTROLLER: SOM DE NAVALHA & PROFUNDIDADE
       ======================================================== */
    let lastScrollY = window.scrollY;
    let scrollDistanceAcc = 0;
    let lastScrapeTime = 0;
    const SCRAPE_DISTANCE_THRESHOLD = 150; // pixels de deslocamento por raspada de navalha
    const SCRAPE_MIN_INTERVAL = 130;       // ms de intervalo mínimo entre cortes

    // Secções e marcadores
    const sectionIds = ['home', 'quemsomos', 'equipa', 'servicos', 'cartao', 'galeria', 'feedbacks', 'contacto'];
    const milestones = document.querySelectorAll('.scroll-milestone');
    let currentActiveSection = 'home';
    const visitedSections = new Set(['home']);

    // Elementos de parallax e régua lateral
    const parallaxBgs = document.querySelectorAll('.parallax-bg');
    const barberScrollTrack = document.getElementById('barber-scroll-track');

    function updateScrollTrackVisibility(currentY) {
      if (!barberScrollTrack) return;
      if (currentY > 160) {
        barberScrollTrack.classList.remove('opacity-0', 'translate-x-4', 'pointer-events-none');
        barberScrollTrack.classList.add('opacity-100', 'translate-x-0', 'pointer-events-auto');
      } else {
        barberScrollTrack.classList.add('opacity-0', 'translate-x-4', 'pointer-events-none');
        barberScrollTrack.classList.remove('opacity-100', 'translate-x-0', 'pointer-events-auto');
      }
    }
    updateScrollTrackVisibility(window.scrollY);

    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;

      updateScrollTrackVisibility(currentY);

      // 1. Barra de progresso superior Barber Pole
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = maxScroll > 0 ? (currentY / maxScroll) * 100 : 0;
      if (topScrollFill) {
        topScrollFill.style.width = `${scrollPercent}%`;
      }

      // 2. Indicador de Lâmina de Navalha no trilho lateral
      if (scrollRazorIndicator) {
        const topPos = Math.min(94, Math.max(6, 6 + (scrollPercent * 0.88)));
        scrollRazorIndicator.style.top = `${topPos}%`;
      }

      // 3. Som de Navalha a passar na cabeça ao dar Scroll
      scrollDistanceAcc += delta;
      const now = performance.now();

      if (scrollDistanceAcc >= SCRAPE_DISTANCE_THRESHOLD && (now - lastScrapeTime) >= SCRAPE_MIN_INTERVAL) {
        scrollDistanceAcc = 0;
        lastScrapeTime = now;

        const speedIntensity = Math.min(1.8, Math.max(0.7, delta / 55));
        try {
          sound.playRazorScrape(speedIntensity);
          pulseAudioFeedback();
        } catch(e) {}
      }

      // 4. Parallax suave nos elementos decorativos de fundo
      parallaxBgs.forEach(el => {
        const speed = -0.06;
        el.style.transform = `translateY(${currentY * speed}px)`;
      });

      // 5. Atualização da secção ativa na régua lateral
      const scrollCheck = currentY + window.innerHeight * 0.38;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollCheck >= top && scrollCheck < top + height) {
            if (currentActiveSection !== id) {
              currentActiveSection = id;
              
              // Atualiza indicador da secção na régua lateral
              milestones.forEach(m => {
                const dot = m.querySelector('.milestone-dot');
                if (m.getAttribute('data-target') === id) {
                  if (dot) {
                    dot.classList.remove('bg-neutral-700');
                    dot.classList.add('bg-white', 'scale-125');
                  }
                } else {
                  if (dot) {
                    dot.classList.remove('bg-white', 'scale-125');
                    dot.classList.add('bg-neutral-700');
                  }
                }
              });

              // Registo das secções visitadas (sem disparos automáticos no scroll)
              if (!visitedSections.has(id)) {
                visitedSections.add(id);
              }
            }
            break;
          }
        }
      }
    }, { passive: true });

    /* ========================================================
       OBSERVER: DIVISÓRIAS DE NAVALHA & REVEALS CINEMATOGRÁFICOS
       ======================================================== */
    const reveals = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(r => revealObserver.observe(r));



    /* ========================================================
       DRAWER DE NAVEGAÇÃO MOBILE (COM ANIMAÇÃO & BACKDROP)
       ======================================================== */
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileBackdrop = document.getElementById('mobile-menu-backdrop');
    let isMobileMenuOpen = false;

    function openMobileMenu() {
      if (!mobileMenu) return;
      isMobileMenuOpen = true;
      mobileMenu.classList.remove('hidden');
      if (mobileBackdrop) mobileBackdrop.classList.remove('hidden');
      
      requestAnimationFrame(() => {
        mobileMenu.classList.remove('-translate-y-2', 'opacity-0');
        mobileMenu.classList.add('translate-y-0', 'opacity-100');
        if (mobileBackdrop) {
          mobileBackdrop.classList.remove('opacity-0');
          mobileBackdrop.classList.add('opacity-100');
        }
      });
      if (mobileBtn) {
        mobileBtn.innerHTML = '<i class="fa-solid fa-xmark text-lg"></i>';
        mobileBtn.setAttribute('aria-expanded', 'true');
      }
      document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
      if (!mobileMenu || !isMobileMenuOpen) return;
      isMobileMenuOpen = false;
      mobileMenu.classList.add('-translate-y-2', 'opacity-0');
      mobileMenu.classList.remove('translate-y-0', 'opacity-100');
      if (mobileBackdrop) {
        mobileBackdrop.classList.add('opacity-0');
        mobileBackdrop.classList.remove('opacity-100');
      }
      setTimeout(() => {
        if (!isMobileMenuOpen) {
          mobileMenu.classList.add('hidden');
          if (mobileBackdrop) mobileBackdrop.classList.add('hidden');
        }
      }, 200);
      if (mobileBtn) {
        mobileBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        mobileBtn.setAttribute('aria-expanded', 'false');
      }
      document.body.style.overflow = '';
    }

    function toggleMobileMenu() {
      try { sound.playClick(); } catch (e) {}
      if (isMobileMenuOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    }

    if (mobileBtn) {
      mobileBtn.addEventListener('click', toggleMobileMenu);
    }
    if (mobileBackdrop) {
      mobileBackdrop.addEventListener('click', closeMobileMenu);
    }
    document.querySelectorAll('.mobile-item').forEach(item => {
      item.addEventListener('click', closeMobileMenu);
    });

    window.closeMobileMenu = closeMobileMenu;
    window.toggleMobileMenu = toggleMobileMenu;

    // Tecla ESC para fechar
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeBookingModal();
        closePhoto();
        closeMobileMenu();
      }
    });

    /* ========================================================
       CARREGAR OS DADOS DA BASE DE DADOS
       Se a base de dados não responder, mostra a cópia em assets/data/site-data.json
       ======================================================== */
    (async function loadSiteData() {
      // Apaga o que versões anteriores guardaram no navegador do visitante
      try {
        Object.keys(localStorage).filter(k => k.startsWith('clandestina_')).forEach(k => localStorage.removeItem(k));
      } catch (e) {}

      const cfg = window.CLANDESTINA_CLOUD || {};
      const url = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
      const key = (cfg.supabaseAnonKey || '').trim();
      const localDataRequest = fetch('assets/data/site-data.json')
        .then(res => res.ok ? res.json() : null)
        .catch(() => null);
      let cloudDataRequest = Promise.resolve(null);

      if (url && key) {
        cloudDataRequest = fetch(`${url}/rest/v1/site_items?select=collection,data&order=position.asc`, {
          headers: { apikey: key },
          cache: 'no-store',
          signal: AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined
        })
          .then(async res => {
            if (!res.ok) return null;
            const rows = await res.json();
            if (!rows.length) return null;
            const data = {};
            rows.forEach(r => (data[r.collection] = data[r.collection] || []).push(r.data));
            return data;
          })
          .catch(() => null);
      }

      const localData = await localDataRequest;
      if (localData) applySiteData(localData);

      const cloudData = await cloudDataRequest;
      if (cloudData) applySiteData(cloudData);
    })();

    function applySiteData(data) {
      Object.keys(siteData).forEach(k => { siteData[k] = data[k] || []; });
      loadLiveBarbers();
      loadLiveGalleryPhotos();
      loadLiveFeedbacks();
      loadLiveServices();
    }
