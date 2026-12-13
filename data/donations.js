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
//   label     — необязательная подпись вкладки; если нет,
//               собирается из months или period;
//   months    — необязательные месяцы сбора, ['ГГГГ-ММ', ...];
//               если нет, выводятся из period;
//   target    — общая цель на весь период, руб.;
//   closed    — true, если сбор закрыт: показывается состояние
//               «Сбор закрыт», ссылка «Как задонатить?» скрывается,
//               история донатов и копилка остаются на странице;
//   period    — точные даты работы сервера:
//               { from: 'ГГГГ-ММ-ДД', until: 'ГГГГ-ММ-ДД' };
//               until не включается в оплаченный период;
//   server    — снимок сервера на момент сбора:
//               { serverTitle, description, status, hosting, sources };
//               незаполненные поля берутся из data/games.js.
//               status обычно не нужен: при наличии period
//               он считается автоматически;
//   playlist  — игры конкурса со ссылками на гайды, необязательно:
//               [{ label: 'Основные игры', games: [
//                   { name: 'Minecraft', guide: 'minecraft' }] }];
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
      target: 2100,
      closed: true,
      period: {
        from: '2026-10-20',
        until: '2026-12-20'
      },
      server: {
        serverTitle: 'Project Zomboid Server',
        description: 'Че ранарод погнали Nah00y: build 42',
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

  naperdel2027: [
    {
      id: '2026-12',
      // Пока нет даты старта, месяцы из period выводятся не полностью.
      months: ['2026-12', '2027-01'],
      target: 1100,
      // Дата старта пока неизвестна.
      period: {
        until: '2027-01-14'
      },
      server: {
        serverTitle: 'Зимний конкурс NAPERDEL 2027'
      },
      playlist: [
        {
          label: 'Основные игры',
          games: [
            { name: 'Minecraft', guide: 'minecraft' },
            { name: 'GTA V FiveM', guide: 'gta-v-fivem' }
          ]
        },
        {
          label: 'Дополнительные развлечения',
          games: [
            { name: 'Valheim', guide: 'valheim' },
            { name: 'Don\'t Starve', guide: 'dont-starve' },
            { name: 'Skyrim Together', guide: 'skyrim-together' },
            { name: 'GTA San Andreas Co-op', guide: 'gta-san-andreas-coop' }
          ]
        }
      ],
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
