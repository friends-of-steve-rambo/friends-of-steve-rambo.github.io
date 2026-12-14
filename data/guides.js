// ============================================================
// Гайды по настройке игр конкурса.
//
// Ключ — id из поля guide в playlist сбора (data/donations.js).
// Если у игры в playlist нет поля guide, она выводится обычным
// текстом без ссылки — значит, гайд ещё не готов.
//
// Поля:
//   name         — название игры;
//   description  — короткое описание гайда;
//   requirements — что нужно до начала, массив строк;
//   links        — полезные ссылки [{ label, url }];
//   setup        — шаги настройки, массив строк;
//   ip           — адрес сервера;
//   note         — примечание внизу страницы, необязательно.
// ============================================================

window.GUIDES = {
  "gta-v-fivem": {
    name: "GTA V FiveM",
    description: "Что нужно",
    requirements: ["Лицензионная GTA V Legacy", "Аккаунт Rockstar Games"],
    links: [{ label: "Скачать FiveM", url: "https://fivem.net/" }],
    setup: [
      "Запустите GTA V один раз.",
      "Скачайте FiveM и установите.",
      "В лаунчере нажмите F8 и введите: connect 121.127.37.39:30120",
    ],
    ip: "121.127.37.39:30120",
  },
  "skyrim-together": {
    name: "Skyrim Together",
    description: "Супер потный гайд",
    requirements: ["Сами найдите Skyrim Special Edition (latest version)"],
    links: [{ label: "Текстовый гайд на сайте", url: "https://wiki.tiltedphoques.com/tilted-online/guides/client-setup/using-vortex-mod-manager-vmm" },
      { label: "Мод на Nexus + список допов", url: "https://www.nexusmods.com/skyrimspecialedition/mods/69993?tab=description"}],
    setup: [
      "Установить Vortex Mod Manager",
      "Удалить Creation Club моды вшитые в игру если они установились",
      "Накатить моды Skyrim Together Reborn, Skyrim Script Extender, Address Library, SkyUI, SSE Engine Fixes, Skyrim Souls RE, Better Third Person Selection, SSE Display Tweaks, Unofficial Skyrim Special Edition Patch, USSEP Rus All vanilla and Voice",
      "Запускать через SkyrimTogether.exe, пройти соло до выхода из пещеры, F2, Connect",
    ],
    ip: "121.127.37.39",
  },
  "gta-sa-coop": {
    name: "GTA San Andreac Co-op",
    description: "Гайд простой",
    requirements: ["Ниче от вас нинада все бесплатное"],
    links: [{ label: "Торент с игрой", url: "https://rutracker.org/forum/viewtopic.php?t=6941257" }, { label: "Мод", url: "https://github.com/Karimov-Akbar/sa-coop/releases/tag/v0.3.5"}],
    setup: [
      "Установить игру",
      "Закинуть файлы из архива с модом в папку игры",
      "F9",
    ],
    ip: "По коду от хоста"
  },
};
