/* ========================================================
   BARBEARIA CLANDESTINA • PAINEL DE GESTÃO AUTÓNOMO
   assets/js/dashboard.js
   ======================================================== */

// Hash SHA-256 predefinido para 'clandestina2019'
const DEFAULT_PASS_HASH = '789a2c38d0f833b19de0b3caee9262b7f511fe3206acef5065c0c9eb7970a521';
const VALID_USERS = ['admin', 'barbeiro', 'clandestina'];
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;
const SESSION_TIMEOUT_MINUTES = 60;

const STORAGE_KEY_PHOTOS = 'clandestina_gallery_photos';
const STORAGE_KEY_FEEDBACKS = 'clandestina_client_feedbacks';
const STORAGE_KEY_BARBERS = 'clandestina_barbers_team';
const STORAGE_KEY_SERVICES = 'clandestina_services_pricing';
const STORAGE_KEY_UPDATED_AT = 'clandestina_local_updated_at';
const STORAGE_KEY_CLOUD_CFG = 'clandestina_cloud_config';
const STORAGE_KEY_AUTH = 'clandestina_admin_session';
const STORAGE_KEY_PASS_HASH = 'clandestina_admin_hash';
const STORAGE_KEY_ATTEMPTS = 'clandestina_login_attempts';
const STORAGE_KEY_LOCKOUT = 'clandestina_login_lockout';

function resolvePhotoSrc(src) {
  if (!src) return '';
  if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('assets/')) {
    return src;
  }
  return 'assets/images/' + src;
}

// 4 Fotografias originais de fábrica
const DEFAULT_FACTORY_PHOTOS = [
  {
    id: 'photo-default-1',
    src: 'assets/images/5_anos.jpg',
    title: '5 ANOS EM ABRANTES',
    caption: '5 Anos de Barbearia Clandestina em Abrantes',
    pinned: false,
    createdAt: 1000
  },
  {
    id: 'photo-default-2',
    src: 'assets/images/arte_tesoura.jpg',
    title: 'ARTE NA TESOURA',
    caption: 'A Arte e o Detalhe da Tesoura de Barbeiro',
    pinned: false,
    createdAt: 1001
  },
  {
    id: 'photo-default-3',
    src: 'assets/images/life_clandestina.jpg',
    title: 'O ESPAÇO REAL',
    caption: 'Ambiente da Barbearia Clandestina',
    pinned: false,
    createdAt: 1002
  },
  {
    id: 'photo-default-4',
    src: 'assets/images/cartao_cliente.jpeg',
    title: 'CADERNETA & LEALDADE',
    caption: 'Cartão Cliente e Sistema de Lealdade',
    pinned: false,
    createdAt: 1003
  }
];

// 3 Feedbacks de clientes originais de fábrica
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

// 3 Barbeiros originais de fábrica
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
// 8 Serviços e Preços originais de fábrica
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

let currentDashboardTab = 'gallery';
let currentNewRating = 5;
let currentEditRating = 5;
let currentPreparedImageBase64 = null;
let photoInputMode = 'upload'; // 'upload' | 'url'
let sessionInterval = null;
let sessionRemainingSeconds = SESSION_TIMEOUT_MINUTES * 60;

let currentPreparedBarberPhoto = null;
let currentEditBarberPhoto = null;
let barberPhotoInputMode = 'upload';

/* ========================================================
   FUNÇÕES CRIPTOGRÁFICAS (SHA-256 COM WEB CRYPTO API)
   ======================================================== */
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateSecureToken() {
  const array = new Uint8Array(24);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/* ========================================================
   VERIFICAÇÃO DE BLOQUEIO POR FORÇA BRUTA
   ======================================================== */
function checkLockout() {
  const lockoutTimestamp = localStorage.getItem(STORAGE_KEY_LOCKOUT);
  if (!lockoutTimestamp) return false;

  const now = Date.now();
  const lockUntil = parseInt(lockoutTimestamp, 10);
  if (now < lockUntil) {
    const remainingMinutes = Math.ceil((lockUntil - now) / 60000);
    showLoginAlert(`Bloqueado por segurança devido a tentativas excessivas. Tenta novamente em ${remainingMinutes} minuto(s).`);
    return true;
  } else {
    localStorage.removeItem(STORAGE_KEY_LOCKOUT);
    localStorage.removeItem(STORAGE_KEY_ATTEMPTS);
    return false;
  }
}

function recordFailedAttempt() {
  let attempts = parseInt(localStorage.getItem(STORAGE_KEY_ATTEMPTS) || '0', 10) + 1;
  localStorage.setItem(STORAGE_KEY_ATTEMPTS, attempts.toString());

  if (attempts >= MAX_FAILED_ATTEMPTS) {
    const lockUntil = Date.now() + (LOCKOUT_MINUTES * 60 * 1000);
    localStorage.setItem(STORAGE_KEY_LOCKOUT, lockUntil.toString());
    showLoginAlert(`Demasiadas tentativas incorretas. Sistema bloqueado durante ${LOCKOUT_MINUTES} minutos.`);
  } else {
    const remaining = MAX_FAILED_ATTEMPTS - attempts;
    showLoginAlert(`Credenciais incorretas. Tens mais ${remaining} tentativa(s) antes do bloqueio temporário.`);
  }
}

function showLoginAlert(msg) {
  const alertBox = document.getElementById('login-alert');
  const alertText = document.getElementById('login-alert-text');
  if (alertText) alertText.textContent = msg;
  if (alertBox) alertBox.classList.remove('hidden');
}

function hideLoginAlert() {
  const alertBox = document.getElementById('login-alert');
  if (alertBox) alertBox.classList.add('hidden');
}

function togglePasswordVisibility() {
  const passInput = document.getElementById('login-pass');
  const icon = document.getElementById('toggle-pwd-icon');
  if (!passInput || !icon) return;
  if (passInput.type === 'password') {
    passInput.type = 'text';
    icon.classList.remove('fa-eye');
    icon.classList.add('fa-eye-slash');
  } else {
    passInput.type = 'password';
    icon.classList.remove('fa-eye-slash');
    icon.classList.add('fa-eye');
  }
}

/* ========================================================
   PROCESSAMENTO DE LOGIN
   ======================================================== */
async function handleLogin(e) {
  e.preventDefault();
  hideLoginAlert();

  if (checkLockout()) return;

  const user = document.getElementById('login-user').value.trim().toLowerCase();
  const pass = document.getElementById('login-pass').value;
  const remember = document.getElementById('login-remember').checked;

  const targetHash = localStorage.getItem(STORAGE_KEY_PASS_HASH) || DEFAULT_PASS_HASH;
  const inputHash = await sha256(pass);

  const isValidUser = VALID_USERS.includes(user);
  const isValidPass = (inputHash === targetHash);

  if (isValidUser && isValidPass) {
    localStorage.removeItem(STORAGE_KEY_ATTEMPTS);
    localStorage.removeItem(STORAGE_KEY_LOCKOUT);

    const sessionData = {
      token: generateSecureToken(),
      user: user,
      expires: Date.now() + (SESSION_TIMEOUT_MINUTES * 60 * 1000)
    };

    if (remember) {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(sessionData));
    } else {
      sessionStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(sessionData));
    }

    startDashboardSession();
  } else {
    recordFailedAttempt();
  }
}

function handleLogout() {
  localStorage.removeItem(STORAGE_KEY_AUTH);
  sessionStorage.removeItem(STORAGE_KEY_AUTH);
  clearInterval(sessionInterval);

  const appEl = document.getElementById('dashboard-app');
  const authEl = document.getElementById('auth-screen');
  const passEl = document.getElementById('login-pass');
  if (appEl) appEl.classList.add('hidden');
  if (authEl) authEl.classList.remove('hidden');
  if (passEl) passEl.value = '';
  showToast('Sessão terminada em segurança.', 'info');
}

function checkActiveSession() {
  const raw = sessionStorage.getItem(STORAGE_KEY_AUTH) || localStorage.getItem(STORAGE_KEY_AUTH);
  if (!raw) return false;

  try {
    const session = JSON.parse(raw);
    if (session && session.expires && Date.now() < session.expires) {
      return true;
    }
  } catch (e) {}

  localStorage.removeItem(STORAGE_KEY_AUTH);
  sessionStorage.removeItem(STORAGE_KEY_AUTH);
  return false;
}

function startDashboardSession() {
  const authEl = document.getElementById('auth-screen');
  const appEl = document.getElementById('dashboard-app');
  if (authEl) authEl.classList.add('hidden');
  if (appEl) appEl.classList.remove('hidden');

  sessionRemainingSeconds = SESSION_TIMEOUT_MINUTES * 60;
  clearInterval(sessionInterval);
  sessionInterval = setInterval(updateSessionTimer, 1000);

  initGalleryManagement();
  initFeedbacksManagement();
  initBarbersManagement();
  initServicesManagement();
  updateDashboardStats();
  updateCloudStatusBadge();
  hydrateDashboardInitialData();
  showToast('Bem-vindo ao Painel de Gestão da Barbearia Clandestina.', 'success');
}

