/* Khushi SEO site script: mobile menu, lead-event tracking (GTM/GA4 dataLayer), enquiry form */
(function () {
  window.dataLayer = window.dataLayer || [];
  function track(event, extra) { window.dataLayer.push(Object.assign({ event: event, page_path: location.pathname }, extra || {})); }

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Click tracking: phone, WhatsApp, email
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) track('phone_click');
    else if (h.indexOf('wa.html') > -1 || h.indexOf('whatsapp') > -1) track('whatsapp_click');
    else if (h.indexOf('mailto:') === 0) track('email_click');
  });

  // Enquiry form. Fires generate_lead ONLY after the endpoint confirms success.
  var form = document.getElementById('enquiry-form');
  if (!form) return;
  var status = form.querySelector('.form-status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.querySelector('.hp input') && form.querySelector('.hp input').value) return; // spam honeypot
    var data = new FormData(form);
    var endpoint = form.getAttribute('action') || '';
    var notConfigured = !endpoint || endpoint.indexOf('YOUR_FORM_ID') > -1;

    if (notConfigured) {
      // Fallback until a form endpoint is connected: open the visitor's email app with the details filled in.
      var body = [];
      data.forEach(function (v, k) { if (k !== 'botcheck' && k !== 'consent') body.push(k.replace(/_/g, ' ') + ': ' + v); });
      location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent('Website enquiry – ' + (data.get('service') || 'Khushi SEO')) + '&body=' + encodeURIComponent(body.join('\n'));
      track('email_click', { form: 'enquiry_fallback' });
      return;
    }
    status.textContent = 'Sending…';
    fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('bad');
        status.textContent = 'Thank you! Your enquiry has reached us — we will reply within one business day.';
        form.reset();
        track('form_submit', { form: 'enquiry' });
        track('generate_lead', { form: 'enquiry', service: data.get('service') || '' });
        track('consultation_request');
      })
      .catch(function () { status.textContent = 'Sorry, something went wrong. Please email or WhatsApp us instead.'; });
  });
})();
