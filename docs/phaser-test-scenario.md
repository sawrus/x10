# Phaser scenario

Откройте Dashboard, переключитесь на другую страницу и вернитесь. GameMap создаётся один раз на mount и уничтожается на unmount. Сцена идемпотентно снимает подписки Event Bus при Phaser `SHUTDOWN`, `DESTROY` и перед React cleanup, поэтому уничтоженная сцена не получает события после повторного входа.

Выполнение квеста посылает события quest, balance, level и sphere в активную сцену; карта показывает короткую визуальную реакцию. После перехода History → Dashboard закройте день и убедитесь, что появился success feedback «День … завершён», нет error toast `Cannot read properties of null`, а в API создана ровно одна finalization.