function updateSessionTimer() {
  sessionRemainingSeconds--;
  if (sessionRemainingSeconds <= 0) {
    handleLogout();
    showLoginAlert('Sessão expirada por inatividade. Por favor autentica-te novamente.');
    return;
  }

  const m = Math.floor(sessionRemainingSeconds / 60);
  const s = sessionRemainingSeconds % 60;
  const el = document.getElementById('session-timer');
  if (el) {
    el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
}

// Reset ao temporizador em caso de interação do utilizador
['click', 'keydown', 'scroll'].forEach(evt => {
  window.addEventListener(evt, () => {
    if (checkActiveSession()) {
      sessionRemainingSeconds = SESSION_TIMEOUT_MINUTES * 60;
    }
  }, { passive: true });
});

/* ========================================================
   MODO DE INPUT: FICHEIRO VS URL
   ======================================================== */
function setPhotoInputMode(mode) {
  photoInputMode = mode;
  const tabUpload = document.getElementById('tab-mode-upload');
  const tabUrl = document.getElementById('tab-mode-url');
  const containerUpload = document.getElementById('input-container-upload');
  const containerUrl = document.getElementById('input-container-url');

  if (mode === 'upload') {
    containerUpload.classList.remove('hidden');
    containerUrl.classList.add('hidden');
    tabUpload.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-white bg-white/10 text-white rounded-sm transition-colors text-center';
    tabUrl.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white rounded-sm transition-colors text-center';
  } else {
    containerUpload.classList.add('hidden');
    containerUrl.classList.remove('hidden');
    tabUrl.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-white bg-white/10 text-white rounded-sm transition-colors text-center';
    tabUpload.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white rounded-sm transition-colors text-center';
  }
}

/* ========================================================
   COMPRESSÃO E OTIMIZAÇÃO DE IMAGENS CLIENT-SIDE
   ======================================================== */
function compressImageFile(file, maxWidth = 1280, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

async function processSelectedFile(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Formato inválido. Por favor seleciona uma imagem (JPG, PNG ou WebP).', 'error');
    return;
  }

  showToast('A otimizar e comprimir imagem...', 'info');
  try {
    const compressedBase64 = await compressImageFile(file);
    currentPreparedImageBase64 = compressedBase64;

    const previewBox = document.getElementById('preview-box');
    const previewImg = document.getElementById('preview-img');
    const previewMeta = document.getElementById('preview-meta');

    previewImg.src = compressedBase64;
    const sizeKb = Math.round((compressedBase64.length * 3 / 4) / 1024);
    previewMeta.textContent = `Pronta (${sizeKb} KB otimizada)`;
    previewBox.classList.remove('hidden');
    showToast('Fotografia carregada com sucesso.', 'success');
  } catch (err) {
    showToast('Erro ao processar imagem.', 'error');
  }
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  processSelectedFile(file);
}

function handleDragOver(e) {
  e.preventDefault();
  document.getElementById('drop-zone').classList.add('border-white', 'bg-neutral-900');
}

function handleDragLeave(e) {
  e.preventDefault();
  document.getElementById('drop-zone').classList.remove('border-white', 'bg-neutral-900');
}

function handleFileDrop(e) {
  e.preventDefault();
  document.getElementById('drop-zone').classList.remove('border-white', 'bg-neutral-900');
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    processSelectedFile(e.dataTransfer.files[0]);
  }
}

function handleUrlInput(e) {
  const url = e.target.value.trim();
  const previewBox = document.getElementById('preview-box');
  const previewImg = document.getElementById('preview-img');
  const previewMeta = document.getElementById('preview-meta');

  if (url.length > 3) {
    previewImg.src = url;
    previewMeta.textContent = 'Link externo / local';
    previewBox.classList.remove('hidden');
    currentPreparedImageBase64 = url;
  } else {
    previewBox.classList.add('hidden');
    currentPreparedImageBase64 = null;
  }
}

/* ========================================================
   GESTÃO DO REPOSITÓRIO DE FOTOGRAFIAS (LOCALSTORAGE)
   ======================================================== */
function getStoredPhotos() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PHOTOS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return [...DEFAULT_FACTORY_PHOTOS];
}

function savePhotos(photos) {
  try {
    localStorage.setItem(STORAGE_KEY_PHOTOS, JSON.stringify(photos));
    markLocalDataUpdated();
    renderPhotosList();
    updateDashboardStats();
    // Disparar evento para outras abas (index.html atualizar em direto)
    window.dispatchEvent(new Event('storage'));
    syncToCloudIfConfigured();
    return true;
  } catch (e) {
    showToast('Erro de quota de armazenamento. Tenta usar uma foto menor.', 'error');
    return false;
  }
}

function initGalleryManagement() {
  if (!localStorage.getItem(STORAGE_KEY_PHOTOS)) {
    localStorage.setItem(STORAGE_KEY_PHOTOS, JSON.stringify(DEFAULT_FACTORY_PHOTOS));
  }
  renderPhotosList();
  updateDashboardStats();
}

function renderPhotosList() {
  const photos = getStoredPhotos();
  const container = document.getElementById('photos-list');
  const emptyState = document.getElementById('empty-state');
  const countLabel = document.getElementById('count-active-photos');
  const totalStat = document.getElementById('stat-total-photos');
  const tabPhotos = document.getElementById('tab-count-photos');

  if (countLabel) countLabel.textContent = photos.length;
  if (totalStat) totalStat.textContent = photos.length;
  if (tabPhotos) tabPhotos.textContent = photos.length;

  if (!container) return;

  if (photos.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  container.innerHTML = photos.map((photo, index) => {
    const num = String(index + 1).padStart(2, '0');
    const isFirst = index === 0;
    const isLast = index === photos.length - 1;
    const isPinned = Boolean(photo.pinned);

    return `
    <div class="border ${isPinned ? 'border-amber-500/60 shadow-[0_0_15px_rgba(212,175,55,0.15)]' : 'border-neutral-800'} bg-[#161616] p-3 rounded-sm flex flex-col justify-between group hover:border-neutral-700 transition-all shadow-md relative">
      
      <!-- Imagem com Aspect Ratio Quadrado Fiel ao Site -->
      <div class="aspect-square w-full bg-black relative overflow-hidden rounded-sm mb-3">
        <img src="${resolvePhotoSrc(photo.src)}" alt="${escapeHtml(photo.caption)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
        <span class="absolute top-2 left-2 px-2 py-0.5 bg-black/85 border border-neutral-800 text-white font-mono text-[9px] font-bold uppercase">
          REGISTO #${num}
        </span>
        ${isPinned ? `
        <span class="absolute top-2 right-2 px-2 py-0.5 bg-amber-500 text-black font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md rounded-sm z-10">
          <i class="fa-solid fa-thumbtack text-[8px]"></i> FIXADO
        </span>
        ` : ''}
      </div>

      <!-- Metadados da Foto -->
      <div class="flex-1 mb-3">
        <div class="font-mono text-[11px] font-bold text-white uppercase truncate mb-1" title="${escapeHtml(photo.title)}">
          ${escapeHtml(photo.title)}
        </div>
        <p class="font-sans text-[11px] text-neutral-400 line-clamp-2 leading-relaxed" title="${escapeHtml(photo.caption)}">
          ${escapeHtml(photo.caption)}
        </p>
      </div>

      <!-- Barra de Ações Rápidas -->
      <div class="pt-3 border-t border-neutral-800 flex items-center justify-between font-mono text-xs">
        <div class="flex items-center gap-1">
          <button
            onclick="movePhoto(${index}, -1)"
            ${isFirst ? 'disabled class="opacity-20 cursor-not-allowed px-2 py-1"' : 'class="px-2 py-1 bg-neutral-900 hover:bg-neutral-800 text-white rounded-sm"'}
            title="Mover para cima/esquerda"
          >
            <i class="fa-solid fa-arrow-left"></i>
          </button>
          <button
            onclick="movePhoto(${index}, 1)"
            ${isLast ? 'disabled class="opacity-20 cursor-not-allowed px-2 py-1"' : 'class="px-2 py-1 bg-neutral-900 hover:bg-neutral-800 text-white rounded-sm"'}
            title="Mover para baixo/direita"
          >
            <i class="fa-solid fa-arrow-right"></i>
          </button>
          <button
            onclick="togglePinPhoto('${photo.id}')"
            class="px-2 py-1 ${isPinned ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800'} rounded-sm transition-colors flex items-center gap-1"
            title="${isPinned ? 'Desafixar do início' : 'Fixar publicação no início'}"
          >
            <i class="fa-solid fa-thumbtack ${isPinned ? 'text-amber-400' : ''} text-[10px]"></i>
            <span class="text-[9px] font-bold uppercase hidden sm:inline">${isPinned ? 'Fixado' : 'Fixar'}</span>
          </button>
        </div>

        <div class="flex items-center gap-1">
          <button
            onclick="openEditModal('${photo.id}')"
            class="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white rounded-sm"
            title="Editar título e legenda"
          >
            <i class="fa-solid fa-pen-to-square text-[10px]"></i>
          </button>
          <button
            onclick="deletePhoto('${photo.id}')"
            class="px-2.5 py-1 bg-neutral-900 hover:bg-white text-neutral-400 hover:text-black border border-neutral-700/60 rounded-sm transition-colors"
            title="Remover foto da galeria"
          >
            <i class="fa-solid fa-trash text-[10px]"></i>
          </button>
        </div>
      </div>

    </div>
    `;
  }).join('');
}

function handleAddPhoto(e) {
  e.preventDefault();

  if (!currentPreparedImageBase64) {
    showToast('Por favor seleciona ou arrasta uma fotografia.', 'error');
    return;
  }

  const title = document.getElementById('photo-title').value.trim().toUpperCase();
  const caption = document.getElementById('photo-caption').value.trim();
  const isPinned = Boolean(document.getElementById('photo-pin-checkbox')?.checked);

  if (!title || !caption) {
    showToast('Preenche o título e a legenda da fotografia.', 'error');
    return;
  }

  const photos = getStoredPhotos();
  const newPhoto = {
    id: 'photo-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    src: currentPreparedImageBase64,
    title: title,
    caption: caption,
    pinned: isPinned,
    createdAt: Date.now()
  };

  // Fotos mais recentes devem aparecer no início (após as fixadas, se houver)
  if (isPinned) {
    photos.unshift(newPhoto);
  } else {
    const firstUnpinnedIndex = photos.findIndex(p => !p.pinned);
    if (firstUnpinnedIndex === -1) {
      photos.push(newPhoto);
    } else {
      photos.splice(firstUnpinnedIndex, 0, newPhoto);
    }
  }

  if (savePhotos(photos)) {
    showToast(isPinned ? 'Nova fotografia adicionada e fixada no início da galeria!' : 'Nova fotografia adicionada ao início da galeria!', 'success');
    document.getElementById('add-photo-form').reset();
    document.getElementById('preview-box').classList.add('hidden');
    currentPreparedImageBase64 = null;
  }
}

function togglePinPhoto(id) {
  const photos = getStoredPhotos();
  const photoIndex = photos.findIndex(p => p.id === id);
  if (photoIndex === -1) return;

  const photo = photos[photoIndex];
  const willPin = !photo.pinned;
  photo.pinned = willPin;

  // Remover da posição atual
  photos.splice(photoIndex, 1);

  if (willPin) {
    // Mover para o início absoluto
    photos.unshift(photo);
    showToast(`Fotografia "${photo.title || 'Registo'}" fixada no início da galeria!`, 'success');
  } else {
    // Mover para após as fixadas
    const firstUnpinnedIndex = photos.findIndex(p => !p.pinned);
    if (firstUnpinnedIndex === -1) {
      photos.push(photo);
    } else {
      photos.splice(firstUnpinnedIndex, 0, photo);
    }
    showToast(`Fotografia "${photo.title || 'Registo'}" desafixada do topo.`, 'info');
  }

  savePhotos(photos);
}

function deletePhoto(id) {
  if (!confirm('Tens a certeza de que desejas remover esta fotografia da galeria?')) return;

  const photos = getStoredPhotos().filter(p => p.id !== id);
  if (savePhotos(photos)) {
    showToast('Fotografia removida da galeria.', 'info');
  }
}

function movePhoto(index, direction) {
  const photos = getStoredPhotos();
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= photos.length) return;

  const temp = photos[index];
  photos[index] = photos[targetIndex];
  photos[targetIndex] = temp;

  savePhotos(photos);
}

