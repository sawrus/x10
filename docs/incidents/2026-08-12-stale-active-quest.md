# Stale active quest incident

## Симптом

Dashboard показывал квест в «Активных квестах», но выполнение возвращало `task is already completed for this cadence period`. Карточка и диалог после конфликта оставались на экране.

## Причина

Backend вычисляет `task_schedule`, `execution_queue` и duplicate cadence check по одинаковым правилам. Противоречие возникало в клиентском кеше: Dashboard считался свежим 30 секунд и не обновлялся при возврате на страницу. Conflict выполнения обновлял кеш только на success, а изменения квеста инвалидировали список tasks, но не Dashboard.

Быстрая повторная отправка формы также могла создать первое выполнение и получить conflict на втором запросе.

## Исправление

- Dashboard всегда сверяется с backend при mount и отображает только пересечение `execution_queue` с `task_schedule.available`.
- Execution mutation обновляет executions, balances, tasks и Dashboard при любом результате.
- Task mutations обновляют Dashboard вместе со списком квестов.
- После cadence conflict UI сверяет schedule, закрывает устаревший диалог и сообщает следующую доступность.
- Форма блокирует повторную отправку до завершения первого запроса.
