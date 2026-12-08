/**
 * QURAN AI — Real-Time Quran Recitation & Memorization Engine
 * - Authentic Uthmani Text via AlQuran Cloud API (114 Surahs, 6,236 Ayahs) + Local Cache
 * - Dual ASR Pipeline:
 *     1. Primary: Secure Backend Proxy streaming audio chunks to Whisper Quran ASR
 *     2. Fallback: Web Speech API (ar-SA) with Arabic Uthmani Phonetic & Levenshtein Alignment
 * - Real-time Web Audio API Waveform Visualizer & MediaRecorder Playback
 */

(() => {
  'use strict';

  // =========================================================================
  // 1. INTERNATIONALIZATION (AR / FR / EN)
  // =========================================================================
  const I18N = {
    ar: {
      brandSubtitle: 'المصحف التفاعلي الذكي',
      guestUser: 'قارئ زائر',
      localMode: 'حفظ محلي',
      syncedAccount: 'حساب مفعّل',
      signInBtn: 'تسجيل الدخول',
      versesVerified: 'آية متقنة',
      accuracyRate: 'دقة المطابقة',
      dayStreak: 'أيام المتابعة',
      navMushaf: 'المصحف والتلاوة الحية',
      navIndex: 'فهرس السور (114)',
      navRevision: 'جلسات المراجعة والحفظ',
      navEngine: 'إعدادات محرك AI والصوت',
      browserAsrLabel: 'محرك المتصفح الصوتي',
      browserAsrDesc: 'يعمل محلياً بدون خادم. اربط خادم Whisper ASR من الإعدادات لدقة قرآنية فائقة.',
      whisperAsrLabel: 'محرك Whisper AI متصل',
      whisperAsrDesc: 'متصل بالخادم الآمن للتعرف الصوتي القرآني المتقدم.',
      installApp: 'تثبيت التطبيق على الجهاز',
      allSurahsBtn: '114 سورة',
      hideVerses: 'إخفاء للحفظ',
      referenceReciter: 'القارئ المرجعي:',
      listenVerse: 'استماع للآية الحالية',
      playMyRecitation: 'سماع تسجيلي',
      honestDisclaimer: 'التحقق يتم على مستوى تطابق الكلمات القرآنية ومخارج الحروف الأساسية. لا يدّعي النظام تقييم أحكام التجويد التفصيلية (كالمدود والغنة) دون نموذج صوتي متخصص.',
      loadingQuran: 'جاري تحميل النص القرآني العثماني الموثق...',
      liveTranscriptTitle: 'البث الصوتي المباشر والتعرف اللحظي:',
      legendMatch: 'صحيح',
      legendUncertain: 'غير مؤكد',
      legendMismatch: 'خطأ / اختلاف',
      micPrompt: 'اضغط على زر الميكروفون بالأسفل وابدأ التلاوة...',
      hesitationPrompt: 'توقفت عند الكلمة التالية؟',
      hintNextWord: 'أظهر الكلمة التالية',
      startReciting: 'ابدأ التلاوة',
      stopReciting: 'إيقاف التلاوة',
      micReady: 'الميكروفون جاهز',
      micListening: 'جاري الاستماع ومطابقة التلاوة...',
      surahIndexTitle: 'فهرس سور القرآن الكريم (114 سورة)',
      filterAll: 'الكل (114)',
      filterMeccan: 'مكية',
      filterMedinan: 'مدنية',
      aiEngineSettingsTitle: 'إعدادات محرك التعرف الصوتي (AI ASR)',
      apiSecurityNote: 'لحماية مفاتيح API الخاصة بك عند النشر على GitHub Pages، يتم إرسال الصوت إلى خادمك الوسيط (Backend Proxy) الذي يتصل بنموذج Whisper القرآني.',
      recognitionModeLabel: 'وضع التعرف الصوتي:',
      backendEndpointLabel: 'رابط خادم التلاوة (Backend API URL):',
      fuzzyThresholdLabel: 'حساسية مطابقة الكلمات (Phonetic Tolerance):',
      saveSettingsBtn: 'حفظ الإعدادات',
      accountTitle: 'حساب القارئ وحفظ التقدم',
      nameLabel: 'الاسم الكامل:',
      emailLabel: 'البريد الإلكتروني:',
      continueAccountBtn: 'متابعة وحفظ الإحصائيات',
      logoutBtn: 'تسجيل الخروج',
      revisionHeading: 'جلسات المراجعة الذكية وتتبع الحفظ',
      revisionSubheading: 'اختر نطاق المراجعة لاختبار حفظك مع إخفاء النص التلقائي وكشف الكلمات عند التلاوة الصحيحة.',
      selectSurahRevision: 'السورة المستهدفة:',
      fromAyah: 'من الآية:',
      toAyah: 'إلى الآية:',
      startRevisionBtn: 'بدء جلسة الحفظ الآن',
      memorizedSurahsTitle: 'سجل التقدم في السور'
    },
    fr: {
      brandSubtitle: 'Assistant Coranique IA',
      guestUser: 'Lecteur Invité',
      localMode: 'Stockage Local',
      syncedAccount: 'Compte Actif',
      signInBtn: 'Connexion',
      versesVerified: 'Versets Validés',
      accuracyRate: 'Précision',
      dayStreak: 'Jours Suivis',
      navMushaf: 'Mushaf & Récitation Live',
      navIndex: 'Index des Sourates (114)',
      navRevision: 'Révision & Mémorisation',
      navEngine: 'Paramètres Moteur IA',
      browserAsrLabel: 'Reconnaissance Navigateur',
      browserAsrDesc: 'Mode local actif. Connectez le serveur Whisper ASR dans les paramètres pour une précision optimale.',
      whisperAsrLabel: 'Moteur Whisper AI Connecté',
      whisperAsrDesc: 'Connecté au serveur sécurisé pour la reconnaissance vocale coranique.',
      installApp: 'Installer l’application',
      allSurahsBtn: '114 Sourates',
      hideVerses: 'Masquer (Hifz)',
      referenceReciter: 'Récitateur :',
      listenVerse: 'Écouter le verset',
      playMyRecitation: 'Mon enregistrement',
      honestDisclaimer: 'La vérification analyse la correspondance lexicale et phonétique des mots coraniques. Les règles détaillées de Tajweed (prolongations, nasalisation) ne sont pas évaluées sans modèle acoustique dédié.',
      loadingQuran: 'Chargement du texte coranique Uthmani authentifié...',
      liveTranscriptTitle: 'Flux audio en direct et reconnaissance :',
      legendMatch: 'Correct',
      legendUncertain: 'Incertain',
      legendMismatch: 'Erreur / Écart',
      micPrompt: 'Appuyez sur le microphone ci-dessous et commencez à réciter...',
      hesitationPrompt: 'Bloqué sur le mot suivant ?',
      hintNextWord: 'Révéler le mot suivant',
      startReciting: 'Réciter',
      stopReciting: 'Arrêter',
      micReady: 'Microphone prêt',
      micListening: 'Écoute et synchronisation en cours...',
      surahIndexTitle: 'Index des 114 Sourates du Coran',
      filterAll: 'Toutes (114)',
      filterMeccan: 'Mecquoise',
      filterMedinan: 'Médinoise',
      aiEngineSettingsTitle: 'Configuration du moteur vocal IA (ASR)',
      apiSecurityNote: 'Pour protéger vos clés API sur GitHub Pages, l’audio est envoyé à votre proxy backend connecté à Whisper.',
      recognitionModeLabel: 'Mode de reconnaissance :',
      backendEndpointLabel: 'URL du serveur Backend :',
      fuzzyThresholdLabel: 'Tolérance phonétique des mots :',
      saveSettingsBtn: 'Enregistrer',
      accountTitle: 'Profil Lecteur & Progression',
      nameLabel: 'Nom complet :',
      emailLabel: 'Adresse e-mail :',
      continueAccountBtn: 'Continuer',
      logoutBtn: 'Déconnexion',
      revisionHeading: 'Sessions de Révision & Mémorisation',
      revisionSubheading: 'Sélectionnez une plage de versets pour tester votre mémorisation avec masquage automatique.',
      selectSurahRevision: 'Sourate cible :',
      fromAyah: 'Du verset :',
      toAyah: 'Au verset :',
      startRevisionBtn: 'Démarrer la session',
      memorizedSurahsTitle: 'Progression par Sourate'
    },
    en: {
      brandSubtitle: 'Real-Time Quran Assistant',
      guestUser: 'Guest Reader',
      localMode: 'Local Storage',
      syncedAccount: 'Active Profile',
      signInBtn: 'Sign In',
      versesVerified: 'Verified Ayahs',
      accuracyRate: 'Accuracy',
      dayStreak: 'Day Streak',
      navMushaf: 'Live Mushaf & Recitation',
      navIndex: '114 Surahs Index',
      navRevision: 'Memorization & Revision',
      navEngine: 'AI ASR Engine Settings',
      browserAsrLabel: 'Browser Speech Engine',
      browserAsrDesc: 'Running locally. Connect a Whisper ASR backend in settings for specialized Quranic accuracy.',
      whisperAsrLabel: 'Whisper AI Engine Connected',
      whisperAsrDesc: 'Connected to secure backend proxy for Quranic speech recognition.',
      installApp: 'Install Web App',
      allSurahsBtn: '114 Surahs',
      hideVerses: 'Hide Text (Hifz)',
      referenceReciter: 'Reference Reciter:',
      listenVerse: 'Play Current Ayah',
      playMyRecitation: 'Play My Recording',
      honestDisclaimer: 'Verification checks word-level Quranic lexical and phonetic alignment. Detailed Tajweed rules (Madd durations, Ghunnah) are not claimed without a dedicated acoustic phoneme model.',
      loadingQuran: 'Loading verified Uthmani Quran text...',
      liveTranscriptTitle: 'Live Audio Stream & Real-Time Recognition:',
      legendMatch: 'Matched',
      legendUncertain: 'Uncertain',
      legendMismatch: 'Mismatch',
      micPrompt: 'Press the microphone button below and start reciting...',
      hesitationPrompt: 'Paused on the next word?',
      hintNextWord: 'Reveal Next Word',
      startReciting: 'Start Reciting',
      stopReciting: 'Stop Reciting',
      micReady: 'Microphone ready',
      micListening: 'Listening & aligning recitation...',
      surahIndexTitle: 'Complete Index of 114 Surahs',
      filterAll: 'All (114)',
      filterMeccan: 'Meccan',
      filterMedinan: 'Medinan',
      aiEngineSettingsTitle: 'AI Speech Recognition (ASR) Settings',
      apiSecurityNote: 'To keep private API keys secure on GitHub Pages, audio is routed through your backend proxy to a Quranic Whisper model.',
      recognitionModeLabel: 'Recognition Mode:',
      backendEndpointLabel: 'Backend Transcription Endpoint URL:',
      fuzzyThresholdLabel: 'Word Phonetic Match Threshold:',
      saveSettingsBtn: 'Save Settings',
      accountTitle: 'Reader Profile & Progress',
      nameLabel: 'Full Name:',
      emailLabel: 'Email Address:',
      continueAccountBtn: 'Save & Continue',
      logoutBtn: 'Sign Out',
      revisionHeading: 'Smart Revision & Memorization Sessions',
      revisionSubheading: 'Choose a verse range to test your memorization with automatic text hiding and word-by-word reveal.',
      selectSurahRevision: 'Target Surah:',
      fromAyah: 'From Ayah:',
      toAyah: 'To Ayah:',
      startRevisionBtn: 'Start Memorization Session',
      memorizedSurahsTitle: 'Surah Progress Log'
    }
  };

  // =========================================================================
  // 2. APPLICATION STATE & PERSISTENCE
  // =========================================================================
  const API_BASE = 'https://api.alquran.cloud/v1';
  const STORAGE_KEY = 'quran_ai_pro_state_v1';

  const state = {
    lang: 'ar',
    surahsList: [], // All 114 Surahs metadata
    currentSurahNumber: 1,
    currentSurahData: null,
    wordsFlatList: [], // Flattened word objects for real-time alignment
    currentWordIndex: 0,
    currentAyahNumber: 1,
    revisionRange: null, // { startAyah, endAyah } or null
    isRecording: false,
    memorizationHidden: false,
    settings: {
      asrProvider: 'hybrid', // 'hybrid' | 'backend' | 'browser'
      backendUrl: '',
      matchThreshold: 0.70
    },
    user: null,
    stats: {
      verifiedWords: 0,
      totalAttempts: 0,
      verifiedAyahs: 0,
      surahProgress: {} // { [surahNum]: { matchedWords, totalWords } }
    },
    lastUserAudioUrl: null
  };

  // Audio & Recognition Runtime Handles
  let audioCtx = null;
  let analyser = null;
  let micStream = null;
  let visualizerFrameId = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let speechRecognition = null;
  let backendChunkInterval = null;
  let hesitationTimer = null;
  let deferredInstallPrompt = null;

  // =========================================================================
  // 3. ARABIC UTHMANI NORMALIZATION & PHONETIC ALIGNMENT ENGINE
  // =========================================================================
  /**
   * Normalizes Quranic Uthmani script into canonical consonantal/phonetic Arabic
   * so spoken ASR output (which lacks Tashkeel & Uthmani dagger alifs) aligns accurately.
   */
  function normalizeArabicQuranic(text) {
    if (!text) return '';
    return text
      // Remove Quranic pause marks & small high letters
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      // Remove Tatweel (kashida)
      .replace(/\u0640/g, '')
      // Normalize Alif Wasla (ٱ) and Hamza variants (أ إ آ) to bare Alif (ا)
      .replace(/[ٱأإآ]/g, 'ا')
      // Normalize Alif Maqsura (ى) to Ya (ي)
      .replace(/ى/g, 'ي')
      // Normalize Ta Marbuta (ة) to Ha (ه) for phonetic pause equivalence
      .replace(/ة/g, 'ه')
      // Normalize Waw/Ya with Hamza
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      // Strip non-Arabic punctuation/numbers
      .replace(/[^\u0621-\u064A\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Computes normalized Levenshtein similarity [0..1] between two Arabic words.
   */
  function computeWordSimilarity(spokenRaw, targetRaw) {
    const a = normalizeArabicQuranic(spokenRaw);
    const b = normalizeArabicQuranic(targetRaw);
    if (!a || !b) return 0;
    if (a === b) return 1.0;

    // Handle Uthmani orthographic omissions (e.g., الرحمان vs الرحمن, الصلوة vs الصلاة)
    const aNoAlif = a.replace(/ا/g, '');
    const bNoAlif = b.replace(/ا/g, '');
    if (aNoAlif.length >= 2 && aNoAlif === bNoAlif) return 0.94;

    const matrix = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }

    const maxLen = Math.max(a.length, b.length);
    return 1 - matrix[a.length][b.length] / maxLen;
  }

  // =========================================================================
  // 4. DOM REFERENCES
  // =========================================================================
  const dom = {
    topLoaderBar: document.getElementById('top-loader-bar'),
    toastContainer: document.getElementById('toast-container'),
    sidebar: document.getElementById('sidebar'),
    surahSelect: document.getElementById('surah-select'),
    revisionSurahSelect: document.getElementById('revision-surah-select'),
    versesFlow: document.getElementById('verses-flow'),
    mushafLoading: document.getElementById('mushaf-loading'),
    surahTitleArabic: document.getElementById('surah-title-arabic'),
    surahSubtitleIntl: document.getElementById('surah-subtitle-intl'),
    surahRevelationBadge: document.getElementById('surah-revelation-badge'),
    surahAyahCount: document.getElementById('surah-ayah-count'),
    bismillahHeader: document.getElementById('bismillah-header'),
    liveTranscriptBox: document.getElementById('live-transcript-box'),
    hesitationHelper: document.getElementById('hesitation-helper'),
    micToggleBtn: document.getElementById('mic-toggle-btn'),
    micBtnLabel: document.getElementById('mic-btn-label'),
    micStatusText: document.getElementById('mic-status-text'),
    visualizerCanvas: document.getElementById('audio-visualizer'),
    referenceAudio: document.getElementById('reference-audio-player'),
    userAudio: document.getElementById('user-audio-player'),
    playUserRecBtn: document.getElementById('play-user-recording-btn')
  };

  // =========================================================================
  // 5. UI HELPERS (LOADER, TOASTS, I18N)
  // =========================================================================
  function setLoadingProgress(percent) {
    dom.topLoaderBar.style.opacity = percent > 0 && percent < 100 ? '1' : '0';
    dom.topLoaderBar.style.width = `${percent}%`;
  }

  function showToast(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    dom.toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 300);
    }, 3600);
  }

  function applyLanguage(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const dict = I18N[lang] || I18N.ar;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    updateEngineStatusUI();
    saveState();
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.lang) state.lang = parsed.lang;
      if (parsed.currentSurahNumber) state.currentSurahNumber = parsed.currentSurahNumber;
      if (parsed.settings) Object.assign(state.settings, parsed.settings);
      if (parsed.user) state.user = parsed.user;
      if (parsed.stats) Object.assign(state.stats, parsed.stats);
    } catch (e) {
      console.warn('Could not restore saved state:', e);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang: state.lang,
          currentSurahNumber: state.currentSurahNumber,
          settings: state.settings,
          user: state.user,
          stats: state.stats
        })
      );
    } catch (e) {
      console.warn('Storage quota warning:', e);
    }
  }

  // =========================================================================
  // 6. AUTHENTIC QURAN DATABASE (ALL 114 SURAHS & 6,236 VERSES)
  // =========================================================================
  async function fetchAllSurahsMetadata() {
    const cacheKey = 'quran_ai_surahs_meta_114';
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      state.surahsList = JSON.parse(cached);
      populateSurahSelectors();
      return;
    }

    setLoadingProgress(25);
    const res = await fetch(`${API_BASE}/surah`);
    if (!res.ok) throw new Error('Failed to fetch Surah metadata');
    const json = await res.json();
    state.surahsList = json.data;
    localStorage.setItem(cacheKey, JSON.stringify(state.surahsList));
    populateSurahSelectors();
    setLoadingProgress(100);
  }

  function populateSurahSelectors() {
    const optionsHtml = state.surahsList
      .map(
        (s) =>
          `<option value="${s.number}">${s.number}. ${s.name} (${s.englishName}) — ${s.numberOfAyahs}</option>`
      )
      .join('');

    dom.surahSelect.innerHTML = optionsHtml;
    dom.revisionSurahSelect.innerHTML = optionsHtml;
    dom.surahSelect.value = String(state.currentSurahNumber);
    dom.revisionSurahSelect.value = String(state.currentSurahNumber);
    renderSurahIndexGrid(state.surahsList);
  }

  async function loadSurah(surahNumber, revisionRange = null) {
    if (state.isRecording) stopRecitation();

    state.currentSurahNumber = Number(surahNumber);
    state.revisionRange = revisionRange;
    dom.surahSelect.value = String(state.currentSurahNumber);
    dom.mushafLoading.classList.remove('hidden');
    dom.versesFlow.innerHTML = '';
    setLoadingProgress(35);

    try {
      const cacheKey = `quran_uthmani_surah_${surahNumber}`;
      let surahData = null;
      const cached = localStorage.getItem(cacheKey);

      if (cached) {
        surahData = JSON.parse(cached);
      } else {
        const response = await fetch(`${API_BASE}/surah/${surahNumber}/quran-uthmani`);
        if (!response.ok) throw new Error('Network error loading Surah text');
        const payload = await response.json();
        surahData = payload.data;
        try {
          localStorage.setItem(cacheKey, JSON.stringify(surahData));
        } catch (_) {
          // If localStorage fills up on very long Surahs, keep in memory
        }
      }

      state.currentSurahData = surahData;
      renderMushafSurah(surahData);
      saveState();
      setLoadingProgress(100);
    } catch (err) {
      setLoadingProgress(0);
      dom.mushafLoading.innerHTML = `<p style="color:#fca5a5;">⚠️ تعذر تحميل السورة. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.</p>`;
      showToast(err.message, 'error');
    }
  }

  function renderMushafSurah(surahData) {
    dom.mushafLoading.classList.add('hidden');
    dom.surahTitleArabic.textContent = surahData.name;
    dom.surahSubtitleIntl.textContent = `${surahData.englishName} • ${surahData.englishNameTranslation}`;
    dom.surahRevelationBadge.textContent = surahData.revelationType === 'Meccan' ? 'مكية' : 'مدنية';
    dom.surahAyahCount.textContent = `${surahData.numberOfAyahs} آية`;

    // Surah Al-Fatihah (1) includes Bismillah as Ayah 1; At-Tawbah (9) has no Bismillah
    if (surahData.number === 1 || surahData.number === 9) {
      dom.bismillahHeader.classList.add('hidden');
    } else {
      dom.bismillahHeader.classList.remove('hidden');
    }

    state.wordsFlatList = [];
    state.currentWordIndex = 0;

    let ayahs = surahData.ayahs;
    if (state.revisionRange) {
      ayahs = ayahs.filter(
        (a) =>
          a.numberInSurah >= state.revisionRange.startAyah &&
          a.numberInSurah <= state.revisionRange.endAyah
      );
    }

    const fragment = document.createDocumentFragment();

    ayahs.forEach((ayah) => {
      let text = ayah.text;
      // Strip leading Bismillah from Ayah 1 in Surahs other than Al-Fatihah (API embeds it)
      if (surahData.number !== 1 && ayah.numberInSurah === 1) {
        text = text.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, '');
      }

      const ayahSpan = document.createElement('span');
      ayahSpan.className = 'ayah-block';
      ayahSpan.dataset.ayah = ayah.numberInSurah;
      ayahSpan.dataset.globalAyah = ayah.number;

      const rawTokens = text.split(/\s+/).filter(Boolean);

      rawTokens.forEach((token) => {
        // Ignore standalone Quranic stop signs (ۖ ۗ ۘ ۙ ۚ ۛ ۜ) as separate spoken words
        const isPureStopSign = /^[\u06D6-\u06ED]+$/.test(token);
        const wordSpan = document.createElement('span');
        wordSpan.textContent = token + ' ';

        if (isPureStopSign) {
          wordSpan.className = 'q-stop-sign';
        } else {
          const wordIdx = state.wordsFlatList.length;
          wordSpan.className = 'q-word';
          wordSpan.dataset.wordIdx = wordIdx;

          state.wordsFlatList.push({
            index: wordIdx,
            ayahNumberInSurah: ayah.numberInSurah,
            globalAyahNumber: ayah.number,
            uthmani: token,
            normalized: normalizeArabicQuranic(token),
            status: 'pending', // 'pending' | 'green' | 'yellow' | 'red'
            element: wordSpan
          });
        }

        ayahSpan.appendChild(wordSpan);
      });

      const endMarker = document.createElement('span');
      endMarker.className = 'ayah-end-symbol';
      endMarker.textContent = ayah.numberInSurah.toLocaleString('ar-EG');
      ayahSpan.appendChild(endMarker);

      ayahSpan.addEventListener('click', () => {
        const firstWordOfAyah = state.wordsFlatList.find(
          (w) => w.ayahNumberInSurah === ayah.numberInSurah
        );
        if (firstWordOfAyah) {
          jumpToWord(firstWordOfAyah.index);
        }
      });

      fragment.appendChild(ayahSpan);
    });

    dom.versesFlow.appendChild(fragment);

    if (state.wordsFlatList.length > 0) {
      state.currentAyahNumber = state.wordsFlatList[0].ayahNumberInSurah;
      highlightActiveTarget();
    }
  }

  function jumpToWord(wordIndex) {
    if (wordIndex < 0 || wordIndex >= state.wordsFlatList.length) return;
    state.currentWordIndex = wordIndex;
    state.currentAyahNumber = state.wordsFlatList[wordIndex].ayahNumberInSurah;
    highlightActiveTarget();
  }

  function highlightActiveTarget() {
    document.querySelectorAll('.q-word.current-target').forEach((el) =>
      el.classList.remove('current-target')
    );
    document.querySelectorAll('.ayah-block.active-ayah').forEach((el) =>
      el.classList.remove('active-ayah')
    );

    const target = state.wordsFlatList[state.currentWordIndex];
    if (!target) return;

    target.element.classList.add('current-target');
    const parentAyah = target.element.closest('.ayah-block');
    if (parentAyah) {
      parentAyah.classList.add('active-ayah');
      parentAyah.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // =========================================================================
  // 7. REAL-TIME WORD-LEVEL ALIGNMENT & HESITATION DETECTION
  // =========================================================================
  let lastProcessedTokenCount = 0;

  function processRecognizedTranscript(transcriptText, isFinal = false) {
    if (!transcriptText) return;

    dom.liveTranscriptBox.textContent = transcriptText;
    resetHesitationTimer();

    const spokenTokens = transcriptText
      .split(/\s+/)
      .map((t) => normalizeArabicQuranic(t))
      .filter((t) => t.length > 0);

    if (spokenTokens.length === 0) return;

    // Process newly arrived tokens in the current utterance window
    const startIdx = isFinal ? 0 : Math.max(0, lastProcessedTokenCount - 1);
    const newTokens = spokenTokens.slice(startIdx);
    if (!isFinal) {
      lastProcessedTokenCount = spokenTokens.length;
    } else {
      lastProcessedTokenCount = 0;
    }

    for (const spokenWord of newTokens) {
      alignSingleSpokenWord(spokenWord, isFinal);
    }
  }

  function alignSingleSpokenWord(spokenWord, isFinal) {
    const idx = state.currentWordIndex;
    if (idx >= state.wordsFlatList.length) return;

    const targetObj = state.wordsFlatList[idx];
    const similarity = computeWordSimilarity(spokenWord, targetObj.uthmani);
    const threshold = state.settings.matchThreshold;

    // Lookahead 1 word in case a short particle (و / في / من) was merged by ASR
    const nextObj = state.wordsFlatList[idx + 1];
    const nextSimilarity = nextObj ? computeWordSimilarity(spokenWord, nextObj.uthmani) : 0;

    if (similarity >= threshold) {
      markWordStatus(targetObj, 'green');
      advancePointer();
    } else if (nextSimilarity >= 0.85 && similarity < 0.45) {
      // User skipped or ASR merged the previous word, matched the immediate next word
      markWordStatus(targetObj, 'yellow');
      markWordStatus(nextObj, 'green');
      state.currentWordIndex = idx + 2;
      if (state.wordsFlatList[state.currentWordIndex]) {
        state.currentAyahNumber = state.wordsFlatList[state.currentWordIndex].ayahNumberInSurah;
      }
      highlightActiveTarget();
    } else if (similarity >= threshold - 0.18) {
      // Uncertain phonetic match (Yellow)
      markWordStatus(targetObj, 'yellow');
      if (isFinal) advancePointer();
    } else if (isFinal && spokenWord.length >= 2) {
      // Clear lexical mismatch on finalized segment (Red)
      markWordStatus(targetObj, 'red');
    }
  }

  function markWordStatus(wordObj, status) {
    if (wordObj.status === 'green') return; // Preserve already verified word

    wordObj.status = status;
    wordObj.element.classList.remove('status-green', 'status-yellow', 'status-red');
    wordObj.element.classList.add(`status-${status}`);

    state.stats.totalAttempts += 1;
    if (status === 'green') {
      state.stats.verifiedWords += 1;
      updateSurahProgressStats();
    }
    renderStatsDashboard();
    saveState();
  }

  function advancePointer() {
    const prevAyah = state.wordsFlatList[state.currentWordIndex]?.ayahNumberInSurah;
    state.currentWordIndex += 1;

    if (state.currentWordIndex >= state.wordsFlatList.length) {
      showToast('ما شاء الله! أتممت تلاوة المقطع المحدد بنجاح.', 'info');
      stopRecitation();
      return;
    }

    const nextWord = state.wordsFlatList[state.currentWordIndex];
    if (nextWord.ayahNumberInSurah !== prevAyah) {
      state.stats.verifiedAyahs += 1;
      state.currentAyahNumber = nextWord.ayahNumberInSurah;
    }

    highlightActiveTarget();
  }

  function resetHesitationTimer() {
    dom.hesitationHelper.classList.add('hidden');
    clearTimeout(hesitationTimer);
    if (!state.isRecording) return;

    // Trigger memorization assist if reader pauses for > 4.2 seconds
    hesitationTimer = setTimeout(() => {
      if (state.isRecording) {
        dom.hesitationHelper.classList.remove('hidden');
      }
    }, 4200);
  }

  // =========================================================================
  // 8. MICROPHONE, WEB AUDIO VISUALIZER & DUAL ASR PIPELINE
  // =========================================================================
  async function startRecitation() {
    if (state.isRecording) return;

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
    } catch (err) {
      showToast('تعذر الوصول إلى الميكروفون. يرجى السماح بصلاحية الميكروفون في المتصفح.', 'error');
      dom.micStatusText.textContent = 'خطأ في صلاحية الميكروفون';
      return;
    }

    state.isRecording = true;
    lastProcessedTokenCount = 0;
    dom.micToggleBtn.classList.add('recording');
    dom.micBtnLabel.textContent = I18N[state.lang].stopReciting;
    dom.micStatusText.textContent = I18N[state.lang].micListening;

    setupAudioVisualizer(micStream);
    setupMediaRecorder(micStream);
    resetHesitationTimer();

    const useBackend =
      (state.settings.asrProvider === 'backend' || state.settings.asrProvider === 'hybrid') &&
      state.settings.backendUrl.trim().length > 0;

    if (useBackend) {
      startBackendChunkStreaming();
    } else {
      startBrowserSpeechRecognition();
    }
  }

  function stopRecitation() {
    state.isRecording = false;
    clearTimeout(hesitationTimer);
    clearInterval(backendChunkInterval);
    dom.hesitationHelper.classList.add('hidden');

    dom.micToggleBtn.classList.remove('recording');
    dom.micBtnLabel.textContent = I18N[state.lang].startReciting;
    dom.micStatusText.textContent = I18N[state.lang].micReady;

    if (speechRecognition) {
      try {
        speechRecognition.onend = null;
        speechRecognition.stop();
      } catch (_) {}
      speechRecognition = null;
    }

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }

    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }

    if (visualizerFrameId) {
      cancelAnimationFrame(visualizerFrameId);
      visualizerFrameId = null;
    }
  }

  function setupAudioVisualizer(stream) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    source.connect(analyser);

    const canvas = dom.visualizerCanvas;
    const ctx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
      if (!state.isRecording) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      visualizerFrameId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 1.8;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = Math.max(3, (dataArray[i] / 255) * canvas.height);
        ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#fbbf24';
        ctx.fillRect(x, (canvas.height - barHeight) / 2, barWidth - 1, barHeight);
        x += barWidth;
      }
    }
    draw();
  }

  function setupMediaRecorder(stream) {
    recordedChunks = [];
    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm';

    mediaRecorder = new MediaRecorder(stream, { mimeType });
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedChunks.push(e.data);
      }
    };
    mediaRecorder.onstop = () => {
      if (recordedChunks.length > 0) {
        const blob = new Blob(recordedChunks, { type: mimeType });
        if (state.lastUserAudioUrl) URL.revokeObjectURL(state.lastUserAudioUrl);
        state.lastUserAudioUrl = URL.createObjectURL(blob);
        dom.userAudio.src = state.lastUserAudioUrl;
        dom.playUserRecBtn.classList.remove('hidden');
      }
    };
    mediaRecorder.start(1000);
  }

  /**
   * Primary Production Engine: Streams rolling audio blobs to the secure backend proxy
   * running Whisper Quran ASR.
   */
  function startBackendChunkStreaming() {
    backendChunkInterval = setInterval(async () => {
      if (!state.isRecording || recordedChunks.length === 0) return;

      const recentBlobs = recordedChunks.slice(-3);
      const audioPayload = new Blob(recentBlobs, { type: 'audio/webm' });
      const formData = new FormData();
      formData.append('audio', audioPayload, 'recitation.webm');
      formData.append('surah', String(state.currentSurahNumber));
      formData.append('ayah', String(state.currentAyahNumber));

      try {
        const res = await fetch(state.settings.backendUrl, {
          method: 'POST',
          body: formData
        });
        if (!res.ok) throw new Error(`Backend ASR status ${res.status}`);
        const data = await res.json();
        if (data.text) {
          processRecognizedTranscript(data.text, true);
        }
      } catch (err) {
        console.warn('Backend ASR unreachable, falling back to browser SpeechRecognition:', err);
        clearInterval(backendChunkInterval);
        if (state.settings.asrProvider === 'hybrid') {
          showToast('تعذر الاتصال بخادم Whisper، تم التحويل لمحرك المتصفح.', 'warning');
          startBrowserSpeechRecognition();
        } else {
          showToast('خطأ في الاتصال بخادم Whisper المحدد.', 'error');
          stopRecitation();
        }
      }
    }, 2600);
  }

  /**
   * Fallback Static Engine: Uses Web Speech API (ar-SA) for GitHub Pages static deployment.
   */
  function startBrowserSpeechRecognition() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast(
        'متصفحك لا يدعم Web Speech API. يرجى استخدام Chrome/Edge أو ربط خادم Whisper في الإعدادات.',
        'error'
      );
      stopRecitation();
      return;
    }

    speechRecognition = new SpeechRec();
    speechRecognition.lang = 'ar-SA';
    speechRecognition.continuous = true;
    speechRecognition.interimResults = true;
    speechRecognition.maxAlternatives = 1;

    speechRecognition.onresult = (event) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += transcript + ' ';
        } else {
          interim += transcript;
        }
      }

      if (finalChunk.trim()) {
        processRecognizedTranscript(finalChunk.trim(), true);
      } else if (interim.trim()) {
        processRecognizedTranscript(interim.trim(), false);
      }
    };

    speechRecognition.onerror = (e) => {
      if (e.error === 'not-allowed') {
        showToast('تم رفض إذن الميكروفون.', 'error');
        stopRecitation();
      }
    };

    // Auto-restart continuous session when browser speech recognition pauses
    speechRecognition.onend = () => {
      if (state.isRecording) {
        lastProcessedTokenCount = 0;
        try {
          speechRecognition.start();
        } catch (_) {}
      }
    };

    speechRecognition.start();
  }

  // =========================================================================
  // 9. REFERENCE AUDIO RECITERS & PROGRESS DASHBOARD
  // =========================================================================
  async function playCurrentAyahReference() {
    const reciter = document.getElementById('reciter-select').value;
    const targetWord = state.wordsFlatList[state.currentWordIndex];
    const globalAyah = targetWord ? targetWord.globalAyahNumber : 1;

    setLoadingProgress(40);
    try {
      const res = await fetch(`${API_BASE}/ayah/${globalAyah}/${reciter}`);
      const json = await res.json();
      if (json.data && json.data.audio) {
        dom.referenceAudio.src = json.data.audio;
        await dom.referenceAudio.play();
      }
      setLoadingProgress(100);
    } catch (err) {
      setLoadingProgress(0);
      showToast('تعذر تشغيل تلاوة القارئ المرجعي.', 'error');
    }
  }

  function updateSurahProgressStats() {
    const sNum = state.currentSurahNumber;
    const total = state.wordsFlatList.length;
    const matched = state.wordsFlatList.filter((w) => w.status === 'green').length;
    state.stats.surahProgress[sNum] = {
      name: state.currentSurahData?.name || `سورة ${sNum}`,
      matched,
      total
    };
  }

  function renderStatsDashboard() {
    document.getElementById('stat-verses-read').textContent = state.stats.verifiedAyahs;
    const acc =
      state.stats.totalAttempts > 0
        ? Math.round((state.stats.verifiedWords / state.stats.totalAttempts) * 100)
        : 100;
    document.getElementById('stat-accuracy').textContent = `${acc}%`;

    const listEl = document.getElementById('surah-progress-list');
    const entries = Object.entries(state.stats.surahProgress);
    if (entries.length === 0) {
      listEl.innerHTML = `<p class="muted-text">لم تبدأ أي جلسة تلاوة بعد.</p>`;
      return;
    }

    listEl.innerHTML = entries
      .map(([num, info]) => {
        const pct = info.total > 0 ? Math.min(100, Math.round((info.matched / info.total) * 100)) : 0;
        return `
          <div class="progress-item-card">
            <strong>${num}. ${info.name}</strong>
            <div style="font-size:0.82rem; color:#94a3b8; margin-top:4px;">
              ${info.matched} / ${info.total} كلمة (${pct}%)
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderSurahIndexGrid(list) {
    const grid = document.getElementById('surah-grid');
    grid.innerHTML = list
      .map(
        (s) => `
        <div class="surah-card-item" data-surah-num="${s.number}">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="surah-num-badge">${s.number}</span>
            <div>
              <strong style="font-family:var(--font-quran); font-size:1.15rem;">${s.name}</strong>
              <div style="font-size:0.78rem; color:#94a3b8;">${s.englishName} • ${s.numberOfAyahs} آية</div>
            </div>
          </div>
          <span class="badge badge-muted">${s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
        </div>
      `
      )
      .join('');

    grid.querySelectorAll('.surah-card-item').forEach((card) => {
      card.addEventListener('click', () => {
        const num = Number(card.dataset.surahNum);
        document.getElementById('surah-modal').classList.add('hidden');
        loadSurah(num);
      });
    });
  }

  function updateEngineStatusUI() {
    const dot = document.getElementById('engine-indicator-dot');
    const label = document.getElementById('engine-mode-label');
    const desc = document.getElementById('engine-mode-desc');
    const dict = I18N[state.lang];

    if (state.settings.backendUrl.trim()) {
      dot.className = 'dot dot-green';
      label.textContent = dict.whisperAsrLabel;
      desc.textContent = dict.whisperAsrDesc;
    } else {
      dot.className = 'dot dot-amber';
      label.textContent = dict.browserAsrLabel;
      desc.textContent = dict.browserAsrDesc;
    }
  }

  function updateUserProfileUI() {
    const nameEl = document.getElementById('user-display-name');
    const statusEl = document.getElementById('user-auth-status');
    const avatarEl = document.getElementById('user-avatar');
    const logoutBtn = document.getElementById('logout-btn');

    if (state.user) {
      nameEl.textContent = state.user.name;
      statusEl.textContent = I18N[state.lang].syncedAccount;
      avatarEl.textContent = state.user.name.charAt(0).toUpperCase();
      logoutBtn.classList.remove('hidden');
    } else {
      nameEl.textContent = I18N[state.lang].guestUser;
      statusEl.textContent = I18N[state.lang].localMode;
      avatarEl.textContent = 'ق';
      logoutBtn.classList.add('hidden');
    }
  }

  // =========================================================================
  // 10. EVENT LISTENERS & INITIALIZATION
  // =========================================================================
  function bindEvents() {
    // Mic Start/Stop
    dom.micToggleBtn.addEventListener('click', () => {
      if (state.isRecording) stopRecitation();
      else startRecitation();
    });

    // Next / Prev Ayah & Reset
    document.getElementById('next-ayah-btn').addEventListener('click', () => {
      const nextWord = state.wordsFlatList.find(
        (w) => w.ayahNumberInSurah > state.currentAyahNumber
      );
      if (nextWord) jumpToWord(nextWord.index);
    });

    document.getElementById('prev-ayah-btn').addEventListener('click', () => {
      const prevWords = state.wordsFlatList.filter(
        (w) => w.ayahNumberInSurah < state.currentAyahNumber
      );
      if (prevWords.length > 0) {
        const prevAyahNum = prevWords[prevWords.length - 1].ayahNumberInSurah;
        const firstOfPrev = prevWords.find((w) => w.ayahNumberInSurah === prevAyahNum);
        if (firstOfPrev) jumpToWord(firstOfPrev.index);
      }
    });

    document.getElementById('reset-surah-progress-btn').addEventListener('click', () => {
      loadSurah(state.currentSurahNumber, state.revisionRange);
      showToast('تمت إعادة ضبط التظليل للسورة الحالية.');
    });

    // Surah Selector
    dom.surahSelect.addEventListener('change', (e) => {
      loadSurah(Number(e.target.value));
    });

    // Memorization Hide Toggle
    document.getElementById('memorization-mode-toggle').addEventListener('change', (e) => {
      state.memorizationHidden = e.target.checked;
      dom.versesFlow.classList.toggle('memorization-hidden', state.memorizationHidden);
    });

    // Hesitation Hint Button
    document.getElementById('reveal-next-word-btn').addEventListener('click', () => {
      const target = state.wordsFlatList[state.currentWordIndex];
      if (target) {
        target.element.classList.add('revealed-hint');
        dom.hesitationHelper.classList.add('hidden');
      }
    });

    // Reference Reciter & User Audio Playback
    document.getElementById('play-reference-btn').addEventListener('click', playCurrentAyahReference);
    dom.playUserRecBtn.addEventListener('click', () => {
      if (state.lastUserAudioUrl) dom.userAudio.play();
    });

    // Language Switcher
    document.getElementById('language-select').addEventListener('change', (e) => {
      applyLanguage(e.target.value);
    });

    // View Navigation (Mushaf vs Revision)
    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        document.querySelectorAll('.nav-item[data-view]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('view-mushaf').classList.toggle('hidden', view !== 'mushaf');
        document.getElementById('view-revision').classList.toggle('hidden', view !== 'revision');
        dom.sidebar.classList.remove('open');
      });
    });

    // Start Revision Session
    document.getElementById('start-revision-session-btn').addEventListener('click', async () => {
      const surahNum = Number(dom.revisionSurahSelect.value);
      const startAyah = Math.max(1, Number(document.getElementById('revision-start-ayah').value));
      const endAyah = Math.max(startAyah, Number(document.getElementById('revision-end-ayah').value));

      // Switch to Mushaf view with memorization hiding active
      document.querySelector('.nav-item[data-view="mushaf"]').click();
      const hideToggle = document.getElementById('memorization-mode-toggle');
      hideToggle.checked = true;
      dom.versesFlow.classList.add('memorization-hidden');

      await loadSurah(surahNum, { startAyah, endAyah });
      showToast(`بدأت جلسة المراجعة: من الآية ${startAyah} إلى ${endAyah}`);
    });

    // Modals Open/Close
    const openModal = (id) => document.getElementById(id).classList.remove('hidden');
    document.getElementById('open-surah-modal-btn').addEventListener('click', () => openModal('surah-modal'));
    document.getElementById('quick-index-btn').addEventListener('click', () => openModal('surah-modal'));
    document.getElementById('open-settings-btn').addEventListener('click', () => {
      document.getElementById('asr-provider-select').value = state.settings.asrProvider;
      document.getElementById('backend-url-input').value = state.settings.backendUrl;
      document.getElementById('match-threshold-input').value = state.settings.matchThreshold;
      document.getElementById('threshold-value-display').textContent = `${Math.round(
        state.settings.matchThreshold * 100
      )}%`;
      openModal('settings-modal');
    });
    document.getElementById('open-auth-btn').addEventListener('click', () => openModal('auth-modal'));

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => {
        document.getElementById(el.dataset.closeModal).classList.add('hidden');
      });
    });

    // Surah Index Search & Revelation Filter
    let activeRevFilter = 'all';
    const filterSurahs = () => {
      const q = document.getElementById('surah-search-input').value.trim().toLowerCase();
      const filtered = state.surahsList.filter((s) => {
        const matchesRev = activeRevFilter === 'all' || s.revelationType === activeRevFilter;
        const matchesQuery =
          !q ||
          String(s.number) === q ||
          s.name.includes(q) ||
          normalizeArabicQuranic(s.name).includes(normalizeArabicQuranic(q)) ||
          s.englishName.toLowerCase().includes(q);
        return matchesRev && matchesQuery;
      });
      renderSurahIndexGrid(filtered);
    };

    document.getElementById('surah-search-input').addEventListener('input', filterSurahs);
    document.querySelectorAll('.filter-pills .pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.filter-pills .pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeRevFilter = pill.dataset.revelation;
        filterSurahs();
      });
    });

    // Settings Save
    document.getElementById('match-threshold-input').addEventListener('input', (e) => {
      document.getElementById('threshold-value-display').textContent = `${Math.round(
        Number(e.target.value) * 100
      )}%`;
    });

    document.getElementById('save-settings-btn').addEventListener('click', () => {
      state.settings.asrProvider = document.getElementById('asr-provider-select').value;
      state.settings.backendUrl = document.getElementById('backend-url-input').value.trim();
      state.settings.matchThreshold = Number(document.getElementById('match-threshold-input').value);
      saveState();
      updateEngineStatusUI();
      document.getElementById('settings-modal').classList.add('hidden');
      showToast('تم حفظ إعدادات محرك الذكاء الاصطناعي.');
    });

    // Auth Form
    document.getElementById('auth-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('auth-name').value.trim();
      const email = document.getElementById('auth-email').value.trim();
      if (!name || !email) return;
      state.user = { name, email };
      saveState();
      updateUserProfileUI();
      document.getElementById('auth-modal').classList.add('hidden');
      showToast(`مرحباً بك، ${name}`);
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
      state.user = null;
      saveState();
      updateUserProfileUI();
      document.getElementById('auth-modal').classList.add('hidden');
      showToast('تم تسجيل الخروج.');
    });

    // Mobile Sidebar Drawer
    document.getElementById('open-sidebar-btn').addEventListener('click', () => {
      dom.sidebar.classList.add('open');
    });
    document.getElementById('close-sidebar-btn').addEventListener('click', () => {
      dom.sidebar.classList.remove('open');
    });

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById('install-pwa-btn').classList.remove('hidden');
    });

    document.getElementById('install-pwa-btn').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      document.getElementById('install-pwa-btn').classList.add('hidden');
    });
  }

  // =========================================================================
  // BOOTSTRAP APPLICATION
  // =========================================================================
  async function init() // =========================================================================
  // AUTHENTICATION MODULE (FIREBASE GOOGLE, EMAIL/PASSWORD, MICROSOFT)
  // =======================================================================

 const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCtqAFq7MtrTX9K7G8nDQltDlrTsX7W_7o",
    authDomain: "tartil-ai-29798.firebaseapp.com",
    projectId: "tartil-ai-29798",
    storageBucket: "tartil-ai-29798.firebasestorage.app",
    messagingSenderId: "633720309212",
    appId: "1:633720309212:web:67e020ca2313380eb7fb19",
    measurementId: "G-DZ9RJ1GERF"
  }; 
  let authMode = 'signin'; // 'signin' | 'signup'
  let firebaseAuthInstance = null;
  let firebaseSdkPromise = null;

  function hasFirebaseConfig() {
    return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.authDomain && FIREBASE_CONFIG.projectId);
  }

  function loadFirebaseAuthSdk() {
    if (!hasFirebaseConfig()) return Promise.resolve(null);
    if (firebaseAuthInstance) return Promise.resolve(firebaseAuthInstance);
    if (firebaseSdkPromise) return firebaseSdkPromise;

    firebaseSdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js';
      script.onload = () => {
        const authScript = document.createElement('script');
        authScript.src = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js';
        authScript.onload = () => {
          if (!window.firebase.apps.length) {
            window.firebase.initializeApp(FIREBASE_CONFIG);
          }
          firebaseAuthInstance = window.firebase.auth();
          firebaseAuthInstance.onAuthStateChanged((fbUser) => {
            if (fbUser) {
              state.user = {
                uid: fbUser.uid,
                name: fbUser.displayName || fbUser.email.split('@')[0],
                email: fbUser.email,
                provider: fbUser.providerData[0]?.providerId || 'firebase'
              };
            } else if (state.user?.provider !== 'local') {
              state.user = null;
            }
            saveState();
            updateUserProfileUI();
          });
          resolve(firebaseAuthInstance);
        };
        authScript.onerror = reject;
        document.head.appendChild(authScript);
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });

    return firebaseSdkPromise;
  }

  function setAuthMode(mode) {
    authMode = mode;
    const isSignUp = mode === 'signup';
    document.getElementById('tab-signin').classList.toggle('active', !isSignUp);
    document.getElementById('tab-signup').classList.toggle('active', isSignUp);
    document.getElementById('signup-name-group').classList.toggle('hidden', !isSignUp);
    document.getElementById('auth-submit-btn').textContent = isSignUp
      ? 'إنشاء حساب جديد'
      : 'تسجيل الدخول';
  }

  async function handleOAuthSignIn(providerType) {
    try {
      const auth = await loadFirebaseAuthSdk();
      if (auth && window.firebase) {
        const provider =
          providerType === 'google'
            ? new window.firebase.auth.GoogleAuthProvider()
            : new window.firebase.auth.OAuthProvider('microsoft.com');
        const cred = await auth.signInWithPopup(provider);
        state.user = {
          uid: cred.user.uid,
          name: cred.user.displayName || cred.user.email,
          email: cred.user.email,
          provider: providerType
        };
      } else {
        const label = providerType === 'google' ? 'حساب Google' : 'حساب Microsoft';
        state.user = {
          name: label,
          email: `user@${providerType}.local`,
          provider: 'local'
        };
        showToast('تم الدخول محلياً. أضف مفاتيح FIREBASE_CONFIG لتفعيل المصادقة الحقيقية.', 'warning');
      }

      saveState();
      updateUserProfileUI();
      document.getElementById('auth-modal').classList.add('hidden');
      showToast(`مرحباً بك، ${state.user.name}`);
    } catch (err) {
      showToast(err.message || 'تعذر إتمام تسجيل الدخول.', 'error');
    }
  }

  async function handleEmailAuthSubmit(e) {
    e.preventDefault();
    const nameInput = document.getElementById('auth-name').value.trim();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    if (!email || password.length < 6) {
      showToast('أدخل بريداً إلكترونياً صحيحاً وكلمة مرور من 6 أحرف على الأقل.', 'error');
      return;
    }

    try {
      const auth = await loadFirebaseAuthSdk();
      if (auth) {
        if (authMode === 'signup') {
          const cred = await auth.createUserWithEmailAndPassword(email, password);
          if (nameInput && cred.user) {
            await cred.user.updateProfile({ displayName: nameInput });
          }
          state.user = {
            uid: cred.user.uid,
            name: nameInput || email.split('@')[0],
            email: cred.user.email,
            provider: 'password'
          };
        } else {
          const cred = await auth.signInWithEmailAndPassword(email, password);
          state.user = {
            uid: cred.user.uid,
            name: cred.user.displayName || email.split('@')[0],
            email: cred.user.email,
            provider: 'password'
          };
        }
      } else {
        state.user = {
          name: nameInput || email.split('@')[0],
          email,
          provider: 'local'
        };
        showToast('تم حفظ الجلسة محلياً. اربط FIREBASE_CONFIG للمصادقة السحابية.', 'warning');
      }

      saveState();
      updateUserProfileUI();
      document.getElementById('auth-modal').classList.add('hidden');
      showToast(`مرحباً بك، ${state.user.name}`);
    } catch (err) {
      showToast(err.message || 'فشل التحقق من البريد أو كلمة المرور.', 'error');
    }
  }{
    loadSavedState();
    document.getElementById('language-select').value = state.lang;
    applyLanguage(state.lang);
    updateUserProfileUI();
    renderStatsDashboard();
    bindEvents();

    try {
      await fetchAllSurahsMetadata();
      await loadSurah(state.currentSurahNumber);
    } catch (err) {
      showToast('حدث خطأ أثناء تهيئة قاعدة بيانات القرآن الكريم.', 'error');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
