// ============================================================
// Общий футер для всех страниц.
// ============================================================

(function () {
    'use strict';

    var footer = document.querySelector('[data-role="site-footer"]');

    if (!footer) {
        return;
    }

    var startYear = 2026;
    var currentYear = new Date().getFullYear();
    var years = currentYear > startYear
        ? startYear + '–' + currentYear
        : String(startYear);

    footer.innerHTML =
        '<p>© ' + years + ' Стив Рембо и его друзья</p>' +
        '<p>Связаться: Discord · Никакие права не защищены.</p>';
})();