function resetToDefaultPhotos() {
  if (!confirm('Repor as 4 fotografias originais de fábrica da galeria?')) return;
  savePhotos([...DEFAULT_FACTORY_PHOTOS]);
  showToast('Galeria reposta para as fotos originais de fábrica.', 'success');
}

function exportGalleryBackup() {
  const photos = getStoredPhotos();
  const blob = new Blob([JSON.stringify(photos, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `barbearia-clandestina-galeria-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup da galeria descarregado com sucesso.', 'info');
}

/* ========================================================
   MODAL DE EDIÇÃO DE FOTO
   ======================================================== */
function openEditModal(photoId) {
  const photos = getStoredPhotos();
  const photo = photos.find(p => p.id === photoId);
  if (!photo) return;

  document.getElementById('edit-photo-id').value = photo.id;
  document.getElementById('edit-photo-title').value = photo.title;
  document.getElementById('edit-photo-caption').value = photo.caption;
  document.getElementById('edit-photo-preview').src = resolvePhotoSrc(photo.src);
  
  const pinCheck = document.getElementById('edit-photo-pinned');
  if (pinCheck) pinCheck.checked = Boolean(photo.pinned);

  const modal = document.getElementById('edit-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditModal() {
  const modal = document.getElementById('edit-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function saveEditedPhoto(e) {
  e.preventDefault();
  const id = document.getElementById('edit-photo-id').value;
  const title = document.getElementById('edit-photo-title').value.trim().toUpperCase();
  const caption = document.getElementById('edit-photo-caption').value.trim();
  const isPinned = Boolean(document.getElementById('edit-photo-pinned')?.checked);

  const photos = getStoredPhotos();
  const idx = photos.findIndex(p => p.id === id);
  if (idx === -1) return;

  const wasPinned = Boolean(photos[idx].pinned);
  photos[idx].title = title;
  photos[idx].caption = caption;
  photos[idx].pinned = isPinned;

  if (isPinned && !wasPinned) {
    const photo = photos.splice(idx, 1)[0];
    photos.unshift(photo);
  } else if (!isPinned && wasPinned) {
    const photo = photos.splice(idx, 1)[0];
    const firstUnpinnedIndex = photos.findIndex(p => !p.pinned);
    if (firstUnpinnedIndex === -1) {
      photos.push(photo);
    } else {
      photos.splice(firstUnpinnedIndex, 0, photo);
    }
  }

  if (savePhotos(photos)) {
    closeEditModal();
    showToast('Registo da galeria atualizado com sucesso.', 'success');
  }
}

/* ========================================================
   GESTÃO DE ABAS DO DASHBOARD (GALERIA VS FEEDBACKS VS BARBEIROS)
   ======================================================== */
function switchDashboardTab(tab) {
  currentDashboardTab = tab;
  const secGallery = document.getElementById('section-gallery');
  const secFeedbacks = document.getElementById('section-feedbacks');
  const secBarbers = document.getElementById('section-barbers');
  const secServices = document.getElementById('section-services');

  const btnGallery = document.getElementById('btn-tab-gallery');
  const btnFeedbacks = document.getElementById('btn-tab-feedbacks');
  const btnBarbers = document.getElementById('btn-tab-barbers');
  const btnServices = document.getElementById('btn-tab-services');

  const activeClass = 'px-6 py-3 bg-white text-black font-title text-xl uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 font-bold shadow-lg';
  const inactiveClass = 'px-6 py-3 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-400 hover:text-white font-title text-xl uppercase tracking-wider rounded-sm transition-all flex items-center gap-2';

  [secGallery, secFeedbacks, secBarbers, secServices].forEach(s => { if (s) s.classList.add('hidden'); });
  [btnGallery, btnFeedbacks, btnBarbers, btnServices].forEach(b => { if (b) b.className = inactiveClass; });

  if (tab === 'gallery') {
    if (secGallery) secGallery.classList.remove('hidden');
    if (btnGallery) btnGallery.className = activeClass;
  } else if (tab === 'feedbacks') {
    if (secFeedbacks) secFeedbacks.classList.remove('hidden');
    if (btnFeedbacks) btnFeedbacks.className = activeClass;
  } else if (tab === 'barbers') {
    if (secBarbers) secBarbers.classList.remove('hidden');
    if (btnBarbers) btnBarbers.className = activeClass;
  } else if (tab === 'services') {
    if (secServices) secServices.classList.remove('hidden');
    if (btnServices) btnServices.className = activeClass;
    renderServicesList();
  }
}

/* ========================================================
   GESTÃO DE FEEDBACKS & AVALIAÇÕES (LOCALSTORAGE)
   ======================================================== */
function getStoredFeedbacks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_FEEDBACKS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return [...DEFAULT_FACTORY_FEEDBACKS];
}

function saveFeedbacks(feedbacks) {
  try {
    localStorage.setItem(STORAGE_KEY_FEEDBACKS, JSON.stringify(feedbacks));
    markLocalDataUpdated();
    renderFeedbacksList();
    updateDashboardStats();
    window.dispatchEvent(new Event('storage'));
    syncToCloudIfConfigured();
    return true;
  } catch (e) {
    showToast('Erro ao gravar comentários na memória.', 'error');
    return false;
  }
}

function initFeedbacksManagement() {
  if (!localStorage.getItem(STORAGE_KEY_FEEDBACKS)) {
    localStorage.setItem(STORAGE_KEY_FEEDBACKS, JSON.stringify(DEFAULT_FACTORY_FEEDBACKS));
  }
  renderFeedbacksList();
  updateDashboardStats();
}

function renderFeedbacksList() {
  const feedbacks = getStoredFeedbacks();
  const container = document.getElementById('feedbacks-list');
  const emptyState = document.getElementById('empty-feedbacks-state');
  const countActive = document.getElementById('count-active-feedbacks');
  const statTotal = document.getElementById('stat-total-feedbacks');
  const tabFeedbacks = document.getElementById('tab-count-feedbacks');

  if (countActive) countActive.textContent = feedbacks.length;
  if (statTotal) statTotal.textContent = feedbacks.length;
  if (tabFeedbacks) tabFeedbacks.textContent = feedbacks.length;

  if (!container) return;

  if (feedbacks.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  container.innerHTML = feedbacks.map((fb, index) => {
    const isFirst = index === 0;
    const isLast = index === feedbacks.length - 1;
    const starsHtml = Array.from({ length: 5 }, (_, i) => {
      return i < (fb.rating || 5)
        ? '<i class="fa-solid fa-star text-white text-[10px]"></i>'
        : '<i class="fa-regular fa-star text-neutral-600 text-[10px]"></i>';
    }).join('');

    return `
    <div class="border border-neutral-800 bg-[#161616] p-4 rounded-sm flex flex-col justify-between group hover:border-neutral-700 transition-all shadow-md">
      <div>
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-1.5 text-white">
            ${starsHtml}
            <span class="text-neutral-400 font-mono text-[10px] ml-1">${fb.rating || 5}.0</span>
          </div>
          <span class="font-mono text-[9px] text-neutral-500 uppercase">
            ${escapeHtml(fb.date || 'Recente')}
          </span>
        </div>

        <p class="font-sans text-xs text-neutral-200 leading-relaxed italic mb-3">
          "${escapeHtml(fb.text)}"
        </p>
      </div>

      <div class="pt-3 border-t border-neutral-800/80 flex items-center justify-between">
        <div class="min-w-0">
          <h4 class="font-title text-lg text-white uppercase tracking-wider truncate leading-tight">${escapeHtml(fb.author)}</h4>
          <span class="font-mono text-[10px] text-neutral-400 block truncate">${escapeHtml(fb.tag || 'Cliente Habitual')}</span>
        </div>

        <div class="flex items-center gap-1">
          <button
            onclick="moveFeedback(${index}, -1)"
            ${isFirst ? 'disabled class="opacity-20 cursor-not-allowed px-2 py-1"' : 'class="px-2 py-1 bg-neutral-900 hover:bg-neutral-800 text-white rounded-sm"'}
            title="Mover para cima"
          >
            <i class="fa-solid fa-arrow-up"></i>
          </button>
          <button
            onclick="moveFeedback(${index}, 1)"
            ${isLast ? 'disabled class="opacity-20 cursor-not-allowed px-2 py-1"' : 'class="px-2 py-1 bg-neutral-900 hover:bg-neutral-800 text-white rounded-sm"'}
            title="Mover para baixo"
          >
            <i class="fa-solid fa-arrow-down"></i>
          </button>
          <button
            onclick="openEditFeedbackModal('${fb.id}')"
            class="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white rounded-sm"
            title="Editar comentário"
          >
            <i class="fa-solid fa-pen-to-square text-[10px]"></i>
          </button>
          <button
            onclick="deleteFeedback('${fb.id}')"
            class="px-2.5 py-1 bg-neutral-900 hover:bg-white text-neutral-400 hover:text-black border border-neutral-700/60 rounded-sm transition-colors"
            title="Remover comentário"
          >
            <i class="fa-solid fa-trash text-[10px]"></i>
          </button>
        </div>
      </div>
    </div>
    `;
  }).join('');
}

function handleAddFeedback(e) {
  e.preventDefault();
  const author = document.getElementById('feedback-author').value.trim().toUpperCase();
  const tag = document.getElementById('feedback-tag').value.trim();
  const date = document.getElementById('feedback-date').value.trim() || 'Recente';
  const text = document.getElementById('feedback-text').value.trim();

  if (!author || !text) {
    showToast('Preenche o nome do cliente e o testemunho.', 'error');
    return;
  }

  const feedbacks = getStoredFeedbacks();
  const newFeedback = {
    id: 'fb-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    author: author,
    tag: tag || 'Cliente Habitual',
    rating: currentNewRating,
    date: date,
    text: text
  };

  feedbacks.unshift(newFeedback);

  if (saveFeedbacks(feedbacks)) {
    showToast('Feedback adicionado com sucesso!', 'success');
    document.getElementById('add-feedback-form').reset();
    setNewRating(5);
  }
}

function setNewRating(val) {
  currentNewRating = val;
  const hiddenInput = document.getElementById('feedback-rating');
  if (hiddenInput) hiddenInput.value = val;
  const label = document.getElementById('new-rating-label');
  if (label) label.textContent = `${val} / 5 Estrelas`;

  const starBtns = document.querySelectorAll('.star-btn');
  starBtns.forEach((btn, idx) => {
    const icon = btn.querySelector('i');
    if (idx < val) {
      icon.className = 'fa-solid fa-star text-white';
    } else {
      icon.className = 'fa-regular fa-star text-neutral-600';
    }
  });
}

function setEditRating(val) {
  currentEditRating = val;
  const hiddenInput = document.getElementById('edit-feedback-rating');
  if (hiddenInput) hiddenInput.value = val;
  const label = document.getElementById('edit-rating-label');
  if (label) label.textContent = `${val} / 5 Estrelas`;

  const starBtns = document.querySelectorAll('.edit-star-btn');
  starBtns.forEach((btn, idx) => {
    const icon = btn.querySelector('i');
    if (idx < val) {
      icon.className = 'fa-solid fa-star text-white';
    } else {
      icon.className = 'fa-regular fa-star text-neutral-600';
    }
  });
}

function deleteFeedback(id) {
  if (!confirm('Tens a certeza de que desejas remover esta avaliação?')) return;
  const feedbacks = getStoredFeedbacks().filter(f => f.id !== id);
  if (saveFeedbacks(feedbacks)) {
    showToast('Feedback removido.', 'info');
  }
}

function moveFeedback(index, direction) {
  const feedbacks = getStoredFeedbacks();
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= feedbacks.length) return;
  const temp = feedbacks[index];
  feedbacks[index] = feedbacks[targetIndex];
  feedbacks[targetIndex] = temp;
  saveFeedbacks(feedbacks);
}

function resetToDefaultFeedbacks() {
  if (!confirm('Repor os 3 feedbacks originais de fábrica?')) return;
  saveFeedbacks([...DEFAULT_FACTORY_FEEDBACKS]);
  showToast('Feedbacks repostos com sucesso.', 'success');
}

function exportFeedbacksBackup() {
  const feedbacks = getStoredFeedbacks();
  const blob = new Blob([JSON.stringify(feedbacks, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `barbearia-clandestina-feedbacks-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup dos feedbacks descarregado com sucesso.', 'info');
}

function openEditFeedbackModal(id) {
  const feedbacks = getStoredFeedbacks();
  const fb = feedbacks.find(f => f.id === id);
  if (!fb) return;

  document.getElementById('edit-feedback-id').value = fb.id;
  document.getElementById('edit-feedback-author').value = fb.author;
  document.getElementById('edit-feedback-tag').value = fb.tag || '';
  document.getElementById('edit-feedback-date').value = fb.date || '';
  document.getElementById('edit-feedback-text').value = fb.text;
  setEditRating(fb.rating || 5);

  const modal = document.getElementById('edit-feedback-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditFeedbackModal() {
  const modal = document.getElementById('edit-feedback-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function saveEditedFeedback(e) {
  e.preventDefault();
  const id = document.getElementById('edit-feedback-id').value;
  const author = document.getElementById('edit-feedback-author').value.trim();
  const tag = document.getElementById('edit-feedback-tag').value.trim();
  const date = document.getElementById('edit-feedback-date').value.trim();
  const text = document.getElementById('edit-feedback-text').value.trim();
  const rating = currentEditRating;

  const feedbacks = getStoredFeedbacks();
  const fb = feedbacks.find(f => f.id === id);
  if (!fb) return;

  fb.author = author;
  fb.tag = tag;
  fb.date = date;
  fb.text = text;
  fb.rating = rating;

  if (saveFeedbacks(feedbacks)) {
    closeEditFeedbackModal();
    showToast('Comentário atualizado com sucesso.', 'success');
  }
}

/* ========================================================
   GESTÃO DO CORPO TÉCNICO (BARBEIROS & CADEIRAS)
   ======================================================== */
function getStoredBarbers() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_BARBERS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return [...DEFAULT_FACTORY_BARBERS];
}

function saveBarbers(barbers) {
  try {
    localStorage.setItem(STORAGE_KEY_BARBERS, JSON.stringify(barbers));
    markLocalDataUpdated();
    renderBarbersList();
    updateDashboardStats();
    window.dispatchEvent(new Event('storage'));
    syncToCloudIfConfigured();
    return true;
  } catch (e) {
    showToast('Erro ao guardar barbeiros. Tenta usar uma foto menor.', 'error');
    return false;
  }
}

function initBarbersManagement() {
  if (!localStorage.getItem(STORAGE_KEY_BARBERS)) {
    localStorage.setItem(STORAGE_KEY_BARBERS, JSON.stringify(DEFAULT_FACTORY_BARBERS));
  }
  renderBarbersList();
  updateDashboardStats();
}

function renderBarbersList() {
  const barbers = getStoredBarbers();
  const container = document.getElementById('barbers-list');
  const emptyState = document.getElementById('empty-barbers-state');
  const countActive = document.getElementById('count-active-barbers');
  const statTotal = document.getElementById('stat-total-barbers');
  const tabCount = document.getElementById('tab-count-barbers');

  if (countActive) countActive.textContent = barbers.length;
  if (statTotal) statTotal.textContent = barbers.length;
  if (tabCount) tabCount.textContent = barbers.length;

  if (!container) return;

  if (barbers.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  container.innerHTML = barbers.map((barber, index) => {
    const isFirst = index === 0;
    const isLast = index === barbers.length - 1;
    const safePhoto = resolvePhotoSrc(barber.photo || 'assets/images/eduardo.jpeg');
    const safeName = escapeHtml(barber.name);
    const safeChair = escapeHtml(barber.chair);
    const safeBadge = escapeHtml(barber.badge || barber.name);
    const safeSpecialty = escapeHtml(barber.specialty || 'Profissional da Cadeira');

    return `
    <div class="border border-neutral-800 bg-[#161616] p-4 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group hover:border-neutral-700 transition-all shadow-md">
      <div class="flex items-center gap-4 min-w-0">
        <div class="w-16 h-16 bg-black border border-neutral-800 rounded-sm overflow-hidden shrink-0 relative">
          <img src="${safePhoto}" alt="${safeName}" class="w-full h-full object-cover">
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <span class="px-2 py-0.5 bg-neutral-900 border border-neutral-700 text-white font-mono text-[9px] font-bold uppercase rounded-sm">
              ${safeChair}
            </span>
            <span class="font-mono text-[10px] text-neutral-400 uppercase">
              ${safeBadge}
            </span>
          </div>
          <h4 class="font-title text-xl text-white uppercase tracking-wider truncate leading-tight">${safeName}</h4>
          <p class="font-sans text-xs text-neutral-400 truncate mt-0.5">${safeSpecialty}</p>
        </div>
      </div>

      <div class="flex items-center gap-1.5 self-end sm:self-auto shrink-0 font-mono text-xs">
        <button
          onclick="moveBarber(${index}, -1)"
          ${isFirst ? 'disabled class="opacity-20 cursor-not-allowed px-2 py-1.5"' : 'class="px-2 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-sm"'}
          title="Mover para cima"
        >
          <i class="fa-solid fa-arrow-up"></i>
        </button>
        <button
          onclick="moveBarber(${index}, 1)"
          ${isLast ? 'disabled class="opacity-20 cursor-not-allowed px-2 py-1.5"' : 'class="px-2 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-sm"'}
          title="Mover para baixo"
        >
          <i class="fa-solid fa-arrow-down"></i>
        </button>
        <button
          onclick="openEditBarberModal('${barber.id}')"
          class="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white rounded-sm flex items-center gap-1"
          title="Editar dados do barbeiro"
        >
          <i class="fa-solid fa-pen-to-square text-[10px]"></i>
          <span class="text-[10px]">Editar</span>
        </button>
        <button
          onclick="deleteBarber('${barber.id}')"
          class="px-3 py-1.5 bg-neutral-900 hover:bg-white text-neutral-400 hover:text-black border border-neutral-700/60 rounded-sm transition-colors"
          title="Remover barbeiro"
        >
          <i class="fa-solid fa-trash text-[10px]"></i>
        </button>
      </div>
    </div>
    `;
  }).join('');
}

function setBarberPhotoInputMode(mode) {
  barberPhotoInputMode = mode;
  const tabUpload = document.getElementById('barber-tab-mode-upload');
  const tabUrl = document.getElementById('barber-tab-mode-url');
  const dropZone = document.getElementById('barber-drop-zone');
  const urlZone = document.getElementById('barber-url-zone');

  if (mode === 'upload') {
    dropZone.classList.remove('hidden');
    urlZone.classList.add('hidden');
    tabUpload.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-white bg-white/10 text-white rounded-sm transition-colors text-center';
    tabUrl.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white rounded-sm transition-colors text-center';
  } else {
    dropZone.classList.add('hidden');
    urlZone.classList.remove('hidden');
    tabUrl.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-white bg-white/10 text-white rounded-sm transition-colors text-center';
    tabUpload.className = 'py-2 px-3 text-[11px] uppercase font-bold border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white rounded-sm transition-colors text-center';
  }
}

async function handleBarberFileSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Por favor seleciona uma imagem válida.', 'error');
    return;
  }
  try {
    const compressed = await compressImageFile(file, 800, 0.85);
    currentPreparedBarberPhoto = compressed;
    const box = document.getElementById('barber-preview-box');
    const img = document.getElementById('barber-preview-img');
    const meta = document.getElementById('barber-preview-meta');
    img.src = compressed;
    meta.textContent = `Pronta (${Math.round(compressed.length * 3 / 4 / 1024)} KB)`;
    box.classList.remove('hidden');
    showToast('Foto do barbeiro carregada.', 'success');
  } catch (err) {
    showToast('Erro ao processar foto.', 'error');
  }
}

function handleBarberDragOver(e) {
  e.preventDefault();
  document.getElementById('barber-drop-zone').classList.add('border-white', 'bg-neutral-900');
}
function handleBarberDragLeave(e) {
  e.preventDefault();
  document.getElementById('barber-drop-zone').classList.remove('border-white', 'bg-neutral-900');
}
function handleBarberFileDrop(e) {
  e.preventDefault();
  document.getElementById('barber-drop-zone').classList.remove('border-white', 'bg-neutral-900');
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleBarberFileSelect({ target: { files: e.dataTransfer.files } });
  }
}
function handleBarberUrlInput(e) {
  const url = e.target.value.trim();
  const box = document.getElementById('barber-preview-box');
  const img = document.getElementById('barber-preview-img');
  const meta = document.getElementById('barber-preview-meta');
  if (url.length > 3) {
    img.src = url;
    meta.textContent = 'Link externo / local';
    box.classList.remove('hidden');
    currentPreparedBarberPhoto = url;
  } else {
    box.classList.add('hidden');
    currentPreparedBarberPhoto = null;
  }
}
function clearBarberPhotoPreview() {
  document.getElementById('barber-preview-box').classList.add('hidden');
  document.getElementById('barber-file-input').value = '';
  currentPreparedBarberPhoto = null;
}

function handleAddBarber(e) {
  e.preventDefault();
  const name = document.getElementById('barber-name').value.trim().toUpperCase();
  const chair = document.getElementById('barber-chair').value.trim().toUpperCase();
  const badge = document.getElementById('barber-badge').value.trim() || name;
  const specialty = document.getElementById('barber-specialty').value.trim();
  const bookingUrl = document.getElementById('barber-booking-url').value.trim() || 'https://buk.pt/barbearia-clandestina';
  const icon = document.getElementById('barber-icon').value || 'fa-scissors';

  if (!name || !chair) {
    showToast('Preenche o nome do barbeiro e a identificação da cadeira.', 'error');
    return;
  }

  const photo = currentPreparedBarberPhoto || 'assets/images/eduardo.jpeg';

  const barbers = getStoredBarbers();
  const newBarber = {
    id: 'barber-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    chair: chair,
    name: name,
    badge: badge,
    photo: photo,
    specialty: specialty || 'Profissional da Cadeira',
    bookingUrl: bookingUrl,
    icon: icon,
    borderTopColor: 'border-t-white'
  };

  barbers.push(newBarber);

  if (saveBarbers(barbers)) {
    showToast(`Barbeiro ${name} adicionado com sucesso à equipa!`, 'success');
    document.getElementById('add-barber-form').reset();
    clearBarberPhotoPreview();
  }
}

function openEditBarberModal(id) {
  const barbers = getStoredBarbers();
  const barber = barbers.find(b => b.id === id);
  if (!barber) return;

  document.getElementById('edit-barber-id').value = barber.id;
  document.getElementById('edit-barber-name').value = barber.name;
  document.getElementById('edit-barber-chair').value = barber.chair;
  document.getElementById('edit-barber-badge').value = barber.badge || barber.name;
  document.getElementById('edit-barber-specialty').value = barber.specialty || '';
  document.getElementById('edit-barber-booking-url').value = barber.bookingUrl || 'https://buk.pt/barbearia-clandestina';
  document.getElementById('edit-barber-icon').value = barber.icon || 'fa-scissors';
  document.getElementById('edit-barber-photo-preview').src = resolvePhotoSrc(barber.photo || 'assets/images/eduardo.jpeg');
  document.getElementById('edit-barber-photo-url').value = '';
  currentEditBarberPhoto = barber.photo;

  const modal = document.getElementById('edit-barber-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditBarberModal() {
  const modal = document.getElementById('edit-barber-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function handleEditBarberFileSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const compressed = await compressImageFile(file, 800, 0.85);
    currentEditBarberPhoto = compressed;
    document.getElementById('edit-barber-photo-preview').src = compressed;
  } catch (err) {}
}

function handleEditBarberUrlInput(e) {
  const url = e.target.value.trim();
  if (url.length > 3) {
    currentEditBarberPhoto = url;
    document.getElementById('edit-barber-photo-preview').src = url;
  }
}

function saveEditedBarber(e) {
  e.preventDefault();
  const id = document.getElementById('edit-barber-id').value;
  const name = document.getElementById('edit-barber-name').value.trim().toUpperCase();
  const chair = document.getElementById('edit-barber-chair').value.trim().toUpperCase();
  const badge = document.getElementById('edit-barber-badge').value.trim() || name;
  const specialty = document.getElementById('edit-barber-specialty').value.trim();
  const bookingUrl = document.getElementById('edit-barber-booking-url').value.trim() || 'https://buk.pt/barbearia-clandestina';
  const icon = document.getElementById('edit-barber-icon').value || 'fa-scissors';

  const barbers = getStoredBarbers();
  const idx = barbers.findIndex(b => b.id === id);
  if (idx === -1) return;

  barbers[idx].name = name;
  barbers[idx].chair = chair;
  barbers[idx].badge = badge;
  barbers[idx].specialty = specialty;
  barbers[idx].bookingUrl = bookingUrl;
  barbers[idx].icon = icon;
  if (currentEditBarberPhoto) {
    barbers[idx].photo = currentEditBarberPhoto;
  }

  if (saveBarbers(barbers)) {
    closeEditBarberModal();
    showToast(`Barbeiro ${name} atualizado com sucesso.`, 'success');
  }
}

function deleteBarber(id) {
  if (!confirm('Tens a certeza de que desejas remover esta cadeira/barbeiro da equipa?')) return;
  const barbers = getStoredBarbers().filter(b => b.id !== id);
  if (saveBarbers(barbers)) {
    showToast('Barbeiro removido da equipa.', 'info');
  }
}

function moveBarber(index, direction) {
  const barbers = getStoredBarbers();
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= barbers.length) return;
  const temp = barbers[index];
  barbers[index] = barbers[targetIndex];
  barbers[targetIndex] = temp;
  saveBarbers(barbers);
}

function restoreFactoryBarbers() {
  if (!confirm('Repor as 3 cadeiras e barbeiros originais de fábrica (Eduardo, Fábio e Pedro)?')) return;
  saveBarbers([...DEFAULT_FACTORY_BARBERS]);
  showToast('Barbeiros originais de fábrica repostos com sucesso.', 'success');
}

/* ========================================================
   ATUALIZAÇÃO DE ESTATÍSTICAS GERAIS DO DASHBOARD
   ======================================================== */
function updateDashboardStats() {
  // 0. Serviços e Preços
  const services = getStoredServices();
  const serviceCount = services.length;
  const elServices = document.getElementById('stat-total-services');
  const elTabServices = document.getElementById('tab-count-services');
  const elActiveServices = document.getElementById('count-active-services');
  if (elServices) elServices.textContent = serviceCount;
  if (elTabServices) elTabServices.textContent = serviceCount;
  if (elActiveServices) elActiveServices.textContent = serviceCount;

  // 1. Barbeiros
  const barbers = getStoredBarbers();
  const barberCount = barbers.length;
  const elBarbers = document.getElementById('stat-total-barbers');
  const elTabBarbers = document.getElementById('tab-count-barbers');
  const elActiveBarbers = document.getElementById('count-active-barbers');
  if (elBarbers) elBarbers.textContent = barberCount;
  if (elTabBarbers) elTabBarbers.textContent = barberCount;
  if (elActiveBarbers) elActiveBarbers.textContent = barberCount;

  // 2. Fotos
  const photos = getStoredPhotos();
  const photoCount = photos.length;
  const elPhotos = document.getElementById('stat-total-photos');
  const elTabPhotos = document.getElementById('tab-count-photos');
  const elActivePhotos = document.getElementById('count-active-photos');
  if (elPhotos) elPhotos.textContent = photoCount;
  if (elTabPhotos) elTabPhotos.textContent = photoCount;
  if (elActivePhotos) elActivePhotos.textContent = photoCount;

  // 3. Feedbacks
  const feedbacks = getStoredFeedbacks();
  const feedbackCount = feedbacks.length;
  const elFeedbacks = document.getElementById('stat-total-feedbacks');
  const elTabFeedbacks = document.getElementById('tab-count-feedbacks');
  const elActiveFeedbacks = document.getElementById('count-active-feedbacks');
  if (elFeedbacks) elFeedbacks.textContent = feedbackCount;
  if (elTabFeedbacks) elTabFeedbacks.textContent = feedbackCount;
  if (elActiveFeedbacks) elActiveFeedbacks.textContent = feedbackCount;

  // 4. Média de estrelas
  const elAvg = document.getElementById('stat-avg-rating');
  if (elAvg) {
    if (feedbackCount === 0) {
      elAvg.textContent = '5.0 ★';
    } else {
      const sum = feedbacks.reduce((acc, f) => acc + (Number(f.rating) || 5), 0);
      const avg = (sum / feedbackCount).toFixed(1);
      elAvg.textContent = `${avg} ★`;
    }
  }

  // 5. Espaço usado
  updateStorageStats();
}

function updateStorageStats() {
  let totalBytes = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('clandestina_')) {
      const val = localStorage.getItem(key);
      if (val) totalBytes += (key.length + val.length) * 2;
    }
  }
  const kb = Math.round(totalBytes / 1024);
  const el = document.getElementById('stat-storage-used');
  if (el) el.textContent = `~${kb} KB em cache`;
}

