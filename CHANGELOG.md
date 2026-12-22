# Changelog

## Unreleased

- Fixed: importing trades from CSV keeps a net result typed by hand. Before, it was replaced by the calculated one.
- Fixed: a closed trade with a broken exit price or time in the CSV is skipped with a message. Before, it was added as an open trade.
- Fixed: "Delete all data" also removes the old copy of the journal kept from before the app was renamed.
- Automatic tests (calculations and data import) run on every change.
- Kazakh interface (Қазақша), first version: main screens, trade form, dashboard, weekly review and settings. Other text stays in English for now. Switch in Settings > General > Language or with KZ at the top of the intro.
- Settings > General: "When trading feels too heavy", a quiet note with where to get help: 111 (Kazakhstan, free 24/7 contact center with psychological help), 112 for danger, and findahelpline.com for other countries.
- Dashboard: "Before you trade" card. Recall one setup's entry rules from memory, then show them and mark Remembered all or Missed some. Remembered setups come back after 1, 3, 7, then 14 days; missed ones tomorrow. "Not today" hides it for the day.
- Setups: "Entry checklist", up to 8 short rules. In the trade form, picking the setup shows them as checkboxes, with "x of y rules met". Never blocks the trade.
- The Setup field moved out of "More" in the trade form, next to "Followed your plan?".
- Analytics > Errors > Plan vs result: rows for trades with all setup rules met and with some missed.
- Russian interface. Switch in Settings > General > Language, or with RU / EN at the top of the intro. English stays the default.
- Weekly review on the dashboard: guess last week's result, costliest mistake and best setup, then see the real numbers side by side, with your average match rate. Write one "if…, then…" focus; it shows on the dashboard all week. Reviews are kept in backups.
- Trade form: "Followed your plan?" Yes / Partly / No, marked at entry, before the result.
- Analytics > Errors: "Plan vs result" with good losses, plan wins, lucky wins and off-plan losses, and results split by plan mark. Advice card when off-plan trades lose.
- Dashboard: new "Days within rules" tile (default). It counts trading days in a row with no error tag, no more trades than your daily limit and no trade after the daily loss stop. Days off do not reset it.
- The Streak tile is now "Losing streak" and no longer counts wins in a row.
- Verdict reads "Stable so far" and names the number of trades behind it.
- Advice cards say "so far" and add "Early signal" below 30 trades, so a short lucky run is not read as a rule.
- Kinder daily loss stop message. Intro comparison with Notion corrected.
- Intro presentation on first launch and after "Delete all data": Traiderka vs Excel and Notion, benefits, honest limits, tagline "Trade the plan. Track the truth."
- Theme picker with live previews (dashboard, trade form, analytics), then a guided tour of the main buttons on desktop and phone. Replay it in Settings > General.
- New look for the whole app: Inter font (bundled, works offline), deeper dark theme, faint grid, rounded cards, bolder numbers, pill buttons.
- New Notes screen: topics with a description and a feed of short dated entries, optional photos, pin, archive, search and delete with undo.
- Topics can be linked to setups, and trades can be tagged with topics in the trade form (under More). Topics linked to the chosen setup are suggested in the form.
- Prop accounts: Correct balance. The difference is saved in the account history and counts in the balance, profit target and daily and total drawdown.
- Broker accounts: corrections have a type (deposit, withdrawal, fee, balance fix) and show in the account history.
- Risk limit per account ("Risk limit per trade, %"). New trades start with it. Trades above it are never blocked: the trade form shows a yellow warning above the limit and a red one above 1.5x the limit, and also warns at 2x your average risk of the previous trades.
- Journal and trade card: "Risk up" (yellow) and "High risk" (red) badges.

## 1.0.0 - 2026-12-14

First public release as an installable app (PWA).

- Renamed to Traiderka. Data from the earlier "trade-journal" database is copied over once, the old copy stays untouched.
- Data is stored in your browser (IndexedDB), with sync between open tabs and a request for persistent storage.
- Installable on Windows, macOS, Android and iPhone from GitHub Pages; works offline.
- Strict number parsing in forms and imports (no silent misreads such as 100,000 or 10k).
- Import and export hardening: size limit, rejected wrong-side or zero-distance stop losses, warning before settings are replaced.
- New buttons: delete one account, delete all data.
- Backup reminder on the dashboard after 30 days without an export.
- Loading watchdog with Reload and Repair buttons if the app fails to start.
- Phone layout fixes: 44 px touch targets, one Backtest switch, readable dark theme.
- Content Security Policy and clickjacking guard.
- README: not financial advice, provided as is (English and Russian).
