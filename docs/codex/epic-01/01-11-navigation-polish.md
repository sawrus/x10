# Навигация приложения

## Эпик

Epic 01

## Фича

Game Dashboard

## Контекст

Нужно удобно перемещаться между экранами.

## Задача для Codex

Улучши AppShell: ссылки Dashboard, Quests, Character, History, Spheres. Добавь активное состояние и responsive layout.


## Ожидаемые файлы/зоны изменений

- `src/widgets/app-shell`


## Что НЕ делать

- Не переписывать backend без прямой необходимости.
- Не придумывать новые API endpoints, если можно использовать существующие из api-reference.md.
- Не помещать бизнес-логику в Phaser.
- Не делать большую соседнюю фичу в рамках этого prompt.

## Definition of Done

- [x] Навигация удобная
- [x] Работает mobile layout

## Перед завершением

- Запусти доступные проверки проекта.
- Если есть frontend: `npm run build`.
- Не оставляй TODO без необходимости.
- Обнови `docs/codex/PROGRESS.md` или локальный progress-файл, если он есть в репозитории.