/* ========================================================
   MODAL DE ALTERAÇÃO DE PALAVRA-PASSE
   ======================================================== */
function openChangePasswordModal() {
  const alertBox = document.getElementById('pwd-modal-alert');
  if (alertBox) alertBox.classList.add('hidden');
  const form = document.getElementById('change-pwd-form');
  if (form) form.reset();
  const modal = document.getElementById('password-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeChangePasswordModal() {
  const modal = document.getElementById('password-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

async function handleChangePassword(e) {
  e.preventDefault();
  const current = document.getElementById('pwd-current').value;
  const newPwd = document.getElementById('pwd-new').value;
  const confirmPwd = document.getElementById('pwd-confirm').value;
  const alertBox = document.getElementById('pwd-modal-alert');

  if (newPwd !== confirmPwd) {
    alertBox.textContent = 'A nova palavra-passe e a confirmação não coincidem.';
    alertBox.classList.remove('hidden');
    return;
  }

  const storedHash = localStorage.getItem(STORAGE_KEY_PASS_HASH) || DEFAULT_PASS_HASH;
  const currentHash = await sha256(current);

  if (currentHash !== storedHash) {
    alertBox.textContent = 'Palavra-passe atual incorreta.';
    alertBox.classList.remove('hidden');
    return;
  }

  const newHash = await sha256(newPwd);
  localStorage.setItem(STORAGE_KEY_PASS_HASH, newHash);

  closeChangePasswordModal();
  showToast('Palavra-passe de administrador alterada com sucesso!', 'success');
}

/* ========================================================
   SISTEMA DE TOASTS VISUAIS
   ======================================================== */
/* ========================================================
   GESTÃO DE PREÇOS E SERVIÇOS (LOCALSTORAGE & TEMPO REAL)
   ======================================================== */
let servicesFilterTerm = '';

function getStoredServices() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SERVICES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Erro ao ler serviços do localStorage:', e);
  }
  return [...DEFAULT_FACTORY_SERVICES];
}

function saveServices(services) {
  try {
    localStorage.setItem(STORAGE_KEY_SERVICES, JSON.stringify(services));
    markLocalDataUpdated();
    renderServicesList(servicesFilterTerm);
    updateDashboardStats();
    window.dispatchEvent(new Event('storage'));
    syncToCloudIfConfigured();
    return true;
  } catch (e) {
    showToast('Erro ao guardar alterações nos serviços.', 'error');
    return false;
  }
}

function initServicesManagement() {
  if (!localStorage.getItem(STORAGE_KEY_SERVICES)) {
    localStorage.setItem(STORAGE_KEY_SERVICES, JSON.stringify(DEFAULT_FACTORY_SERVICES));
  }
  renderServicesList();
  updateDashboardStats();
}

function handleFilterServices(e) {
  servicesFilterTerm = (e.target.value || '').trim().toLowerCase();
  renderServicesList(servicesFilterTerm);
}

function renderServicesList(filterTerm = '') {
  const allServices = getStoredServices();
  const container = document.getElementById('services-list');
  const emptyState = document.getElementById('empty-services-state');
  const countActive = document.getElementById('count-active-services');
  const statTotal = document.getElementById('stat-total-services');
  const tabCount = document.getElementById('tab-count-services');

  if (countActive) countActive.textContent = allServices.length;
  if (statTotal) statTotal.textContent = allServices.length;
  if (tabCount) tabCount.textContent = allServices.length;

  if (!container) return;

  let filtered = allServices;
  if (filterTerm) {
    filtered = allServices.filter(s =>
      (s.name && s.name.toLowerCase().includes(filterTerm)) ||
      (s.numberTag && s.numberTag.toLowerCase().includes(filterTerm)) ||
      (s.badge && s.badge.toLowerCase().includes(filterTerm)) ||
      (s.description && s.description.toLowerCase().includes(filterTerm))
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  container.innerHTML = filtered.map((service, index) => {
    const isHighlighted = Boolean(service.highlighted);
    const borderClass = isHighlighted ? 'border-white bg-[#161616]' : 'border-neutral-800 bg-[#121212]';
    const safeName = escapeHtml(service.name || 'Serviço');
    const safeNumberTag = escapeHtml(service.numberTag || ('#0' + (index + 1)));
    const safeBadge = escapeHtml(service.badge || '');
    const safeNote = escapeHtml(service.note || '');
    const safeDesc = escapeHtml(service.description || '');
    const currentPrice = Number(service.price) || 0;

    return `
    <div class="border ` + borderClass + ` p-5 rounded-sm flex flex-col justify-between gap-4 transition-all hover:border-neutral-500 shadow-lg group">
      <div>
        <div class="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-neutral-400 border-b border-neutral-800/80 pb-3 mb-3">
          <div class="flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full ` + (isHighlighted ? 'bg-amber-400 animate-pulse' : 'bg-white') + `"></span>
            <span class="text-white font-bold">` + safeNumberTag + `</span>
          </div>
          <div class="flex items-center gap-1.5">
            ` + (isHighlighted ? '<span class="px-2 py-0.5 bg-white text-black font-bold text-[9px] rounded-sm">★ MAIS PEDIDO</span>' : '') + `
            <span class="text-neutral-500 font-mono text-[10px]">` + safeBadge + `</span>
          </div>
        </div>

        <div class="flex items-start justify-between gap-3 mb-2">
          <h3 class="font-title text-2xl text-white uppercase tracking-wide group-hover:text-neutral-100 transition-colors">
            ` + safeName + `
          </h3>
          <button
            type="button"
            onclick="openEditServiceModal('` + service.id + `')"
            class="px-2.5 py-1 bg-neutral-900 hover:bg-white text-neutral-400 hover:text-black border border-neutral-800 hover:border-white rounded-sm font-mono text-[10px] uppercase transition-all flex items-center gap-1 shrink-0"
            title="Editar nome, descrição ou destaque deste serviço"
          >
            <i class="fa-solid fa-pen-to-square"></i>
            <span>Editar</span>
          </button>
        </div>

        <p class="font-sans text-xs text-neutral-400 leading-relaxed mb-4 line-clamp-2">
          ` + safeDesc + `
        </p>
      </div>

      <!-- Área de Edição Rápida de Preço -->
      <div class="pt-3 border-t border-neutral-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-black/40 p-3 rounded-sm border border-neutral-850">
        <div class="font-mono text-xs">
          <div class="text-[10px] text-neutral-500 uppercase tracking-wider">Preço Atual</div>
          <div class="flex items-baseline gap-2">
            <span class="font-title text-3xl ` + (isHighlighted ? 'text-white' : 'text-neutral-200') + `">
              ` + currentPrice + ` €
            </span>
            ` + (safeNote ? `<span class="text-[10px] text-neutral-400 lowercase font-mono">(` + safeNote + `)</span>` : '') + `
          </div>
        </div>

        <!-- Formulário Rápido de Alteração -->
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <div class="relative w-24">
            <input
              type="number"
              step="0.5"
              min="0"
              id="quick-price-` + service.id + `"
              value="` + currentPrice + `"
              aria-label="Novo valor para ` + safeName + `"
              class="w-full bg-[#181818] border border-neutral-700 focus:border-white p-2.5 text-white font-mono font-bold text-center text-sm rounded-sm outline-none transition-all"
              onkeydown="if(event.key === 'Enter') quickSaveServicePrice('` + service.id + `')"
            >
            <span class="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 font-bold text-xs pointer-events-none">€</span>
          </div>

          <button
            type="button"
            onclick="quickSaveServicePrice('` + service.id + `')"
            class="px-4 py-2.5 bg-white hover:bg-neutral-200 text-black font-title text-sm uppercase tracking-wider rounded-sm transition-all font-bold shadow-md active:scale-95 flex items-center gap-1.5 whitespace-nowrap"
            title="Gravar novo preço imediatamente"
          >
            <i class="fa-solid fa-floppy-disk text-xs"></i>
            <span>Guardar</span>
          </button>
        </div>
      </div>
    </div>
    `;
  }).join('');
}

function quickSaveServicePrice(serviceId) {
  const input = document.getElementById('quick-price-' + serviceId);
  if (!input) return;

  const newPrice = parseFloat(input.value);
  if (isNaN(newPrice) || newPrice < 0) {
    showToast('Insere um valor válido em euros.', 'error');
    return;
  }

  const services = getStoredServices();
  const serviceIndex = services.findIndex(s => s.id === serviceId);
  if (serviceIndex === -1) {
    showToast('Serviço não encontrado.', 'error');
    return;
  }

  const oldPrice = services[serviceIndex].price;
  services[serviceIndex].price = newPrice;

  if (saveServices(services)) {
    showToast('Preço de "' + services[serviceIndex].name + '" atualizado de ' + oldPrice + ' € para ' + newPrice + ' € com sucesso!', 'success');
  }
}

function openEditServiceModal(serviceId) {
  const services = getStoredServices();
  const service = services.find(s => s.id === serviceId);
  if (!service) return;

  document.getElementById('edit-service-id').value = service.id;
  document.getElementById('edit-service-name').value = service.name || '';
  document.getElementById('edit-service-price').value = service.price || 0;
  document.getElementById('edit-service-numbertag').value = service.numberTag || '';
  document.getElementById('edit-service-badge').value = service.badge || '';
  document.getElementById('edit-service-note').value = service.note || '';
  document.getElementById('edit-service-description').value = service.description || '';
  document.getElementById('edit-service-highlighted').checked = Boolean(service.highlighted);

  const displayTag = document.getElementById('edit-service-tag-display');
  if (displayTag) displayTag.textContent = service.numberTag || service.name;

  const modal = document.getElementById('edit-service-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeEditServiceModal() {
  const modal = document.getElementById('edit-service-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function saveEditedService(event) {
  event.preventDefault();
  const id = document.getElementById('edit-service-id').value;
  const name = document.getElementById('edit-service-name').value.trim();
  const price = parseFloat(document.getElementById('edit-service-price').value);
  const numberTag = document.getElementById('edit-service-numbertag').value.trim();
  const badge = document.getElementById('edit-service-badge').value.trim();
  const note = document.getElementById('edit-service-note').value.trim();
  const description = document.getElementById('edit-service-description').value.trim();
  const highlighted = document.getElementById('edit-service-highlighted').checked;

  if (!name || isNaN(price) || price < 0) {
    showToast('Preenche o nome do serviço e um preço válido.', 'error');
    return;
  }

  const services = getStoredServices();
  const serviceIndex = services.findIndex(s => s.id === id);
  if (serviceIndex === -1) {
    showToast('Serviço não encontrado.', 'error');
    return;
  }

  services[serviceIndex].name = name;
  services[serviceIndex].price = price;
  services[serviceIndex].numberTag = numberTag || services[serviceIndex].numberTag;
  services[serviceIndex].badge = badge || services[serviceIndex].badge;
  services[serviceIndex].note = note;
  services[serviceIndex].description = description;
  services[serviceIndex].highlighted = highlighted;

  if (saveServices(services)) {
    closeEditServiceModal();
    showToast('Serviço "' + name + '" atualizado com sucesso para ' + price + ' €!', 'success');
  }
}

function restoreFactoryServices() {
  if (!confirm('Tens a certeza que queres repor todos os preços e serviços originais da barbearia? Todas as alterações personalizadas serão repostas.')) {
    return;
  }

  saveServices([...DEFAULT_FACTORY_SERVICES]);
  showToast('Tabela de preços original reposta com sucesso.', 'success');
}


function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');

  const bgClass = type === 'success' ? 'bg-[#141414] border-white text-white' :
                  type === 'error'   ? 'bg-[#181818] border-neutral-400 text-white' :
                                       'bg-[#141414] border-neutral-700 text-neutral-200';

  const icon = type === 'success' ? 'fa-circle-check text-white' :
               type === 'error'   ? 'fa-circle-exclamation text-white' :
                                    'fa-info-circle text-neutral-400';

  toast.className = `p-3.5 border border-l-4 rounded-sm shadow-2xl font-mono text-xs flex items-center gap-3 transition-all duration-300 transform translate-x-4 opacity-0 ${bgClass}`;
  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-x-4', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-x-4');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ========================================================
   PUBLICAÇÃO, EXPORTAÇÃO JSON & SINCRONIZAÇÃO NA CLOUD
   ======================================================== */
function markLocalDataUpdated(ts = Date.now()) {
  try {
    localStorage.setItem(STORAGE_KEY_UPDATED_AT, String(ts));
  } catch (e) {}
}

function getEffectiveCloudConfig() {
  const staticCfg = window.CLANDESTINA_CLOUD || {};
  let localCfg = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CLOUD_CFG);
    if (raw) localCfg = JSON.parse(raw) || {};
  } catch (e) {}

  return {
    supabaseUrl: (localCfg.supabaseUrl || staticCfg.supabaseUrl || '').trim().replace(/\/+$/, ''),
    supabaseAnonKey: (localCfg.supabaseAnonKey || staticCfg.supabaseAnonKey || '').trim(),
    tableName: (localCfg.tableName || staticCfg.tableName || 'clandestina_state').trim(),
    rowId: (localCfg.rowId || staticCfg.rowId || 'production').trim()
  };
}

function isCloudConfigured() {
  const cfg = getEffectiveCloudConfig();
  return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
}

function updateCloudStatusBadge(customLabel = null, isOk = null) {
  const badge = document.getElementById('cloud-status-badge');
  if (!badge) return;

  if (customLabel) {
    badge.textContent = customLabel;
    badge.className = isOk
      ? 'px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-mono text-[9px] uppercase rounded-sm'
      : 'px-2 py-0.5 bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-[9px] uppercase rounded-sm';
    return;
  }

  if (isCloudConfigured()) {
    badge.textContent = 'Cloud Supabase Ligado';
    badge.className = 'px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-mono text-[9px] uppercase rounded-sm';
  } else {
    badge.textContent = 'Modo Local (Este Dispositivo)';
    badge.className = 'px-2 py-0.5 bg-neutral-900 border border-neutral-700 text-neutral-400 font-mono text-[9px] uppercase rounded-sm';
  }
}

function buildSiteDataPayload() {
  const updatedAt = parseInt(localStorage.getItem(STORAGE_KEY_UPDATED_AT) || '0', 10) || Date.now();
  return {
    version: 1,
    updatedAt,
    barbers: getStoredBarbers(),
    photos: getStoredPhotos(),
    feedbacks: getStoredFeedbacks(),
    services: getStoredServices()
  };
}

function applySiteDataPayload(payload, markTs = true) {
  if (!payload || typeof payload !== 'object') return false;
  if (Array.isArray(payload.photos)) localStorage.setItem(STORAGE_KEY_PHOTOS, JSON.stringify(payload.photos));
  if (Array.isArray(payload.feedbacks)) localStorage.setItem(STORAGE_KEY_FEEDBACKS, JSON.stringify(payload.feedbacks));
  if (Array.isArray(payload.barbers)) localStorage.setItem(STORAGE_KEY_BARBERS, JSON.stringify(payload.barbers));
  if (Array.isArray(payload.services)) localStorage.setItem(STORAGE_KEY_SERVICES, JSON.stringify(payload.services));
  if (markTs) {
    markLocalDataUpdated(Number(payload.updatedAt) || Date.now());
  }
  renderPhotosList();
  renderFeedbacksList();
  renderBarbersList();
  renderServicesList(servicesFilterTerm);
  updateDashboardStats();
  window.dispatchEvent(new Event('storage'));
  return true;
}

function exportSiteDataJson() {
  const payload = buildSiteDataPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'site-data.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Ficheiro site-data.json exportado! Substitui-o em assets/data/site-data.json para publicar.', 'success');
}

function importSiteDataJson(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      const hasKnownKeys = Array.isArray(parsed.photos) || Array.isArray(parsed.feedbacks) || Array.isArray(parsed.barbers) || Array.isArray(parsed.services);
      if (!hasKnownKeys) {
        showToast('Ficheiro JSON inválido ou sem dados da barbearia.', 'error');
        return;
      }
      applySiteDataPayload(parsed, true);
      syncToCloudIfConfigured();
      showToast('Backup JSON importado e aplicado com sucesso!', 'success');
    } catch (err) {
      showToast('Erro ao ler ficheiro JSON. Verifica o formato.', 'error');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

let cloudSyncTimer = null;
function syncToCloudIfConfigured(immediate = false) {
  if (!isCloudConfigured()) return;
  clearTimeout(cloudSyncTimer);
  const run = async () => {
    const ok = await pushToCloud(false);
    if (ok) {
      updateCloudStatusBadge('Sincronizado na Cloud', true);
    }
  };
  if (immediate) {
    run();
  } else {
    cloudSyncTimer = setTimeout(run, 400);
  }
}

async function pushToCloud(showNotifications = true) {
  const cfg = getEffectiveCloudConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    if (showNotifications) showToast('Configura primeiro o URL e a Key do Supabase.', 'error');
    return false;
  }

  const payload = buildSiteDataPayload();
  const endpoint = `${cfg.supabaseUrl}/rest/v1/${encodeURIComponent(cfg.tableName)}?on_conflict=id`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': cfg.supabaseAnonKey,
        'Authorization': `Bearer ${cfg.supabaseAnonKey}`,
        'Prefer': 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify({
        id: cfg.rowId,
        data: payload,
        updated_at: new Date(payload.updatedAt).toISOString()
      })
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${errText}`);
    }

    if (showNotifications) {
      showToast('Dados publicados na Cloud com sucesso!', 'success');
    }
    updateCloudStatusBadge('Sincronizado na Cloud', true);
    return true;
  } catch (err) {
    console.warn('Falha ao publicar na Cloud:', err);
    updateCloudStatusBadge('Erro na Cloud', false);
    if (showNotifications) {
      showToast('Erro ao ligar ao Supabase. Confirma o URL, Key e tabela SQL.', 'error');
    }
    return false;
  }
}

async function pullFromCloud(silent = false) {
  const cfg = getEffectiveCloudConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    if (!silent) showToast('Preenche o URL e a Key do Supabase primeiro.', 'error');
    return false;
  }

  const endpoint = `${cfg.supabaseUrl}/rest/v1/${encodeURIComponent(cfg.tableName)}?id=eq.${encodeURIComponent(cfg.rowId)}&select=data,updated_at`;
  try {
    const res = await fetch(endpoint, {
      headers: {
        'apikey': cfg.supabaseAnonKey,
        'Authorization': `Bearer ${cfg.supabaseAnonKey}`
      },
      cache: 'no-store'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0 && rows[0].data) {
      const remoteData = rows[0].data;
      const remoteTs = Number(remoteData.updatedAt) || new Date(rows[0].updated_at || 0).getTime() || 0;
      const localTs = parseInt(localStorage.getItem(STORAGE_KEY_UPDATED_AT) || '0', 10);
      if (!silent || remoteTs > localTs) {
        applySiteDataPayload(remoteData, true);
        if (!silent) showToast('Dados descarregados da Cloud com sucesso!', 'success');
      }
      updateCloudStatusBadge('Sincronizado na Cloud', true);
      return true;
    } else if (!silent) {
      showToast('Ainda não existem dados guardados na Cloud.', 'info');
    }
  } catch (err) {
    console.warn('Erro ao ler da Cloud:', err);
    if (!silent) showToast('Não foi possível ler da Cloud. Verifica as credenciais.', 'error');
  }
  return false;
}

async function hydrateDashboardInitialData() {
  if (isCloudConfigured()) {
    await pullFromCloud(true);
    return;
  }
  // Sem alterações locais anteriores, tentar carregar assets/data/site-data.json
  const hasLocalTimestamp = Boolean(localStorage.getItem(STORAGE_KEY_UPDATED_AT));
  if (!hasLocalTimestamp) {
    try {
      const res = await fetch(`assets/data/site-data.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        applySiteDataPayload(data, false);
      }
    } catch (e) {}
  }
}

