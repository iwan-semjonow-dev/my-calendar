# My Calendar

My Calendar combines a paper-inspired year overview with a weekly grid for planning events by time.

A yearly event records what happens on a date. A weekly event reserves a start and end time. They are separate records even when they share a date.

## Run locally

1. Clone the repository, or download and extract its ZIP archive.
2. From the project folder, open `index.html` in a modern browser. Keep the JavaScript files and `styles.css` beside it. No installation, build step, or server is required.
3. The interface starts in German. In either calendar, open **Einstellungen → Sprache** / **Настройки → Язык интерфейса**, choose **Deutsch** or **Русский**, and save. Both views switch immediately and remember your choice. Your entries and custom category names keep their original text.

Direct-file (`file://`) storage varies by browser. Save a test event and reload before relying on it. If you later serve the same files over HTTP, the calendar saved under the file address may be unavailable there. To carry your data across, [create a backup](#create-a-backup) at the original address and [restore it](#restore-a-backup) at the new one. Use a separate browser profile and artificial records for testing.

### Schedule your first timed event

1. In the yearly overview, find the date and click its **day number** to open that week.
2. Click **＋ Добавить событие**, enter a title in **Название**, choose **Начало** and **Конец**, then click **Сохранить событие**. The card appears in that day's time column.
3. Click **← Годовой календарь** to return to the original date. The timed entry stays in the weekly grid.

See [Yearly planning](#yearly-planning) for date-based events and [Weekly planning](#weekly-planning) for time slots, overlap checks, and grid settings.

## Yearly planning

### Yearly view and navigation

The calendar has twelve equally sized vertical month columns, with valid dates and weekdays, leap-year handling, and distinct styling for weekends, past days, and today. It opens on the current system year. Browse other years with the navigation buttons, or use Today to return to the current local date, scroll it into view, and briefly highlight it.

The grid fills the available panel width on wide screens. Narrower windows use horizontal scrolling inside the calendar, keeping all twelve months in one row. Compact, Standard, and Large scales change text size and the widths of the date number and weekday areas; row height stays the same. Scale changes can be previewed, cancelled, or saved.

### Events and daily details

Create events with a date, title, colour, and description, without start or end times. View and edit them, move them to another date or year through the editor, or delete them with confirmation. Moving an event appends it to the destination day's list without replacing existing entries; saving on the same date keeps its position. Day marks remain on their original dates.

A date can hold several events, with a counter for additional entries. An empty date opens the creation form, one event opens its card, and several events open the day's list. From the list, open a specific event or create another one. Hovering over an occupied cell or focusing it with the keyboard previews its titles and descriptions, including multiline text. Long previews can be scrolled; Escape closes the preview without opening a dialog.

### Colours, filters, and day marks

A shared 16-colour palette is available for thoughts, events, templates, and day marks. Filters use event titles from the displayed year to highlight matches and dim other entries, while keeping every date in the grid.

Hover over or tab to the floating **Heute** / **Сегодня** button to reveal the day tools. Choose the fill on the left, the outline below, or the eraser above. The swatch on the right opens the palette. The circle shows the active tool when you move back to the calendar. Click the centre to go to today, or drag it to move the helper. Its position is remembered in this browser. On a touchscreen, tap once to expand and tap the centre again to go to today.

Day fills and hand-drawn rounded outlines are independent layers and can coexist on a date without changing its events. The eraser removes a chosen fill, outline, all events on that date, or all these layers together. Any operation that removes events requires confirmation. Erasing a scheduled thought deletes it rather than returning it to the thought strip; history entries and templates are unaffected. Press Escape or click the active tool again to leave marking mode.

### Thoughts and scheduling

Keep undated thoughts in the horizontal strip above the calendar. Create them, edit their text and colour, delete them with confirmation, and drag cards to change their order.

Drag a thought onto a date to schedule it alongside existing events. It leaves the undated strip while retaining its full text, colour, and identity. A scheduled thought can be edited, moved to another date, or deleted with confirmation. Undo the latest placement within nine seconds, or return the thought through its card later. It returns to the start of the strip with its current text and colour; any description is retained for scheduling it again. Deletion and return are separate actions.

### Templates and repetition

Create reusable templates directly in the library or save an event's title, colour, and description as a template without a date. Edit templates or delete them with confirmation. Apply a template in the event creation form, then adjust its fields before saving. Events retain the selected template's ID across reloads, edits, and date changes. Matching titles do not create a link, and deleting a template does not delete its events.

Place a saved template on several dates by selecting days directly in the calendar and confirming the batch. Selecting a day again deselects it, and year navigation keeps the selection. Each date receives a separate event linked to that template; existing entries remain. Repeat an existing event through the same date-selection flow to create independent copies of its actual content and template link, if any. The original stays unchanged. Selecting the original date or repeating a later operation can add another copy. Repeating a scheduled thought creates ordinary events, not additional placements of that thought. These are manual operations, not automatic recurring schedules.

A template link does not automatically update events. After saving changes to an existing template, review its linked events strictly after today's local date, across all saved years, and choose which to update. Candidates start selected; individual checkboxes, Select all, and Clear selection control the selection. Confirmation replaces only the selected events' title, colour, and description, including manual edits to those fields. Dates, order, and unselected events stay unchanged. Today and past dates are excluded. Declining the update leaves the saved template in place without changing events; if the event update fails, it can be retried without saving the template again.

### Event history

Choose **Добавить в историю** / **Zur Chronik hinzufügen** on a yearly event to add it to the chronological history strip. Click a history card, or focus it and press Enter or Space, to read its date, title and full description. Its separate delete button removes the history entry after confirmation.

A linked entry follows saved edits, date changes and confirmed template updates. Adding the same event again keeps one entry. If the source is deleted, the entry retains its last saved details. Older entries without a source ID remain readable on their own, even if a calendar event has the same date and title. Calendar backups preserve the links and the saved details.

Choose **Редактировать** / **Bearbeiten** in an open history card to change its date, title or description. Saving updates the same history entry and its linked calendar event, moving the event if the date changes. For an entry whose source was deleted or which has no source ID, saving updates only the history card. Save to see the updated card, or press Escape to return to it and discard the draft.

### Files on yearly events and history cards

In the event or history editor, choose **Добавить файлы** / **Dateien hinzufügen** under **Вложения** / **Anhänge**. Each file can be up to **20,000,000 bytes**, inclusive. You can select several files with a larger combined size. Save to keep your changes, or cancel to keep the previous list. A saved attachment is a local copy and remains available if you move or delete the original.

Open a card to download its files. PDF, PNG and JPEG files with the corresponding media type also offer an open action. Other types, including HTML and SVG, are download-only. The linked event and history entry share their files. Removing a file in either editor updates both lists. Deleting a card leaves the other card and its files intact.

## Weekly planning

### Open a week and return to the year

Click **Неделя** / **Woche** beside the yearly heading to open the current week with today selected, from any year. To open another date's week, click its **day number**. While a marking tool or a batch date selection is active, the number serves that operation. The arrows (**Предыдущая неделя** and **Следующая неделя**) move one week at a time and keep the selected weekday where possible. Navigation stops at years 0001 and 9999, with out-of-range days unavailable. **Сегодня** selects today's local date. **← Годовой календарь** restores the original year and scroll position and returns focus to the button or day number that opened the week.

### Create, edit, or delete an event

- Use **＋ Добавить событие** to start at 18:00 on the selected date, or click a free interval in the grid to use that column's date and the start of that interval. Both methods propose one time step. Enter a title, adjust the fields, and choose **Сохранить событие**.
- Events on the same date may touch but cannot overlap. With a 15-minute step, an event following 09:00–10:00 can start at 10:00. Starting it at 09:45 would overlap. The end must be later than the start and may be as late as 24:00.
- Click a card or focus it and press Enter to edit its title, date within the displayed week, times, category, colour, or optional description. **Сохранить изменения** checks the interval against the other events. **Отмена** discards the draft. To delete the event, choose **Удалить**, check the saved title, date, and interval, then confirm with **Удалить**. Cancelling the confirmation returns to your draft. Confirming moves the saved event to the [weekly trash](#restore-or-permanently-delete-weekly-events).

### Manage several weekly events

1. Open **Ещё → Управление событиями** / **Mehr → Termine verwalten**. Choose the selected day, displayed week, selected month, selected year or a custom date range. The dates shown are inclusive. Week boundaries use your configured first weekday.
2. Narrow the results by category, colour, source or part of the title. Search ignores case and surrounding spaces. Multiple categories or colours match any checked value within that group. All other filters still apply. The lists include custom colours, uncategorized events and older category IDs.
3. Check individual results or select all matches and uncheck exceptions. Nothing starts selected. Changing filters drops hidden selections. Review the found and selected counts, then choose **Переместить в корзину** / **In den Papierkorb verschieben**.
4. Check the count, dates and filters before confirming. The action covers the entire filtered period, even outside the displayed week. The success message links to this group in the trash.

### Restore or permanently delete weekly events

Open **Ещё → Корзина** / **Mehr → Papierkorb**. The newest groups appear first. Each shows why and when the events were removed and how long they remain. A confirmed single deletion, bulk deletion or plan replacement keeps the complete removed events for **30 × 24 hours** from deletion. Expired entries are cleared at startup, when opening the trash and before trash operations. Reopening or transferring a backup never restarts that clock.

Choose one event, check several entries, or restore a whole group. Review the proposed restoration before confirming. An occupied interval, duplicate event ID or duplicate `sourceId` blocks that entry. When selected entries compete for a slot, the first eligible entry takes precedence. You can restore the eligible entries together and leave conflicts in the trash. Restored events keep their dates, times and colours. If a category no longer exists, the event returns without a category.

Permanent deletion of selected entries and emptying the trash each require separate confirmation. Check the count carefully. These actions have no undo.

### Import a monthly plan

1. Open any week, choose **Plan importieren** / **Импорт плана**, and select one JSON file. It can cover the whole month, including weeks outside the current view.
2. **Дополнить план** / **Plan ergänzen** is the default. Review the dates, times, titles, and results. New entries are ready to add. If an imported lesson has changed, compare the saved and proposed versions and tick its replacement checkbox to accept the change. Conflicting or invalid rows show a reason and are skipped.
3. Choose **Übernehmen** / **Применить** to save the indicated number of entries together. Cancelling leaves the calendar unchanged. If another tab changed the weekly collection, reload and review the file again.

Copy the [December 2026 example](examples/monthly-plan-2026-12.json) to prepare a plan. Save it as UTF-8 JSON with `format` set to `"my-calendar-monthly-plan"`, numeric `version` set to `1`, and `timeZone` set to `"Europe/Berlin"`. Set `month` to `YYYY-MM` (years 0001–9999) and supply an `events` array. Each entry has these fields.

| Field | What to enter |
|---|---|
| `sourceId` | A unique, nonblank, case-sensitive string for this occurrence. Give separate lessons separate IDs. Keep the same ID when moving or revising a lesson, even across months. |
| `date` | A valid date in the file's month, written as `YYYY-MM-DD`. |
| `start`, `end` | Berlin wall-clock times on that date, written as `HH:MM`. The end must be later on the same day. Only the end can be `24:00`. Times retain minute precision in every browser time zone and at either grid step. |
| `title`, `description` | Plain text in the original language. A nonblank, single-line title is required (up to 60 characters for a new event). The optional description can span several lines (up to 240 characters) and defaults to an empty string. |

New imports start with **Без категории** / **Ohne Kategorie** and use the saved colour for their exact title, or blue if there is no matching rule. Reimporting an unchanged lesson skips it. Updates matched by `sourceId` keep the event's internal ID, colour, category and additional fields. In the default mode, omitted entries stay in place, as do manual events with a matching date, interval and title. A move is checked against the saved calendar, excluding only the event being moved.

### Replace a complete plan or part of it

Use **Заменить план за выбранный период** / **Plan im gewählten Zeitraum ersetzen** only with a complete schedule for the dates you intend to replace. See the [complete December example](examples/monthly-plan-complete-2026-12.json). The same version 1 file needs one extra top-level field alongside `events`.

```json
{
  "coverage": {
    "complete": true,
    "from": "2026-12-01",
    "to": "2026-12-31",
    "eventCount": 2
  }
}
```

Set `complete` to the boolean `true` only after verifying the source schedule. Both inclusive dates must fall within `month`, all rows must lie within those dates and `eventCount` must equal the number of rows in the entire file. The app can check the declaration and count but cannot detect a missing lesson if the producer also supplied a matching count. Files without valid coverage still support adding eligible rows.

1. Keep the declared dates or narrow them, for example to 14–31 December. The selected period must contain at least one incoming event. A matching `sourceId` moving across either boundary blocks replacement.
2. Expand the preview groups to compare changes, including the old and new times. Within the period, a nonblank string `sourceId` identifies an import. Missing imports move to the trash. Manual events, events with uncertain origin, identical records and dates outside the period stay as they are.
3. Resolve any invalid rows, duplicate IDs and conflicts first. The app checks the **resulting** schedule, so two imports can exchange slots and adjacent intervals can touch. An overlap with a retained event blocks the whole replacement. If the incoming count is at least 25% lower than the current import count in the period, review the reduction and tick the acknowledgement.
4. Choose **Заменить план** / **Plan ersetzen**, review the totals and confirm.

### Undo the latest plan replacement

Within 30 days, open **Ещё → Отменить замену плана** / **Mehr → Vorherigen Plan wiederherstellen**. Review and confirm to restore the previous versions, bring back the removed entries and move the new additions to the trash. This works after a reload. If a later edit, deletion, ID conflict or occupied slot prevents safe undo, the operation stops without overwriting subsequent changes.

Only the latest successful replacement can be undone. Restoring or permanently deleting entries needed for that undo disables it after a warning.

### Colour weekly event cards

Turn on **Farbe zuweisen** / **Заливка**, choose a swatch and click the cards you want to colour. The tool stays on until you press it again or press Escape. You can also focus a card and press Enter or Space.

After colouring a card, choose **Weitere Termine …** / **Ещё события …** to preview matches for its exact title. Choose the entire month of the clicked card or all saved dates from that day onward. You can also remember the colour for future events.

### Set colours for several titles

After adding or replacing a plan, **Настроить цвета** / **Farben einstellen** starts with the imported records from that file and period, including unchanged matches. Clear the plan checkbox to include other imports. To work with earlier plans at any time, open **Ещё → Цвета по названию** / **Mehr → Farben nach Titel**. This starts with all imported events.

1. Choose the displayed week, the selected date's month or year, an inclusive date range, or all dates. Switch the source to manual or all events if needed. Search narrows the list. Only exact titles form a group, regardless of category.
2. Pick a colour for each group you want to change. **Разные цвета** / **Verschiedene Farben** means cards in that group currently differ.
3. To set a rule, tick **Запомнить цвет** / **Farbe merken**. Clear **Изменить карточки** / **Karten umfärben** to change just the rule. **Удалить правило** / **Regel löschen** removes the saved suggestion. Select all dates and all sources to see rules even after the last matching event is gone.
4. Check the preview counts. They exclude cards already in the chosen colour. **Применить** / **Übernehmen** saves the visible groups' choices together. Hidden matches are excluded. Cancel or press Escape to discard the draft.

Remembered colours apply to new manual events, new imports and additions during plan replacement across all dates. A manual swatch overrides the suggestion. Edits and reimports of a saved `sourceId` keep the individual card colour. The plan file needs no colour fields.

**Отменить** / **Rückgängig** restores all colours and rules changed in the latest batch until you reload or apply another batch. If you dismiss the notice, the action is still available under **Ещё → Отменить изменение цветов** / **Mehr → Farbänderung rückgängig machen**. Undo stops if a target card is missing or a later edit changed an affected colour or rule. If you recolour cards added or updated by a plan replacement, undo the colour changes first, then [undo the replacement](#undo-the-latest-plan-replacement).

### Choose categories and reuse templates

Choose **Категория** and **Цвет** independently. The initial categories are **Учёба**, **Работа**, **Проект**, **Личное**, and **Финансы**. New events start with **Без категории** / **Ohne Kategorie** and default to blue unless a title rule applies. Opening an existing event keeps its saved category.

Open **Категории** to add a name with **Добавить** (up to 32 characters, unique regardless of case). Confirming **Удалить категорию** moves its events to **Без категории** and preserves their colours and other details. Editing unrelated fields also preserves older events' missing or unknown categories and saved colours.

In the event form, **Сохранить как шаблон** saves the current fields as a weekly template. The event itself still needs its own save. In a new event, choose a template under **Создать из шаблона** to fill the title, category, colour, and description. The selected date and both times stay in place. The template's usual time and duration are hints. Adjust the filled fields before saving, or choose **Без шаблона** to restore their values from before you applied the template.

### Adjust the grid and return to your range

Open **Настройки**, make your choices, and select **Сохранить** to apply them or **Отмена** to discard them.

- **Первый день недели** sets which weekday appears first (Monday by default). The selected date stays selected when the columns change order.
- **Шаг времени** sets the grid divisions, click intervals, and time choices to 15 or 30 minutes (default 30). Existing events keep their exact times, including off-step times in the editor.
- **Основной диапазон** sets the scale. Choose whole-hour boundaries within 00:00–24:00, initially 06:00–22:00. The grid scales that range to the available panel height, allowing at least 360 pixels for it, and scrolls to its start where possible. All 24 hours remain reachable, including events outside or crossing the range.
- **Диапазон · 06:00–22:00** in the toolbar shows the saved boundaries. After scrolling to other hours, press it to return to the start of that range with the same day columns in view.
- **Фон календаря** sets the background colour of the time scale and day columns after saving. Event cards keep their own colours.

Short cards show less text to fit their duration. Open the card for full details. On small screens, scroll inside the panel with the day headings and time scale in view. In very low windows the weekly view also scrolls to keep the controls reachable. Resizing preserves the time in view as far as the scroll limits allow.

## Local storage

| Data | Storage | After a page reload |
|---|---|---|
| Yearly events, including template links | localStorage | Retained after a successful save |
| History entries | localStorage | Retained after a successful save |
| Undated thoughts and their order | localStorage | Retained after a successful save |
| Yearly attachment contents | IndexedDB | Stored once per SHA-256 digest; names and references stay with their records |
| Scheduled thoughts and their source identity | localStorage | Retained after a successful save |
| Day fills and outlines | localStorage | Retained after a successful save |
| Yearly event templates | localStorage | Retained after a successful save |
| Shared settings (language, yearly scale, first weekday, time step, main range, weekly background, weekly title colour rules) | localStorage | Retained after a successful save |
| Weekly events, categories, and weekly templates | localStorage | Retained after a successful save |
| Weekly trash and the latest plan replacement | localStorage | Up to 30 days from the operation |
| Filter selection | In memory | Reset |
| Displayed year | In memory | Current system year opens again |
| Unsaved form edits and unconfirmed date or event selections | In memory | Discarded |
| Unsaved scale preview and active marking tool | In memory | Reset |

localStorage belongs to the browser, profile, and origin used to open the app. For a web address, the origin is its protocol, host, and port; opening the app at a different origin uses separate storage. Retention requires storage to be available and each save to succeed. Clearing browser data can delete the saved calendar.

Local storage is not a backup and does not automatically synchronize devices. Copying the application files or running `git push` does not transfer browser data. Use a calendar backup to move saved data between browsers, profiles, or devices.

The app reports storage errors and blocks conflicting writes when saved records have changed in another tab. Unsaved input remains temporary: copy it before reloading if you need to keep it.

Weekly operations that change both the trash and the schedule need extra space for a temporary journal. The app writes recovery data first, then the active weekly events. After an interruption it checks the saved values against the journal and finishes or rolls back the operation. If the values no longer match, it stops to protect other changes. Avoid editing in multiple tabs. A storage error can require freeing space before retrying.

## Backups and restoration

### Create a backup

1. In the yearly view, open Settings (**Настройки**).
2. Select Create backup (**Создать резервную копию**).
3. Check the browser's downloads and keep the downloaded backup file in a safe place. The app confirms that downloading was started, not that the file was saved to disk.

The suggested filename uses the UTC export date, for example `my-calendar-backup-2026-12-11.mycalendar` with attachments or `my-calendar-backup-2026-12-11.json` without them. Your browser may adjust the name if a file with that name already exists.

Export reads the latest saved data for all years and weeks. It includes yearly events and template links, undated and scheduled thoughts, yearly templates, history entries, day fills and outlines, and the separate weekly events, categories, and templates. The shared `settings` object includes the weekly grid preferences and background. Drafts, temporary selections, and an unsaved scale preview are excluded. Export does not change the stored calendar.

If a section cannot be read, contains unsupported or damaged data, or changes during collection, export reports an error and does not start a download. It does not silently substitute empty data to produce an incomplete backup.

### Restore a backup

Before replacing a calendar, export its current data to a separate file if you may need it later.

1. In the yearly view, open Settings (**Настройки**) and select Restore data (**Восстановить данные**).
2. Choose a `.mycalendar` or `.json` file. The app reads and validates the complete file before opening confirmation.
3. Review the filename and the summary. Versions 2 and 3 replace both calendars for all years and the shared settings. Version 3 also restores attachment contents. Version 1 replaces yearly data and shared settings while preserving the receiving calendar's weekly events, categories, and templates.
4. Select Restore data (**Восстановить данные**) to replace the saved calendar, or Cancel (**Отмена**) to leave it unchanged.

In a full backup, an empty weekly list clears that collection. A backup made with the built-in category list restores that default, distinct from an intentionally empty list.

Current version 2 JSON and version 3 manifests include `weeklyRecovery` version 1. This section replaces the receiving trash and the latest plan undo data, excluding expired records. The app verifies `weeklyRecoverySha256` against the saved weekly events and recovery section before discarding expired entries. The checksum detects accidental changes. The temporary write journal is never exported.

Older version 2 and 3 files without this extension keep the receiving trash and clear the previous undo because the schedule is replaced. Version 1 leaves both the trash and the undo in place.

Records are not merged. Selecting a file, cancelling, closing the confirmation, pressing Escape, or clicking its backdrop does not write changes. Unrelated browser storage keys are left alone.

After all sections have been written and verified, the page reloads with the restored data and settings. A backup with a supported language restores that choice. If the language is missing or unsupported, the calendar opens in German. Temporary selections, drafts, and the unsaved scale preview are reset. You can select the same file again if another attempt is needed.

### Move data to another device

[Create a backup](#create-a-backup) on the source device and transfer the downloaded backup file yourself. On the receiving device, open My Calendar and follow [Restore a backup](#restore-a-backup). Later edits stay on the device where you make them.

Backups contain readable records and, when present, the original attachment bytes. The app does not encrypt them. Store and share them with the same care as the calendar's contents.

### Errors and recovery limits

A backup without attachments uses version 2 JSON. A backup with files uses version 3 (`.mycalendar`). Its binary layout is the ASCII signature `MYCAL3` followed by a newline, a four-byte big-endian manifest length, the UTF-8 JSON manifest, then the original bytes of each distinct file in manifest order. The manifest contains the version 2 calendar sections plus a `files` list of SHA-256 digests and byte lengths. The app checks every referenced file before offering restoration. Missing files, unexpected trailing bytes and digest mismatches stop restoration.

Available space depends on the browser's storage quota. File contents must finish saving in IndexedDB before the calendar saves references to them. The two stores have no shared transaction. An interruption can leave unused bytes. Cleanup checks the saved references before reclaiming them and requires Web Locks to coordinate with other tabs. Browsers without Web Locks retain unused files.

If saved data changes after the confirmation was prepared, including in another tab, restoration stops and asks you to cancel and select the file again. Avoid editing the calendar in other tabs while restoring.

If a write fails, the app attempts to restore the original values and verifies the result. Detected changes from another tab are not overwritten during rollback. If all original values are confirmed, you can retry or cancel. If the original state cannot be confirmed, the app reports the affected sections and blocks further writes from the page until reload; it does not report a successful restoration.

localStorage has no transaction spanning multiple keys. Checks cannot prevent every concurrent-write race, and closing the page or browser during restoration can leave a partial result. After an interruption, keep the backup file, reload the page, inspect the data, and repeat restoration if needed. The app does not guarantee recovery from a browser crash or interruption midway through writing.

## Technology and files

The app uses HTML5, CSS3, JavaScript, localStorage for calendar records, and IndexedDB for attachment contents.

| File | Purpose |
|---|---|
| `index.html` | Page structure and dialogs |
| `styles.css` | Layout and visual styles |
| `script.js` | Calendar rendering and interactions |
| `year-attachments.js` | Yearly attachment storage, file actions and binary backup packaging |
| `weekly-paint.js` | Weekly card colours, title rules and undo |
| `weekly-title-colours.js` | Post-import selection, title groups and colour preview |
| `weekly-recovery.js` | Weekly trash, recovery journal and confirmations |
| `weekly-management.js` | Weekly filters, selection and bulk deletion |
| `weekly-replacement.js` | Monthly plan preview, replacement and undo |
| `i18n.js` | Russian and German interface messages |

## Project direction

See [Project Vision](PROJECT_VISION.md) for the broader product direction, including plans for synchronization and AI assistance.
