const CACHE_NAME = 'jw-english-library-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './jw_green.png',
  './jw_green.jpg'
];

const LESSON_ASSETS = [
  "./ALL_Portal_JW-English-Videos-Worksheets-Hub.html",
  "./B1-B2_Portal_Giorgia-PWA-Index-Main.html",
  "./B1-B1+_Portal_Giorgia-PWA-Index-v1.html",
  "./ALL_Template_IELTS-Reading-Analysis-Corrections.html",
  "./A2_FollowUp_Foundations-Routines-Past-Simple-Feelings.html",
  "./A2-B1_FollowUp_SGI-Lesson-01-Classroom-Phrases-Basics.html",
  "./B1_Lesson_SGI-FSE-01_Diagnostic-Fluency-Plan-Core.html",
  "./B1_Lesson_SGI-FSE-01_Diagnostic-Plan-And-Exercises.html",
  "./B1_Lesson_SGI-FSE-01_Diagnostic-Plan-Expanded.html",
  "./B1_Lesson_Giorgia-01_Reported-Speech-Get-Quantifiers.html",
  "./B1-B1+_Lesson_Grammar-Foundations-Reported-Speech-Get.html",
  "./B1+_Lesson_Giorgia-02_Habits-Verb-Patterns-Meaning-Shifts.html",
  "./B1+_Lesson_Habits-Verb-Patterns-Transformations.html",
  "./B1+_FollowUp_Giorgia-02-Extra_Clockmakers-Secret-Fable.html",
  "./B1+_FollowUp_Clockmakers-Secret-Reading-Verb-Patterns.html",
  "./B1-B1+_Lesson_Giorgia-03_Adjectives-Adverbs-Quantifiers.html",
  "./B1-B1+_Lesson_Adjectives-Adverbs-Quantifiers-Past-Perfect.html",
  "./B1-B1+_FollowUp_Giorgia-04_Cumulative-Review-Lessons-1-3.html",
  "./B1-B1+_FollowUp_Cumulative-Review-Lessons-1-3.html",
  "./B1+_Lesson_Giorgia-05_Adjectives-Bring-Take-Renaissance-Art.html",
  "./B1+_Lesson_Giorgia-05_Adjectives-Bring-Take-Art-ImgDraft.html",
  "./B1+_Lesson_Participle-Adjectives-Bring-Take-Quantifiers.html",
  "./B1+-B2_Lesson_Giorgia-09_Habits-Verb-Patterns-Past-Perfect.html",
  "./B1+-B2_Notes_Pietro_Word-Order-SVOMPT-Itanglish-121126.html",
  "./B1+-B2_FollowUp_Word-Order-SVOMPT-Itanglish-Corrections.html",
  "./B1-B2_Notes_Pietro_Prepositions-False-Friends-Stare-vs-Be.html",
  "./B1-B2_Notes_Prepositions-False-Friends-Stare-vs-Be-Quiz.html",
  "./B1-B2_Lesson_Days-Of-The-Week-Planets-Etymology.html",
  "./B1-B2_Lesson_Deja-Vu-Memory-French-Loanwords.html",
  "./B1-B2_Lesson_English-Spelling-Pronunciation-Double-O-Lab.html",
  "./B2-C1_Lesson_British-History-Beer-And-Gin-Craze.html",
  "./B2-C1_Notes_Max-Weber-Group-Identity-Stratification.html",
  "./C1_Notes_False-Polarization-Affect-Bilingual-Scripts.html",
  "./B2-C1_Lesson_Pietro_IELTS-Masterclass-Reading-Listening-151126.html",
  "./B2-C1_Lesson_IELTS-Guided-Simulation-Round-1.html",
  "./B2-C1_Lesson_IELTS-Guided-Simulation-Round-1-Audio.html",
  "./B2-C1_Lesson_IELTS-Guided-Simulation-Round-2.html",
  "./B2-C1_Lesson_IELTS-Guided-Simulation-Round-2-Audio.html",
  "./B2-C1_Lesson_IELTS-Full-Simulation-Test-01.html",
  "./B2-C1_Lesson_IELTS-Full-Simulation-Test-02.html",
  "./B2-C1_Lesson_IELTS-Full-Simulation-Test-03.html",
  "./B2-C1_Lesson_IELTS-Full-Simulation-Test-04.html",
  "./A1-C2_Notes_Trinity-GESE-ISE-Teachers-Study-Guide.html",
  "./B1-C2_Notes_Trinity-ISE-Training-Study-Notes-011226.html",
  "./B2_Lesson_Trinity-ISE-II-GESE-7-8-Evening-Plan-031226.html"
];

// Install: pre-cache core shell and attempt to cache lesson files in background
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      // Cache lesson files individually so one missing file never breaks SW install
      await Promise.allSettled(
        LESSON_ASSETS.map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    })
  );
});

// Activate: clean up outdated caches and take immediate control
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: Network-First for HTML pages (always fresh on GitHub), Cache-First for static assets
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isHTML =
    req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('/');

  if (isHTML) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        })
        .catch(() =>
          caches.match(req).then((cached) => cached || caches.match('./index.html'))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return networkRes;
      });
    })
  );
});
