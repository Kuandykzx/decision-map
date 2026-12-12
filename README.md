# Карта решений

Личное приложение: граф желаний, проблем, чувств, убеждений, выгод и корней; анкеты (подсознательная выгода, Immunity to Change, IFS, шаблон страха); чат с ведущим, который видит карту и прошлые разборы и умеет выносить находки на карту.

- Сайт: https://kuandykzx.github.io/decision-map/ (тот же файл можно задеплоить на Netlify: «Import from GitHub», настройки уже в `netlify.toml`)
- Один файл `index.html`, без сборки. D3 и supabase-js с CDN.

## Режимы

| | Локальный | Облачный |
|---|---|---|
| Где данные | в браузере устройства, можно зашифровать паролем (⚙) | в Supabase за твоим аккаунтом, на всех устройствах |
| Вход | пароль на устройстве | email + пароль |
| Чат и агент | свой ключ API в браузере | серверная функция `chat`, ключ на сервере |
| Настройка | ничего | 10 минут, ниже |

## Настройка облака (один раз, бесплатно)

1. **Проект.** supabase.com → New project. Settings → API: скопируй Project URL и anon public key.
2. **Вход.** Authentication → Providers → Email: включить. Чтобы не подтверждать почту — выключи «Confirm email».
3. **База.** SQL Editor → New query → вставь содержимое `supabase/schema.sql` → Run.
4. **Функция чата.** Edge Functions → Deploy a new function → имя `chat` → вставь содержимое `supabase/functions/chat/index.ts` → Deploy. Затем Edge Functions → Secrets → `ANTHROPIC_API_KEY` = ключ с console.anthropic.com.
   Через CLI то же самое: `supabase functions deploy chat` и `supabase secrets set ANTHROPIC_API_KEY=...`.
5. **Приложение.** Открой сайт → ⚙ → «Аккаунт и облако» → вставь URL и anon key → «Сохранить и подключить» → «Создать аккаунт».

Чтобы не вводить URL и key на каждом устройстве, впиши их в `SB_DEFAULT` в начале скрипта `index.html` (anon key публичный по замыслу Supabase; защита данных — на правилах RLS в базе).

## Данные

Всё хранится как записи одной таблицы `items` с полем `kind`: `node`, `edge`, `session`, `msg`. Экспорт/импорт — JSON с теми же записями (⚙ → Данные).
