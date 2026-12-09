// Landing Calucé Sede Bogotá 103: captura solo por formulario
(function () {
    'use strict';

    // Mismo Apps Script que las demás landings de Calucé: los leads llegan a la misma hoja.
    var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzN2LcsMVMJRT17mXxvXtTBZebR9u-wCILBpNxV3MrBFTk9jw4hhDT6opo5NVgndiAMcg/exec';
    var body = document.body;

    function sendLead(form) {
        var data = new FormData(form);
        var qs = new URLSearchParams(window.location.search);
        var params = new URLSearchParams();
        params.append('nombre', data.get('nombre') || '');
        params.append('celular', data.get('celular') || '');
        params.append('email', data.get('email') || '');
        params.append('para_quien', 'No especificado');
        params.append('sede', data.get('sede') || '103');
        params.append('servicio', data.get('servicio') || 'No especificado');
        params.append('datos', data.get('politica') ? 'Sí' : 'No');
        params.append('fuente_lead', form.dataset.source || 'Landing Sede 103 Caluce');
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
            params.append(k, qs.get(k) || '');
        });
        params.append('url_origen', window.location.href);

        return fetch(ENDPOINT, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params
        });
    }

    document.querySelectorAll('[data-lead-form]').forEach(function (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = form.querySelector('button[type="submit"]');
            var original = btn.textContent;
            var err = form.querySelector('.form-error');
            if (err) err.remove();
            btn.disabled = true;
            btn.textContent = 'Enviando...';

            sendLead(form).then(function () {
                window.dataLayer = window.dataLayer || [];
                window.dataLayer.push({ event: 'lead_submit', form_source: form.dataset.source, sede: '103' });
                btn.textContent = '¡Enviado!';
                setTimeout(function () { window.location.href = 'gracias.html'; }, 600);
            }).catch(function () {
                btn.disabled = false;
                btn.textContent = original;
                var p = document.createElement('p');
                p.className = 'form-error';
                p.setAttribute('role', 'alert');
                p.textContent = 'No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.';
                btn.insertAdjacentElement('afterend', p);
            });
        });
    });

    // ---------- Modal de video (testimonios) ----------
    var lastFocus = null;
    function closeModal(m) {
        m.hidden = true;
        body.style.overflow = '';
        var iframe = m.querySelector('iframe');
        if (iframe) iframe.src = '';
        if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll('.modal').forEach(function (m) {
        m.addEventListener('click', function (e) {
            if (e.target === m || e.target.hasAttribute('data-close')) closeModal(m);
        });
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') document.querySelectorAll('.modal:not([hidden])').forEach(closeModal);
    });
    document.querySelectorAll('[data-youtube]').forEach(function (el) {
        el.addEventListener('click', function () {
            var m = document.getElementById('video-modal');
            lastFocus = document.activeElement;
            m.querySelector('iframe').src = 'https://www.youtube.com/embed/' + el.dataset.youtube + '?autoplay=1&rel=0';
            m.hidden = false;
            body.style.overflow = 'hidden';
        });
    });

    // ---------- CTA flotante en móvil ----------
    var sticky = document.querySelector('.sticky-cta');
    var contact = document.getElementById('contacto');
    var heroForm = document.getElementById('formulario');
    if (sticky) {
        var onScroll = function () {
            var past = heroForm ? heroForm.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight;
            var atForm = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.8;
            sticky.classList.toggle('is-visible', past && !atForm);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }
})();
