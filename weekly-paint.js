const paintToggle = document.querySelector("#week-paint");
const paintTools = document.querySelector("#week-paint-tools");
const paintMore = document.querySelector("#week-paint-more");
const paintDialog = document.querySelector("#week-paint-dialog");
const paintRange = document.querySelector("#week-paint-range");
const paintRemember = document.querySelector("#week-paint-remember");
const paintApply = document.querySelector("#apply-week-paint");
const paintError = document.querySelector("#week-paint-error");
const paintDialogError = document.querySelector("#week-paint-dialog-error");
const paintResult = document.querySelector("#week-paint-result");
let weekPainting = false;
let paintColour = weeklyColours[0][0];
let paintAnchor = null;
let paintSettings;
let paintUndo = null;
let draftColourRules = null;
let manualWeekColour = false;

function readWeekColourRules() {
  const raw = localStorage.getItem(settingsStorageKey);
  const settings = parseYearSettings(raw);
  const value = settings.weeklyTitleColours;
  if (value !== undefined && (!value || typeof value !== "object" || Array.isArray(value)
    || Object.entries(value).some(([title, colour]) => !title.trim() || !weeklyColours.some(([hex]) => hex === colour)))) {
    throw new CalendarStorageError(t("Не удалось прочитать правила цветов. Проверьте настройки календаря."));
  }
  return { raw, settings, rules: new Map(Object.entries(value || {})) };
}

function colourRulesChanged() {
  return new CalendarStorageError(t("Правило цвета изменилось. Закройте окно и откройте его снова."));
}

function updateSuggestedWeekColour() {
  const title = weekEventForm.elements.title.value.trim();
  setWeekEventColour(draftColourRules?.get(title) ?? appliedWeekTemplate?.colour ?? weeklyColours[0][0]);
}

weekEventForm.addEventListener("input", event => {
  if (!editingWeekEvent && !manualWeekColour && event.target.name === "title") updateSuggestedWeekColour();
});

function updateWeekPaintControls() {
  const label = t("Заливка карточек");
  paintToggle.lastElementChild.textContent = label;
  const colourName = t(weeklyColours.find(([hex]) => hex === paintColour)[1]);
  paintToggle.setAttribute("aria-label", `${label} · ${colourName}`);
  paintToggle.setAttribute("aria-pressed", String(weekPainting));
  paintToggle.style.setProperty("--paint-colour", paintColour);
  paintTools.hidden = !weekPainting;
  paintMore.hidden = !paintAnchor;
  if (paintAnchor) paintMore.textContent = t`Ещё события «${paintAnchor.title}»…`;
  paintResult.hidden = !paintUndo;
  if (paintUndo) paintResult.firstElementChild.textContent = t`Заливка применена: «${paintUndo.title}».`;
}

function setWeekPainting(active) {
  if (weekPainting === active) return;
  weekPainting = active;
  paintAnchor = null;
  showEventStorageError(paintError);
  updateWeekPaintControls();
  renderWeekEvents();
}

paintToggle.addEventListener("click", () => setWeekPainting(!weekPainting));
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || weekView.hidden || !weekPainting || activeDialog) return;
  event.preventDefault();
  setWeekPainting(false);
  paintToggle.focus({ preventScroll: true });
}, true);
const paintPalette = document.querySelector("#week-paint-palette");
for (const [colour, name] of weeklyColours) {
  paintPalette.append(weekColourButton(colour, name, paintColour, chosen => {
    paintColour = chosen;
    paintAnchor = null;
    for (const button of paintPalette.children) button.setAttribute("aria-pressed", String(button.dataset.weekColour === chosen));
    updateWeekPaintControls();
  }));
}

function paintWeekCard(event, card) {
  if (restoreNeedsReload || activeDialog || !weeklyEvents.includes(event)) return event;
  if (event.colour.toLowerCase() !== paintColour) {
    const updated = { ...event, colour: paintColour };
    if (!saveWeeklyEvents(weeklyEvents.map(item => item === event ? updated : item), paintError)) return event;
    card.style.setProperty("--weekly-event-colour", paintColour);
    weekEventElements.delete(event);
    weekEventElements.set(updated, card);
    event = updated;
  }
  paintAnchor = { title: event.title, date: event.date };
  showEventStorageError(paintError);
  updateWeekPaintControls();
  return event;
}

function paintSelection() {
  const { title, date } = paintAnchor;
  const month = date.slice(0, 7);
  const from = paintRange.value === "month" ? month + "-01" : date;
  const to = paintRange.value === "month"
    ? month + "-" + getDaysInMonth(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1) : null;
  const events = weeklyEvents.filter(item => item.title === title && item.date >= from
    && (!to || item.date <= to) && item.colour.toLowerCase() !== paintColour);
  return { from, to, events };
}

function updatePaintPreview() {
  const { from, to, events } = paintSelection();
  const range = to ? `${formatDate(from)} — ${formatDate(to)}` : t`С ${formatDate(from)} включительно, без конечной даты`;
  const name = t(weeklyColours.find(([hex]) => hex === paintColour)[1]);
  paintDialog.style.setProperty("--paint-colour", paintColour);
  document.querySelector("#week-paint-preview").textContent = t`${name}. ${range}. Изменится карточек: ${events.length}.`;
  paintApply.disabled = !events.length && !(paintRemember.checked && paintSettings.rules.get(paintAnchor.title) !== paintColour);
}