function openCloudSyncModal() {
  const cfg = getEffectiveCloudConfig();
  const urlInput = document.getElementById('cloud-supabase-url');
  const keyInput = document.getElementById('cloud-supabase-key');
  const alertBox = document.getElementById('cloud-modal-alert');

  if (urlInput) urlInput.value = cfg.supabaseUrl;
  if (keyInput) keyInput.value = cfg.supabaseAnonKey;
  if (alertBox) alertBox.classList.add('hidden');

  const modal = document.getElementById('cloud-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeCloudSyncModal() {
  const modal = document.getElementById('cloud-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

async function saveCloudConfigAndSync(event) {
  event.preventDefault();
  const url = (document.getElementById('cloud-supabase-url').value || '').trim().replace(/\/+$/, '');
  const key = (document.getElementById('cloud-supabase-key').value || '').trim();
  const alertBox = document.getElementById('cloud-modal-alert');

  if (!url || !key) {
    if (alertBox) {
      alertBox.textContent = 'Preenche ambos os campos (Project URL e Anon Key).';
      alertBox.classList.remove('hidden');
    }
    return;
  }

  localStorage.setItem(STORAGE_KEY_CLOUD_CFG, JSON.stringify({ supabaseUrl: url, supabaseAnonKey: key }));
  updateCloudStatusBadge('A publicar...', false);

  const ok = await pushToCloud(true);
  if (ok) {
    closeCloudSyncModal();
  } else if (alertBox) {
    alertBox.textContent = 'Ligação falhou. Confirma se executaste o SQL no Supabase e se o URL/Key estão corretos.';
    alertBox.classList.remove('hidden');
  }
}

function clearCloudConfig() {
  localStorage.removeItem(STORAGE_KEY_CLOUD_CFG);
  const urlInput = document.getElementById('cloud-supabase-url');
  const keyInput = document.getElementById('cloud-supabase-key');
  if (urlInput) urlInput.value = '';
  if (keyInput) keyInput.value = '';
  updateCloudStatusBadge();
  showToast('Sincronização Cloud desligada neste dispositivo.', 'info');
  closeCloudSyncModal();
}

/* ========================================================
   INICIALIZAÇÃO NO CARREGAMENTO DA PÁGINA
   ======================================================== */
window.addEventListener('DOMContentLoaded', () => {
  checkLockout();

  if (checkActiveSession()) {
    startDashboardSession();
  } else {
    const authScreen = document.getElementById('auth-screen');
    const appEl = document.getElementById('dashboard-app');
    if (authScreen) authScreen.classList.remove('hidden');
    if (appEl) appEl.classList.add('hidden');
  }
});
