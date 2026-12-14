// ============================================================
// Рабочий стол в стиле Windows 95.
//
// Скрипт оживляет статичную оболочку страницы:
//   - строит меню «Пуск» по ссылкам основной навигации;
//   - показывает ярлыки на рабочем столе (на широких экранах);
//   - подписывает кнопку запущенного «окна» в панели задач;
//   - ведёт часы в системном лотке.
//
// Без JavaScript панель задач остаётся декоративной, а весь
// контент и навигация по-прежнему доступны в самом окне.
// ============================================================

(function () {
    'use strict';

    var navLinks = document.querySelectorAll('[data-role="site-nav"] a');
    var startButton = document.querySelector('[data-role="start-button"]');
    var startMenu = document.querySelector('[data-role="start-menu"]');
    var iconArea = document.querySelector('[data-role="desktop-icons"]');
    var taskbarWindows = document.querySelector('[data-role="taskbar-windows"]');
    var clock = document.querySelector('[data-role="taskbar-clock"]');

    // --------------------------------------------------------
    // Часы
    // --------------------------------------------------------

    function pad(value) {
        return value < 10 ? '0' + value : String(value);
    }

    function updateClock() {
        if (!clock) {
            return;
        }

        var now = new Date();

        clock.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes());
        clock.title = now.toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    // --------------------------------------------------------
    // Общие помощники
    // --------------------------------------------------------

    // Пункт меню со ссылкой и квадратной иконкой.
    function createMenuItem(label, href, className, iconKind, isCurrent) {
        var item = document.createElement('a');

        item.className = className;
        item.href = href;

        if (isCurrent) {
            item.setAttribute('aria-current', 'page');
        }

        item.appendChild(window.createWin95Icon(iconKind, 'start-menu__icon app-icon'));
        item.appendChild(document.createTextNode(label));

        return item;
    }

    // Дополнительные страницы, которых нет в основной навигации.
    // Адреса считаем от базового URL, чтобы работать и на 404-странице.
    function getExtraLinks() {
        return [
            { label: 'Правила сбора', url: new URL('rules.html', document.baseURI).href },
            { label: 'Куда донатить', url: new URL('contacts.html', document.baseURI).href }
        ];
    }

    // Служебные страницы не входят в основную навигацию, поэтому
    // текущий пункт меню «Пуск» определяем по адресу страницы.
    function isCurrentHref(href) {
        return new URL(href, document.baseURI).pathname === window.location.pathname;
    }

    // Иконка приложения по ссылке: главная — компьютер, игра — её эмодзи,
    // служебные страницы — свои значки. Так окно, ярлык и меню «Пуск»
    // выглядят как разные приложения одной системы.
    function getIconForLink(link) {
        return getIconKindForUrl(link.href || link.url);
    }

    function getIconKindForUrl(href) {
        var url = new URL(href, document.baseURI);
        var file = url.pathname.split('/').pop() || 'index.html';

        if (file === 'index.html') return 'home';
        if (file === 'game.html') {
            var hash = url.hash.replace(/^#\/?/, '');
            return hash.indexOf('game=') === 0 ? decodeURIComponent(hash.slice(5)) : 'game';
        }
        if (file === 'guide.html') return 'guide';
        if (file === 'rules.html') return 'rules';
        if (file === 'contacts.html') return 'contacts';
        return 'error';
    }

    function syncWindowIcons() {
        var pageIcon = getIconKindForUrl(window.location.href);

        Array.prototype.forEach.call(document.querySelectorAll('[data-role="window-icon"], [data-role="dialog-icon"]'), function (icon) {
            icon.textContent = '';
            icon.appendChild(window.createWin95Icon(pageIcon, 'app-icon'));
        });

        var taskbarIcon = document.querySelector('.taskbar__item-icon');

        if (taskbarIcon) {
            taskbarIcon.textContent = '';
            taskbarIcon.appendChild(window.createWin95Icon(pageIcon, 'app-icon'));
        }
    }

    function createDesktopIcon(link) {
        return window.createWin95Icon(getIconForLink(link), 'desktop-icon__img', true);
    }

    // --------------------------------------------------------
    // Иконки рабочего стола
    // --------------------------------------------------------

    function renderDesktopIcons() {
        if (!iconArea) {
            return;
        }

        iconArea.textContent = '';

        // На рабочем столе — только главная и игры из основной
        // навигации. Служебные страницы остаются в меню «Пуск».
        Array.prototype.forEach.call(navLinks, function (link) {
            var item = document.createElement('a');
            var label = document.createElement('span');
            var text = link.textContent.trim();

            item.className = 'desktop-icon';
            item.href = link.href;
            item.title = text;

            if (link.getAttribute('aria-current') === 'page') {
                item.setAttribute('aria-current', 'page');
            }

            item.appendChild(createDesktopIcon(link));

            label.className = 'desktop-icon__label';
            label.textContent = text;
            item.appendChild(label);

            iconArea.appendChild(item);
        });
    }

    // --------------------------------------------------------
    // Меню «Пуск»
    // --------------------------------------------------------

    var menuItems = [];

    function buildStartMenu() {
        if (!startMenu) {
            return;
        }

        // Навигация пересоздаётся при переключении сборника через hash.
        // Заменяем содержимое меню целиком, чтобы активный пункт и ярлыки
        // соответствовали текущей игре и не накапливали дубликаты.
        startMenu.textContent = '';
        menuItems = [];

        var brand = document.createElement('div');
        var brandText = document.createElement('span');
        var items = document.createElement('div');

        brand.className = 'start-menu__brand';
        brandText.textContent = 'Стив Рембо 95';
        brand.appendChild(brandText);

        items.className = 'start-menu__items';

        Array.prototype.forEach.call(navLinks, function (link) {
            var item = createMenuItem(
                link.textContent.trim(),
                link.href,
                'start-menu__item',
                getIconForLink(link),
                link.getAttribute('aria-current') === 'page'
            );

            items.appendChild(item);
            menuItems.push(item);
        });

        var separator = document.createElement('div');

        separator.className = 'start-menu__sep';
        separator.setAttribute('role', 'separator');
        items.appendChild(separator);

        getExtraLinks().forEach(function (link) {
            items.appendChild(createMenuItem(
                link.label,
                link.url,
                'start-menu__item',
                getIconForLink(link),
                isCurrentHref(link.url)
            ));
        });

        startMenu.appendChild(brand);
        startMenu.appendChild(items);
    }

    function isStartMenuOpen() {
        return Boolean(startMenu) && !startMenu.hidden;
    }

    function setStartMenu(open) {
        if (!startMenu || !startButton) {
            return;
        }

        startMenu.hidden = !open;
        startButton.setAttribute('aria-expanded', String(open));

        if (open && menuItems.length > 0) {
            menuItems[0].focus();
        }
    }

    function setupStartMenu() {
        if (!startButton || !startMenu) {
            return;
        }

        startButton.addEventListener('click', function () {
            setStartMenu(!isStartMenuOpen());
        });

        document.addEventListener('click', function (event) {
            if (!isStartMenuOpen() || !(event.target instanceof Element)) {
                return;
            }

            if (startMenu.contains(event.target) || startButton.contains(event.target)) {
                return;
            }

            setStartMenu(false);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && isStartMenuOpen()) {
                setStartMenu(false);
                startButton.focus();
            }
        });

        // Переход по пункту меню закрывает его.
        startMenu.addEventListener('click', function (event) {
            if (event.target instanceof Element && event.target.closest('a')) {
                setStartMenu(false);
            }
        });
    }

    // --------------------------------------------------------
    // Кнопка окна в панели задач
    // --------------------------------------------------------

    function getWindowLabel() {
        var titleEl = document.querySelector('[data-role="window-title"]');

        if (titleEl && titleEl.textContent.trim()) {
            return titleEl.textContent.trim();
        }

        return String(document.title || '').split('—')[0].trim() || 'Окно';
    }

    function renderTaskbarWindow() {
        if (!taskbarWindows) {
            return;
        }

        var button = document.createElement('button');
        // Подпись кнопки совпадает с заголовком окна, как в настоящей ОС,
        // а не с пунктом меню, который может называться иначе.
        var label = getWindowLabel();
        var iconKind = getIconKindForUrl(window.location.href);
        var icon = document.createElement('span');

        button.type = 'button';
        button.className = 'taskbar__item';
        button.title = label + ' — в начало страницы';
        button.setAttribute('aria-label', button.title);
        icon.className = 'taskbar__item-icon';
        icon.appendChild(window.createWin95Icon(iconKind, 'app-icon'));
        button.appendChild(icon);

        var text = document.createElement('span');

        text.className = 'taskbar__item-label';
        text.textContent = label;
        button.appendChild(text);

        button.addEventListener('click', function () {
            window.scrollTo({ top: 0, left: 0 });
        });

        taskbarWindows.appendChild(button);
    }

    // --------------------------------------------------------
    // Запуск
    // --------------------------------------------------------

    updateClock();
    window.setInterval(updateClock, 5000);

    renderDesktopIcons();
    buildStartMenu();
    setupStartMenu();
    renderTaskbarWindow();
    syncWindowIcons();

    window.addEventListener('hashchange', function () {
        navLinks = document.querySelectorAll('[data-role="site-nav"] a');
        renderDesktopIcons();
        buildStartMenu();
        syncWindowIcons();
    });
})();
