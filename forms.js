// Stonepress form delivery.
//
// Both site forms (the launch list signup and the contact form) send through
// the FormSubmit AJAX endpoint for the business inbox, the same delivery
// pattern the portfolio already runs on OXIQEL. FormSubmit forwards each
// submission to the inbox by email. There is no account, no key, no cookie,
// and nothing is stored on this website itself.
//
// If delivery fails for any reason, the form falls back to a pre addressed
// message in the visitor's own email app, so a visitor can always reach us.
(function () {
  var ENDPOINT = 'https://formsubmit.co/ajax/placeofpeacellc56@gmail.com';
  var INBOX = 'placeofpeacellc56@gmail.com';

  function statusFor(form) {
    var el = form.nextElementSibling;
    if (!el || !el.classList.contains('form-status')) {
      el = document.createElement('p');
      el.className = 'form-status';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      form.parentNode.insertBefore(el, form.nextSibling);
    }
    return el;
  }

  function setStatus(el, text, state) {
    el.textContent = text;
    if (state) { el.setAttribute('data-state', state); } else { el.removeAttribute('data-state'); }
    el.hidden = false;
  }

  function collect(form) {
    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });
    data._template = 'table';
    data._captcha = 'false';
    return data;
  }

  function deliver(form, subject, successText, fallback) {
    var status = statusFor(form);
    var button = form.querySelector('button[type="submit"]');
    var data = collect(form);
    data._subject = subject;
    setStatus(status, 'Sending now. One moment.', '');
    if (button) { button.disabled = true; }
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (response) {
      return response.json().catch(function () { return {}; });
    }).then(function (result) {
      if (!result || String(result.success) !== 'true') { throw new Error('delivery not confirmed'); }
      form.reset();
      setStatus(status, successText, 'ok');
    }).catch(function () {
      setStatus(status, 'The form could not send just now, so your email app will open with your message addressed to us. You can also write to ' + INBOX + ' directly.', 'error');
      fallback(data);
    }).then(function () {
      if (button) { button.disabled = false; }
    });
  }

  function mailto(subject, body) {
    window.location.href = 'mailto:' + INBOX + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  document.querySelectorAll('form.signup').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = form.querySelector('input[name="email"]').value.trim();
      deliver(form, 'Stonepress launch list signup',
        'You are on the launch list. We will write to you when the first drinks are ready to order.',
        function () {
          mailto('Stonepress launch list signup',
            'Please add this email to the Stonepress launch list: ' + email + '\n\nI understand the drink line is in development and nothing is for sale yet.');
        });
    });
  });

  var contact = document.getElementById('contact-form');
  if (contact) {
    var topicParam = new URLSearchParams(window.location.search).get('topic');
    if (topicParam === 'wholesale') {
      var topicSelect = document.getElementById('topic');
      if (topicSelect) { topicSelect.selectedIndex = 1; }
    }
    contact.addEventListener('submit', function (event) {
      event.preventDefault();
      var topic = document.getElementById('topic').value;
      deliver(contact, 'Stonepress contact: ' + topic,
        'Your message is on its way. We read every message and reply from the business inbox.',
        function (data) {
          mailto('Stonepress contact: ' + topic,
            'Name: ' + (data.name || '') + '\nEmail: ' + (data.email || '') + '\nTopic: ' + topic + '\n\n' + (data.message || ''));
        });
    });
  }
})();
