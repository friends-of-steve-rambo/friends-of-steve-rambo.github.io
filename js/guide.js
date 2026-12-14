// ============================================================
// Страница с гайдом по настройке игры.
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

    function setHidden(el, hidden) {
        if (el) {
            el.hidden = hidden;
        }
    }

    // Заголовок окна остаётся названием сайта, а иконка показывает,
    // что открыто: гайд или сообщение об ошибке.
    function setWindowIcon(iconKind) {
        var icon = document.querySelector('[data-role="window-icon"]');
        var taskbarIcon = document.querySelector('.taskbar__item-icon');

        if (icon && iconKind) {
            icon.textContent = '';
            icon.appendChild(window.createWin95Icon(iconKind, 'app-icon'));
        }

        if (taskbarIcon && iconKind) {
            taskbarIcon.textContent = '';
            taskbarIcon.appendChild(window.createWin95Icon(iconKind, 'app-icon'));
        }
    }

    function renderList(el, items) {
        if (!el) {
            return;
        }

        el.textContent = '';

        (Array.isArray(items) ? items : []).forEach(function (item) {
            var li = document.createElement('li');

            li.textContent = String(item);
            el.appendChild(li);
        });
    }

    function renderLinks(el, links) {
        if (!el) {
            return;
        }

        el.textContent = '';

        (Array.isArray(links) ? links : []).forEach(function (item) {
            if (!item || !item.url) {
                return;
            }

            var li = document.createElement('li');
            var link = document.createElement('a');

            link.href = item.url;
            link.textContent = item.label || item.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            li.appendChild(link);
            el.appendChild(li);
        });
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
            setWindowIcon('error');

            return;
        }

        if (errorEl) {
            errorEl.hidden = true;
        }

        document.title = guide.name + ' — гайд — Стив Рембо и его друзья';
        setWindowIcon('guide');

        var titleEl = page.querySelector('[data-role="guide-title"]');
        var descriptionEl = page.querySelector('[data-role="guide-description"]');
        var requirements = Array.isArray(guide.requirements) ? guide.requirements : [];
        var links = Array.isArray(guide.links) ? guide.links : [];
        var setup = Array.isArray(guide.setup) ? guide.setup : [];
        var ipEl = page.querySelector('[data-role="guide-ip"]');
        var noteEl = page.querySelector('[data-role="guide-note"]');

        if (titleEl) {
            titleEl.textContent = guide.name;
        }

        if (descriptionEl) {
            descriptionEl.textContent = guide.description || '';
        }

        if (ipEl) {
            ipEl.textContent = guide.ip || 'уточняется';
        }

        setHidden(page.querySelector('[data-role="guide-requirements-block"]'), requirements.length === 0);
        renderList(page.querySelector('[data-role="guide-requirements"]'), requirements);

        setHidden(page.querySelector('[data-role="guide-links-block"]'), links.length === 0);
        renderLinks(page.querySelector('[data-role="guide-links"]'), links);

        setHidden(page.querySelector('[data-role="guide-setup-block"]'), setup.length === 0);
        renderList(page.querySelector('[data-role="guide-setup"]'), setup);

        if (noteEl) {
            noteEl.textContent = guide.note || '';
            noteEl.hidden = !guide.note;
        }

        page.hidden = false;
    }

    renderGuide();
    window.addEventListener('hashchange', renderGuide);
})();
