/* Traiderka: interface language. English is the source; Russian is applied by translating the rendered page.
   A MutationObserver translates every text node and the placeholder, title and aria-label attributes as they appear,
   so screens, modals, toasts, the intro and the tour all follow without changing how they are built.
   Exact strings come from RU; strings with numbers or names come from PATTERNS. Anything unknown stays in English. */
(function () {
  'use strict';
  let lang = 'en';
  const OK = ['en', 'ru', 'kk'], norm = v => (OK.indexOf(v) >= 0 ? v : 'en');
  try { lang = norm(localStorage.getItem('traiderka-lang')); } catch (e) { /* storage blocked */ }
  const setLang = v => { try { localStorage.setItem('traiderka-lang', norm(v)); } catch (e) { /* ignore */ } location.reload(); };
  window.TJLang = { get: () => lang, set: setLang, t: s => s };
  if (lang === 'en') return;
  document.documentElement.lang = lang;

  const pl = (n, one, few, many) => { n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? many : d === 1 ? one : d >= 2 && d <= 4 ? few : many; };
  const tr = n => `${n} ${pl(+n, 'сделка', 'сделки', 'сделок')}`;
  const tm = x => x.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, k => MON[k]);
  const MON = { Jan: 'янв', Feb: 'фев', Mar: 'мар', Apr: 'апр', May: 'мая', Jun: 'июн', Jul: 'июл', Aug: 'авг', Sep: 'сен', Oct: 'окт', Nov: 'ноя', Dec: 'дек' };

  const RU = {
    // navigation and bar
    'Live': 'Реал', 'Backtest': 'Бэктест', 'Dashboard': 'Дашборд', 'Analytics': 'Аналитика', 'Journal': 'Журнал', 'Accounts': 'Счета', 'Setups': 'Сетапы',
    'Notes': 'Заметки', 'Resources': 'Ресурсы', 'Settings': 'Настройки', 'More': 'Ещё', 'Mode': 'Режим', 'Account': 'Счёт', 'Period': 'Период',
    'All accounts': 'Все счета', 'All time': 'Всё время', 'Today': 'Сегодня', 'This week': 'Эта неделя', 'This month': 'Этот месяц', 'This quarter': 'Этот квартал',
    'This year': 'Этот год', 'Custom': 'Свой', 'Filters': 'Фильтры', '+ Trade': '+ Сделка', 'Add trade': 'Добавить сделку', 'Forex': 'Форекс',
    'Start with an account': 'Начните со счёта', 'Add account': 'Добавить счёт',
    'Add a Prop or Broker account, then the assets you trade on it. Then log your first trade.': 'Добавьте проп или брокерский счёт, затем инструменты, которыми торгуете. Потом запишите первую сделку.',
    // intro
    'Skip intro': 'Пропустить', 'Forex trading journal': 'Журнал форекс-трейдера', 'Your trading has a pattern.': 'У вашей торговли есть почерк.',
    'Most journals hide it.': 'Журналы его прячут.', 'One clear answer: are you trading your system?': 'Один ясный ответ: торгуете ли вы по своей системе?',
    'Back': 'Назад', 'See why': 'Почему', 'Next': 'Далее', 'Welcome to Traiderka': 'Добро пожаловать в Traiderka', 'The usual way': 'Как обычно',
    'Spreadsheets were never built for trading.': 'Таблицы не созданы для трейдинга.', 'Formulas break': 'Формулы ломаются', 'One sort and it’s #REF!': 'Одна сортировка, и #REF!',
    'Everything by hand': 'Всё вручную', 'Risk, R and limits': 'Риск, R и лимиты', 'No limit warnings': 'Нет предупреждений', 'Prop rules go unchecked': 'Правила пропа никто не проверяет',
    'Notion: all by hand': 'Notion: всё вручную', 'No R or drawdown built in': 'Нет R и просадки из коробки', 'Side by side': 'Сравнение',
    'Traiderka vs Excel vs Notion.': 'Traiderka, Excel и Notion.', 'Feature': 'Функция', 'Auto R and stats': 'Авто R и статистика', 'Auto': 'Авто', 'Formulas': 'Формулы',
    'Prop drawdown': 'Просадка пропа', 'Manual': 'Вручную', 'Stability verdict': 'Вердикт стабильности', 'Built in': 'Встроен', 'Backtest mode': 'Режим бэктеста',
    '1 click': '1 клик', 'New sheet': 'Новый лист', 'New database': 'Новая база', 'Private, offline': 'Приватно, офлайн', 'On device': 'На устройстве', 'Local file': 'Локальный файл',
    'Device sync': 'Синхронизация', 'Export': 'Экспорт', 'Cloud': 'Облако', 'Yes': 'Да', 'No': 'Нет', 'Formulas to build': 'Формулы писать', 'None': 'Не нужно', 'Many': 'Много', 'Some': 'Часть',
    'Why Traiderka': 'Почему Traiderka', 'Built around one question.': 'Построен вокруг одного вопроса.', 'Am I stable?': 'Я стабилен?', 'Stable': 'Стабильно',
    'One verdict from your recent trades.': 'Один вердикт по последним сделкам.', 'Prop limit guard': 'Контроль лимитов пропа', 'Daily and total, on every trade.': 'Дневной и общий, на каждой сделке.',
    'Daily limit left': 'Остаток дневного лимита', 'Live and Backtest': 'Реал и бэктест', 'Tests apart from real money.': 'Тесты отдельно от реальных денег.',
    'Private by design': 'Приватно', 'No sign-up. Data stays on your device.': 'Без регистрации. Данные остаются на устройстве.', 'Honest limits': 'Честно о минусах',
    'What Traiderka doesn’t do yet.': 'Чего Traiderka пока не умеет.', 'Better to know now.': 'Лучше знать заранее.', 'No cloud sync': 'Нет облачной синхронизации',
    'Phone and computer don’t sync. Use Export and Import.': 'Телефон и компьютер не синхронизируются. Используйте экспорт и импорт.', 'Manual entry': 'Ручной ввод',
    'No broker import. You log each trade yourself.': 'Нет импорта от брокера. Каждую сделку вы вносите сами.', 'Back up in': 'Бэкап здесь:',
    'Settings › Data › Export all': 'Настройки › Данные › Экспорт всего', 'System. Discipline. Accuracy.': 'Система. Дисциплина. Точность.',
    'Choose your look': 'Выберите вид', 'Make it yours': 'Под себя', 'Choose your look.': 'Выберите вид.', 'Change it any time in Settings.': 'Можно поменять в настройках.',
    'Dark': 'Тёмная', 'Light': 'Светлая', 'Easy on the eyes at night': 'Бережёт глаза ночью', 'Crisp in daylight': 'Чётко днём', 'Selected': 'Выбрано', 'Start the tour': 'Начать тур',
    'Skip tour': 'Пропустить тур', 'Tour': 'Тур', 'Pair': 'Пара', 'Stop': 'Стоп', 'Risk': 'Риск', 'Save trade': 'Сохранить сделку',
    // tour
    'Live or Backtest': 'Реал или бэктест', 'Real trades or backtests. Never mixed.': 'Реальные сделки или бэктесты. Никогда не смешиваются.', 'Log a trade': 'Записать сделку',
    'R, profit and drawdown are calculated for you.': 'R, прибыль и просадка считаются сами.', 'Stable, Attention or Unstable, with the reason.': 'Стабильно, внимание или нестабильно, с причиной.',
    'Account and period. All numbers follow.': 'Счёт и период. Все цифры подстроятся.', 'Win rate, expectancy, best sessions.': 'Винрейт, матожидание, лучшие сессии.',
    'Every trade, with notes and screenshots.': 'Каждая сделка с заметками и скриншотами.', 'Prop and broker limits in one place.': 'Лимиты пропа и брокера в одном месте.',
    'Your ideal setups, with rules and photos.': 'Ваши идеальные сетапы с правилами и фото.', 'Topics with your rules and lessons.': 'Темы с вашими правилами и уроками.',
    'Theme, risk and backups. Export often.': 'Тема, риск и бэкапы. Экспортируйте чаще.', 'Accounts, Setups, Notes and Resources.': 'Счета, сетапы, заметки и ресурсы.',
    'Your dashboard': 'Ваш дашборд', 'Your verdict shows here after the first trades.': 'Вердикт появится здесь после первых сделок.', 'Done': 'Готово',
    // dashboard
    'so far': 'пока', 'Attention': 'Внимание', 'Unstable': 'Нестабильно', 'Not enough data': 'Мало данных', 'No closed trades': 'Нет закрытых сделок',
    'Drawdown': 'Просадка', 'from the equity peak': 'от пика капитала', 'Days within rules': 'Дней в рамках правил', 'No trading days yet': 'Пока нет торговых дней',
    'Losing streak': 'Серия убытков', 'No losses in a row': 'Нет убытков подряд', 'Weekly review': 'Разбор недели', 'Start': 'Начать', 'Your focus this week': 'Ваш фокус на неделю',
    'Equity curve': 'Кривая капитала', 'Total': 'Итого', 'Equity': 'Капитал', 'Previous peak': 'Прошлый пик', 'Details': 'Подробнее', 'Expectancy, last 20': 'Матожидание, последние 20',
    'Normal': 'Норма', 'Problem': 'Проблема', 'Low data': 'Мало данных', 'Current streak': 'Текущая серия', 'Trades without error': 'Сделки без ошибок', 'Winning weeks': 'Прибыльные недели',
    'What to strengthen': 'Что усилить', 'What to fix': 'Что исправить', 'Best setup so far': 'Лучший сетап пока', 'Best session so far': 'Лучшая сессия пока',
    'Best instrument so far': 'Лучший инструмент пока', 'Review this setup': 'Пересмотрите сетап', 'Weak instrument': 'Слабый инструмент', 'Main leak': 'Главная утечка',
    'Second leak': 'Вторая утечка', 'Pause after 2 losses': 'Пауза после 2 убытков', 'Off-plan trades': 'Сделки вне плана', 'Nothing to flag from the data so far.': 'Пока нечего отметить.',
    'How the status is set': 'Как ставится статус', 'Curve unit': 'Единица кривой', 'What to strengthen and what to fix': 'Что усилить и что исправить',
    'Every indicator is inside your limits.': 'Все показатели в ваших рамках.', 'Back up your data.': 'Сделайте бэкап данных.', 'Export now': 'Экспорт сейчас',
    // analytics
    'Overview': 'Обзор', 'Assets': 'Инструменты', 'Time': 'Время', 'Errors': 'Ошибки', 'Net': 'Нетто', 'Gross': 'Брутто', 'Trades': 'Сделки', 'Win rate': 'Винрейт',
    'Expectancy': 'Матожидание', 'Breakeven trades ignored': 'Сделки в ноль не учитываются', 'Average R per trade': 'Средний R на сделку', 'Profit factor': 'Профит-фактор',
    'Gross profit / gross loss': 'Валовая прибыль / валовый убыток', 'Avg RR': 'Средний RR', 'Plan / actual': 'План / факт', 'Avg win / loss': 'Средняя прибыль / убыток',
    'Total result': 'Общий результат', 'Avg lot': 'Средний лот', 'Per trade': 'На сделку', 'Results by month': 'Результаты по месяцам', 'Month': 'Месяц', 'Result': 'Результат',
    'Averages per period': 'Средние за период', 'The current period counts as it stands': 'Текущий период учитывается как есть', 'Per': 'За', 'Periods': 'Периоды',
    'Avg result': 'Средний результат', 'Avg R': 'Средний R', 'Avg trades': 'Сделок в среднем', 'Quarter': 'Квартал', 'Year': 'Год', 'Week': 'Неделя',
    'Distribution of results (R)': 'Распределение результатов (R)', 'Shape of wins and losses, tails folded into the end bars': 'Форма прибылей и убытков, хвосты в крайних столбцах',
    'Analytics section': 'Раздел аналитики', 'Net or gross': 'Нетто или брутто', 'Histogram of trade results in R': 'Гистограмма результатов в R',
    'Click an asset for its curve, setups and sessions': 'Нажмите на инструмент: кривая, сетапы и сессии', 'Sort by': 'Сортировка', 'Asset': 'Инструмент',
    'Avg win': 'Средняя прибыль', 'Avg loss': 'Средний убыток', 'Total R': 'Итого R', 'Reverse order': 'Обратный порядок', 'Expectancy by setup': 'Матожидание по сетапам',
    'Which setups to keep and which to drop': 'Какие сетапы оставить, а какие убрать', 'Setup': 'Сетап', 'Setup by asset': 'Сетап по инструментам',
    'Expectancy in R, trades count below. Dim cells have low data.': 'Матожидание в R, ниже число сделок. Бледные ячейки: мало данных.', 'Hours of the day': 'Часы дня',
    'Off-hours': 'Вне сессий', 'Asia': 'Азия', 'London': 'Лондон', 'New York': 'Нью-Йорк', 'Local': 'Местное', 'Session': 'Сессия', 'Day of week': 'День недели', 'Day': 'День',
    'Mon': 'Пн', 'Tue': 'Вт', 'Wed': 'Ср', 'Thu': 'Чт', 'Fri': 'Пт', 'Sat': 'Сб', 'Sun': 'Вс', 'Long vs short': 'Лонг и шорт', 'Direction': 'Направление', 'Long': 'Лонг', 'Short': 'Шорт',
    'Cost of mistakes': 'Цена ошибок', 'Real result': 'Реальный результат', 'against': 'против', 'without the error trades.': 'без сделок с ошибками.', 'Real equity': 'Реальный капитал',
    'Without error trades': 'Без сделок с ошибками', 'Error': 'Ошибка', 'Realized vs planned': 'Факт и план', 'Price move against your stop and target, before costs': 'Движение цены относительно стопа и цели, без издержек',
    'Winners closed before TP': 'Прибыльные закрыты до TP', 'Profit left on the table': 'Недобранная прибыль', 'Planned RR minus actual on early exits': 'Плановый RR минус факт при раннем выходе',
    'Losers cut before SL': 'Убыточные закрыты до SL', 'Losers worse than SL': 'Убыток больше SL', 'Stop moved': 'Стоп переносился', 'Time in trade': 'Время в сделке',
    'Average winner': 'Средняя прибыльная', 'Average loser': 'Средняя убыточная', 'Plan vs result': 'План и результат', 'Good losses': 'Хорошие убытки',
    'By plan, still a loss. Part of the game': 'По плану, но в минус. Это часть игры', 'Plan wins': 'Победы по плану', 'By plan and a win': 'По плану и в плюс', 'Lucky wins': 'Случайные победы',
    'Off plan, still a win. Do not repeat': 'Не по плану, но в плюс. Не повторять', 'Off-plan losses': 'Убытки вне плана', 'Off plan and a loss': 'Не по плану и в минус',
    'Followed the plan': 'По плану', 'Partly': 'Частично', 'Not marked': 'Не отмечено', 'No plan marks yet': 'Пока нет отметок плана',
    'After a losing streak': 'После серии убытков', 'Trades opened after 2 or more losses in a row': 'Сделки после 2 и более убытков подряд', 'Group': 'Группа',
    'After 2+ losses': 'После 2+ убытков', 'All other trades': 'Все остальные', 'Overtrading': 'Овертрейдинг', 'Trades per day against the result of that day': 'Сделок в день и результат дня',
    'Trades in a day': 'Сделок в день', 'Days': 'Дни', 'Avg day result': 'Средний итог дня', 'Green days': 'Зелёные дни', 'Real equity against equity without error trades': 'Реальный капитал и капитал без сделок с ошибками',
    'No error tags yet': 'Пока нет ошибок',
    // journal and accounts
    'Trade journal': 'Журнал сделок', 'Broker': 'Брокер', 'Prop': 'Проп', 'High risk': 'Высокий риск', 'Risk up': 'Риск выше', 'Search asset, setup, error': 'Поиск: инструмент, сетап, ошибка',
    'Search trades': 'Поиск сделок', 'Select all': 'Выбрать все', 'Select trade': 'Выбрать сделку', 'Show archived': 'Показать архив', 'Correct balance': 'Исправить баланс',
    'Assets and costs': 'Инструменты и издержки', 'Edit': 'Изменить', 'Archive': 'В архив', 'Delete': 'Удалить', 'Open': 'Открыть', 'Closed': 'Закрыта', 'Opened': 'Открыта',
    // setups, notes, resources
    'Add setup': 'Добавить сетап', 'Write down what an ideal setup looks like, with photos and links, and check yourself against it before you enter.': 'Опишите идеальный сетап с фото и ссылками и сверяйтесь с ним перед входом.',
    'Not filled in': 'Не заполнено', 'Reversal': 'Разворот', 'Breakout': 'Пробой', 'Pullback': 'Откат', 'No trades yet': 'Пока нет сделок', 'New topic': 'Новая тема',
    'One topic per situation, for example "What to do on an aggressive impulse?". Describe it, then add short entries as you learn. Link topics to setups and trades.': 'Одна тема на одну ситуацию, например «Что делать при агрессивном импульсе?». Опишите её и добавляйте короткие записи по мере опыта. Связывайте темы с сетапами и сделками.',
    'No topics yet': 'Пока нет тем', 'Create a topic and write down how you handle that situation.': 'Создайте тему и запишите, как вы действуете в этой ситуации.', 'Add link': 'Добавить ссылку',
    'Keep the pages you use: calendars, brokers, research, courses. Pin the ones you open every day.': 'Храните нужные страницы: календари, брокеры, аналитику, курсы. Закрепите те, что открываете каждый день.',
    'No links yet': 'Пока нет ссылок', 'Add a link and give it a short title.': 'Добавьте ссылку и дайте ей короткое название.',
    'Moved SL': 'Перенёс SL', 'Early exit': 'Ранний выход', 'Revenge trade': 'Сделка из мести', 'Oversized lot': 'Завышенный лот', 'FOMO entry': 'Вход из FOMO', 'Broke the plan': 'Нарушил план',
    // settings
    'General': 'Общие', 'Discipline': 'Дисциплина', 'Sessions': 'Сессии', 'Error tags': 'Ошибки', 'Data': 'Данные', 'Settings sections': 'Разделы настроек',
    'Backup and move data': 'Бэкап и перенос данных', 'Export all (JSON)': 'Экспорт всего (JSON)', 'Export trades (CSV)': 'Экспорт сделок (CSV)', 'Import JSON or CSV': 'Импорт JSON или CSV',
    'Delete all data': 'Удалить все данные', 'Import data': 'Импорт данных', 'Cancel': 'Отмена', 'File': 'Файл', 'Or paste the JSON': 'Или вставьте JSON', 'Import': 'Импорт',
    'Your data stays in this browser on this device and is not sent anywhere. Your phone and computer do not sync: export here and import there. Keep a backup file. JSON is the full backup, CSV keeps trades only.': 'Данные хранятся в этом браузере на этом устройстве и никуда не отправляются. Телефон и компьютер не синхронизируются: экспортируйте здесь и импортируйте там. Храните файл бэкапа. JSON сохраняет всё, CSV только сделки.',
    'Removes every account, trade, setup and setting from this browser. This cannot be undone, so export a backup first.': 'Удаляет все счета, сделки, сетапы и настройки из этого браузера. Отменить нельзя, поэтому сначала сделайте бэкап.',
    'Use a JSON file from Export all (restores everything), or a CSV file from Export trades (trades only). CSV rows need an account and an asset that already exist here, and rows already in the journal are skipped.': 'Используйте JSON из «Экспорт всего» (восстановит всё) или CSV из «Экспорт сделок» (только сделки). Для CSV счёт и инструмент должны уже быть здесь, а сделки, которые уже есть в журнале, пропускаются.',
    'Matching records will be replaced.': 'Совпадающие записи будут заменены.', 'Theme': 'Тема', 'Light, dark, or the same as your device.': 'Светлая, тёмная или как на устройстве.', 'Device': 'Как на устройстве',
    'Language': 'Язык', 'Interface language. Numbers and tickers stay the same.': 'Язык интерфейса. Цифры и тикеры не меняются.',
    'Intro and tour': 'Интро и тур', 'Watch the welcome presentation and the button tour again.': 'Посмотреть приветствие и тур по кнопкам ещё раз.', 'Replay': 'Повторить',
    'Notes, links and example photos of your ideal setups.': 'Заметки, ссылки и фото ваших идеальных сетапов.', 'Topics with your rules and observations.': 'Темы с вашими правилами и наблюдениями.',
    'Your saved links.': 'Ваши сохранённые ссылки.', 'Your time zone': 'Ваш часовой пояс', 'Hours from UTC, for example 5 for Kazakhstan. Times in the journal and the day rules follow it.': 'Часы от UTC, например 5 для Казахстана. По нему считаются время в журнале и дневные правила.',
    'About': 'О приложении', 'Traiderka version 1.0.0. Not financial advice. Provided as is, without warranty.': 'Traiderka версия 1.0.0. Не финансовая рекомендация. Предоставляется как есть, без гарантий.',
    'What changed': 'Что нового', 'Three numbers on the first screen': 'Три числа на главном экране', 'Pick what you want to see first. A number you choose twice swaps places.': 'Выберите, что видеть первым. Если выбрать число дважды, они поменяются местами.',
    'Today, R': 'Сегодня, R', 'Prop limit left': 'Остаток лимита пропа', 'Win rate, last 20': 'Винрейт, последние 20', 'This week, R': 'Эта неделя, R', 'Number 1': 'Число 1', 'Number 2': 'Число 2', 'Number 3': 'Число 3',
    'Default risk for a new trade': 'Риск по умолчанию для новой сделки', 'Percent of the account. The form fills it in, and you can change it for a single trade.': 'Процент от счёта. Форма подставит его, для отдельной сделки можно поменять.',
    'Daily rules': 'Дневные правила', 'Your own stop for the day. When a rule is hit, the dashboard and the new-trade form show a warning. 0 turns a rule off.': 'Ваш личный стоп на день. Когда правило сработало, дашборд и форма сделки покажут предупреждение. 0 отключает правило.',
    'Most trades per day': 'Максимум сделок в день', 'Loss stop per day, R': 'Стоп по убытку в день, R', 'How strict is the verdict': 'Насколько строгий вердикт',
    'The default. A normal day trader.': 'По умолчанию. Обычный дейтрейдер.', 'Fewer warnings. For a first month of data or a wide plan.': 'Меньше предупреждений. Для первого месяца или свободного плана.',
    'Early warnings. For a strict plan and a prop challenge.': 'Ранние предупреждения. Для строгого плана и проп-челленджа.', 'Relaxed': 'Мягкий', 'Balanced': 'Средний', 'Strict': 'Строгий',
    'Fine tune the numbers': 'Точная настройка', 'Indicator': 'Показатель', 'Unit': 'Единица', 'R, at least': 'R, не меньше', 'R, at most': 'R, не больше', 'trades, at most': 'сделок, не больше', '%, at least': '%, не меньше',
    'Beyond the Attention value an indicator is a Problem. Two problems make the verdict Unstable, one problem or any Attention makes it Attention.': 'За порогом «Внимание» показатель становится проблемой. Две проблемы дают вердикт «Нестабильно», одна проблема или любое «Внимание» дают «Внимание».',
    'Trades before a statistic counts': 'Сделок до учёта статистики', 'Below this, numbers are dimmed.': 'Ниже этого числа цифры бледные.', 'Trades per group': 'Сделок в группе',
    'Smaller groups never feed advice.': 'Меньшие группы не попадают в советы.', 'Weeks in winning weeks': 'Недель для прибыльных недель', 'Main leak from, R lost': 'Главная утечка от, потеряно R',
    'Prop warning, yellow, % of limit': 'Предупреждение пропа, жёлтое, % лимита', 'Prop warning, red, % of limit': 'Предупреждение пропа, красное, % лимита',
    'Sessions and daylight saving time': 'Сессии и летнее время', 'How it works': 'Как это работает', 'Session name': 'Название сессии', 'Session start hour': 'Час начала', 'Session end hour': 'Час конца',
    'Add': 'Добавить', 'Setups, with notes, links and photos, live on the Setups screen.': 'Сетапы с заметками, ссылками и фото находятся на экране «Сетапы».', 'Open Setups': 'Открыть сетапы',
    'Name': 'Название', 'New name': 'Новое название', 'Simulated trades, separate from live.': 'Симулированные сделки, отдельно от реальных.', 'All backtest trades': 'Все сделки бэктеста',
    'Too early': 'Рано судить', 'R per trade': 'R на сделку', 'win / loss': 'прибыль / убыток', 'Max drawdown': 'Макс. просадка', 'peak to trough': 'от пика до дна', 'No trades': 'Нет сделок',
    // trade form
    'New trade': 'Новая сделка', 'Edit trade': 'Изменить сделку', '+ asset': '+ инструмент', 'Entry': 'Вход', 'Stop loss': 'Стоп-лосс', 'Take profit': 'Тейк-профит',
    'Risk, % of account': 'Риск, % счёта', 'Lot': 'Лот', 'Fill the entry and stop loss to see the lot and the risk.': 'Заполните вход и стоп-лосс, чтобы увидеть лот и риск.',
    'Followed your plan?': 'По плану?', 'Mark it now, before the result. Then Analytics can show what the plan earns, not luck.': 'Отметьте сейчас, до результата. Тогда аналитика покажет, что приносит план, а не удача.',
    'More: lot, time, setup, notes, chart links': 'Ещё: лот, время, сетап, заметки, графики', 'Lot (manual)': 'Лот (вручную)', 'Entry time': 'Время входа', 'No setup': 'Без сетапа',
    'No topics yet. Create them on the Notes screen.': 'Пока нет тем. Создайте их на экране «Заметки».', 'Chart 1h': 'График 1ч', 'Chart 15m': 'График 15м', 'Chart 5m / 3m': 'График 5м / 3м',
    'Open trade': 'Открыть сделку', 'Save changes': 'Сохранить', 'Breakeven': 'В ноль', 'Exit price': 'Цена выхода', 'Exit time': 'Время выхода', 'Net result override (optional)': 'Свой итог нетто (необязательно)',
    'Commission': 'Комиссия', 'Swap': 'Своп', 'Swap charge': 'Своп', 'Filled from the asset, editable.': 'Берётся из инструмента, можно изменить.', 'Close trade': 'Закрыть сделку', 'Move stop': 'Перенести стоп',
    'Prop accounts get daily and total drawdown control and a payout target.': 'Проп-счета получают контроль дневной и общей просадки и цель выплаты.', 'New setup': 'Новый сетап', 'Create': 'Создать',
    'Topic': 'Тема', 'What to do on an aggressive impulse?': 'Что делать при агрессивном импульсе?', 'Title': 'Название', 'Link': 'Ссылка', 'Economic calendar': 'Экономический календарь',
    'Result in R': 'Результат в R', 'Date': 'Дата', 'Note': 'Заметка', 'Calculate from prices': 'Посчитать по ценам', 'Exit': 'Выход', 'Save and next': 'Сохранить и дальше', 'Save': 'Сохранить', 'Close': 'Закрыть',
    'RR plan': 'RR план', 'Risk check': 'Проверка риска', 'No error': 'Без ошибки', 'Charts': 'Графики', 'Contract and costs': 'Контракт и издержки', 'Pip size': 'Размер пипса',
    'Value of 1 pip, 1 lot': 'Стоимость 1 пипса, 1 лот', 'Pips': 'Пипсы', 'Share image': 'Поделиться картинкой', 'Account size': 'Размер счёта',
    'Changing the size recalculates risk % and limits for all trades.': 'Новый размер пересчитает риск % и лимиты всех сделок.', 'Risk limit per trade, %': 'Лимит риска на сделку, %',
    'New trades start with it. Trades above it are marked yellow or red, never blocked. Empty uses the default from Settings.': 'Новые сделки начинаются с него. Сделки выше лимита помечаются жёлтым или красным, но не блокируются. Пусто: значение из настроек.',
    'Currency': 'Валюта', 'Log money moving in or out of the account, or fix the balance to match the broker. Each entry is saved in the account history and drawn on the balance curve. Risk % still uses the account size.': 'Записывайте пополнения и снятия или исправляйте баланс под брокера. Каждая запись сохраняется в истории счёта и видна на кривой баланса. Риск % по-прежнему считается от размера счёта.',
    'Balance in the journal': 'Баланс в журнале', 'Type': 'Тип', 'Deposit': 'Пополнение', 'Withdrawal': 'Снятие', 'Fee': 'Комиссия', 'Balance fix': 'Исправление баланса', 'Amount deposited': 'Сумма пополнения',
    'Enter an amount above zero.': 'Введите сумму больше нуля.', 'Note (optional)': 'Заметка (необязательно)', 'Each account keeps its own assets, commissions and swaps. New assets can also be added from the trade form.': 'У каждого счёта свои инструменты, комиссии и свопы. Новые инструменты можно добавить и из формы сделки.',
    'No assets yet': 'Пока нет инструментов', 'Add the pairs you trade on this account.': 'Добавьте пары, которыми торгуете на этом счёте.', '+ Custom asset': '+ Свой инструмент',
    'Quick add, forex, gold and indices. Costs differ between Prop and Broker, so check each asset after adding.': 'Быстрое добавление: форекс, золото и индексы. Издержки у пропа и брокера разные, проверьте каждый инструмент.',
    'Daily drawdown limit': 'Лимит дневной просадки', 'Total drawdown limit': 'Лимит общей просадки', 'Profit target (payout)': 'Цель по прибыли (выплата)', 'Daily limit resets at': 'Дневной лимит обнуляется в',
    'Percent': 'Процент', 'Money': 'Деньги', 'Enter limits and target in': 'Лимиты и цель в',
    // weekly review
    'Your result last week, in R': 'Ваш результат за прошлую неделю, в R', 'Your costliest mistake': 'Ваша самая дорогая ошибка', 'Your best setup': 'Ваш лучший сетап',
    'No mistakes': 'Без ошибок', 'No winning setup': 'Нет прибыльного сетапа', 'Show the numbers': 'Показать цифры', 'Your guess': 'Ваш ответ', 'The numbers': 'Цифры', 'Match': 'Совпало', 'Different': 'Не совпало',
    'Costliest mistake': 'Самая дорогая ошибка', 'Best setup': 'Лучший сетап', 'No error tags': 'Нет ошибок', 'One focus for this week': 'Один фокус на эту неделю',
    'An "if…, then…" sentence works best. It shows on your dashboard all week.': 'Лучше всего работает фраза «если…, то…». Она будет на дашборде всю неделю.', 'Save review': 'Сохранить разбор',
    'If 2 losses in a row, then I stop for the day': 'Если 2 убытка подряд, то я заканчиваю день', 'For example −1.5 or 3': 'Например −1.5 или 3', 'Review saved': 'Разбор сохранён',
    'You see your week clearly.': 'Вы ясно видите свою неделю.', 'A gap is useful: it shows what to watch more closely.': 'Расхождение полезно: оно показывает, за чем следить внимательнее.',
    // more dashboard, analytics, accounts, sessions
    'trading days in a row, no error tags': 'торговых дней подряд без ошибок', 'trading day in a row, no error tags': 'торговый день подряд без ошибок',
    'losses in a row': 'убытков подряд', 'loss in a row': 'убыток подряд', 'English': 'English', 'Tokyo time, from': 'По времени Токио, с', 'London time, from': 'По времени Лондона, с',
    'New York time, from': 'По времени Нью-Йорка, с', 'to': 'до', 'Dates.': 'Даты.', 'What changes for you.': 'Что меняется для вас.', 'No manual update.': 'Обновлять вручную не нужно.',
    'Which session a trade gets.': 'К какой сессии относится сделка.', 'Other daylight saving rules in the app.': 'Другие правила летнего времени в приложении.',
    'The US moves its clocks forward on the second Sunday of March at 02:00 and back on the first Sunday of November at 02:00. The UK and Europe move forward on the last Sunday of March at 01:00 UTC and back on the last Sunday of October at 01:00 UTC. Tokyo has no daylight saving time.': 'США переводят часы вперёд во второе воскресенье марта в 02:00 и назад в первое воскресенье ноября в 02:00. Великобритания и Европа переводят вперёд в последнее воскресенье марта в 01:00 UTC и назад в последнее воскресенье октября в 01:00 UTC. В Токио летнего времени нет.',
    'For about three weeks in March and one week from late October to early November, London and New York are 4 hours apart instead of 5, so the London to New York overlap starts and ends one hour earlier or later in your time.': 'Примерно три недели в марте и неделю с конца октября до начала ноября Лондон и Нью-Йорк разделяют 4 часа вместо 5, поэтому их пересечение начинается и заканчивается на час раньше или позже по вашему времени.',
    'The dates come from the time zone database of your browser, the same data your phone and computer use, so new rules reach the app with browser updates. Each trade is placed in a session by its own date, so old trades in summer and winter are both correct.': 'Даты берутся из базы часовых поясов браузера, той же, что у телефона и компьютера, поэтому новые правила приходят с обновлениями браузера. Каждая сделка попадает в сессию по своей дате, так что старые летние и зимние сделки тоже верны.',
    'When two sessions are open, the one that opened most recently wins, so 14:00 London time is New York (it opened at 08:00 New York time). Outside all sessions the trade is Off-hours.': 'Если открыты две сессии, считается та, что открылась позже, поэтому 14:00 по Лондону это Нью-Йорк (он открылся в 08:00 по Нью-Йорку). Вне всех сессий сделка относится к «Вне сессий».',
    'Swap nights roll at 17:00 New York time, and the prop daily limit resets at midnight Berlin time. Both follow daylight saving time automatically.': 'Своп начисляется в 17:00 по Нью-Йорку, а дневной лимит пропа обнуляется в полночь по Берлину. Оба учитывают летнее время автоматически.',
    'This market has no daylight saving time.': 'На этом рынке нет летнего времени.',
    // setup checklist
    'Entry checklist': 'Чек-лист входа', 'Trend on 1h in my direction\nPullback to the level\nStop behind the structure': 'Тренд на 1ч в мою сторону\nОткат к уровню\nСтоп за структурой', 'Entry checklist, one rule per line': 'Чек-лист входа, одно правило в строке', 'All rules met.': 'Все правила выполнены.',
    'Up to 8 short rules. They show as checkboxes in the trade form when you pick this setup.': 'До 8 коротких правил. Они появятся галочками в форме сделки, когда вы выберете этот сетап.',
    'More: lot, time, notes, chart links': 'Ещё: лот, время, заметки, графики', 'All setup rules met': 'Все правила сетапа выполнены', 'Some rules missed': 'Часть правил пропущена',
    'How to trade it': 'Как торговать', 'Conditions, entry, stop, target, when to skip': 'Условия, вход, стоп, цель, когда пропустить', 'Photos of an ideal setup': 'Фото идеального сетапа',
    'Links with examples': 'Ссылки с примерами', 'No instructions yet.': 'Пока нет инструкций.', 'Average': 'Среднее', 'Archived': 'В архиве', '+ Add photos': '+ Добавить фото',
    'Open guide': 'Открыть гайд', 'Label': 'Подпись', 'Link label': 'Подпись ссылки', 'Link address': 'Адрес ссылки', 'No links yet.': 'Пока нет ссылок.',
    'Not today': 'Не сегодня', 'Show rules': 'Показать правила', 'Missed some': 'Что-то забыл', 'Remembered all': 'Вспомнил все', 'Fine. It comes back tomorrow.': 'Хорошо. Повторим завтра.', 'Good. Again tomorrow.': 'Отлично. Повторим завтра.',
    'When trading feels too heavy': 'Если трейдинг даётся слишком тяжело',
    'If trading brings debt, constant stress or dark thoughts, take a break and talk to someone you trust. You can also call for help. In Kazakhstan:': 'Если трейдинг приносит долги, постоянный стресс или тяжёлые мысли, сделайте паузу и поговорите с близким человеком. Можно и позвонить за помощью. В Казахстане:',
    ', free 24/7 contact center, including psychological help. In danger, call': ', бесплатный круглосуточный контакт-центр, в том числе психологическая помощь. При опасности звоните',
    '. Other countries:': '. Другие страны:',
    // toasts and confirms
    'Trade opened': 'Сделка открыта', 'Trade updated': 'Сделка обновлена', 'Continue': 'Продолжить', 'Delete all data?': 'Удалить все данные?',
    'Every account, trade, setup, note, resource, backtest and setting in this browser will be deleted. Export a backup first.': 'Все счета, сделки, сетапы, заметки, ресурсы, бэктесты и настройки в этом браузере будут удалены. Сначала сделайте бэкап.',
    // my progress
    'Progress': 'Прогресс',
    'My progress': 'Мой прогресс',
    'Share progress': 'Поделиться прогрессом',
    'of this month’s trades followed your plan': 'сделок этого месяца по вашему плану',
    'Mark \"Followed your plan\" in the trade form to see this': 'Отмечайте «По плану?» в форме сделки, чтобы видеть это',
    'Compared with yourself only': 'Сравнение только с собой',
    'Trades by plan': 'Сделки по плану',
    'Marked \"Followed your plan: yes\" at entry.': 'При входе отмечено «по плану: да».',
    'Stop loss kept': 'Стоп-лосс соблюдён',
    'Loss no bigger than 1.1R and no \"Moved SL\" tag.': 'Убыток не больше 1.1R и нет тега «Перенёс SL».',
    'Risk within limit': 'Риск в лимите',
    'Risk per trade at or below the account limit.': 'Риск на сделку не выше лимита счёта.',
    'Daily loss stop kept': 'Дневной стоп соблюдён',
    'Days that did not go past your daily loss stop.': 'Дни, когда убыток не превысил дневной стоп.',
    'Journal complete': 'Журнал заполнен',
    'Trade has a setup and a plan mark.': 'У сделки есть сетап и отметка плана.',
    'Set a daily loss stop in Settings': 'Задайте дневной стоп в настройках',
    'No trades yet': 'Сделок пока нет',
    'No data to compare': 'Нет данных для сравнения',
    'Same as last month': 'Как в прошлом месяце',
    'Max drawdown': 'Макс. просадка',
    'In R, closed trades this month': 'В R, закрытые сделки этого месяца',
    'From the highest point of the month to the lowest after it.': 'От высшей точки месяца до низшей после неё.',
    '% of marked trades · last 6 months': '% отмеченных сделок · последние 6 месяцев',
    'Trades by plan, percent of marked trades, last 6 months': 'Сделки по плану, % отмеченных сделок, последние 6 месяцев',
    'Results': 'Результаты',
    'Last month': 'Прошлый месяц',
    'Little data, the conclusion is unreliable': 'Мало данных, вывод ненадёжен',
    'Average win': 'Средняя прибыль',
    'Per winning trade, in R': 'На прибыльную сделку, в R',
    'Average loss': 'Средний убыток',
    'Per losing trade, in R': 'На убыточную сделку, в R',
    'Average result per trade, in R': 'Средний результат на сделку, в R',
    'In R': 'В R',
    'Commission and swap': 'Комиссия и своп',
    'Already included in the results': 'Уже учтены в результатах',
    'Win rate alone says little. Read it with the average win and loss. Results are after commission and swap.': 'Винрейт сам по себе мало что говорит. Смотрите его вместе со средней прибылью и убытком. Результаты после комиссии и свопа.',
    'Privacy': 'Приватность',
    'Your data stays in this browser. Nothing is sent anywhere. No broker is connected.': 'Ваши данные остаются в этом браузере. Ничего никуда не отправляется. Брокер не подключён.',
    'This is analytics of your trades, not a recommendation.': 'Это аналитика ваших сделок, не рекомендация.',
    'This is analytics of your trades, not a recommendation. For adults 18+. Most day traders lose money. Trade only what you can afford to lose.': 'Это аналитика ваших сделок, не рекомендация. Только 18+. Большинство дейтрейдеров теряют деньги. Торгуйте только тем, что готовы потерять.',
    'For adults 18+': 'Только для 18+',
    'Most day traders lose money. Trade only what you can afford to lose.': 'Большинство дейтрейдеров теряют деньги. Торгуйте только тем, что готовы потерять.',
    'I understand': 'Понятно',
    'Paused': 'Пауза',
    'You can turn the lock off in Settings, Discipline.': 'Блокировку можно выключить в Настройках, раздел Дисциплина.',
    'Your setups have no entry rules yet. Add them on the Setups screen.': 'У ваших сетапов пока нет правил входа. Добавьте их на экране Сетапы.',
    'Time for a pause': 'Время для паузы',
    'A short break and a look at your plan help more than the next trade.': 'Короткий перерыв и взгляд на план помогут больше, чем следующая сделка.',
    'Your plan': 'Ваш план',
    'Continue to the form': 'Перейти к форме',
    'Take a pause': 'Сделать паузу',
    'OK': 'ОК',
    'Private by default. Pick what to show. No amounts, balance, tickers or name unless you add them. The image is made on this device. Nothing is posted.': 'По умолчанию всё приватно. Выберите, что показать. Без сумм, баланса, тикеров и имени, если вы их сами не добавите. Картинка создаётся на этом устройстве. Ничего не публикуется.',
    'Name or nickname (optional)': 'Имя или ник (необязательно)',
    'Leave empty to stay anonymous': 'Оставьте пустым, чтобы остаться анонимным',
    'This is what others will see': 'Вот что увидят другие',
    'Hide all': 'Скрыть всё',
    'Share': 'Поделиться',
    'Save image': 'Сохранить картинку',
    'Share card preview': 'Превью карточки',
    'Log a few trades first. The card shows your process.': 'Сначала запишите несколько сделок. Карточка показывает ваш процесс.',
    'Sharing is unavailable here. Save the image instead.': 'Здесь поделиться нельзя. Сохраните картинку.',
    'MY TRADING PROCESS': 'МОЙ ТОРГОВЫЙ ПРОЦЕСС',
    'Nothing selected': 'Ничего не выбрано',
    'Analytics of my own trades. Not a recommendation.': 'Аналитика моих сделок. Не рекомендация.',
    'Pause after losses': 'Пауза после убытков',
    'After this many losses in a row, or at the daily loss stop, Add trade first offers a short pause to reread your plan. 0 turns it off.': 'После стольких убытков подряд или при дневном стопе кнопка «Добавить сделку» сначала предложит короткую паузу и перечитать план. 0 выключает.',
    'Losses in a row': 'Убытков подряд',
    'Lock Add trade, minutes': 'Блокировать добавление сделки, минут',
    'Off (0) by default. Only you can turn it on, here.': 'По умолчанию выключено (0). Включить можете только вы, здесь.',
    'Enter a whole number from 0 to 20.': 'Введите целое число от 0 до 20.',
    'Enter whole minutes from 0 to 240.': 'Введите целое число минут от 0 до 240.',
    'Traiderka version 1.0.0. Not financial advice. Provided as is, without warranty. For adults 18+. Most day traders lose money. Trade only what you can afford to lose.': 'Traiderka версия 1.0.0. Не финансовая рекомендация. Предоставляется как есть, без гарантий. Только 18+. Большинство дейтрейдеров теряют деньги. Торгуйте только тем, что готовы потерять.'
  };

  const PATTERNS = [
    [/^Discipline, (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/, (m, mo, y) => `Дисциплина, ${MON[mo]} ${y}`],
    [/^([↑↓]) ([+−][\d.]+)(R| pts) vs last month, (better|worse)$/, (m, a, v, u, b) => `${a} ${v}${u === 'R' ? 'R' : ' п.п.'} к прошлому месяцу, ${b === 'better' ? 'лучше' : 'хуже'}`],
    [/^Based on (\d+) closed trades?\.$/, (m, n) => `Посчитано на ${n} ${pl(+n, 'закрытой сделке', 'закрытых сделках', 'закрытых сделках')}.`],
    [/^(\d+) of (\d+) days$/, (m, a, b) => `${a} из ${b} дней`],
    [/^(\d+) wins?, (\d+) loss(?:es)?$/, (m, a, b) => `${a} ${pl(+a, 'прибыльная', 'прибыльные', 'прибыльных')}, ${b} ${pl(+b, 'убыточная', 'убыточные', 'убыточных')}`],
    [/^Add trade is paused until (\d\d:\d\d), as you set in Settings\.$/, (m, t) => `Добавление сделок на паузе до ${t}, как вы задали в настройках.`],
    [/^The daily loss stop is reached: (\S+)\.$/, (m, r) => `Дневной стоп достигнут: ${r}.`],
    [/^(\d+) losses in a row today\.$/, (m, n) => `Сегодня ${n} ${pl(+n, 'убыток', 'убытка', 'убытков')} подряд.`],
    [/^(\d+) days? without breaking the risk limit$/, (m, n) => `${n} ${pl(+n, 'день', 'дня', 'дней')} без нарушения лимита риска`],
    [/^(\d+)% of trades by plan$/, (m, n) => `${n}% сделок по плану`],
    [/^(\d+)% of trades within the risk limit$/, (m, n) => `${n}% сделок в пределах лимита риска`],
    [/^Stop loss kept in (\d+)% of trades$/, (m, n) => `Стоп-лосс соблюдён в ${n}% сделок`],
    [/^Daily loss stop kept (\d+) of (\d+) days$/, (m, a, b) => `Дневной стоп соблюдён ${a} из ${b} дней`],
    [/^Journal complete for (\d+)% of trades$/, (m, n) => `Журнал заполнен для ${n}% сделок`],
    [/^Last 30 days · (\d+) trades$/, (m, n) => `Последние 30 дней · ${tr(n)}`],
    [/^(\d+) of (\d+) closed trades\. The verdict turns on at (\d+)\.$/, (m, a, b, c) => `${a} из ${b} закрытых сделок. Вердикт появится с ${c}.`],
    [/^Every indicator is inside your limits over (\d+) trades\. Past results do not promise future ones\.$/, (m, n) => `Все показатели в ваших рамках, ${tr(n)}. Прошлые результаты не гарантируют будущих.`],
    [/^Step (\d+) of (\d+)$/, (m, a, b) => `Шаг ${a} из ${b}`],
    [/^(\d+) trades?$/, (m, n) => tr(n)],
    [/^(\d+) closed trades?$/, (m, n) => `${n} ${pl(+n, 'закрытая сделка', 'закрытые сделки', 'закрытых сделок')}`],
    [/^(\d+) wins?, (\d+) losses?$/, (m, a, b) => `${a} ${pl(+a, 'прибыльная', 'прибыльные', 'прибыльных')}, ${b} ${pl(+b, 'убыточная', 'убыточные', 'убыточных')}`],
    [/^(\d+) (wins?|losses?)$/, (m, n, w) => `${n} ${w[0] === 'w' ? pl(+n, 'победа', 'победы', 'побед') : pl(+n, 'убыток', 'убытка', 'убытков')}`],
    [/^(\d+) of (\d+) trades$/, (m, a, b) => `${a} из ${b} сделок`],
    [/^(\d+) of (\d+) trades marked at entry$/, (m, a, b) => `${a} из ${b} сделок отмечены при входе`],
    [/^(\d+) of (\d+) (winners|losers)$/, (m, a, b, w) => `${a} из ${b} ${w === 'winners' ? 'прибыльных' : 'убыточных'}`],
    [/^(\d+) closed trades in this view\. Results are after commission and swap\.$/, (m, n) => `${tr(n)} в этой выборке. Результаты после комиссии и свопа.`],
    [/^Advice cards turn on at (\d+) closed trades \((\d+) now\)\.$/, (m, a, b) => `Советы появятся с ${a} закрытых сделок (сейчас ${b}).`],
    [/^(\d+) trades? last week\. Guess first, then see the numbers\. About 2 minutes\.$/, (m, n) => `${tr(n)} на прошлой неделе. Сначала угадайте, потом смотрите цифры. Около 2 минут.`],
    [/^(\d+) trading days? in a row, no error tags$/, (m, n) => `${n} ${pl(+n, 'торговый день', 'торговых дня', 'торговых дней')} подряд без ошибок`],
    [/^(\d+) (loss|losses) in a row$/, (m, n) => `${n} ${pl(+n, 'убыток', 'убытка', 'убытков')} подряд`],
    [/^(\d+) of 3 match\.$/, (m, n) => `Совпало ${n} из 3.`],
    [/^Import (\d+) records\?$/, (m, n) => `Импортировать записей: ${n}?`],
    [/^Imported (\d+) records$/, (m, n) => `Импортировано записей: ${n}`],
    [/^"(.+)" earns (\S+) per trade over (\d+) trades\.(.*)$/, (m, s, r, n, rest) => `«${s}» даёт ${r} на сделку, ${tr(n)}.${rest}`],
    [/^Setup "(.+)" loses (\S+) per trade over (\d+) trades\.(.*)$/, (m, s, r, n, rest) => `Сетап «${s}» теряет ${r} на сделку, ${tr(n)}.${rest}`],
    [/^(.+) session: (\S+) per trade over (\d+) trades\.(.*)$/, (m, s, r, n, rest) => `Сессия ${RU[s] || s}: ${r} на сделку, ${tr(n)}.${rest}`],
    [/^(\S+): win rate (\d+)% and (\S+) per trade over (\d+) trades\.(.*)$/, (m, s, w, r, n, rest) => `${s}: винрейт ${w}% и ${r} на сделку, ${tr(n)}.${rest}`],
    [/^(\S+) loses (\S+) per trade over (\d+) trades\.(.*)$/, (m, s, r, n, rest) => `${s} теряет ${r} на сделку, ${tr(n)}.${rest}`],
    [/^"(.+)" cost (\S+) over (\d+) trades\.$/, (m, s, r, n) => `«${RU[s] || s}» стоила ${r}, ${tr(n)}.`],
    [/^Daily loss stop is reached: (\S+)\. Stopping here is a good call\. Review the day tomorrow\.$/, (m, r) => `Дневной стоп достигнут: ${r}. Остановиться сейчас верное решение. Разберите день завтра.`],
    [/^Trade limit for today is reached: (\d+) of (\d+)\.$/, (m, a, b) => `Лимит сделок на сегодня достигнут: ${a} из ${b}.`],
    [/^(\d+) of (\d+) rules met\. You can still open the trade\.$/, (m, a, b) => `Выполнено ${a} из ${b} правил. Сделку всё равно можно открыть.`],
    [/^Up to (\d+) photos\. They are shrunk and stored privately with your data\.$/, (m, n) => `До ${n} фото. Они сжимаются и хранятся вместе с вашими данными.`],
    [/^Before you trade: (.+)$/, (m, a) => `Перед торговлей: ${a}`],
    [/^Recall its (\d+) entry rules? from memory, then check\. 30 seconds\.$/, (m, n) => `Вспомните ${n} ${pl(+n, 'правило', 'правила', 'правил')} входа по памяти, потом проверьте. 30 секунд.`],
    [/^(.+): entry rules$/, (m, a) => `${a}: правила входа`],
    [/^Good\. Again in (\d+) days\.$/, (m, n) => `Отлично. Повторим через ${n} ${pl(+n, 'день', 'дня', 'дней')}.`],
    [/^Last (\d+): (.*)$/, (m, n, r) => `Последние ${n}: ${r}`],
    [/^Max (\S+), longest underwater (.+)$/, (m, a, b) => `Макс. ${a}, дольше всего ниже пика ${b}`],
    [/^Max loss streak (\d+), max win streak (\d+)$/, (m, a, b) => `Макс. серия убытков ${a}, прибылей ${b}`],
    [/^(\d+)% of recent weeks closed in profit$/, (m, n) => `${n}% последних недель в плюсе`],
    [/^Ratio (\S+)$/, (m, n) => `Соотношение ${n}`],
    [/^Best (.+) · worst (.+)$/, (m, a, b) => `Лучший ${tm(a)} · худший ${tm(b)}`],
    [/^· now (\S+) from peak · worst (\S+)$/, (m, a, b) => `· сейчас ${a} от пика · худшее ${b}`],
    [/^(\d+) trades? with an error tag, (\S+) in total$/, (m, n, r) => `${tr(n)} с ошибкой, всего ${r}`],
    [/^(\d+) of (\d+) losers\. Slippage or a stop not honored$/, (m, a, b) => `${a} из ${b} убыточных. Проскальзывание или стоп не соблюдён`],
    [/^(\d+) of (\d+) trades, (\S+) in total$/, (m, a, b, r) => `${a} из ${b} сделок, всего ${r}`],
    [/^Risk (\S+) is (\S+) the account limit of (\S+)\.$/, (m, a, x, b) => `Риск ${a}: это ${x} от лимита счёта ${b}.`],
    [/^Start (\S+) · balance (\S+) · (\d+) closed · (\d+) open · (\d+) assets?$/, (m, a, b, c, d, e) => `Старт ${a} · баланс ${b} · закрыто ${c} · открыто ${d} · инструментов ${e}`],
    [/^Risk limit per trade (\S+)( \(default from Settings\))?$/, (m, a, d) => `Лимит риска на сделку ${a}${d ? ' (по умолчанию из настроек)' : ''}`],
    [/^Balance curve, (.+)$/, (m, a) => `Кривая баланса, ${a}`],
    [/^(\d+) trades · (\S+) avg$/, (m, n, r) => `${tr(n)} · в среднем ${r}`],
    [/^(\d+) trades?, (\d+) needed for a verdict$/, (m, a, b) => `${tr(a)}, для вердикта нужно ${b}`],
    [/^Edit (Broker|Prop) account$/, (m, t) => `Изменить ${t === 'Prop' ? 'проп' : 'брокерский'} счёт`],
    [/^(\S+) (Long|Short)$/, (m, a, d) => `${a} ${RU[d]}`],
    [/^By entry time\. Top row your time \((.+)\), second row UTC\.$/, (m, z) => `По времени входа. Верхняя строка ваше время (${z}), нижняя UTC.`],
    [/^Now (UTC[+-]\d+): (\S+) to (\S+) in your time\.(.*)$/, (m, z, a, b, rest) => `Сейчас ${z}: с ${a} до ${b} по вашему времени.${rest.replace(/ After (\d+ \w+ \d{4}) it moves to (\S+) to (\S+)\./, (q, d, x, y) => ` После ${tm(d)} сдвинется на ${x}–${y}.`).replace(' This market has no daylight saving time.', ' На этом рынке нет летнего времени.')}`],
    [/^Sessions follow the clock of their own market, not yours: (.+)\. Your time zone \((.+)\) is fixed, so these hours move in your time when a market changes its clocks\.$/, (m, a, z) => `Сессии идут по часам своего рынка, а не по вашим: ${a.replace(/ London time/g, ' по Лондону').replace(/ New York time/g, ' по Нью-Йорку').replace(/ Tokyo time/g, ' по Токио').replace(/ to /g, '–')}. Ваш пояс (${z}) постоянный, поэтому эти часы сдвигаются, когда рынок переводит часы.`],
    [/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(.*)$/, (m, d, mo, rest) => `${d} ${MON[mo]}${rest}`],
    [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/, (m, mo, y) => `${MON[mo]} ${y}`]
  ];
  const FRAG = [
    [' Early signal: 30+ trades make it reliable.', ' Ранний сигнал: надёжно от 30 сделок.'],
    [', by plan ', ', по плану '], ['Trades marked "not by plan" average ', 'Сделки «не по плану» в среднем дают '],
    ['The next trade after 2 losses in a row averages ', 'Следующая сделка после 2 убытков подряд в среднем даёт ']
  ];

  const KK = lang === 'kk' && window.TJ_KK;
  const DICT = KK ? KK.dict : RU, PATS = KK ? KK.patterns : PATTERNS, FRAGS = KK ? KK.frag : FRAG;
  function translate(s) {
    const t = s.trim();
    if (!t || !/[A-Za-z]/.test(t)) return null;
    const arrow = / [↓↑]$/.test(t) ? t.slice(-2) : '';
    if (arrow && DICT[t.slice(0, -2)]) return s.replace(t, DICT[t.slice(0, -2)] + arrow);
    let out = DICT[t];
    if (out === undefined) for (const [re, fn] of PATS) { if (re.test(t)) { out = t.replace(re, fn); break; } }
    let f = out === undefined ? t : out;
    for (const [a, b] of FRAGS) if (f.indexOf(a) >= 0) f = f.split(a).join(b);
    out = f;
    if (out === t) return null;
    const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
    return lead + out + tail;
  }
  window.TJLang.t = s => translate(s) || s;
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  function doNode(n) {
    if (n.nodeType === 3) {
      const p = n.parentNode;
      if (p && (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA')) return;
      const v = translate(n.nodeValue); if (v != null) n.nodeValue = v;
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE' || n.nodeName === 'TEXTAREA') return;
    for (const a of ATTRS) { const v0 = n.getAttribute(a); if (v0) { const v = translate(v0); if (v != null) n.setAttribute(a, v); } }
    if (n.nodeName === 'INPUT' && (n.type === 'button' || n.type === 'submit') && n.value) { const v = translate(n.value); if (v != null) n.value = v; }
    for (let c = n.firstChild; c; c = c.nextSibling) doNode(c);
  }
  function start() {
    doNode(document.body);
    new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(doNode);
        else if (m.type === 'characterData') doNode(m.target);
        else if (m.type === 'attributes') { const v0 = m.target.getAttribute(m.attributeName); const v = v0 && translate(v0); if (v != null) m.target.setAttribute(m.attributeName, v); }
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
