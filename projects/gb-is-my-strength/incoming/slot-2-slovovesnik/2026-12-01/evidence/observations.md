# Наблюдения, воспроизводимые по исходникам

Якорь Product: `b3b054c3126a1f15f3a4107764127584c44932c0`. Ссылки закреплены на этом SHA. Наличие текста в исходнике не доказывает конкретное live-развёртывание или результат браузерной проверки.

## Гилл II: несовместимые заявления о цитате

- [Маршрут](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/pages/articles/dzhon-gill-chast-2-uchenyi/index.astro), через `GillPart2MainShell` импортирует `GillPart2ArticleBody`.
- [Body, строка 202](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/gill-part2/GillPart2ArticleBody.astro#L202): «Уэсли дал Гиллу характеристику: „Положительный человек, который сражается за свои убеждения сквозь огонь и воду“».
- [Тот же body, строка 571](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/gill-part2/GillPart2ArticleBody.astro#L571): «Популярная фраза, будто Уэсли называл Гилла человеком, сражавшимся „сквозь огонь и воду“, не используется как прямая цитата без письма, дневника или печатного локатора Уэсли».
- Это доказательство **внутреннего противоречия и нарушения объявленной самой статьёй границы**, а не доказательство подложности цитаты. Первоисточник, издание и локатор не проверены; историческая точность цитаты — `UNPROVEN`.
- [Предыдущий аудит CR-01](../../../arena-source-auditor/2026-11-18/REPORT.md) уже рассматривает другие конкретные противоречия того же владельца, включая Солтерс-Холл; их не следует выдавать за новые независимые дефекты. Утверждение о цитате Уэсли в доступном CR-01 не найдено; полная дедупликация всего исторического архива не заявляется.

## «Тьма на сердце»: время на карточках

- [Целевая статья, строки 10 и 26](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/tma-na-serdce/TmaNaSerdceBody.astro#L10): метаданные и заголовок называют 34 минуты.
- [Карточка в «Сердце и искушение», строка 140](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/serdce-iskushenie/SerdceIskushenieBody.astro#L140): тот же путь `../tma-na-serdce/`, но 26 минут.
- [Карточка в «Сердце под скорбью», строка 111](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/serdce-skorb/SerdceSkorbBody.astro#L111): тот же путь и 26 минут.
- Доказывается рассогласование трёх текстов, а не объективная длительность чтения или необходимость универсального переписывания карточек. Браузер, сборка и другие карточки не проверены.

## Подпись карточки перевода Чау: продолжение прежнего HOLD

- [Нагорная II, строка 296](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/nagornaya/chast-2/NagornayaChast2MainShell.astro#L296) и [«Находки», строка 340](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/nagornaya/nakhodki/NagornayaNakhodkiMainShell.astro#L340): «Абнер Чау — разбор Крейга Картера».
- [Перевод, начало и источники](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/hermenevtika/HermenevtikaBody.astro#L65) обозначает статью 2016 года о христоцентричной герменевтике. Поиск `Крейг|Карт[еэ]р|Craig Carter` в этом body совпадений не дал. Отсутствие имени в body само по себе не доказывает, что подпись неверна.
- Это ранее отмеченный вопрос [предыдущего отчёта](../../../arena-source-auditor/2026-11-18/REPORT.md); здесь добавлена вторая точка использования в Нагорной II. Для разрешения нужны исходная статья/точный локатор и сверка её перевода; до того `UNPROVEN`, а не новая установленная фактическая ошибка.

## Ошибка предварительного определения владельца

[Маршрут части II](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/pages/nagornaya/chast-2/index.astro#L9-L22) непосредственно подключает `NagornayaChast2MainShell`; shell содержит текст и использует два общих сравнительных компонента. `NagornayaChast2SectionI`–`X`, `SectionSummary` и `SectionQuiz` описаны как извлечённые фрагменты, но маршрутом или shell не импортируются. Их наличие не делает их текущим владельцем вывода. Это исправляет предварительную гипотезу аудита, а не является дефектом Product.
