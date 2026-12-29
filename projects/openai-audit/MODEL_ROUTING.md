# Model routing

Dec 22: Sol Instant явно выбран, не Default; HI/Persistent OFF. После reset и Continue UI показал Astra High минимум в двух чатах; оценка около 40 пунктов aggregate allowance не является стоимостью конкретных задач. Support признала скриншоты и различие со старыми Astra Work chats; backend неизвестен.

Dec 26 client fields: model=gpt-instant-fallback; requested_default_model=gpt-6.3-astra-wm; one_off_model_override=true; client_prepare_state=success; is_merged_picker=true. Это запрос клиента, не доказательство serving route. Гипотеза исчезновения override после reset не проверена. Сравнить UI до/после естественного reset без нежелательного платного запуска.

Отдельно: Send может остаться заблокированным при Instant picker; документированный обход — Continue with Instant если предложен, иначе новый Instant chat. Это не доказательство списания. История Sep 14 / Dec 14 routing policy не устанавливает фактический rollout аккаунта. Автономность исследуется в PromptRepo.
