// ============================================================
// Страница-заглушка с гайдом по настройке игры.
//
// Игра берётся из хеша: guide.html#guide=<id>. Данные лежат
// в data/guides.js (window.GUIDES).
// ============================================================

(function () {
    'use strict';

    var guides = window.GUIDES && typeof window.GUIDES === 'object'
        ? window.GUIDES
        : {};

    function getGuideIdFromUrl() {
        var hash = String(window.location.hash || '').replace(/^#\/?/, '');

        return hash.indexOf('guide=') === 0
            ? decodeURIComponent(hash.slice('guide='.length))
            : '';
    }

    function renderGuide() {
        var page = document.querySelector('[data-role="guide-page"]');
        var errorEl = document.querySelector('[data-role="guide-error"]');

        if (!page) {
            return;
        }

        var guide = guides[getGuideIdFromUrl()];

        if (!guide) {
            page.hidden = true;

            if (errorEl) {
                errorEl.hidden = false;
            }

            document.title = 'Гайд не найден — Стив Рембо и его друзья';
            return;
        }

        if (errorEl) {
            errorEl.hidden = true;
        }

        document.title = guide.name + ' — гайд — Стив Рембо и его друзья';

        var titleEl = page.querySelector('[data-role="guide-title"]');
        var descriptionEl = page.querySelector('[data-role="guide-description"]');
        var setupEl = page.querySelector('[data-role="guide-setup"]');
        var ipEl = page.querySelector('[data-role="guide-ip"]');
        var passwordEl = page.querySelector('[data-role="guide-password"]');

        if (titleEl) {
            titleEl.textContent = guide.name;
        }

        if (descriptionEl) {
            descriptionEl.textContent = guide.description || '';
        }

        if (ipEl) {
            ipEl.textContent = guide.ip || 'уточняется';
        }

        if (passwordEl) {
            passwordEl.textContent = guide.password || 'уточняется';
        }

        if (setupEl) {
            setupEl.textContent = '';

            (Array.isArray(guide.setup) ? guide.setup : []).forEach(function (step) {
                var item = document.createElement('li');

                item.textContent = step;
                setupEl.appendChild(item);
            });
        }

        page.hidden = false;
    }

    renderGuide();
    window.addEventListener('hashchange', renderGuide);
})();
