// ============================================================
// Данные о сборах и донатах.
//
// Это обычный JSON-объект: ключ — id игры из data/games.js,
// значение — массив сборов. Файл лежит рядом с сайтом и
// правится вручную, сайт при этом открывается как обычно,
// хоть с сервером, хоть без него.
//
// Сбор:
//   id        — уникальный в рамках игры;
//   label     — подпись вкладки; если нет, собирается из months;
//   months    — месяцы, которые покрывает сбор, ['ГГГГ-ММ', ...];
//   target    — общая цель на весь период, руб.;
//   closed    — true, если сбор закрыт: показывается состояние
//               «Сбор закрыт», ссылка «Как задонатить?» скрывается,
//               история донатов и копилка остаются на странице;
//   period    — точные даты работы сервера:
//               { from: 'ГГГГ-ММ-ДД', until: 'ГГГГ-ММ-ДД' };
//               until не включается в оплаченный период;
//   server    — снимок сервера на момент сбора:
//               { serverTitle, description, status, hosting, sources };
//               незаполненные поля берутся из data/games.js;
//   donators  — кто внёс: { "name": "...", "amount": 500 };
//   transfers — переносы из копилки прошлых сборов:
//               [{ from: { game: 'zomboid', id: '2026-11' }, amount: 400 }].
//
// Сколько собрано и копилка считаются в js/main.js.
// В файле их писать не нужно.
//
// Копилка — это излишек сверх цели. Перенос указывается только
// на принимающем сборе; исходящие переносы сайт вычисляет сам.
// Перенос засчитывается в прогресс сбора, но не считается донатом:
// он не попадает в список донатеров и общий топ. Сумма переноса
// не должна превышать копилку сбора-источника.
//
// Одинаковые имена в одном сборе складываются.
// У игр без сборов массивы пустые.
// ============================================================

window.DONATIONS = {
  zomboid: [
    {
      id: '2026-11',
      label: 'Ноябрь–декабрь 2026',
      months: ['2026-11', '2026-12'],
      target: 2100,
      closed: true,
      period: {
        from: '2026-10-20',
        until: '2026-12-20'
      },
      server: {
        serverTitle: 'Project Zomboid Server',
        description: 'Че ранарод погнали Nah00y: build 42',
        status: {
          text: 'Работает',
          modifier: 'live'
        },
        hosting: {
          name: 'HVDS-8G',
          url: 'https://hosting-vds.com/vds-russia'
        },
        sources: [
          {
            name: 'Конфигурация сервера на GitHub',
            url: 'https://github.com/friends-of-steve-rambo/zomboid-docker'
          },
          {
            name: 'Настройки сервера',
            url: 'https://github.com/friends-of-steve-rambo/zomboid-docker/blob/main/config/server-default.pztemplate.json'
          },
          {
            name: 'Моды сервера',
            url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3826832497'
          }
        ]
      },
      donators: [
        { name: 'Павел А.', amount: 1500 },
        { name: 'Алексей З.', amount: 1000 }
      ]
    }
  ],

  minecraft: [
    {
      id: '2027-01',
      label: 'Январь 2027',
      months: ['2027-01'],
      target: 1000,
      server: {
        serverTitle: 'OG Minecraft Server',
        description: 'Копатель офлайн',
        status: {
          text: 'Запланирован',
          modifier: 'planned'
        }
      },
      transfers: [
        {
          from: { game: 'zomboid', id: '2026-11' },
          amount: 400
        }
      ],
      donators: []
    }
  ]
};
