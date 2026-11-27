# Подборки игр Steam

Пять каталогов игр для ПК — со скриншотами в карусели, описаниями и ссылками в Steam.

- **Разделённый экран** — 29 игр со сплит-скрином: A Way Out, Portal 2, Baldur's Gate 3, Gears 5, DiRT 5.
  [Открыть](https://ncuxodejluk-code.github.io/games-for-two/splitfiction-like/split-fiction-like-pc.html)
- **Локальный кооп** — 80 игр на двоих за одним ПК: Unravel Two, Overcooked! 2, EDF 5, Vampire Survivors.
  [Открыть](https://ncuxodejluk-code.github.io/games-for-two/coop-one-screen/coop-one-screen-pc.html)
- **Свежие рогалики** — 80 игр, вышедших осенью 2026.
  [Открыть](https://ncuxodejluk-code.github.io/games-for-two/roguelike-2026/index.html)
- **В духе Hades** — 26 игр с забегами по комнатам и благословениями.
  [Открыть](https://ncuxodejluk-code.github.io/games-for-two/hades-like-2026/index.html)
- **Инди на 4 и 5 из 5** — 60 самых обсуждаемых инди 2022–2026 с рейтингом Steam.
  [Открыть](https://ncuxodejluk-code.github.io/games-for-two/indie-ratings-2022-2026/index.html)

Главная: https://ncuxodejluk-code.github.io/games-for-two/

## Что внутри

- Карточки игр: пять кадров в карусели (стрелки, точки, счётчик, свайп), описание на 300–400 знаков,
  теги, число игроков, длительность и ссылка в Steam.
- Единая шапка: логотип, кнопка «домой», переключатель между пятью подборками, быстрые ссылки на разделы.
- Оглавление таблицей, кнопка «наверх», полноэкранный просмотр скриншотов с листанием.
- Автообновление у посетителей: страница сверяет свою версию с `version.json` и перезагружается при обновлении.

## Структура

```
index.html                        — главная: пять карточек и переключатель
splitfiction-like/                — подборка со сплит-скрином
coop-one-screen/                  — локальный кооп
roguelike-2026/                   — свежие рогалики
hades-like-2026/                  — игры в духе Hades
indie-ratings-2022-2026/          — рейтинги инди + полные списки (csv, md)
version.json                      — текущая версия сайта
```

## Как собрано

Страницы статические, но генерируются скриптами: правки вносятся в данные (`descs.json`, `data.py`),
а не в готовый HTML.

- `coop-one-screen/src/build3.py` — кооп;
- `splitfiction-like/src/build_html.py` — сплит;
- `roguelike-2026/src/build.py`, `hades-like-2026/src/build.py` — рогалики и Hades;
- `steam-scan/build_indie.py` — рейтинги инди;
- `build_index.py` — главная;
- `site_nav.py` — общая шапка и её стили;
- `publish_site.py` — публикация в репозиторий через GitHub API.

Скриншоты, цены и отзывы взяты из магазина Steam и принадлежат правообладателям игр.
