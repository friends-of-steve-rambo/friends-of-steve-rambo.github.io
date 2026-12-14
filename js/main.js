// ============================================================
// Общий скрипт сайта.
//
// Данные лежат в data/games.js (window.GAMES). Скрипт:
//   - строит навигацию по списку игр;
//   - рисует карточки игр на главной;
//   - заполняет общий шаблон game.html данными игры;
//   - отрисовывает сборы, их периоды и переносы из копилки;
//   - показывает общий топ донатеров на главной.
// ============================================================

(function () {
    'use strict';

    var games = Array.isArray(window.GAMES) ? window.GAMES : [];
    var moneyFormatter = new Intl.NumberFormat('ru-RU', {
        maximumFractionDigits: 2
    });
    var monthFormatter = new Intl.DateTimeFormat('ru-RU', {
        month: 'long',
        year: 'numeric'
    });
    var dateFormatter = new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    var dayMonthFormatter = new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long'
    });
    var DONATORS_PER_PAGE = 10;
    // За сколько дней до старта или конца периода показывать «скоро»
    // в статусе сервера.
    var SOON_DAYS = 3;

    // --------------------------------------------------------
    // Общие помощники
    // --------------------------------------------------------

    function toNumber(value) {
        var number = Number(value);
        return isNaN(number) ? 0 : number;
    }

    function formatMoney(value) {
        return moneyFormatter.format(value);
    }

    function getGameById(id) {
        for (var i = 0; i < games.length; i++) {
            if (games[i].id === id) {
                return games[i];
            }
        }

        return null;
    }

    function getGameIdFromUrl() {
        // Игра в ссылке — хеш: game.html#game=<id>. В отличие от
        // query-параметра хеш не срезается при открытии страницы
        // как файла и переживает редиректы локальных серверов.
        var hash = String(window.location.hash || '').replace(/^#\/?/, '');
        var hashId = hash.indexOf('game=') === 0 ? hash.slice('game='.length) : hash;

        if (hashId) {
            var decodedId = decodeURIComponent(hashId);

            if (getGameById(decodedId)) {
                return decodedId;
            }
        }

        // Старые ссылки вида game.html?game=<id> продолжают работать.
        var queryId = new URLSearchParams(window.location.search).get('game');

        if (queryId) {
            return queryId;
        }

        // Игра не указана — показываем первую.
        return games.length > 0 ? games[0].id : '';
    }

    function getGameUrl(game) {
        return 'game.html#game=' + encodeURIComponent(game.id);
    }

    function getGuideUrl(guideId) {
        return 'guide.html#guide=' + encodeURIComponent(guideId);
    }

    // Иконка окна и кнопки в панели задач. Заголовок окна — всегда
    // название сайта, а иконка показывает, какое приложение открыто.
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

    // --------------------------------------------------------
    // Навигация
    // --------------------------------------------------------

    function renderNav() {
        var nav = document.querySelector('[data-role="site-nav"]');

        if (!nav) {
            return;
        }

        var page = document.body.dataset.page;
        var currentGameId = page === 'game' ? getGameIdFromUrl() : '';

        nav.textContent = '';

        function addLink(label, href, isCurrent) {
            var link = document.createElement('a');

            link.href = href;
            link.textContent = label;

            if (isCurrent) {
                link.setAttribute('aria-current', 'page');
            }

            nav.appendChild(link);
        }

        addLink('Главная', 'index.html', page === 'index');

        games.forEach(function (game) {
            addLink(
                game.name,
                getGameUrl(game),
                page === 'game' && game.id === currentGameId
            );
        });
    }

    // --------------------------------------------------------
    // Главная страница: карточки игр
    // --------------------------------------------------------

    function renderGameCards() {
        var grid = document.querySelector('[data-role="game-grid"]');
        var template = document.getElementById('game-card-template');

        if (!grid || !template) {
            return;
        }

        var cardTemplate = template.content.querySelector('.game-card');

        if (!cardTemplate) {
            return;
        }

        games.forEach(function (game) {
            var card = cardTemplate.cloneNode(true);
            var status = card.querySelector('[data-role="card-status"]');
            var link = card.querySelector('[data-role="card-link"]');
            var icon = card.querySelector('[data-role="card-icon"]');
            var description = card.querySelector('[data-role="card-description"]');
            var term = card.querySelector('[data-role="card-term"]');
            var serverInfo = getServerInfo(game, getActiveCollection(game));

            if (status) {
                renderStatus(status, serverInfo.status);

                if (serverInfo.status && serverInfo.status.modifier) {
                    card.classList.add('game-card--' + serverInfo.status.modifier);
                }
            }

            // Обратный отсчёт до запуска или до конца периода. Уже
            // завершённый период на карточке не подписываем.
            if (term) {
                var periodState = getPeriodState(serverInfo.period);
                var countdown = getServerCountdown(periodState);

                if (countdown) {
                    term.textContent = countdown.days + ' ' + countdown.label;
                    term.hidden = false;
                }
            }

            if (link) {
                link.textContent = game.name;
                link.href = getGameUrl(game);
            }

            if (icon) {
                icon.textContent = '';
                icon.appendChild(window.createWin95Icon(game.id, 'game-card__glyph'));
            }

            if (description) {
                var descriptionText = getDescriptionText(serverInfo);

                if (descriptionText) {
                    description.textContent = descriptionText;
                    description.classList.remove('placeholder');
                } else {
                    description.textContent = '[Заполнить: краткое описание сервера]';
                }
            }

            grid.appendChild(card);
        });
    }

    // --------------------------------------------------------
    // Страница игры
    // --------------------------------------------------------

    // Сворачиваемые секции страницы игры. Заголовок — настоящая кнопка,
    // поэтому работают Enter/Space, фокус и скринридеры (aria-expanded).
    function setupCollapsibleSections() {
        var toggles = document.querySelectorAll('[data-role="section-toggle"]');

        Array.prototype.forEach.call(toggles, function (toggle) {
            var bodyId = toggle.getAttribute('aria-controls');
            var body = bodyId ? document.getElementById(bodyId) : null;

            if (!body) {
                return;
            }

            toggle.addEventListener('click', function () {
                var expanded = toggle.getAttribute('aria-expanded') !== 'false';
                var section = toggle.closest('section');

                toggle.setAttribute('aria-expanded', String(!expanded));
                body.hidden = expanded;

                if (section) {
                    section.classList.toggle('is-collapsed', expanded);
                }
            });
        });
    }

    // Данные сервера: снимок из выбранного сбора, а незаполненные
    // поля берём из игры (обратная совместимость со старыми данными).
    function getServerInfo(game, collection) {
        var server = (collection && collection.server) || {};
        var period = (collection && collection.period) || game.period || null;

        return {
            serverTitle: server.serverTitle || game.serverTitle || game.name,
            description: server.description != null
                ? server.description
                : game.description,
            // Статус считается по периоду; status в данных остаётся
            // запасным вариантом для игр без дат.
            status: getAutoStatus(getPeriodState(period), server.status || game.status),
            hosting: server.hosting || game.hosting,
            sources: server.sources || game.sources,
            period: period,
            playlist: (collection && collection.playlist) || game.playlist || []
        };
    }

    // Текстовая версия списка игр — для карточки на главной.
    function getPlaylistText(playlist) {
        return (Array.isArray(playlist) ? playlist : []).map(function (group) {
            var names = (Array.isArray(group.games) ? group.games : [])
                .map(function (game) {
                    return game.name;
                })
                .filter(Boolean)
                .join(', ');

            return group.label && names
                ? group.label + ' — ' + names + '.'
                : names;
        }).filter(Boolean).join(' ');
    }

    function getDescriptionText(serverInfo) {
        return getPlaylistText(serverInfo.playlist) || serverInfo.description || '';
    }

    function renderStatus(el, status) {
        if (!el) {
            return;
        }

        // Сбрасываем класс, чтобы при переключении сбора не остался
        // модификатор предыдущего статуса.
        el.className = 'status-badge';
        el.textContent = status && status.text ? status.text : '';
        el.hidden = !el.textContent;

        if (status && status.modifier) {
            el.classList.add('status-badge--' + status.modifier);
        }
    }

    // Список игр со ссылками на гайды. Каждая группа — с новой строки.
    function renderPlaylist(el, playlist) {
        el.textContent = '';

        playlist.forEach(function (group, groupIndex) {
            if (groupIndex > 0) {
                el.appendChild(document.createElement('br'));
            }

            if (group.label) {
                var label = document.createElement('span');

                label.className = 'game-playlist__label';
                label.textContent = group.label + ' — ';
                el.appendChild(label);
            }

            (Array.isArray(group.games) ? group.games : []).forEach(function (game, gameIndex) {
                if (gameIndex > 0) {
                    el.appendChild(document.createTextNode(', '));
                }

                if (!game.guide) {
                    el.appendChild(document.createTextNode(game.name));
                    return;
                }

                var link = document.createElement('a');

                link.href = getGuideUrl(game.guide);
                link.textContent = game.name;
                el.appendChild(link);
            });

            el.appendChild(document.createTextNode('.'));
        });
    }

    // Описание сервера. Пустая строка показывается заглушкой.
    function renderDescription(el, serverInfo) {
        if (Array.isArray(serverInfo.playlist) && serverInfo.playlist.length > 0) {
            renderPlaylist(el, serverInfo.playlist);
            el.classList.remove('placeholder');
            return;
        }

        if (!serverInfo.description) {
            el.textContent = '[Заполнить: краткое описание сервера]';
            el.classList.add('placeholder');
            return;
        }

        el.textContent = serverInfo.description;
        el.classList.remove('placeholder');
    }

    // Ссылки на репозиторий и актуальные данные сервера (настройки,
    // моды, хостинг и т. п.). Сами данные живут в репозитории сервера,
    // чтобы не дублировать их в data/games.js.
    function renderSources(serverInfo) {
        var el = document.querySelector('[data-role="game-sources"]');

        if (!el) {
            return;
        }

        var items = (Array.isArray(serverInfo.sources) ? serverInfo.sources : [])
            .filter(function (source) {
                return source && source.url;
            });

        var hosting = serverInfo.hosting;

        if (hosting && hosting.name) {
            items = items.concat([{
                name: 'Хостинг: ' + hosting.name,
                url: hosting.url
            }]);
        }

        el.textContent = '';
        el.hidden = items.length === 0;

        items.forEach(function (source, index) {
            if (index > 0) {
                el.appendChild(document.createTextNode(' · '));
            }

            if (!source.url) {
                el.appendChild(document.createTextNode(source.name || 'Источник'));
                return;
            }

            var link = document.createElement('a');

            link.href = source.url;
            link.textContent = source.name || 'Источник';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            el.appendChild(link);
        });
    }

    // --------------------------------------------------------
    // Точные даты работы сервера и обратный отсчёт
    // --------------------------------------------------------

    function parseDateOnly(value) {
        var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));

        if (!match) {
            return null;
        }

        return {
            year: Number(match[1]),
            month: Number(match[2]),
            day: Number(match[3])
        };
    }

    function getTodayParts() {
        var now = new Date();

        return {
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            day: now.getDate()
        };
    }

    // Считаем в UTC-полночь, чтобы переход на летнее время не съедал день.
    function datePartsToUtc(parts) {
        return Date.UTC(parts.year, parts.month - 1, parts.day);
    }

    function daysBetween(from, to) {
        return Math.round((datePartsToUtc(to) - datePartsToUtc(from)) / 86400000);
    }

    function pluralizeDays(value, forms) {
        var abs = Math.abs(value) % 100;
        var last = abs % 10;

        if (abs > 10 && abs < 20) {
            return forms[2];
        }

        if (last === 1) {
            return forms[0];
        }

        if (last >= 2 && last <= 4) {
            return forms[1];
        }

        return forms[2];
    }

    function formatDaysLeft(days) {
        var noun = pluralizeDays(days, ['день', 'дня', 'дней']);

        return noun + (noun === 'день' ? ' остался' : ' осталось');
    }

    // Подпись обратного отсчёта: до запуска или до конца периода.
    // Для завершённого периода отсчёт не нужен.
    function getServerCountdown(state) {
        if (!state || !state.hasEnd || state.status === 'expired') {
            return null;
        }

        // Без даты старта обратный отсчёт показать не можем.
        if (state.daysUntilStart === null) {
            return null;
        }

        if (state.status === 'upcoming') {
            var daysUntilStart = Math.max(state.daysUntilStart, 0);

            return {
                days: daysUntilStart,
                label: pluralizeDays(daysUntilStart, ['день', 'дня', 'дней']) + ' до запуска'
            };
        }

        var daysLeft = Math.max(state.daysLeft, 0);

        return {
            days: daysLeft,
            label: formatDaysLeft(daysLeft)
        };
    }

    function formatDateParts(parts) {
        var date = new Date(parts.year, parts.month - 1, parts.day);

        return dateFormatter.format(date).replace(/\s*г\.\s*$/, '');
    }

    function formatDayMonth(parts) {
        var date = new Date(parts.year, parts.month - 1, parts.day);

        return dayMonthFormatter.format(date);
    }

    function formatPeriod(period) {
        var from = parseDateOnly(period && period.from);
        var until = parseDateOnly(period && period.until);

        if (from && until) {
            // В пределах одного года год указываем один раз.
            return from.year === until.year
                ? formatDayMonth(from) + ' – ' + formatDayMonth(until) +
                    ' ' + until.year
                : formatDateParts(from) + ' – ' + formatDateParts(until);
        }

        if (from) {
            return 'с ' + formatDateParts(from);
        }

        if (until) {
            return 'до ' + formatDateParts(until);
        }

        return '';
    }

    function getPeriodState(period) {
        var from = parseDateOnly(period && period.from);
        var until = parseDateOnly(period && period.until);

        if (!from && !until) {
            return null;
        }

        var today = getTodayParts();
        var daysUntilStart = from ? daysBetween(today, from) : null;
        var daysLeft = until ? daysBetween(today, until) : null;
        var status = 'active';

        if (until && daysLeft <= 0) {
            status = 'expired';
        } else if (from && daysUntilStart > 0) {
            status = 'upcoming';
        }

        return {
            status: status,
            daysUntilStart: daysUntilStart,
            daysLeft: daysLeft,
            hasEnd: Boolean(until)
        };
    }

    // Статус сервера считается по периоду: до старта, во время работы
    // и после завершения. За несколько дней до старта или конца
    // показываем «скоро». Если периода нет, остаётся статус из данных.
    function getAutoStatus(periodState, fallbackStatus) {
        if (!periodState) {
            return fallbackStatus || null;
        }

        if (periodState.status === 'expired') {
            return { text: 'Завершён', modifier: 'expired' };
        }

        // Дата старта неизвестна, но период ещё не закончился.
        if (periodState.daysUntilStart === null) {
            return { text: 'Скоро запуск', modifier: 'soon' };
        }

        if (periodState.status === 'upcoming') {
            if (periodState.daysUntilStart <= SOON_DAYS) {
                return { text: 'Скоро запуск', modifier: 'soon' };
            }

            return { text: 'Запланирован', modifier: 'planned' };
        }

        if (periodState.hasEnd && periodState.daysLeft <= SOON_DAYS) {
            return { text: 'Скоро завершится', modifier: 'ending' };
        }

        return { text: 'Работает', modifier: 'live' };
    }

    function renderServerTerm(period) {
        var term = document.querySelector('[data-role="server-term"]');

        if (!term) {
            return;
        }

        var state = getPeriodState(period);

        if (!state) {
            term.hidden = true;
            return;
        }

        term.hidden = false;
        term.classList.toggle('server-term--expired', state.status === 'expired');
        term.classList.toggle('server-term--upcoming', state.status === 'upcoming');

        var datesEl = term.querySelector('[data-role="server-term-dates"]');
        var countdownEl = term.querySelector('[data-role="server-term-countdown"]');
        var daysEl = term.querySelector('[data-role="server-term-days"]');
        var labelEl = term.querySelector('[data-role="server-term-days-label"]');

        if (datesEl) {
            datesEl.textContent = formatPeriod(period);
        }

        var countdown = getServerCountdown(state);

        if (countdownEl) {
            countdownEl.hidden = !countdown;
        }

        if (!countdown) {
            return;
        }

        if (daysEl) {
            daysEl.textContent = String(countdown.days);
        }

        if (labelEl) {
            labelEl.textContent = countdown.label;
        }
    }

    function renderServerInfo(serverInfo) {
        var descriptionEl = document.querySelector('[data-role="game-description"]');
        var statusEl = document.querySelector('[data-role="game-status"]');
        var titleEl = document.querySelector('[data-role="game-card-title"]');

        if (descriptionEl) {
            renderDescription(descriptionEl, serverInfo);
        }

        renderStatus(statusEl, serverInfo.status);

        if (titleEl) {
            titleEl.textContent = serverInfo.serverTitle;
        }

        renderSources(serverInfo);
        renderServerTerm(serverInfo.period);
    }

    function renderGamePage() {
        var page = document.querySelector('[data-role="game-page"]');

        if (!page) {
            return;
        }

        var game = getGameById(getGameIdFromUrl());
        var descriptionEl = document.querySelector('[data-role="game-description"]');
        var errorEl = document.querySelector('[data-role="game-error"]');

        if (!game) {
            document.title = 'Игра не найдена — Стив Рембо и его друзья';
            setWindowIcon('error');

            if (descriptionEl) {
                descriptionEl.hidden = true;
            }

            if (errorEl) {
                errorEl.hidden = false;
            }

            return;
        }

        document.title = game.name + ' — Стив Рембо и его друзья';
        setWindowIcon(game.id);

        var collections = getCollections(game);
        var iconEl = page.querySelector('[data-role="game-icon"]');

        if (iconEl) {
            iconEl.textContent = '';
            iconEl.appendChild(window.createWin95Icon(game.id, 'game-hero__glyph'));
        }

        // Если сборов нет, шапка заполняется запасными данными игры.
        // Если есть — renderCollections выберет сбор и обновит шапку.
        if (collections.length === 0) {
            renderServerInfo(getServerInfo(game, null));
        }

        renderFundWidget(page, game, collections);
        page.hidden = false;
    }

    // --------------------------------------------------------
    // Сборы
    // --------------------------------------------------------

    function round2(value) {
        return Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;
    }

    function normalizeDonators(rawDonators) {
        var byName = new Map();

        (Array.isArray(rawDonators) ? rawDonators : []).forEach(function (donator) {
            var name = String(donator && donator.name != null ? donator.name : '').trim();
            var amount = round2(donator && donator.amount);

            if (!name || amount <= 0) {
                return;
            }

            // Одинаковые имена в одном сборе складываем.
            byName.set(name, round2((byName.get(name) || 0) + amount));
        });

        return Array.from(byName, function (entry) {
            return { name: entry[0], amount: entry[1] };
        }).sort(function (a, b) {
            return b.amount - a.amount;
        });
    }

    function getRawCollections(gameId) {
        var raw = window.DONATIONS ? window.DONATIONS[gameId] : null;

        return Array.isArray(raw) ? raw : [];
    }

    // Месяцы периода — от месяца начала до месяца окончания включительно.
    function getMonthsFromPeriod(period) {
        var from = parseDateOnly(period && period.from);
        var until = parseDateOnly(period && period.until);
        var start = from || until;
        var end = until || from;

        if (!start || !end) {
            return [];
        }

        var months = [];
        var year = start.year;
        var month = start.month;

        while (year < end.year || (year === end.year && month <= end.month)) {
            months.push(year + '-' + (month < 10 ? '0' : '') + month);

            // Защита от случайно огромного периода.
            if (months.length >= 120) {
                break;
            }

            month += 1;

            if (month > 12) {
                month = 1;
                year += 1;
            }
        }

        return months;
    }

    // Месяцы сбора: явные months, иначе выводим из period, иначе — из id.
    function getCollectionMonths(collection) {
        collection = collection || {};

        var months = (Array.isArray(collection.months) ? collection.months : [])
            .map(function (month) {
                return String(month);
            })
            .filter(function (month) {
                return /^\d{4}-\d{2}$/.test(month);
            });

        if (months.length === 0) {
            months = getMonthsFromPeriod(collection.period);
        }

        if (months.length === 0 && /^\d{4}-\d{2}$/.test(collection.id)) {
            months.push(String(collection.id));
        }

        return months.sort();
    }

    function normalizeTransfers(rawTransfers) {
        return (Array.isArray(rawTransfers) ? rawTransfers : []).map(function (transfer) {
            if (!transfer || !transfer.from) {
                return null;
            }

            var fromGame = String(transfer.from.game || '');
            var fromId = String(transfer.from.id || '');
            var amount = round2(transfer.amount);

            if (!fromGame || !fromId || amount <= 0) {
                return null;
            }

            return {
                from: { game: fromGame, id: fromId },
                amount: amount
            };
        }).filter(Boolean);
    }

    // Исходящие переносы не хранятся в сборе-источнике: находим их
    // по всем сборам, где указан from на этот сбор.
    function getOutgoingTransfers(gameId, collectionId) {
        var result = [];

        games.forEach(function (game) {
            getRawCollections(game.id).forEach(function (collection) {
                if (!collection) {
                    return;
                }

                normalizeTransfers(collection.transfers).forEach(function (transfer) {
                    if (transfer.from.game !== gameId || transfer.from.id !== collectionId) {
                        return;
                    }

                    result.push({
                        label: (getGameById(game.id) ? getGameById(game.id).name : game.id) +
                            ' · ' + formatCollectionLabel(collection),
                        amount: transfer.amount
                    });
                });
            });
        });

        return result;
    }

    function normalizeCollection(gameId, rawCollection) {
        if (!rawCollection || typeof rawCollection !== 'object') {
            return null;
        }

        var id = rawCollection.id != null ? String(rawCollection.id) : '';
        var donators = normalizeDonators(rawCollection.donators);
        var transfers = normalizeTransfers(rawCollection.transfers);
        var donations = round2(donators.reduce(function (sum, donator) {
            return sum + donator.amount;
        }, 0));
        var transfersIn = round2(transfers.reduce(function (sum, transfer) {
            return sum + transfer.amount;
        }, 0));
        var collected = round2(donations + transfersIn);
        var target = round2(rawCollection.target);

        // Копилка — это весь излишек сверх цели, одним пулом.
        var overflow = target > 0
            ? Math.max(round2(collected - target), 0)
            : 0;

        var outgoingTransfers = getOutgoingTransfers(gameId, id);
        var outgoing = round2(outgoingTransfers.reduce(function (sum, transfer) {
            return sum + transfer.amount;
        }, 0));

        return {
            id: id,
            label: rawCollection.label ? String(rawCollection.label) : '',
            months: getCollectionMonths(rawCollection),
            closed: rawCollection.closed === true,
            target: target,
            period: rawCollection.period || null,
            server: rawCollection.server || null,
            playlist: Array.isArray(rawCollection.playlist) ? rawCollection.playlist : null,
            donators: donators,
            transfers: transfers,
            donations: donations,
            transfersIn: transfersIn,
            collected: collected,
            overflow: overflow,
            outgoingTransfers: outgoingTransfers,
            outgoing: outgoing,
            piggy: Math.max(round2(overflow - outgoing), 0)
        };
    }

    // Сборы берём из data/donations.js (объект window.DONATIONS).
    // Сколько собрано, копилка и переносы считаются здесь.
    function getCollections(gameData) {
        if (!gameData) {
            return [];
        }

        return getRawCollections(gameData.id)
            .map(function (rawCollection) {
                return normalizeCollection(gameData.id, rawCollection);
            })
            .filter(Boolean)
            .sort(function (a, b) {
                var aStart = a.months[0] || a.id;
                var bStart = b.months[0] || b.id;

                return String(aStart).localeCompare(String(bStart)) ||
                    a.id.localeCompare(b.id);
            });
    }

    function formatMonthId(id) {
        var match = /^(\d{4})-(\d{2})$/.exec(String(id || ''));

        if (!match) {
            return String(id || 'Сбор');
        }

        var date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
        var label = monthFormatter.format(date).replace(/\s*г\.\s*$/, '');

        return label.charAt(0).toUpperCase() + label.slice(1);
    }

    function formatCollectionLabel(collection) {
        if (collection.label) {
            return collection.label;
        }

        var months = getCollectionMonths(collection);
        var first = months[0] || collection.id;

        if (months.length > 1) {
            var last = formatMonthId(months[months.length - 1]);

            return formatMonthId(first) + ' — ' +
                last.charAt(0).toLowerCase() + last.slice(1);
        }

        return formatMonthId(first);
    }

    function getCurrentMonthId() {
        var now = new Date();
        var month = String(now.getMonth() + 1);

        if (month.length < 2) {
            month = '0' + month;
        }

        return now.getFullYear() + '-' + month;
    }

    function getCollectionEnd(collection) {
        var months = getCollectionMonths(collection);

        return months.length > 0
            ? months[months.length - 1]
            : String(collection.id || '');
    }

    function pickCollectionIndex(collections) {
        var currentId = getCurrentMonthId();

        // Показываем текущий или ближайший будущий сбор. Если период
        // уже закончился у всех — остаётся последний.
        for (var i = 0; i < collections.length; i++) {
            if (getCollectionEnd(collections[i]) >= currentId) {
                return i;
            }
        }

        return collections.length - 1;
    }

    function getActiveCollection(gameData) {
        var collections = getCollections(gameData);

        if (collections.length === 0) {
            return null;
        }

        return collections[pickCollectionIndex(collections)];
    }

    function getTransferLabel(from) {
        if (!from) {
            return 'Из копилки прошлых сборов';
        }

        var game = getGameById(from.game);
        var rawCollection = getRawCollections(from.game).filter(function (collection) {
            return collection && String(collection.id) === String(from.id);
        })[0];
        var collectionLabel = rawCollection
            ? formatCollectionLabel(rawCollection)
            : String(from.id || '');

        return (game ? game.name : from.game) + ' · ' + collectionLabel;
    }

    // Топ за всё время: складываем донаты по всем играм и сборам.
    // В сумму входит весь взнос, включая часть, ушедшую в копилку.
    // Переносы из копилки не являются донатами и сюда не попадают.
    function getAllTimeDonators() {
        var byName = new Map();

        games.forEach(function (game) {
            getCollections(game).forEach(function (collection) {
                (collection.donators || []).forEach(function (donator) {
                    var name = String(donator.name || '').trim() || 'Без имени';
                    var amount = toNumber(donator.amount);
                    var entry = byName.get(name);

                    if (!entry) {
                        entry = { name: name, amount: 0, byGame: new Map() };
                        byName.set(name, entry);
                    }

                    entry.amount = round2(entry.amount + amount);
                    entry.byGame.set(
                        game.name,
                        round2((entry.byGame.get(game.name) || 0) + amount)
                    );
                });
            });
        });

        return Array.from(byName.values()).map(function (entry) {
            var byGame = Array.from(entry.byGame, function (pair) {
                return { name: pair[0], amount: pair[1] };
            }).sort(function (a, b) {
                return b.amount - a.amount || a.name.localeCompare(b.name, 'ru');
            });
            var note = '';

            if (byGame.length === 1) {
                // Одна игра — сумма уже стоит справа, хватит названия.
                note = byGame[0].name;
            } else if (byGame.length > 1) {
                note = byGame.map(function (gameEntry) {
                    return gameEntry.name + ' — ' +
                        formatMoney(gameEntry.amount) + ' ₽';
                }).join(' · ');
            }

            return {
                name: entry.name,
                amount: entry.amount,
                note: note
            };
        }).sort(function (a, b) {
            return b.amount - a.amount || a.name.localeCompare(b.name, 'ru');
        });
    }

    // Строка списка донатеров: место, имя, доля от максимального взноса
    // и сумма. Разметка собирается через textContent — имена из данных
    // не смогут вставить на страницу свой HTML.
    function createDonatorRow(entry, options) {
        var item = document.createElement('li');
        var share = document.createElement('span');
        var info = document.createElement('span');
        var name = document.createElement('span');
        var amount = document.createElement('span');

        item.className = 'donator';

        share.className = 'donator__share';
        share.setAttribute('aria-hidden', 'true');
        share.style.width = Math.max(options.share || 0, 0) + '%';
        item.appendChild(share);

        if (options.position) {
            var rank = document.createElement('span');

            rank.className = 'donator__rank';
            rank.textContent = String(options.position);
            item.appendChild(rank);

            if (options.position <= 3) {
                item.classList.add('donator--place-' + options.position);
            }
        }

        info.className = 'donator__info';
        name.className = 'donator__name';
        name.textContent = entry.name;
        info.appendChild(name);

        // Пояснение под именем (например, разбивка по играм
        // в общем топе).
        if (options.note) {
            var meta = document.createElement('span');
            var note = document.createElement('span');

            meta.className = 'donator__meta';
            note.className = 'donator__note';
            note.textContent = options.note;
            meta.appendChild(note);
            info.appendChild(meta);
        }

        item.appendChild(info);

        amount.className = 'donator__amount';
        amount.textContent = formatMoney(entry.amount) + ' ₽';
        item.appendChild(amount);

        return item;
    }

    function renderDonators(container, donators, options) {
        if (!container) {
            return;
        }

        container.textContent = '';

        if (!donators || donators.length === 0) {
            var empty = document.createElement('p');
            empty.className = 'empty-state';
            empty.textContent = options && options.emptyText
                ? options.emptyText
                : 'Донатов пока нет.';
            container.appendChild(empty);
            return;
        }

        var pageCount = Math.ceil(donators.length / DONATORS_PER_PAGE);
        var currentPage = 0;
        // Полоска-доля считается от самого крупного взноса,
        // поэтому у первого места она всегда во всю ширину.
        var maxAmount = donators.reduce(function (max, donator) {
            return Math.max(max, toNumber(donator.amount));
        }, 0);

        var list = document.createElement('ul');
        var pagination = document.createElement('div');
        var prevButton = document.createElement('button');
        var nextButton = document.createElement('button');
        var status = document.createElement('span');

        list.className = 'donators';

        pagination.className = 'donators-pagination';
        pagination.setAttribute('role', 'group');
        pagination.setAttribute('aria-label', 'Страницы списка донатеров');

        prevButton.type = 'button';
        prevButton.className = 'donators-page-button';
        prevButton.textContent = '← Назад';

        nextButton.type = 'button';
        nextButton.className = 'donators-page-button';
        nextButton.textContent = 'Вперёд →';

        status.className = 'donators-page-status';
        status.setAttribute('aria-live', 'polite');

        function renderPage() {
            var start = currentPage * DONATORS_PER_PAGE;
            var end = start + DONATORS_PER_PAGE;

            list.textContent = '';

            donators.slice(start, end).forEach(function (donator, index) {
                var amount = toNumber(donator.amount);

                list.appendChild(createDonatorRow(
                    { name: donator.name, amount: amount },
                    {
                        position: start + index + 1,
                        share: maxAmount > 0 ? (amount / maxAmount) * 100 : 0,
                        // Готовая подпись из данных (например, разбивка
                        // по играм в общем топе).
                        note: donator.note || ''
                    }
                ));
            });

            status.textContent = (start + 1) + '–' +
                Math.min(end, donators.length) + ' из ' + donators.length;
            prevButton.disabled = currentPage === 0;
            nextButton.disabled = currentPage === pageCount - 1;
        }

        prevButton.addEventListener('click', function () {
            if (currentPage > 0) {
                currentPage -= 1;
                renderPage();
            }
        });

        nextButton.addEventListener('click', function () {
            if (currentPage < pageCount - 1) {
                currentPage += 1;
                renderPage();
            }
        });

        container.appendChild(list);

        if (pageCount > 1) {
            pagination.appendChild(prevButton);
            pagination.appendChild(status);
            pagination.appendChild(nextButton);
            container.appendChild(pagination);
        }

        renderPage();
    }

    function renderProgress(bar, fill, percentEl, collected, target) {
        var safeCollected = toNumber(collected);
        var safeTarget = toNumber(target);
        var percent = safeTarget > 0 ? (safeCollected / safeTarget) * 100 : 0;

        if (bar) {
            bar.setAttribute('aria-valuemax', String(safeTarget));
            // Значение не может быть больше максимума, даже если сбор перевыполнен.
            bar.setAttribute('aria-valuenow', String(
                safeTarget > 0 ? Math.min(safeCollected, safeTarget) : 0
            ));
            bar.setAttribute('aria-valuetext', safeTarget > 0
                ? formatMoney(safeCollected) + ' из ' + formatMoney(safeTarget) + ' ₽'
                : 'Цель не задана');
        }

        if (fill) {
            // Ставим ширину сразу: transition в CSS плавно анимирует её,
            // а в фоновой вкладке значение всё равно останется корректным.
            // Перебор сверх цели полосу не растягивает, но процент
            // в подписи показываем честный.
            fill.style.width = Math.min(percent, 100) + '%';
        }

        if (percentEl) {
            percentEl.textContent = safeTarget > 0 ? Math.round(percent) + '%' : '—';
        }
    }

    function renderCollections(widget, collections, onSelect) {
        var tabs = widget.querySelector('[data-role="month-tabs"]');
        var panel = widget.querySelector('[data-role="month-panel"]');

        if (!tabs || !panel) {
            return;
        }

        var panelId = panel.id || (widget.dataset.game + '-month-panel');
        panel.id = panelId;

        var titleEl = panel.querySelector('[data-role="month-title"]');
        var donatorsEl = panel.querySelector('[data-role="month-donators"]');
        var progressBar = panel.querySelector('[data-role="month-progress-bar"]');
        var progressFill = panel.querySelector('[data-role="month-progress-fill"]');
        var collectedEl = panel.querySelector('[data-role="month-collected"]');
        var remainingEl = panel.querySelector('[data-role="month-remaining"]');
        var remainingUnit = panel.querySelector('[data-role="month-remaining-unit"]');
        var targetEl = panel.querySelector('[data-role="month-target"]');
        var targetUnit = panel.querySelector('[data-role="month-target-unit"]');
        var stateEl = panel.querySelector('[data-role="month-state"]');
        var donateLink = panel.querySelector('[data-role="month-donate-link"]');
        var percentEl = panel.querySelector('[data-role="month-progress-percent"]');
        var piggyBlock = panel.querySelector('[data-role="month-piggy"]');
        var piggyNote = panel.querySelector('[data-role="month-piggy-note"]');
        var carryNote = panel.querySelector('[data-role="month-carry-note"]');
        var carryList = panel.querySelector('[data-role="month-carry-list"]');

        tabs.textContent = '';

        var buttons = collections.map(function (collection, index) {
            var tab = document.createElement('button');

            tab.type = 'button';
            tab.className = 'month-tab';
            tab.id = panelId + '-tab-' + index;
            tab.dataset.monthIndex = String(index);
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', panelId);
            tab.setAttribute('aria-selected', 'false');
            tab.textContent = formatCollectionLabel(collection);
            tabs.appendChild(tab);
            return tab;
        });

        // Один сбор — вкладка не нужна: её подпись повторила бы заголовок.
        var hasSeveralCollections = collections.length > 1;

        tabs.hidden = !hasSeveralCollections;

        function selectCollection(index) {
            var collection = collections[index];

            if (!collection) {
                return;
            }

            buttons.forEach(function (button, buttonIndex) {
                var selected = buttonIndex === index;

                button.setAttribute('aria-selected', String(selected));
                button.setAttribute('tabindex', selected ? '0' : '-1');
            });

            if (hasSeveralCollections) {
                panel.setAttribute('aria-labelledby', buttons[index].id);
                panel.removeAttribute('aria-label');
            } else {
                panel.removeAttribute('aria-labelledby');
                panel.setAttribute('aria-label', 'Сбор: ' + formatCollectionLabel(collection));
            }

            if (titleEl) {
                titleEl.textContent = formatCollectionLabel(collection);
            }

            var safeCollected = toNumber(collection.collected);
            var safeTarget = toNumber(collection.target);
            var hasTarget = safeTarget > 0;

            // Состояние сбора — короткая метка рядом с заголовком.
            if (stateEl) {
                var state = 'Сбор идёт';
                var stateModifier = 'active';

                if (collection.closed) {
                    state = 'Сбор закрыт';
                    stateModifier = 'closed';
                } else if (!hasTarget) {
                    state = 'Цель не задана';
                    stateModifier = 'idle';
                } else if (safeCollected >= safeTarget) {
                    state = 'Цель достигнута';
                    stateModifier = 'done';
                }

                stateEl.textContent = state;
                stateEl.className = 'collect-state collect-state--' + stateModifier;
            }

            // Если сбор закрыт, призыв к донату больше не показываем.
            if (donateLink) {
                donateLink.hidden = Boolean(collection.closed);
            }

            renderProgress(progressBar, progressFill, percentEl, safeCollected, safeTarget);

            if (collectedEl) {
                collectedEl.textContent = formatMoney(safeCollected);
            }

            if (remainingEl) {
                remainingEl.textContent = hasTarget
                    ? formatMoney(Math.max(safeTarget - safeCollected, 0))
                    : '—';
            }

            if (remainingUnit) {
                remainingUnit.hidden = !hasTarget;
            }

            if (targetEl) {
                targetEl.textContent = hasTarget ? formatMoney(safeTarget) : '—';
            }

            if (targetUnit) {
                targetUnit.hidden = !hasTarget;
            }

            // Переносы из копилки прошлых сборов.
            if (carryNote) {
                carryNote.hidden = collection.transfers.length === 0;

                if (carryList) {
                    carryList.textContent = '';

                    collection.transfers.forEach(function (transfer) {
                        var item = document.createElement('li');
                        var source = document.createElement('span');
                        var amount = document.createElement('span');

                        source.className = 'transfer-list__source';
                        source.textContent = getTransferLabel(transfer.from);
                        amount.className = 'transfer-list__amount';
                        amount.textContent = formatMoney(transfer.amount) + ' ₽';
                        item.appendChild(source);
                        item.appendChild(amount);
                        carryList.appendChild(item);
                    });
                }
            }

            // Копилка: излишек сверх цели и исходящие переносы.
            if (piggyBlock) {
                piggyBlock.hidden = collection.overflow <= 0 &&
                    collection.outgoing <= 0;
            }

            if (piggyNote) {
                var sentences = [];
                var labels = collection.outgoingTransfers.map(function (transfer) {
                    return transfer.label;
                });
                var allTransferred = collection.outgoing > 0 &&
                    collection.outgoing === collection.overflow &&
                    collection.piggy === 0;

                if (allTransferred) {
                    sentences.push(formatMoney(collection.overflow) +
                        ' ₽ сверх цели — вся сумма перенесена: ' +
                        labels.join(', ') + '.');
                } else if (collection.outgoing > 0) {
                    if (collection.overflow > 0) {
                        sentences.push(formatMoney(collection.overflow) + ' ₽ сверх цели.');
                    }

                    sentences.push(formatMoney(collection.outgoing) +
                        ' ₽ перенесено: ' + labels.join(', ') + '.');

                    if (collection.piggy > 0) {
                        sentences.push('В копилке осталось ' +
                            formatMoney(collection.piggy) + ' ₽.');
                    }
                } else if (collection.overflow > 0) {
                    sentences.push(formatMoney(collection.overflow) +
                        ' ₽ сверх цели — деньги в копилке.');
                }

                piggyNote.textContent = sentences.join(' ');
            }

            renderDonators(donatorsEl, collection.donators || []);
            if (onSelect) {
                onSelect(collection);
            }
        }

        tabs.onclick = function (event) {
            if (!(event.target instanceof Element)) {
                return;
            }

            var tab = event.target.closest('[role="tab"]');

            if (tab) {
                selectCollection(Number(tab.dataset.monthIndex));
            }
        };

        tabs.onkeydown = function (event) {
            var handledKeys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];

            if (handledKeys.indexOf(event.key) === -1) {
                return;
            }

            var currentIndex = buttons.indexOf(document.activeElement);
            var nextIndex = currentIndex === -1 ? 0 : currentIndex;

            if (event.key === 'ArrowRight') {
                nextIndex = (currentIndex + 1) % buttons.length;
            } else if (event.key === 'ArrowLeft') {
                nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
            } else if (event.key === 'Home') {
                nextIndex = 0;
            } else if (event.key === 'End') {
                nextIndex = buttons.length - 1;
            }

            buttons[nextIndex].focus();
            selectCollection(nextIndex);
            event.preventDefault();
        };

        selectCollection(pickCollectionIndex(collections));
    }

    function renderFundWidget(widget, gameData, collections) {
        var hasCollections = collections.length > 0;
        var monthlyBlock = widget.querySelector('[data-role="monthly-block"]');
        var emptyEl = widget.querySelector('[data-role="fund-empty"]');

        if (monthlyBlock) {
            monthlyBlock.hidden = !hasCollections;
        }

        if (emptyEl) {
            emptyEl.hidden = hasCollections;
        }

        if (!hasCollections) {
            return;
        }

        renderCollections(widget, collections, function (collection) {
            renderServerInfo(getServerInfo(gameData, collection));
        });
    }

    // --------------------------------------------------------
    // Главная страница: общий топ донатеров
    // --------------------------------------------------------

    function renderHomeTop() {
        var section = document.querySelector('[data-role="global-top"]');
        var container = document.querySelector('[data-role="global-donators"]');

        if (!section || !container) {
            return;
        }

        var donators = getAllTimeDonators();

        // Нет ни одного доната — не показываем пустой блок.
        section.hidden = donators.length === 0;

        if (donators.length === 0) {
            container.textContent = '';
            return;
        }

        renderDonators(container, donators);
    }

    // --------------------------------------------------------
    // Запуск
    // --------------------------------------------------------

    renderNav();
    renderGameCards();
    renderHomeTop();
    renderGamePage();
    setupCollapsibleSections();

    // Ссылки вида game.html#game=<id> меняют только хеш, поэтому
    // перерисовываем страницу и при его смене.
    window.addEventListener('hashchange', function () {
        renderNav();
        renderGamePage();
    });
})();
