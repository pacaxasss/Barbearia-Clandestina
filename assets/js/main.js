/*
     * MOTOR ACÚSTICO DA BARBEARIA CLANDESTINA (100% Web Audio API Nativo)
     * Sons implementados com síntese física de áudio:
     * 1. Clipper (Máquina de cortar cabelo com motor magnético contínuo e interruptor clack)
     * 2. Shaver (Micro-lâminas elétricas de corte rente)
     * 3. Tesoura de barbeiro (duplo corte estaladiço)
     * 4. Navalha no couro (strop metálico)
     * 5. Borrifador / Spray de água
     * 6. Switch mecânico analógico
     */

    /*
     * REAL BARBER ACOUSTICS (100% Web Audio API Nativo)
     * Modelagem acústica e física de ferramentas reais de barbearia:
     * - Clipper Wahl/Andis: motor magnético 120Hz/240Hz com atrito granular de cabelo cortado
     * - Foil Shaver: cabeça rotativa rápida de alta frequência com corte cerrado de barba
     * - Tesouras de barbeiro: duplo corte seco de lâmina japonesa convexa de aço temperado
     * - Navalha clássica: deslizamento dinâmico em assentador de couro bovino
     * - Borrifador profissional: gatilho de mola e névoa atomizada fina
     * - Carimbo oficial de fidelidade: impacto encorpado de borracha/madeira em papel
     * - Câmara 35mm: obturador mecânico com cortina e espelho reflex
     */
    class BarberAudioEngine {
      constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.activeNodes = [];

        // Fontes de som reais (gravações de barbearia genuínas)
        this.soundSources = {
          scissors: 'assets/sounds/real_scissors.wav',
          scissorsSnip: 'assets/sounds/real_scissors_snip.wav',
          clipper: 'assets/sounds/real_clipper_binaural.wav',
          shaver: 'assets/sounds/clipper.mp3',
          razor: 'assets/sounds/real_razor.wav',
          spray: 'assets/sounds/real_spray.wav'
        };

        // Pool de 3 instâncias pré-carregadas por som (permite sobreposição e resposta com 0ms de latência)
        this.pools = {};
        for (const [key, path] of Object.entries(this.soundSources)) {
          this.pools[key] = {
            index: 0,
            instances: [
              new Audio(path),
              new Audio(path),
              new Audio(path)
            ]
          };
          this.pools[key].instances.forEach(a => {
            a.preload = 'auto';
            try { a.load(); } catch (e) {}
          });
        }
      }

      init() {
        if (!this.ctx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (AudioContext) {
            this.ctx = new AudioContext();
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.unlockAll();
      }

      unlockAll() {
        for (const pool of Object.values(this.pools)) {
          pool.instances.forEach(a => {
            try { a.load(); } catch (e) {}
          });
        }
      }

      setMute(mute) {
        this.isMuted = false;
      }

      stopAll() {
        for (const pool of Object.values(this.pools)) {
          pool.instances.forEach(a => {
            try {
              a.pause();
              a.currentTime = 0;
            } catch (e) {}
          });
        }
        this.activeNodes.forEach(node => {
          try {
            if (node.stop) node.stop();
            if (node.disconnect) node.disconnect();
          } catch (e) {}
        });
        this.activeNodes = [];
      }

      // Reproduz uma gravação real do pool de áudio com zero latência
      playReal(key, volume = 1.0, maxDuration = null) {
        if (this.isMuted) return;
        const pool = this.pools[key];
        if (!pool) return;
        try {
          const a = pool.instances[pool.index];
          pool.index = (pool.index + 1) % pool.instances.length;
          a.pause();
          a.currentTime = 0;
          a.volume = Math.min(1, Math.max(0, volume));
          const p = a.play();
          if (p !== undefined) {
            p.catch(() => {});
          }
          if (maxDuration) {
            setTimeout(() => {
              try {
                a.pause();
                a.currentTime = 0;
              } catch (e) {}
            }, maxDuration * 1000);
          }
        } catch (e) {}
      }

      /* ========================================================
         INSTRUMENTOS DE BARBEARIA: 100% GRAVAÇÕES ACÚSTICAS REAIS
         ======================================================== */

      /* 1. TESOURA REAL: Corte seco e nítido de cabelo com lâmina de aço */
      playRealScissors() {
        this.playReal('scissors', 1.0);
      }

      /* 2. TESOURA RÁPIDA: Snip individual */
      playScissorsSnip() {
        this.playReal('scissorsSnip', 1.0);
      }

      /* 3. MÁQUINA DE CORTAR CABELO REAL (CLIPPER BINAURAL) */
      playHairCutClipper(duration = 1.4) {
        this.playReal('clipper', 1.0, duration);
      }

      /* 4. MÁQUINA SHAVER REAL (MOTOR ROTATIVO DE ACABAMENTO) */
      playFoilShaver(duration = 1.3) {
        this.playReal('shaver', 0.95, duration);
      }

      /* 5. NAVALHA CLÁSSICA REAL NO ASSENTADOR DE COURO */
      playRazorStrop() {
        this.playReal('razor', 1.0);
      }

      /* 6. BORRIFADOR DE BARBEIRO REAL (NÉVOA ATOMIZADA) */
      playWaterSpray() {
        this.playReal('spray', 1.0);
      }

      /* 7. NAVALHA NA PELE / CABEÇA AO DAR SCROLL (SÍNTESE FÍSICA + AMOSTRAGEM REAL) */
      playRazorScrape(intensity = 1.0) {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const duration = 0.09 + Math.random() * 0.08; // 90ms a 170ms - raspada nítida de navalha

        // Síntese procedural de fricção da lâmina no cabelo/pele (frequência de queratina)
        const bufferSize = Math.max(256, Math.floor(this.ctx.sampleRate * duration));
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        let lastVal = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          const follicleSnap = (Math.random() > 0.93) ? (Math.random() * 2 - 1) * 2.2 : 0;
          lastVal = (white * 0.7 + follicleSnap * 0.3) - (lastVal * 0.25);
          data[i] = lastVal;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        // Filtro passa-banda sintonizado na ressonância do aço ao cortar cabelo
        const bpf = this.ctx.createBiquadFilter();
        bpf.type = 'bandpass';
        bpf.frequency.setValueAtTime(3600 + Math.random() * 700, now);
        bpf.Q.setValueAtTime(3.4, now);

        // Filtro passa-alto para brilho e textura crocante
        const hpf = this.ctx.createBiquadFilter();
        hpf.type = 'highpass';
        hpf.frequency.setValueAtTime(2000, now);

        const gain = this.ctx.createGain();
        const baseVol = Math.min(0.24, 0.12 * intensity);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(baseVol, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(bpf);
        bpf.connect(hpf);
        hpf.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + duration + 0.02);

        // Micro-amostragem do som gravado real de navalha
        if (Math.random() > 0.4) {
          try {
            const pool = this.pools['razor'];
            if (pool) {
              const inst = pool.instances[pool.index];
              pool.index = (pool.index + 1) % pool.instances.length;
              inst.currentTime = Math.random() * 0.35;
              inst.playbackRate = 0.94 + Math.random() * 0.22;
              inst.volume = Math.min(0.24, 0.13 * intensity);
              const p = inst.play();
              if (p) p.catch(() => {});
              setTimeout(() => {
                try { inst.pause(); } catch(e) {}
              }, 170);
            }
          } catch(e) {}
        }
      }

      /* ========================================================
         MICRO-INTERAÇÕES MECÂNICAS DA INTERFACE
         ======================================================== */

      /* Clique mecânico */
      playSwitch() {
        this.playClick();
      }

      /* Clique tátil subtil */
      playClick() {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2600, now);
        osc.frequency.exponentialRampToValueAtTime(650, now + 0.016);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.025);
      }

      /* Tique de câmara */
      playCameraShutter() {
        this.playClick();
      }

      /* Carimbo mecânico da Caderneta de Fidelidade */
      playHeavyStamp() {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const lowOsc = this.ctx.createOscillator();
        lowOsc.type = 'sine';
        lowOsc.frequency.setValueAtTime(165, now);
        lowOsc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
        const lowGain = this.ctx.createGain();
        lowGain.gain.setValueAtTime(0.55, now);
        lowGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        lowOsc.connect(lowGain);
        lowGain.connect(this.ctx.destination);
        lowOsc.start(now);
        lowOsc.stop(now + 0.15);
      }

      /* Impacto profundo na consolidação do Logótipo Oficial */
      playImpact() {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const sub = this.ctx.createOscillator();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(115, now);
        sub.frequency.exponentialRampToValueAtTime(30, now + 0.35);
        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.65, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        sub.connect(subGain);
        subGain.connect(this.ctx.destination);
        sub.start(now);
        sub.stop(now + 0.42);
      }

      /* Retrocompatibilidade */
      startClipper() { this.playHairCutClipper(1.4); }
      stopClipper() { this.playSwitch(); }
      startShaver() { this.playFoilShaver(1.3); }
      stopShaver() { this.playSwitch(); }
      playScissors() { this.playRealScissors(); }
      playRazor() { this.playRazorStrop(); }
      playSpray() { this.playWaterSpray(); }
      playStamp() { this.playHeavyStamp(); }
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

    function runPreloader() {
      if (isLoaderFinished) return;
      if (loaderInterval) clearInterval(loaderInterval);

      // Reset dos elementos visuais
      if (assemblyStage) assemblyStage.classList.remove('intro-exit-zoom');
      if (assemblyShockwave) assemblyShockwave.classList.remove('fire');
      [partScissors, partClipper, partRazor, partCrest].forEach(p => {
        if (p) p.classList.remove('assembled', 'dissolved');
      });
      if (partFinalLogo) partFinalLogo.classList.remove('merged');

      updatePreloaderProgress(0, 'A PREPARAR AMBIENTE...');

      const totalDuration = 1500; // Montagem rápida e dinâmica (1.5 segundos)
      const stepInterval = 25;
      const totalSteps = totalDuration / stepInterval;
      let currentStep = 0;

      loaderInterval = setInterval(() => {
        currentStep++;
        const progress = Math.min(100, (currentStep / totalSteps) * 100);

        // 1. A Tesoura de Precisão (15% - aprox. 225ms)
        if (progress >= 15 && partScissors && !partScissors.classList.contains('assembled')) {
          partScissors.classList.add('assembled');
          updatePreloaderProgress(progress, '[ 01 / 04: A TESOURA DE PRECISÃO ]');
          try { sound.playRealScissors(); } catch (e) {}
        }
        // 2. A Máquina de Corte / Clipper (38% - aprox. 570ms)
        if (progress >= 38 && partClipper && !partClipper.classList.contains('assembled')) {
          partClipper.classList.add('assembled');
          updatePreloaderProgress(progress, '[ 02 / 04: A MÁQUINA DE CORTE ]');
          try { sound.playHairCutClipper(0.8); } catch (e) {}
        }
        // 3. A Navalha Clássica (62% - aprox. 930ms)
        if (progress >= 62 && partRazor && !partRazor.classList.contains('assembled')) {
          partRazor.classList.add('assembled');
          updatePreloaderProgress(progress, '[ 03 / 04: A NAVALHA CLÁSSICA ]');
          try { sound.playRazorStrop(); } catch (e) {}
        }
        // 4. O Brasão & Estrelas de Lealdade (82% - aprox. 1230ms)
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

      // O logotipo final permanece visível por 2 segundos para nítida apreciação
      setTimeout(() => {
        if (introGate) {
          introGate.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
          introGate.style.opacity = '0';
          introGate.style.pointerEvents = 'none';
          setTimeout(() => {
            introGate.style.display = 'none';
          }, 850);
        }
      }, 2000);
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
            introGate.style.display = 'none';
          }, 400);
        }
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
      runPreloader();
    }

    // Iniciar automaticamente no carregamento da página
    window.addEventListener('load', () => {
      runPreloader();
    });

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
        if (heroVideo.paused) {
          const playPromise = heroVideo.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {});
          }
        }
      };

      tryPlayHeroVideo();
      window.addEventListener('load', tryPlayHeroVideo, { once: true });
      window.addEventListener('touchstart', tryPlayHeroVideo, { once: true, passive: true });
      window.addEventListener('click', tryPlayHeroVideo, { once: true, passive: true });

      if ('IntersectionObserver' in window) {
        const heroSection = document.getElementById('home');
        if (heroSection) {
          const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                tryPlayHeroVideo();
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
      sound.init();
      sound.unlockAll();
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

    // Hover sounds em botões e links
    document.querySelectorAll('.interactive-el, a, button').forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (cursorRing) cursorRing.classList.add('hovering');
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
       SINCRONIZAÇÃO EM TEMPO REAL DA EQUIPA DE BARBEIROS (DO DASHBOARD)
       ======================================================== */
    function resolvePhotoSrc(src) {
      if (!src) return '';
      if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('assets/')) {
        return src;
      }
      return 'assets/images/' + src;
    }

    const DEFAULT_FACTORY_BARBERS = [
      {
        id: 'barber-1',
        chair: 'CADEIRA 01',
        name: 'EDUARDO',
        badge: 'Eduardo',
        photo: 'assets/images/eduardo.jpeg',
        photoPosition: 'object-[50%_32%]',
        specialty: 'Especialista em Degradê & Fade Cirúrgico',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        icon: 'fa-scissors',
        borderTopColor: 'border-t-white'
      },
      {
        id: 'barber-2',
        chair: 'CADEIRA 02',
        name: 'FÁBIO',
        badge: 'Fábio',
        photo: 'assets/images/fabio.jpeg',
        photoPosition: 'object-[50%_28%]',
        specialty: 'Mestre em Barboterapia & Toalha Quente',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        icon: 'fa-bolt',
        borderTopColor: 'border-t-neutral-400'
      },
      {
        id: 'barber-3',
        chair: 'CADEIRA 03',
        name: 'PEDRO',
        badge: 'Pedro',
        photo: 'assets/images/pedro.jpeg',
        photoPosition: 'object-[50%_36%]',
        specialty: 'Cortes Modernos, Texturização & Tesoura',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        icon: 'fa-fire',
        borderTopColor: 'border-t-neutral-400'
      }
    ];

    const DEFAULT_BARBER_POSITIONS = {
      'barber-1': 'object-[50%_32%]',
      'barber-2': 'object-[50%_28%]',
      'barber-3': 'object-[50%_36%]'
    };

    function loadLiveBarbers() {
      const container = document.getElementById('barbers-grid');
      const chairsCountBadge = document.getElementById('equipa-cadeiras-count');
      if (!container) return;

      let barbers = DEFAULT_FACTORY_BARBERS;
      try {
        const stored = localStorage.getItem('clandestina_barbers_team');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            barbers = parsed;
          }
        }
      } catch (e) {}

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
        const safePhoto = resolvePhotoSrc(barber.photo || 'assets/images/eduardo.jpeg');
        const safePhotoPos = barber.photoPosition || DEFAULT_BARBER_POSITIONS[barber.id] || 'object-[50%_25%]';
        const safeName = (barber.name || 'Barbeiro').replace(/"/g, '&quot;');
        const safeChair = (barber.chair || `CADEIRA ${String(index + 1).padStart(2, '0')}`).replace(/"/g, '&quot;');
        const safeBadge = (barber.badge || barber.name || '').replace(/"/g, '&quot;');
        const safeSpecialty = (barber.specialty || 'Profissional da Cadeira & Navalha').replace(/"/g, '&quot;');
        const safeBooking = (barber.bookingUrl || 'https://buk.pt/barbearia-clandestina').replace(/"/g, '&quot;');

        return `
        <div onmouseenter="if(window.sound) sound.playRazorStrop()" class="reveal is-visible ${staggerClass} razor-sheen-card border border-neutral-800 border-t-2 ${borderTop} bg-[#121212] hover:border-neutral-500 rounded-sm p-4 sm:p-5 flex flex-col justify-between transition-all group shadow-xl">
          <div>
            <!-- Header do Card -->
            <div class="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-neutral-400 border-b border-neutral-800/80 pb-2.5 mb-3.5">
              <span class="flex items-center gap-1.5 text-white font-bold">
                <span class="w-1.5 h-1.5 rounded-full bg-white"></span> ${safeChair}
              </span>
              <span class="px-2 py-0.5 bg-neutral-900 border border-neutral-700 text-white rounded-sm font-bold">${safeBadge}</span>
            </div>

            <!-- Imagem do Barbeiro com Enquadramento Focado no Rosto/Tronco -->
            <div class="aspect-[4/3] lg:aspect-[6/5] lg:max-h-[255px] xl:max-h-[285px] overflow-hidden bg-black mb-4 relative rounded-sm border border-neutral-800">
              <img src="${safePhoto}" alt="Barbeiro ${safeName} na Barbearia Clandestina" class="w-full h-full object-cover ${safePhotoPos} grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500">
              <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 pointer-events-none"></div>
              <div class="absolute bottom-2.5 left-2.5 right-2.5 font-mono text-[9px] text-white/90 uppercase tracking-widest flex items-center justify-between pointer-events-none">
                <span class="bg-black/80 px-2 py-0.5 border border-neutral-800 rounded-sm">ABRANTES</span>
                <span class="text-neutral-400">CLANDESTINA</span>
              </div>
            </div>

            <!-- Identidade & Especialidade -->
            <div class="mb-4">
              <h3 class="font-title text-2xl sm:text-3xl text-white tracking-wide uppercase leading-tight mb-1 group-hover:text-neutral-200 transition-colors">
                ${safeName}
              </h3>
              <p class="font-sans text-xs text-neutral-400 leading-relaxed line-clamp-2">
                ${safeSpecialty}
              </p>
            </div>

            <!-- Mini Separador Estético -->
            <div class="w-full h-[1px] bg-neutral-800/80 mb-4 relative overflow-hidden">
              <div class="mini-barber-pole" aria-hidden="true"></div>
            </div>
          </div>

          <!-- Ação Direta de Marcação na Plataforma Buk.pt -->
          <a href="${safeBooking}" target="_blank" rel="noopener noreferrer" onclick="if(window.sound) sound.playHairCutClipper(1.2)" class="interactive-el w-full py-2.5 sm:py-3 bg-neutral-900 hover:bg-white text-neutral-300 hover:text-black font-title text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-neutral-800 hover:border-white rounded-sm shadow-sm active:scale-95">
            <span><strong class="font-black">MARCAR</strong> COM ${safeBadge}</span>
            <i class="fa-solid fa-scissors text-xs"></i>
          </a>
        </div>
        `;
      }).join('');
    }

    loadLiveBarbers();
    window.addEventListener('storage', (e) => {
      if (e.key === 'clandestina_barbers_team') {
        loadLiveBarbers();
      }
    });

    /* ========================================================
       SINCRONIZAÇÃO EM TEMPO REAL DA GALERIA (COM O DASHBOARD)
       - Ordenação com FIXADOS no topo absoluto
       - Limite inicial de 4 fotos com botão "VER MAIS"
       ======================================================== */
    const DEFAULT_FACTORY_PHOTOS = [
      {
        id: 'photo-default-1',
        src: 'assets/images/5_anos.jpg',
        title: '5 ANOS EM ABRANTES',
        caption: '5 Anos de Barbearia Clandestina em Abrantes',
        pinned: false
      },
      {
        id: 'photo-default-2',
        src: 'assets/images/arte_tesoura.jpg',
        title: 'ARTE NA TESOURA',
        caption: 'A Arte e o Detalhe da Tesoura de Barbeiro',
        pinned: false
      },
      {
        id: 'photo-default-3',
        src: 'assets/images/life_clandestina.jpg',
        title: 'O ESPAÇO REAL',
        caption: 'Ambiente da Barbearia Clandestina',
        pinned: false
      },
      {
        id: 'photo-default-4',
        src: 'assets/images/cartao_cliente.jpeg',
        title: 'CADERNETA & LEALDADE',
        caption: 'Cartão Cliente e Sistema de Lealdade',
        pinned: false
      }
    ];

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

      let photos = DEFAULT_FACTORY_PHOTOS;
      try {
        const stored = localStorage.getItem('clandestina_gallery_photos');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            photos = parsed;
          }
        }
      } catch (e) {}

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
        const safeTitle = (photo.title || `REGISTO #${num}`).replace(/"/g, '&quot;');
        const safeCaption = (photo.caption || photo.title || '').replace(/'/g, "\'").replace(/"/g, '&quot;');
        const safeSrc = resolvePhotoSrc(photo.src);
        const pinBadge = photo.pinned
          ? '<span class="px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-sm font-bold flex items-center gap-1 text-[9px] tracking-wider shrink-0 shadow-sm"><i class="fa-solid fa-thumbtack text-[9px]"></i> FIXADO</span>'
          : '';

        return `
        <div onmouseenter="sound.playClick()" class="reveal is-visible ${staggerClass} razor-sheen-card border border-neutral-800 bg-[#121212] hover:border-neutral-500 p-2.5 cursor-pointer group rounded-sm shadow-md transition-all relative" onclick="openPhoto('${safeSrc}', '${safeCaption}')">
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
    }

    loadLiveGalleryPhotos();
    window.addEventListener('storage', (e) => {
      if (e.key === 'clandestina_gallery_photos') {
        loadLiveGalleryPhotos();
      }
    });

    /* ========================================================
       SLIDER / CARROSSEL EM TEMPO REAL DOS FEEDBACKS (DO DASHBOARD)
       ======================================================== */
    const DEFAULT_FACTORY_FEEDBACKS = [
      {
        id: 'fb-1',
        author: 'Rui Ferreira',
        tag: 'Cliente Habitual • Corte & Barba',
        rating: 5,
        date: 'Há 2 semanas',
        text: 'A melhor barbearia de Abrantes sem qualquer margem de dúvida. O detalhe na navalha, a música e o ambiente fazem toda a diferença. Sais de lá sempre impecável.'
      },
      {
        id: 'fb-2',
        author: 'Gonçalo Mendes',
        tag: 'Corte Degradé • Fade',
        rating: 5,
        date: 'Há 1 mês',
        text: 'Cuidado sem pressas levado à risca. Não é daquelas barbearias que te despacham em 15 minutos; aqui há mestria, técnica e respeito pelo corte.'
      },
      {
        id: 'fb-3',
        author: 'Tiago Antunes',
        tag: 'Tratamento de Barba Completo',
        rating: 5,
        date: 'Há 2 meses',
        text: 'A toalha quente, o óleo e o alinhamento da barba na lâmina são de outro nível. O sistema da caderneta de fidelização é um bónus espetacular.'
      }
    ];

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

      let feedbacks = DEFAULT_FACTORY_FEEDBACKS;
      try {
        const stored = localStorage.getItem('clandestina_client_feedbacks');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            feedbacks = parsed;
          }
        }
      } catch (e) {}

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

        const safeAuthor = (fb.author || 'Cliente').replace(/"/g, '&quot;');
        const safeTag = (fb.tag || 'Cliente Habitual').replace(/"/g, '&quot;');
        const safeDate = (fb.date || 'Recente').replace(/"/g, '&quot;');
        const safeText = (fb.text || '').replace(/"/g, '&quot;');

        return `
        <div onmouseenter="sound.playClick()" class="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 reveal is-visible ${staggerClass} razor-sheen-card border border-neutral-800 bg-[#121212] hover:border-neutral-500 p-6 sm:p-7 rounded-sm shadow-xl flex flex-col justify-between group transition-all">
          <div>
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-1.5 text-white">
                ${starsHtml}
              </div>
              <span class="font-mono text-[10px] text-neutral-500 uppercase tracking-widest flex items-center gap-1">
                <i class="fa-solid fa-circle-check text-white text-[10px]"></i> VERIFICADO
              </span>
            </div>

            <i class="fa-solid fa-quote-left text-neutral-500 text-2xl mb-3 block"></i>

            <p class="font-sans text-sm text-neutral-200 leading-relaxed italic mb-6">
              "${safeText}"
            </p>
          </div>

          <div class="pt-4 border-t border-neutral-800/80 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-700 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 shadow-inner">
                ${initials}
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

    loadLiveFeedbacks();
    window.addEventListener('storage', (e) => {
      if (e.key === 'clandestina_client_feedbacks') {
        loadLiveFeedbacks();
      }
    });

    /* ========================================================
       SLIDER HORIZONTAL DE SERVIÇOS & PREÇÁRIO DINÂMICO
       (Sincronizado em tempo real com o Dashboard)
       ======================================================== */
    const DEFAULT_FACTORY_SERVICES = [
      {
        id: 'srv-1',
        order: 1,
        numberTag: '#01 • CORTE',
        badge: '[CLIPPER & TESOURA]',
        name: 'CORTE',
        price: 15,
        note: 'máquina & tesoura',
        description: 'Corte de cabelo à máquina ou tesoura. Fade, taper fade, low fade, high fade… ou simplesmente um clássico à tesoura.',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR CORTE',
        highlighted: false,
        sound: 'sound.playHairCutClipper(1.4)'
      },
      {
        id: 'srv-2',
        order: 2,
        numberTag: '#02 • DUPLO',
        badge: '[CORTE + BARBA]',
        name: 'CORTE + BARBA',
        price: 21,
        note: '',
        description: 'O combo clássico, corte completo acompanhado de aparar, desenhar ou desfazer a barba com toalha quente.',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR CORTE + BARBA',
        highlighted: false,
        sound: 'sound.playWaterSpray(); setTimeout(() => sound.playRazorStrop(), 300);'
      },
      {
        id: 'srv-3',
        order: 3,
        numberTag: '#03 • COMBO VIP',
        badge: '[OZONO & NAVALHA]',
        name: 'CORTE + BARBOTERAPIA',
        price: 23,
        note: 'experiência completa',
        description: 'Cuidado supremo. Corte de cabelo aliado à experiência da barboterapia, com toalha quente, vaporizador de ozono e bálsamos para um melhor cuidado do pêlo.',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR COMBO VIP',
        highlighted: true,
        sound: 'sound.playWaterSpray(); setTimeout(() => sound.playRazorStrop(), 300);'
      },
      {
        id: 'srv-4',
        order: 4,
        numberTag: '#04 • BARBA',
        badge: '[TOALHA QUENTE]',
        name: 'BARBA (C/ TOALHA QUENTE)',
        price: 8,
        note: 'ritual tradicional',
        description: 'Ritual tradicional com toalha quente aromática para relaxamento dos poros, desenho detalhado de linhas com lâmina afiada e bálsamo refrescante.',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR BARBA',
        highlighted: false,
        sound: 'sound.playRazorStrop()'
      },
      {
        id: 'srv-5',
        order: 5,
        numberTag: '#05 • SÉNIOR',
        badge: '[+60 ANOS]',
        name: 'CORTE DE CABELO SÉNIOR',
        price: 12,
        note: 'tarifa especial +60',
        description: 'Corte clássico tanto de máquina como de tesoura para os mais clientes senior (+60 anos).',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR SÉNIOR',
        highlighted: false,
        sound: 'sound.playRealScissors()'
      },
      {
        id: 'srv-6',
        order: 6,
        numberTag: '#06 • TERAPIA',
        badge: '[OZONO & BÁLSAMO]',
        name: 'BARBOTERAPIA',
        price: 11,
        note: 'vapor & ozono',
        description: 'Definição e desenho da barba, aliado a toalha quente, bálsamos, óleo e vaporizador de ozono.',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR BARBOTERAPIA',
        highlighted: false,
        sound: 'sound.playWaterSpray()'
      },
      {
        id: 'srv-7',
        order: 7,
        numberTag: '#07 • CUIDADO TOTAL',
        badge: '[CABELO + PELE]',
        name: 'CORTE + TRATAMENTO DE ROSTO',
        price: 34,
        note: 'cabelo & pele',
        description: 'Corte de cabelo aliado a tratamento de rosto, incluindo limpeza de pele, oxigenação da pele, máscara góji, creme hidratante…',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR TRATAMENTO TOTAL',
        highlighted: false,
        sound: 'sound.playWaterSpray(); sound.playHairCutClipper(1.2);'
      },
      {
        id: 'srv-8',
        order: 8,
        numberTag: '#08 • SKINCARE',
        badge: '[SPA MASCULINO]',
        name: 'TRATAMENTO DE ROSTO',
        price: 21,
        note: 'skincare masculino',
        description: 'Limpeza da pele feita através de esfoliação, oxigenação da pele, máscara góji e de vitaminas, creme hidratante e bálsamo.',
        bookingUrl: 'https://buk.pt/barbearia-clandestina',
        bookingText: 'MARCAR TRATAMENTO DE ROSTO',
        highlighted: false,
        sound: 'sound.playWaterSpray()'
      }
    ];

    let liveServicesData = DEFAULT_FACTORY_SERVICES;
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
      const totalCards = liveServicesData.length || 8;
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

      let services = DEFAULT_FACTORY_SERVICES;
      try {
        const stored = localStorage.getItem('clandestina_services_pricing');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            services = parsed;
          }
        }
      } catch (e) {}

      liveServicesData = services;

      slider.innerHTML = services.map((service, index) => {
        const isHighlighted = Boolean(service.highlighted);
        const safeName = (service.name || 'Serviço').replace(/"/g, '&quot;');
        const safeNumberTag = (service.numberTag || `#0${index + 1}`).replace(/"/g, '&quot;');
        const safeBadge = (service.badge || '').replace(/"/g, '&quot;');
        const safeDesc = (service.description || '').replace(/"/g, '&quot;');
        const safeNote = (service.note || '').replace(/"/g, '&quot;');
        const safePrice = Number(service.price) || 0;
        const safeBookingUrl = (service.bookingUrl || 'https://buk.pt/barbearia-clandestina').replace(/"/g, '&quot;');
        const safeBookingText = (service.bookingText || `MARCAR ${safeName}`).replace(/"/g, '&quot;');
        const soundAction = service.sound || 'sound.playClick()';

        if (isHighlighted) {
          return `
          <!-- Card Destaque: ${safeName} -->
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
        <!-- Card: ${safeName} -->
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

    // Inicializar e escutar alterações em tempo real do Dashboard
    loadLiveServices();
    window.addEventListener('storage', (e) => {
      if (e.key === 'clandestina_services_pricing') {
        loadLiveServices();
      }
    });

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

              // Disparo acústico temático único de transição de secção
              if (!visitedSections.has(id)) {
                visitedSections.add(id);
                try {
                  if (id === 'quemsomos') sound.playRealScissors();
                  else if (id === 'servicos') sound.playHairCutClipper(0.9);
                  else if (id === 'cartao') sound.playHeavyStamp();
                  else if (id === 'galeria') sound.playWaterSpray();
                  else if (id === 'feedbacks') sound.playScissorsSnip();
                  else if (id === 'contacto') sound.playRazorStrop();
                } catch(e) {}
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
       HIDRATAÇÃO EM PRODUÇÃO (SUPABASE CLOUD / SITE-DATA.JSON)
       Permite que visitantes vejam os dados publicados no servidor
       mantendo prioridade para alterações locais mais recentes.
       ======================================================== */
    (async function hydrateLiveProductionData() {
      const staticCfg = window.CLANDESTINA_CLOUD || {};
      let localCfg = {};
      try {
        const rawCfg = localStorage.getItem('clandestina_cloud_config');
        if (rawCfg) localCfg = JSON.parse(rawCfg) || {};
      } catch (e) {}

      const supabaseUrl = (localCfg.supabaseUrl || staticCfg.supabaseUrl || '').trim().replace(/\/+$/, '');
      const supabaseKey = (localCfg.supabaseAnonKey || staticCfg.supabaseAnonKey || '').trim();
      const tableName = (localCfg.tableName || staticCfg.tableName || 'clandestina_state').trim();
      const rowId = (localCfg.rowId || staticCfg.rowId || 'production').trim();

      const applyRemotePayload = (payload) => {
        if (!payload || typeof payload !== 'object') return;
        const localTs = parseInt(localStorage.getItem('clandestina_local_updated_at') || '0', 10);
        const remoteTs = Number(payload.updatedAt) || 0;

        // Só sobrepõe se não houver edições locais mais recentes neste navegador
        if (localTs > 0 && remoteTs <= localTs) return;

        try {
          if (Array.isArray(payload.barbers) && payload.barbers.length > 0) {
            localStorage.setItem('clandestina_barbers_team', JSON.stringify(payload.barbers));
          }
          if (Array.isArray(payload.photos) && payload.photos.length > 0) {
            localStorage.setItem('clandestina_gallery_photos', JSON.stringify(payload.photos));
          }
          if (Array.isArray(payload.feedbacks) && payload.feedbacks.length > 0) {
            localStorage.setItem('clandestina_client_feedbacks', JSON.stringify(payload.feedbacks));
          }
          if (Array.isArray(payload.services) && payload.services.length > 0) {
            localStorage.setItem('clandestina_services_pricing', JSON.stringify(payload.services));
          }
          if (remoteTs > 0) {
            localStorage.setItem('clandestina_local_updated_at', String(remoteTs));
          }
        } catch (e) {}

        loadLiveBarbers();
        loadLiveGalleryPhotos();
        loadLiveFeedbacks();
        loadLiveServices();
      };

      // 1. Tentar Supabase Cloud se estiver configurado
      if (supabaseUrl && supabaseKey) {
        try {
          const endpoint = `${supabaseUrl}/rest/v1/${encodeURIComponent(tableName)}?id=eq.${encodeURIComponent(rowId)}&select=data,updated_at`;
          const res = await fetch(endpoint, {
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`
            },
            cache: 'no-store'
          });
          if (res.ok) {
            const rows = await res.json();
            if (Array.isArray(rows) && rows.length > 0 && rows[0].data) {
              const cloudData = rows[0].data;
              if (!cloudData.updatedAt && rows[0].updated_at) {
                cloudData.updatedAt = new Date(rows[0].updated_at).getTime();
              }
              applyRemotePayload(cloudData);
              return;
            }
          }
        } catch (e) {
          // Continua para o fallback estático site-data.json
        }
      }

      // 2. Fallback para ficheiro estático publicado assets/data/site-data.json
      if (window.location.protocol !== 'file:') {
        try {
          const res = await fetch(`assets/data/site-data.json?t=${Date.now()}`, { cache: 'no-store' });
          if (res.ok) {
            const staticData = await res.json();
            applyRemotePayload(staticData);
          }
        } catch (e) {}
      }
    })();