paintMore.addEventListener("click", () => {
  if (!paintAnchor || activeDialog || restoreNeedsReload) return;
  try { paintSettings = readWeekColourRules(); }
  catch (error) { showEventStorageError(paintError, storageErrorMessage(error)); return; }
  paintRange.value = "month";
  paintRemember.checked = false;
  document.querySelector("#week-paint-title").textContent = t`Ещё события «${paintAnchor.title}»…`;
  document.querySelector("#week-paint-rule-label").textContent = t`Запомнить этот цвет для новых событий «${paintAnchor.title}»`;
  showEventStorageError(paintDialogError);
  updatePaintPreview();
  openDialog(paintDialog, paintMore, paintRange);
});
paintRange.addEventListener("change", updatePaintPreview);
paintRemember.addEventListener("change", updatePaintPreview);
paintDialog.addEventListener("click", event => {
  if (event.target === paintDialog || event.target.closest("[data-close-dialog]")) closeDialog();
});

// Only the confirmed colour changes and optional title rule participate in this batch.
function savePaintBatch(colours, snapshot, rule, errorElement) {
  if (restoreNeedsReload || weeklyStorageBlocked) {
    showEventStorageError(errorElement, weekLoadError.textContent || t("Перезагрузите страницу и проверьте сохранённые цвета."));
    return false;
  }
  const original = new Map([[weeklyEventStorageKey, weeklyStorageSnapshot]]);
  if (snapshot) original.set(settingsStorageKey, snapshot.raw);
  const writes = new Map();
  const next = weeklyEvents.map(event => colours.has(event.id) ? { ...event, colour: colours.get(event.id) } : event);
  if (colours.size) writes.set(weeklyEventStorageKey, JSON.stringify(next));
  if (rule) {
    const rules = new Map(snapshot.rules);
    if (rule.colour === undefined) rules.delete(rule.title);
    else rules.set(rule.title, rule.colour);
    const settings = { ...snapshot.settings, weeklyTitleColours: Object.fromEntries(rules) };
    if (!rules.size && rule.removeEmptyField) delete settings.weeklyTitleColours;
    writes.set(settingsStorageKey, rule.removeEmptyKey && !Object.keys(settings).length ? null : JSON.stringify(settings));
  }
  const attempted = [];
  try {
    checkWeekJournal();
    if (!restoreStorageMatches(original)) throw new CalendarStorageError(t("Недельные события или настройки изменились. Перезагрузите страницу и проверьте цвета."));
    writeStorageBatch(original, writes, attempted);
  } catch (error) {
    let message = error instanceof CalendarStorageError ? error.message : t("Не удалось сохранить заливку. Проверьте доступ к хранилищу и повторите попытку.");
    if (attempted.length && rollbackBackupRestore(original, writes, attempted).length) {
      weeklyStorageBlocked = true;
      message = t("Перезагрузите страницу и проверьте сохранённые цвета.");
      showEventStorageError(weekLoadError, message);
    }
    showEventStorageError(errorElement, message);
    return false;
  }
  if (colours.size) {
    weeklyEvents = next;
    weeklyStorageSnapshot = writes.get(weeklyEventStorageKey);
    renderWeekEvents();
  }
  showEventStorageError(errorElement);
  return true;
}

paintApply.addEventListener("click", () => {
  if (activeDialog !== paintDialog || paintApply.disabled) return;
  const { title } = paintAnchor;
  const previous = new Map(paintSelection().events.map(event => [event.id, event.colour]));
  const colours = new Map([...previous.keys()].map(id => [id, paintColour]));
  const rule = paintRemember.checked && paintSettings.rules.get(title) !== paintColour ? { title, colour: paintColour } : null;
  if (!savePaintBatch(colours, paintRemember.checked ? paintSettings : null, rule, paintDialogError)) return;
  paintUndo = {
    title, previous, colour: paintColour,
    rule: rule && { title, colour: paintSettings.rules.get(title), removeEmptyField: !Object.hasOwn(paintSettings.settings, "weeklyTitleColours"), removeEmptyKey: paintSettings.raw === null },
  };
  closeDialog();
  updateWeekPaintControls();
});

document.querySelector("#undo-week-paint").addEventListener("click", () => {
  if (!paintUndo || activeDialog) return;
  const { title, colour, previous, rule } = paintUndo;
  const current = new Map(weeklyEvents.map(event => [event.id, event.colour]));
  let settings;
  try {
    if ([...previous.keys()].some(id => current.get(id) !== colour)) throw new CalendarStorageError(t("Одна из карточек изменилась. Отмена остановлена, чтобы сохранить последующие изменения."));
    if (rule) {
      settings = readWeekColourRules();
      if (settings.rules.get(title) !== colour) throw colourRulesChanged();
    }
  } catch (error) { showEventStorageError(paintError, storageErrorMessage(error)); return; }
  if (!savePaintBatch(previous, settings, rule, paintError)) return;
  paintUndo = null;
  updateWeekPaintControls();
  paintToggle.focus({ preventScroll: true });
});

updateWeekPaintControls();
