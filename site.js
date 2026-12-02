/* Lead form destination: change this ONE line when kimberly@robersonprotects.com is ready. */
var RP_FORM_EMAIL = 'kimberly@robersonprotects.com';
var RP_FORM_ENDPOINT = 'https://formsubmit.co/ajax/' + RP_FORM_EMAIL;
var RP_BOOK_URL = 'https://calendly.com/kroberson35/roberson-protects-free-coverage-review';
(function () {
  /* ---------- Mobile menu + Learn dropdown ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
      document.body.classList.toggle('menu-open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('open')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('open');
        document.body.classList.remove('menu-open');
      }
    });
  }
  var drop = document.querySelector('.nav-drop');
  if (drop) {
    var btn = drop.querySelector('.nav-drop-btn');
    function setDrop(open) { btn.setAttribute('aria-expanded', String(open)); drop.classList.toggle('open', open); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); setDrop(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('click', function (e) { if (!drop.contains(e.target)) setDrop(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setDrop(false); } });
  }

  /* ---------- Copy-to-clipboard chips ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (chip) {
    var act = chip.querySelector('.code-chip-act');
    chip.addEventListener('click', function () {
      var val = chip.getAttribute('data-copy');
      function done(ok) {
        if (act) act.textContent = ok ? 'Copied' : 'Code: ' + val;
        chip.classList.toggle('copied', ok);
        setTimeout(function () { if (act) act.textContent = 'Copy'; chip.classList.remove('copied'); }, 2000);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(val).then(function () { done(true); }, function () { done(fallback(val)); });
      } else { done(fallback(val)); }
    });
  });
  function fallback(val) {
    try {
      var t = document.createElement('textarea'); t.value = val; t.setAttribute('readonly', '');
      t.style.position = 'absolute'; t.style.left = '-9999px'; document.body.appendChild(t); t.select();
      var ok = document.execCommand('copy'); document.body.removeChild(t); return ok;
    } catch (e) { return false; }
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var err = document.getElementById('form-error');
  var submit = form.querySelector('button[type="submit"]');
  var phone = form.querySelector('#phone');
  var c1 = form.querySelector('#consent_contact');
  var c2 = form.querySelector('#consent_marketing');
  function syncPhone() {
    var need = c1.checked || c2.checked;
    phone.required = need;
    document.getElementById('phone-hint').textContent = need ? '(required for calls and texts)' : '(optional)';
  }
  c1.addEventListener('change', syncPhone);
  c2.addEventListener('change', syncPhone);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.textContent = '';
    var firstBad = null;
    form.querySelectorAll('input[required], select[required]').forEach(function (f) {
      var ok = f.checkValidity();
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !firstBad) firstBad = f;
    });
    if (firstBad) {
      err.textContent = firstBad.id === 'phone'
        ? 'Please add a phone number so calls and texts can reach you, or uncheck the consent boxes.'
        : 'Please complete the highlighted fields.';
      firstBad.focus();
      return;
    }
    if (form.querySelector('[name="_honey"]').value) return;
    var payload = {
      _subject: form.getAttribute('data-subject') || 'Roberson Protects – Website Message',
      _template: 'table', _captcha: 'false', _honey: '',
      page: form.getAttribute('data-page') || 'Contact (robersonprotects.com)',
      first_name: form.first_name.value.trim(),
      last_name: form.last_name.value.trim(),
      email: form.email.value.trim(),
      phone: phone.value.trim(),
      topic: form.topic.value,
      message: form.message.value.trim(),
      call_text_consent: c1.checked ? 'Yes – checked' : 'No – not checked',
      call_text_consent_text: document.getElementById('consent_contact_text').textContent.trim(),
      marketing_consent: c2.checked ? 'Yes – checked' : 'No – not checked',
      marketing_consent_text: document.getElementById('consent_marketing_text').textContent.trim(),
      submitted_at: new Date().toISOString()
    };
    submit.disabled = true;
    var original = submit.textContent;
    submit.textContent = 'Sending…';
    fetch(RP_FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || String(res.j.success) === 'false') throw new Error('failed');
        document.getElementById('form-wrap').innerHTML =
          '<div class="thanks" role="status" tabindex="-1" id="thanks"><span class="eyebrow">Message sent</span>' +
          '<h3>Thank you, ' + esc(payload.first_name) + '.</h3>' +
          '<p>Kimberly will reply to <strong>' + esc(payload.email) + '</strong>, usually within one business day.</p>' +
          '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + RP_BOOK_URL + '">Book a free review</a></div>';
        document.getElementById('thanks').focus();
      })
      .catch(function () {
        submit.disabled = false;
        submit.textContent = original;
        err.textContent = 'Something went wrong sending your message. Please try again, or email kimberly@robersonprotects.com.';
      });
  });
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
})();

/* Knowledge Library: search + topic chips */
(function () {
  var q = document.getElementById('lib-q');
  if (!q) return;
  var chips = Array.prototype.slice.call(document.querySelectorAll('.lib-chip'));
  var items = Array.prototype.slice.call(document.querySelectorAll('.lib-item'));
  var tf = document.querySelector('.lib-tf');
  var count = document.getElementById('lib-count');
  var topic = 'all';
  var params = new URLSearchParams(location.search);
  if (params.get('q')) q.value = params.get('q');
  if (params.get('topic')) topic = params.get('topic');
  function norm(s) { return s.toLowerCase().replace(/\s+/g, ' '); }
  items.forEach(function (el) { el._t = norm(el.textContent); });
  function apply() {
    var term = norm(q.value.trim());
    var shownIdx = 0, shownGl = 0;
    items.forEach(function (el) {
      var tps = (el.getAttribute('data-topics') || '').split('|');
      var ok = (topic === 'all' || tps.indexOf(topic) > -1) && (!term || el._t.indexOf(term) > -1);
      el.hidden = !ok;
      if (ok) { if (el.classList.contains('gl-item')) shownGl++; else shownIdx++; }
    });
    if (tf) {
      var tfOk = (topic === 'all' || topic === 'Estate') && (!term || norm(tf.textContent).indexOf(term) > -1);
      tf.hidden = !tfOk;
    }
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-topic') === topic ? 'true' : 'false'); });
    document.getElementById('lib-empty-index').hidden = shownIdx > 0;
    document.getElementById('lib-empty-gl').hidden = shownGl > 0;
    count.textContent = 'Showing ' + shownIdx + ' guides, FAQs and resources, and ' + shownGl + ' glossary terms.';
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { topic = c.getAttribute('data-topic'); apply(); }); });
  q.addEventListener('input', apply);
  apply();
})();


