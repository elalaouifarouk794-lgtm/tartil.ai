(() => {
  'use strict';

  const API_BASE = 'https://api.alquran.cloud/v1';
  const STORAGE_KEY = 'quran_ai_clean_v1';

  const state = {
    surahsList: [],
    currentSurahNumber: 1,
    currentSurahData: null,
    wordsFlatList: [],
    currentWordIndex: 0,
    currentAyahNumber: 1,
    revisionRange: null,
    isRecording: false,
    memorizationHidden: false,
    matchThreshold: 0.70,
    stats: {
      verifiedWords: 0,
      totalAttempts: 0,
      verifiedAyahs: 0,
      surahProgress: {}
    },
    lastUserAudioUrl: null
  };

  let audioCtx = null;
  let analyser = null;
  let micStream = null;
  let visualizerFrameId = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let speechRecognition = null;
  let hesitationTimer = null;
  let deferredInstallPrompt = null;
  let lastProcessedTokenCount = 0;

  // تطبيع النص القرآني العثماني لمقارنة الكلمات المنطوقة بدقة
  function normalizeArabicQuranic(text) {
    if (!text) return '';
    return text
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .replace(/\u0640/g, '')
      .replace(/[ٱأإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064A\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function computeWordSimilarity(spokenRaw, targetRaw) {
    const a = normalizeArabicQuranic(spokenRaw);
    const b = normalizeArabicQuranic(targetRaw);
    if (!a || !b) return 0;
    if (a === b) return 1.0;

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
    }, 3400);
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.currentSurahNumber) state.currentSurahNumber = parsed.currentSurahNumber;
      if (parsed.stats) Object.assign(state.stats, parsed.stats);
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentSurahNumber: state.currentSurahNumber,
          stats: state.stats
        })
      );
    } catch (_) {}
  }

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
    if (!res.ok) throw new Error('تعذر جلب قائمة السور');
    const json = await res.json();
    state.surahsList = json.data;
    try {
      localStorage.setItem(cacheKey, JSON.stringify(state.surahsList));
    } catch (_) {}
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
        if (!response.ok) throw new Error('تعذر تحميل نص السورة');
        const payload = await response.json();
        surahData = payload.data;
        try {
          localStorage.setItem(cacheKey, JSON.stringify(surahData));
        } catch (_) {}
      }

      state.currentSurahData = surahData;
      renderMushafSurah(surahData);
      saveState();
      setLoadingProgress(100);
    } catch (err) {
      setLoadingProgress(0);
      dom.mushafLoading.innerHTML = `<p style="color:#fca5a5;">⚠️ تعذر تحميل السورة. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.</p>`;
      showToast(err.message || 'خطأ في التحميل', 'error');
    }
  }

  function renderMushafSurah(surahData) {
    dom.mushafLoading.classList.add('hidden');
    dom.surahTitleArabic.textContent = surahData.name;
    dom.surahSubtitleIntl.textContent = `${surahData.englishName} • ${surahData.englishNameTranslation}`;
    dom.surahRevelationBadge.textContent = surahData.revelationType === 'Meccan' ? 'مكية' : 'مدنية';
    dom.surahAyahCount.textContent = `${surahData.numberOfAyahs} آية`;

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
      if (surahData.number !== 1 && ayah.numberInSurah === 1) {
        text = text.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, '');
      }

      const ayahSpan = document.createElement('span');
      ayahSpan.className = 'ayah-block';
      ayahSpan.dataset.ayah = ayah.numberInSurah;
      ayahSpan.dataset.globalAyah = ayah.number;

      const rawTokens = text.split(/\s+/).filter(Boolean);

      rawTokens.forEach((token) => {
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
            status: 'pending',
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

  function processRecognizedTranscript(transcriptText, isFinal = false) {
    if (!transcriptText) return;

    dom.liveTranscriptBox.textContent = transcriptText;
    resetHesitationTimer();

    const spokenTokens = transcriptText
      .split(/\s+/)
      .map((t) => normalizeArabicQuranic(t))
      .filter((t) => t.length > 0);

    if (spokenTokens.length === 0) return;

    const startIdx = isFinal ? 0 : Math.max(0, lastProcessedTokenCount - 1);
    const newTokens = spokenTokens.slice(startIdx);
    lastProcessedTokenCount = isFinal ? 0 : spokenTokens.length;

    for (const spokenWord of newTokens) {
      alignSingleSpokenWord(spokenWord, isFinal);
    }
  }

  function alignSingleSpokenWord(spokenWord, isFinal) {
    const idx = state.currentWordIndex;
    if (idx >= state.wordsFlatList.length) return;

    const targetObj = state.wordsFlatList[idx];
    const similarity = computeWordSimilarity(spokenWord, targetObj.uthmani);
    const threshold = state.matchThreshold;

    const nextObj = state.wordsFlatList[idx + 1];
    const nextSimilarity = nextObj ? computeWordSimilarity(spokenWord, nextObj.uthmani) : 0;

    if (similarity >= threshold) {
      markWordStatus(targetObj, 'green');
      advancePointer();
    } else if (nextSimilarity >= 0.85 && similarity < 0.45) {
      markWordStatus(targetObj, 'yellow');
      markWordStatus(nextObj, 'green');
      state.currentWordIndex = idx + 2;
      if (state.wordsFlatList[state.currentWordIndex]) {
        state.currentAyahNumber = state.wordsFlatList[state.currentWordIndex].ayahNumberInSurah;
      }
      highlightActiveTarget();
    } else if (similarity >= threshold - 0.18) {
      markWordStatus(targetObj, 'yellow');
      if (isFinal) advancePointer();
    } else if (isFinal && spokenWord.length >= 2) {
      markWordStatus(targetObj, 'red');
    }
  }

  function markWordStatus(wordObj, status) {
    if (wordObj.status === 'green') return;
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

    hesitationTimer = setTimeout(() => {
      if (state.isRecording) {
        dom.hesitationHelper.classList.remove('hidden');
      }
    }, 4200);
  }

  async function startRecitation() {
    if (state.isRecording) return;

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
    } catch (_) {
      showToast('تعذر الوصول إلى الميكروفون. يرجى السماح بصلاحية الميكروفون.', 'error');
      dom.micStatusText.textContent = 'خطأ في الميكروفون';
      return;
    }

    state.isRecording = true;
    lastProcessedTokenCount = 0;
    dom.micToggleBtn.classList.add('recording');
    dom.micBtnLabel.textContent = 'إيقاف التلاوة';
    dom.micStatusText.textContent = 'جاري الاستماع...';

    setupAudioVisualizer(micStream);
    setupMediaRecorder(micStream);
    resetHesitationTimer();
    startBrowserSpeechRecognition();
  }

  function stopRecitation() {
    state.isRecording = false;
    clearTimeout(hesitationTimer);
    dom.hesitationHelper.classList.add('hidden');

    dom.micToggleBtn.classList.remove('recording');
    dom.micBtnLabel.textContent = 'ابدأ التلاوة';
    dom.micStatusText.textContent = 'الميكروفون جاهز';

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
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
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

  function startBrowserSpeechRecognition() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('متصفحك لا يدعم التعرف الصوتي المباشر. استخدم Chrome أو Edge.', 'error');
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
        if (event.results[i].isFinal) finalChunk += transcript + ' ';
        else interim += transcript;
      }

      if (finalChunk.trim()) processRecognizedTranscript(finalChunk.trim(), true);
      else if (interim.trim()) processRecognizedTranscript(interim.trim(), false);
    };

    speechRecognition.onerror = (e) => {
      if (e.error === 'not-allowed') {
        showToast('تم رفض إذن الميكروفون.', 'error');
        stopRecitation();
      }
    };

    speechRecognition.onend = () => {
      if (state.isRecording) {
        lastProcessedTokenCount = 0;
        try { speechRecognition.start(); } catch (_) {}
      }
    };

    speechRecognition.start();
  }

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
    } catch (_) {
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
    document.getElementById('stat-words-count').textContent = state.stats.verifiedWords;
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

  function bindEvents() {
    dom.micToggleBtn.addEventListener('click', () => {
      if (state.isRecording) stopRecitation();
      else startRecitation();
    });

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

    dom.surahSelect.addEventListener('change', (e) => {
      loadSurah(Number(e.target.value));
    });

    document.getElementById('memorization-mode-toggle').addEventListener('change', (e) => {
      state.memorizationHidden = e.target.checked;
      dom.versesFlow.classList.toggle('memorization-hidden', state.memorizationHidden);
    });

    document.getElementById('reveal-next-word-btn').addEventListener('click', () => {
      const target = state.wordsFlatList[state.currentWordIndex];
      if (target) {
        target.element.classList.add('revealed-hint');
        dom.hesitationHelper.classList.add('hidden');
      }
    });

    document.getElementById('play-reference-btn').addEventListener('click', playCurrentAyahReference);
    dom.playUserRecBtn.addEventListener('click', () => {
      if (state.lastUserAudioUrl) dom.userAudio.play();
    });

    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        document
