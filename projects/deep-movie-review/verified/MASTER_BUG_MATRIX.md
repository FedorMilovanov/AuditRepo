# MASTER BUG MATRIX — MOVIE (DeepMovieReview)

Рабочая матрица текущих подтверждённых задач. Контрпримеры W01 воспроизведены на кандидате `34daf42a174e0e5bccaf9e90be41262a026207b6`. Для валидатора статьи также подтверждено побайтовое совпадение с main `6edf0d4a2052202238e9779010a1452893c24b39`. Синтетические материалы устанавливают поведение проверок. Фактическое присутствие недоказанного вывода в опубликованном «Шоу Трумана» ими не установлено.

## Current state

| Field | Value |
|---|---|
| Active work units | **4** |
| Direct current defects | **3** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **0** |
| System verification lanes | **1** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 3

| ID | Фундаментальная причина и граница | Владелец и доказательство |
|---|---|---|
| MOVIE-EVIDENCE | Два потребителя трактуют редакционные метаданные как положительное свидетельство. Проверенная поправка проходит без опоры, а удаление описания пробела повышает уверенность. FAIL на уровне article-gate и расчёта confidence. | verified-source 34daf42a, verified-runtime (W01). AXIOM, независимая проверка совместимости PROVENANCE. [Два опыта в #156](https://github.com/FedorMilovanov/DeepMovieReview/pull/156#issuecomment-7506050627) |
| MOVIE-READER | Общий reader получает измерения и выбирает иллюстрации за пределами пакета текущего фильма. Подтверждены ложный отказ валидатора для второго фильма и подстановка чужой иллюстрации при совпадении локальных ID. | verified-source 34daf42a. PROVENANCE + LOGOS проверяют границу пакета с AXIOM и владельцем reader. Интеграция у MAX. [Опыты в #153](https://github.com/FedorMilovanov/DeepMovieReview/pull/153#issuecomment-7506066722) |
| MOVIE-PDF | Инспектор принимает количество файлов и согласованность текста без проверки взаимно однозначного соответствия вариантов независимому ожиданию. FAIL потребителя артефактов. Ошибка штатного генератора этими данными не установлена. | verified-artifact 34daf42a. Владелец reading-quality, независимая приёмка SEXTANT. [Опыт с PDF в #174](https://github.com/FedorMilovanov/DeepMovieReview/pull/174#issuecomment-7506053688) |

## VERIFIED NECESSARY IMPROVEMENTS — 0

## NARROWED RESIDUALS — 0

## SYSTEM VERIFICATION LANES — 1

| ID | Подтверждённая задача | Граница приёмки |
|---|---|---|
| MOVIE-INTEGRATION | На снимке W01 #160 конфликтует с main после #173. У production и кандидата разные деревья. Результаты CI доноров, публикация патча автором и наличие preview по отдельности не устанавливают свойства итогового дерева. | verified-lifecycle 34daf42a. MAX ведёт существующий #160. Требуются проверяемое родство, сохранение обеих сторон изменений и применимая приёмка фактического кандидата. После штатного выпуска — сверка production. [Сведения W01](https://github.com/FedorMilovanov/DeepMovieReview/pull/160#issuecomment-7506090632) · [Распределение работы действующим владельцем](https://github.com/FedorMilovanov/DeepMovieReview/pull/160#issuecomment-7506503901) |

## OWNER DECISIONS — 0

## Контрпримеры и условия закрытия

**MOVIE-EVIDENCE.** В статье с LOCKED edition, формальной подписью, тремя секциями, более чем 2000 символов и пустыми `evidenceById` и `sceneById` утверждение «Во всей версии такого звука нет» в каждой секции прошло с `absentFromMaster:true`. Валидатор вернул `[]`; удаление одного флага вызвало ошибку. Читатель видит поправку под «Что удалось проверить». В другом опыте единственный просмотр по кадрам с `observations:1` и `unrecorded:['reviewer','date']` получил MEDIUM. Удаление только `unrecorded` дало HIGH. Минимальное решение — разрешимая запись о проверке с материалом, изданием, охватом и источником, а для подписанной проверки — положительные сведения о рецензенте и дате. Приёмка: отсутствие глобального звука нельзя подтвердить субтитрами или одним кадром; удаление метаданных не повышает confidence; подтверждённая поправка проходит, старые неподписанные наблюдения сохраняются как наблюдения с неизвестным авторством. Силу интерпретации оценивать отдельно от того, какой материал действительно просмотрен. [Валидатор](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/src/lib/film-article-integrity.ts#L271) · [Зачёт секции](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/src/lib/film-article-integrity.ts#L656) · [Расчёт confidence](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/src/lib/evidence-reliability.ts#L147) · [Представление читателю](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/src/components/film-article/article-correction-table.tsx)

**MOVIE-READER.** Для другого фильма фраза «Документ упоминает 1019 год» проходит без измерений Трумана и отклоняется с глобальным набором, содержащим 1019 переходов. Resolver уже ограничен slug, набор чисел передаётся всем. В общем JSX локальный ID `truman-article-method-3` включает схему Sirius / радиосообщение; рядом 16 раскладок кадров по ID. Второй пакет с тем же ID наследует чужую схему. Привязать resolver и числа к одному dataset текущего slug; переместить выбор иллюстрации и кадров в данные соответствующей статьи. Независимая приёмка — два пакета с общим локальным ID, разными данными и иллюстрациями: у второго допустим год 1019, у первого сохраняется проверка измерений, каждый SSR/no-JS выводит собственную иллюстрацию; сохранить спойлерную границу и возврат фокуса после сеанса. [Реестр](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/src/data/film-registry.ts#L20) · [Выбор схемы](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/src/components/film-article/article-view.tsx#L427)

**MOVIE-PDF.** Точный `inspect-reading-pdf.py --prune` на 17 настоящих локальных PDF/PyMuPDF вернул код 0. Восемь FULL-файлов корректны; оставшиеся девять с разными именами содержат NONE, и все девять строк manifest объявляют NONE / JavaScript enabled, включая `level-full-nojs.pdf`. Инспектор напечатал PASS и один distinct verdict-page PNG hash. Ожидаемые элементы и тело происходят из общей проекции. В существующем инспекторе задать независимый список 17 ключей «имя файла, уровень, JavaScript» и ожидаемый смысловой маркер FULL. Приёмка: замена, повтор или потеря одного сочетания дают отказ, FULL/noJS содержит FULL-маркер, NONE его исключает, восемь визуальных FULL-вариантов сохраняют текстовый паритет. Повторять весь браузерный прогон для проверки инспектора не требуется. [Инвентаризация](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/scripts/inspect-reading-pdf.py#L87) · [Сравнение результатов](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/scripts/inspect-reading-pdf.py#L170)

**MOVIE-INTEGRATION.** На контрольном чтении W01 alias production указывал на `dpl_5UcKW53GP7Bww153cH8ZqKtdoCzS` (main `6edf0d4a`), deployment кандидата `dpl_Gwv8bBqt22pHdVEhRUq2iCuAR54m` — на `34daf42a`. При регистрации матрицы GitHub повторно показал тот же candidate HEAD и `mergeable=false / dirty`. Это разные сборки; сбой production из этого не следует. #153/#156 уже предки кандидата. Уникальные результаты [#157](https://github.com/FedorMilovanov/DeepMovieReview/pull/157), [#172](https://github.com/FedorMilovanov/DeepMovieReview/pull/172), [#174](https://github.com/FedorMilovanov/DeepMovieReview/pull/174) переносить выборочно. Сохранить уникальные воспроизведения [OCTANT #162](https://github.com/FedorMilovanov/DeepMovieReview/pull/162) и четыре решения конфликтов с [#173](https://github.com/FedorMilovanov/DeepMovieReview/pull/173). Критерий приёмки — прочитать опубликованный SHA из канонической ref #160, подтвердить его родство с применимым main и сохранение обеих продуктовых дельт, провести применимые gates на собранном дереве, сверить deployment с этим деревом. Доступ конкретной сессии к ref доказывается чтением результата её предметной записи. Сохранять release HOLD по действующей приёмке. Три продуктовые строки выше не вводят дополнительных блокеров релиза. [Матрица приёмки других исполнителей с их исходными SHA](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/docs/supermax/ACCEPTANCE-MATRIX.md) · [Передача интеграции MAX](https://github.com/FedorMilovanov/DeepMovieReview/pull/160#issuecomment-7466334877)

[Границы исследований W01: контраст, iOS, Save-Data, читательский путь и масштабирование](../verification/2026-12-08-reading-and-runtime-evidence.md).