/* Audience tabs + video slots */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.aud-tab'));
  if (!tabs.length) return;
  function select(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      if (!on) { var v = document.getElementById(x.getAttribute('aria-controls')).querySelector('video'); if (v) v.pause(); }
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
  document.querySelectorAll('.video-slot').forEach(function (slot) {
    var src = (slot.getAttribute('data-video-src') || '').trim();
    if (!src) return;
    var v = document.createElement('video');
    v.controls = true; v.preload = 'metadata'; v.playsInline = true; v.src = src;
    v.setAttribute('aria-label', slot.getAttribute('data-video-title') || 'Video');
    slot.innerHTML = ''; slot.appendChild(v);
  });
})();

/* Retirement strategy lead form */
(function () {
  var form = document.getElementById('retire-form');
  if (!form) return;
  var err = document.getElementById('r_error');
  var submit = form.querySelector('button[type="submit"]');
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sel(id) { var el = document.getElementById(id); return el.value; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.textContent = '';
    var firstBad = null;
    form.querySelectorAll('input[required], select[required]').forEach(function (f) {
      var ok = f.checkValidity();
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !firstBad) firstBad = f;
    });
    if (firstBad) { err.textContent = 'Please complete the highlighted fields.'; firstBad.focus(); return; }
    if (document.getElementById('r_honey').value) return;
    var c1 = document.getElementById('r_consent_contact'), c2 = document.getElementById('r_consent_marketing');
    var payload = {
      _subject: form.getAttribute('data-subject') || 'Retirement Strategy Lead',
      _template: 'table', _captcha: 'false', _honey: '',
      page: form.getAttribute('data-page') || 'Retirement strategy',
      first_name: sel('r_first').trim(), last_name: sel('r_last').trim(),
      email: sel('r_email').trim(), phone: sel('r_phone').trim(),
      age_range: sel('r_age'), current_retirement_savings: sel('r_savings'), goal: sel('r_goal'),
      call_text_consent: c1.checked ? 'Yes – checked' : 'No – not checked',
      call_text_consent_text: document.getElementById('r_consent_contact_text').textContent.trim(),
      marketing_consent: c2.checked ? 'Yes – checked' : 'No – not checked',
      marketing_consent_text: document.getElementById('r_consent_marketing_text').textContent.trim(),
      submitted_at: new Date().toISOString()
    };
    submit.disabled = true;
    var original = submit.textContent;
    submit.textContent = 'Sending…';
    fetch(RP_FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || String(res.j.success) === 'false') throw new Error('failed');
        document.getElementById('retire-form-wrap').innerHTML =
          '<div class="thanks" role="status" tabindex="-1" id="r_thanks"><span class="eyebrow">You\'re on the list</span>' +
          '<h3>Thank you, ' + esc(payload.first_name) + '.</h3>' +
          '<p>Kimberly will email the webinar link to <strong>' + esc(payload.email) + '</strong> and follow up with you about your retirement snapshot.</p>' +
          '<a class="btn btn-ghost" target="_blank" rel="noopener" href="' + RP_BOOK_URL + '">Book a free review now</a></div>';
        document.getElementById('r_thanks').focus();
      })
      .catch(function () {
        submit.disabled = false; submit.textContent = original;
        err.textContent = 'Something went wrong sending your request. Please try again, or email kimberly@robersonprotects.com.';
      });
  });
})();
