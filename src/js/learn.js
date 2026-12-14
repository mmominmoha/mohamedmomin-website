/* Learn pages: sign-up box, video player without leaving the site, lesson progress. */
(function () {
  var LEARNER = 'mm_learner', SKIP = 'mm_signup_later', DONE = 'mm_done';
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---- progress ticks ---- */
  var done = get(DONE, {});
  function paintDone() {
    document.querySelectorAll('.lesson-list a[data-key]').forEach(function (a) {
      a.classList.toggle('is-done', !!done[a.dataset.key]);
    });
  }
  paintDone();

  /* ---- sign-up (gentle: asked once per device, can skip for now) ---- */
  var dlg = document.getElementById('signup');
  if (dlg && !get(LEARNER, null) && !sessionStorage.getItem(SKIP) && dlg.showModal) {
    var form = document.getElementById('signup-form'), err = dlg.querySelector('.signup-error');
    dlg.showModal();
    dlg.querySelector('[data-skip]').addEventListener('click', function () {
      sessionStorage.setItem(SKIP, '1'); dlg.close();
    });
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
      dlg.close();
    });
  }

  /* ---- video player ---- */
  var box = document.getElementById('lesson-video');
  if (!box) return;
  var endScreen = box.querySelector('.video-end'), player;
  function finished() {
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
      events: { onStateChange: function (e) { if (e.data === YT.PlayerState.ENDED) finished(); } }
    });
  };
  var s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(s);
})();
