# Day finalization Phaser listener incident

## Симптом

После переходов между страницами закрытие дня сохранялось в API, но интерфейс показывал ошибку `Cannot read properties of null (reading 'add')`.

## Причина

`LifeMapScene` снимала подписки на игровой Event Bus только при Phaser `SHUTDOWN`. React cleanup вызывал `game.destroy(true)`, который завершал сцену через `DESTROY` и занулял Phaser systems. Подписчик уничтоженной сцены оставался активным и при `day:finalized` обращался к уже очищенному `this.add`.

Общий обработчик Dashboard перехватывал эту ошибку визуального слоя после успешного HTTP-ответа, поэтому пользователь одновременно видел сохранённый день и error toast.

## Исправление

- Подписки сцены очищаются идемпотентно при `SHUTDOWN` и `DESTROY`.
- React вызывает `scene.dispose()` до `game.destroy(true)`.
- Визуальный callback проверяет активность сцены и наличие Phaser systems.
- Unit-тест воспроизводит событие после уничтожения сцены; E2E закрывает день после перехода History → Dashboard.

## Операционные последствия

Миграции и изменения API не требуются. Для уже сохранённого дня повторное закрытие по-прежнему возвращает ожидаемый conflict; удалить ошибочно созданную finalization можно штатным delete endpoint/UI.
