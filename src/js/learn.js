/* Learn pages: sign-up box, video player without leaving the site, lesson progress. */
(function () {
  var LEARNER = 'mm_learner', DONE = 'mm_done';
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---- progress ticks ---- */
  var done = get(DONE, {});
  function paintDone() {
    document.querySelectorAll('.lesson-list a[data-key]').forEach(function (a) {
      a.classList.toggle('is-done', !!done[a.dataset.key]);
    });
  }
  paintDone();

  /* ---- sign-up (required: learners register once per device before watching) ---- */
  var dlg = document.getElementById('signup'), registered = !!get(LEARNER, null), onRegistered = [];
  function whenRegistered(fn) { if (registered) fn(); else onRegistered.push(fn); }
  if (dlg && !registered && dlg.showModal) {
    var form = document.getElementById('signup-form'), err = dlg.querySelector('.signup-error');
    dlg.showModal();
    // The box cannot be closed (Esc or back) until the learner registers.
    dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); });
    dlg.addEventListener('close', function () { if (!registered) dlg.showModal(); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = new FormData(form), name = (f.get('name') || '').trim(), email = (f.get('email') || '').trim(),
        country = (f.get('country') || '').trim(), phone = (f.get('phone') || '').trim();
      var digits = phone.replace(/\D/g, '');
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !country ||
          !/^\+?[0-9 ()\-]+$/.test(phone) || digits.length < 7 || digits.length > 15) { err.hidden = false; return; }
      var data = { name: name, email: email, country: country,
        phone: phone, course: dlg.dataset.course, page: location.pathname,
        date: new Date().toISOString() };
      set(LEARNER, data);
      if (dlg.dataset.url) {
        fetch(dlg.dataset.url, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }).catch(function () {});
      }
      track('sign_up', { method: 'learn_form', course: dlg.dataset.course || '' });
      registered = true;
      dlg.close();
      onRegistered.forEach(function (fn) { fn(); });
    });
  } else {
    registered = true;
  }

  /* ---- video player ---- */
  var box = document.getElementById('lesson-video');
  if (!box) return;
  var endScreen = box.querySelector('.video-end'), player, started = false;
  function finished() {
    track('lesson_complete', { lesson: box.dataset.key, page: location.pathname });
    done[box.dataset.key] = true; set(DONE, done); paintDone();
    endScreen.hidden = false;
  }
  box.querySelectorAll('[data-replay]').forEach(function (b) {
    b.addEventListener('click', function () { endScreen.hidden = true; if (player) { player.seekTo(0); player.playVideo(); } });
  });
  window.onYouTubeIframeAPIReady = function () {
    var vars = { rel: 0, playsinline: 1, iv_load_policy: 3, modestbranding: 1, cc_load_policy: 0 };
    if (/^https?:/.test(location.protocol)) vars.origin = location.origin;
    player = new YT.Player('yt-player', {
      host: 'https://www.youtube-nocookie.com',
      videoId: box.dataset.yt,
      playerVars: vars,
      events: { onStateChange: function (e) {
        if (e.data === YT.PlayerState.PLAYING && !started) { started = true; track('lesson_start', { lesson: box.dataset.key, page: location.pathname }); }
        if (e.data === YT.PlayerState.ENDED) finished();
      } }
    });
  };
  // The video loads only after the learner has registered.
  whenRegistered(function () {
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  });
})();
