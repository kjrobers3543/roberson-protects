(function () {
  var LINKS = {
    premium: { url: 'https://calendly.com/kroberson35/roberson-protects-free-coverage-review', label: 'Book a Private Wealth Strategy Review' },
    regular: { url: 'https://calendly.com/kroberson35/roberson-protects-free-coverage-review', label: 'Book a Financial Analysis (30 min)' }
  };
  var tier = document.body.getAttribute('data-tier') || 'regular';

  /* ---------- Qualifier: routes only, stores and sends nothing ---------- */
  var quiz = document.getElementById('quiz');
  if (quiz) {
    var out = document.getElementById('quiz-result');
    quiz.addEventListener('change', function () {
      var assets = (quiz.querySelector('input[name="q_assets"]:checked') || {}).value;
      var who = (quiz.querySelector('input[name="q_who"]:checked') || {}).value;
      var goal = (quiz.querySelector('input[name="q_goal"]:checked') || {}).value;
      if (!assets || !who || !goal) return;
      var premium = assets === '5m' || who === 'owner' || who === 'athlete' || goal === 'estate' || goal === 'financing';
      var pick = premium ? 'premium' : 'regular';
      var l = LINKS[pick];
      var why = premium
        ? 'Based on your answers, the Private Wealth Strategy Review is the better fit: it covers estate liquidity, business and key person planning, premium financing and advanced IUL design.'
        : 'Based on your answers, the Financial Analysis is the better fit: a 30-minute review of family protection, retirement income and Roth conversion education.';
      out.innerHTML = '<p style="margin:0 0 .9rem">' + why + '</p><a class="btn btn-primary" target="_blank" rel="noopener" href="' + l.url + '">' + l.label + '</a>';
      out.classList.add('show');
    });
  }

  /* ---------- Guide request form ---------- */
  var form = document.getElementById('guide-form');
  if (!form) return;
  var err = document.getElementById('form-error');
  var btn = form.querySelector('button[type="submit"]');
  var phone = form.querySelector('#phone');
  var c1 = form.querySelector('#sms_nonmarketing');
  var c2 = form.querySelector('#sms_marketing');

  function syncPhoneRequired() {
    var need = c1.checked || c2.checked;
    phone.required = need;
    document.getElementById('phone-hint').textContent = need ? '(required for text messages)' : '(optional)';
  }
  c1.addEventListener('change', syncPhoneRequired);
  c2.addEventListener('change', syncPhoneRequired);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.textContent = '';
    var fields = form.querySelectorAll('input[required], select[required]');
    var firstBad = null;
    fields.forEach(function (f) {
      var ok = f.checkValidity();
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !firstBad) firstBad = f;
    });
    if (firstBad) {
      err.textContent = firstBad.id === 'phone'
        ? 'Please add a mobile number so text messages can reach you, or uncheck the text message boxes.'
        : 'Please complete the highlighted fields.';
      firstBad.focus();
      return;
    }
    // Honeypot: bots fill hidden fields; humans never see it.
    if (form.querySelector('[name="_honey"]').value) return;

    var range = form.querySelector('#asset_range').value;
    var route = range === '5m-plus' ? 'premium' : 'regular';
    var payload = {
      _subject: tier === 'premium' ? 'Roberson Protects Guide Request – Premium' : 'Roberson Protects Guide Request – Regular',
      _template: 'table',
      _captcha: 'false',
      _honey: '',
      page: tier === 'premium' ? 'Private Wealth Strategy (Premium)' : 'Financial Analysis (Regular)',
      guide_requested: form.getAttribute('data-guide'),
      first_name: form.first_name.value.trim(),
      last_name: form.last_name.value.trim(),
      email: form.email.value.trim(),
      phone: phone.value.trim(),
      asset_range: range === '5m-plus' ? '$5M+' : '$1M–$5M',
      routed_booking_link: LINKS[route].url,
      sms_nonmarketing_consent: c1.checked ? 'Yes – checked' : 'No – not checked',
      sms_nonmarketing_consent_text: document.getElementById('sms_nonmarketing_text').textContent.trim(),
      sms_marketing_consent: c2.checked ? 'Yes – checked' : 'No – not checked',
      sms_marketing_consent_text: document.getElementById('sms_marketing_text').textContent.trim(),
      submitted_at: new Date().toISOString()
    };

    btn.disabled = true;
    var original = btn.textContent;
    btn.textContent = 'Sending…';

    fetch(window.RP_FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || String(res.j.success) === 'false') throw new Error(res.j.message || 'Request failed');
        var l = LINKS[route];
        var box = document.getElementById('form-wrap');
        box.innerHTML =
          '<div class="thanks" role="status" tabindex="-1" id="thanks">' +
          '<span class="eyebrow">Request received</span>' +
          '<h3>Thank you, ' + escapeHtml(payload.first_name) + '.</h3>' +
          '<p>Kimberly will email your guide to <strong>' + escapeHtml(payload.email) + '</strong>. ' +
          'The next step is a short call to talk through your situation. <a class="book-link" href="https://calendly.com/kroberson35/roberson-protects-free-coverage-review" target="_blank" rel="noopener">Appointments are available daily, 8 am–9 pm ET</a>.</p>' +
          '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + l.url + '">' + l.label + '</a>' +
          '</div>';
        document.getElementById('thanks').focus();
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = original;
        err.textContent = 'Something went wrong sending your request. Please try again in a moment, or book directly using the button above.';
      });
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
})();
