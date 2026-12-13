// The existing weekly array remains the active schedule. A short-lived journal
// lets us distinguish an interrupted move from a completed one after a restart.
const weekRecoveryKey = "my-calendar-week-recovery-v1";
const weekJournalKey = "my-calendar-week-journal-v1";
const weekRetention = 30 * 24 * 60 * 60 * 1000;
const recoveryError = document.querySelector("#week-recovery-error");
let recoverySnapshot;
let weekRecovery;
let weekActionBusy = false;

function weekConflictError() {
  return new CalendarStorageError(t("Расписание или корзина изменились в другой вкладке. Перезагрузите страницу и повторите выбор."));
}

function checkWeekJournal() {
  if (localStorage.getItem(weekJournalKey) !== null) {
    throw new CalendarStorageError(t("Обнаружена незавершённая операция. Перезагрузите страницу для проверки записей."));
  }
}

function validWeekId(value) {
  return typeof value === "string" && Boolean(value.trim());
}

function validDeletionTime(record) {
  return Number.isSafeInteger(record.deletedAt) && record.deletedAt >= 0
    && record.expiresAt === record.deletedAt + weekRetention && record.expiresAt <= 8640000000000000;
}

function parseWeekRecovery(raw) {
  const state = raw === null ? { version: 1, entries: [] } : JSON.parse(raw);
  if (state?.version !== 1 || !Array.isArray(state.entries)) throw new Error("Invalid weekly trash");
  const ids = new Set();
  const operations = new Map();
  for (const entry of state.entries) {
    if (!entry || !validWeekId(entry.id) || ids.has(entry.id) || !validWeekId(entry.operationId)
      || !validDeletionTime(entry) || !["single", "bulk", "replacement"].includes(entry.reason)
      || !entry.event || entry.eventId !== entry.event.id) throw new Error("Invalid deletion");
    validateWeeklyRecords([entry.event]);
    ids.add(entry.id);
    const group = operations.get(entry.operationId);
    if (group && (group.reason !== entry.reason || group.deletedAt !== entry.deletedAt
      || entry.reason === "single" || group.eventIds.has(entry.eventId))) throw new Error("Invalid deletion group");
    if (!group) operations.set(entry.operationId, { ...entry, eventIds: new Set() });
    operations.get(entry.operationId).eventIds.add(entry.eventId);
  }
  if (state.lastReplacement !== undefined && state.lastReplacement !== null) validateReplacementHistory(state);
  return state;
}

function currentWeekRecovery(state, now = Date.now()) {
  const entries = state.entries.filter(entry => entry.expiresAt > now);
  if (state.lastReplacement?.expiresAt <= now) return { ...state, entries, lastReplacement: null };
  return entries.length === state.entries.length ? state : { ...state, entries };
}

function checkWeekRecovery() {
  checkWeekJournal();
  if (!weekRecovery) throw new CalendarStorageError(t("Не удалось проверить или очистить корзину. Проверьте доступ к хранилищу и перезагрузите страницу."));
  if (restoreNeedsReload || weeklyStorageBlocked
    || localStorage.getItem(weeklyEventStorageKey) !== weeklyStorageSnapshot
    || localStorage.getItem(weekRecoveryKey) !== recoverySnapshot) throw weekConflictError();
}

// The recovery value goes first. The single write of the active array is the
// commit point. Never roll back over an unrelated value written by another tab.
function settleWeekJournal(raw) {
  const journal = JSON.parse(raw);
  if (journal?.version !== 1 || ![journal.before, journal.after, journal.oldRecovery, journal.newRecovery]
    .every(value => value === null || typeof value === "string")
    || journal.after === null || journal.newRecovery === null || journal.before === journal.after) throw weekConflictError();
  const active = localStorage.getItem(weeklyEventStorageKey);
  const stored = localStorage.getItem(weekRecoveryKey);
  if (localStorage.getItem(weekJournalKey) !== raw
    || (active !== journal.before && active !== journal.after)
    || (stored !== journal.oldRecovery && stored !== journal.newRecovery)) throw weekConflictError();

  const target = active === journal.after ? journal.newRecovery : journal.oldRecovery;
  parseWeekRecovery(target);
  const original = new Map([[weekJournalKey, raw], [weeklyEventStorageKey, active], [weekRecoveryKey, stored]]);
  writeStorageBatch(original, new Map([[weekRecoveryKey, target]]), []);
  localStorage.removeItem(weekJournalKey);
}

function commitWeekRecovery(state, events = weeklyEvents) {
  checkWeekRecovery();
  const next = JSON.stringify(state);
  if (events === weeklyEvents) {
    // Expiry and permanent deletion affect only this key.
    localStorage.setItem(weekRecoveryKey, next);
  } else {
    const after = JSON.stringify(events);
    const journal = JSON.stringify({ version: 1, before: weeklyStorageSnapshot, after,
      oldRecovery: recoverySnapshot, newRecovery: next });
    localStorage.setItem(weekJournalKey, journal);
    try {
      const expected = new Map([[weekJournalKey, journal], [weekRecoveryKey, recoverySnapshot],
        [weeklyEventStorageKey, weeklyStorageSnapshot]]);
      writeStorageBatch(expected, new Map([[weekRecoveryKey, next], [weeklyEventStorageKey, after]]), []);
      localStorage.removeItem(weekJournalKey);
    } catch (error) {
      try { settleWeekJournal(journal); }
      catch { checkWeekJournal(); throw weekConflictError(); }
      if (localStorage.getItem(weeklyEventStorageKey) !== after) throw error;
    }
    weeklyEvents = events;
    weeklyStorageSnapshot = after;
  }
  weekRecovery = state;
  recoverySnapshot = next;
}

function expireWeekTrash() {
  checkWeekRecovery();
  const current = currentWeekRecovery(weekRecovery);
  if (current !== weekRecovery) {
    commitWeekRecovery(current);
    if (activeDialog === trashDialog || pendingWeekReview?.dialog === trashDialog) {
      const selected = selectedWeekIds(trashList);
      renderTrash();
      for (const box of trashList.querySelectorAll(".week-entry input")) box.checked = selected.has(box.value);
      updateTrashCount();
    }
  }
  showEventStorageError(recoveryError);
  return current;
}

function weekWriteLock(work) {
  return navigator.locks ? navigator.locks.request(weekRecoveryKey, work) : work();
}

async function startWeekRecovery() {
  try {
    await weekWriteLock(() => {
      const pending = localStorage.getItem(weekJournalKey);
      if (pending !== null) settleWeekJournal(pending);
      recoverySnapshot = localStorage.getItem(weekRecoveryKey);
      weekRecovery = parseWeekRecovery(recoverySnapshot);
      expireWeekTrash();
    });
  } catch {
    showPersistentMessage(recoveryError, "Не удалось проверить или очистить корзину. Проверьте доступ к хранилищу и перезагрузите страницу.");
  }
}

// All deferred scripts, including the replacement validator, are ready here.
document.addEventListener("DOMContentLoaded", startWeekRecovery, { once: true });

async function runWeekAction(errorElement, action) {
  if (weekActionBusy || restoreNeedsReload) return;
  weekActionBusy = true;
  showEventStorageError(errorElement);
  try {
    await weekWriteLock(() => {
      expireWeekTrash();
      action();
    });
  } catch (error) {
    showEventStorageError(errorElement, error instanceof CalendarStorageError ? error.message
      : t("Не удалось сохранить изменения. Проверьте доступ и свободное место, затем повторите попытку."));
  } finally { weekActionBusy = false; }
}

function deletedWeekEntries(events, reason, operationId, deletedAt = Date.now()) {
  return events.map(event => ({
    id: crypto.randomUUID(), eventId: event.id, event, reason, operationId,
    deletedAt, expiresAt: deletedAt + weekRetention,
  }));
}

function moveWeekEventsToTrash(selected, reason) {
  const removed = new Set(selected);
  const next = weeklyEvents.filter(item => !removed.has(item));
  if (!removed.size || weeklyEvents.length - next.length !== removed.size) throw weekConflictError();
  const operationId = crypto.randomUUID();
  const entries = [...deletedWeekEntries(selected, reason, operationId), ...weekRecovery.entries];
  commitWeekRecovery({ ...weekRecovery, entries }, next);
  renderWeekEvents();
  return operationId;
}

const weekMore = document.querySelector("#week-more");
const weekActions = document.querySelector("#week-actions");
const actionsError = document.querySelector("#week-actions-error");
const actionsStatus = document.querySelector("#week-actions-status");
const undoPlan = document.querySelector("#undo-week-plan");
const weekReview = document.querySelector("#week-review");
const reviewError = document.querySelector("#week-review-error");
const reviewConfirm = document.querySelector("#week-review-confirm");
const trashDialog = document.querySelector("#week-trash");
const trashList = document.querySelector("#trash-list");
const trashError = document.querySelector("#trash-error");
const trashResult = document.querySelector("#trash-result");
const trashRestore = document.querySelector("#trash-restore");
const trashPurge = document.querySelector("#trash-purge");
const trashEmpty = document.querySelector("#trash-empty");
let pendingWeekReview = null;

for (const dialog of document.querySelectorAll(".week-panel")) {
  const close = dialog.querySelector(".settings-close");
  close.append(weekDeleteDialog.querySelector(".settings-close svg").cloneNode(true));
  dialog.parentElement.addEventListener("click", event => {
    if (event.target === dialog.parentElement || event.target.closest("[data-close-dialog]")) dismissDialog();
  });
}

weekMore.addEventListener("click", () => {
  showEventStorageError(actionsError);
  showEventStorageError(actionsStatus);
  undoPlan.hidden = !(weekRecovery?.lastReplacement?.expiresAt > Date.now());
  openDialog(weekActions, weekMore, weekActions.querySelector("button.day-secondary"));
});

function reviewWeekAction(title, text, label, opener, confirm, events = []) {
  pendingWeekReview = { dialog: activeDialog, opener, confirm };
  document.querySelector("#week-review-title").textContent = title;
  const body = document.querySelector("#week-review-text");
  body.textContent = text;
  const list = document.querySelector("#week-review-events");
  list.replaceChildren(...events.map(event => weekListRow(event, null, weekOriginLabel(event))));
  list.hidden = !events.length;
  showEventStorageError(reviewError);
  reviewConfirm.textContent = label;
  reviewConfirm.hidden = !confirm;
  openDialog(weekReview, null, document.querySelector("#week-review-cancel"));
  body.scrollTop = 0;
  list.scrollTop = 0;
}

function returnFromWeekReview() {
  const { dialog, opener } = pendingWeekReview;
  pendingWeekReview = null;
  openDialog(dialog, null, opener.isConnected && !opener.disabled ? opener : dialog.querySelector(".settings-close"));
}

reviewConfirm.addEventListener("click", () => {
  if (activeDialog !== weekReview || !pendingWeekReview?.confirm) return;
  runWeekAction(reviewError, pendingWeekReview.confirm);
});

function weekEventLine(event) {
  return `${formatDate(event.date)} · ${formatWeekTime(event.start)}–${formatWeekTime(event.end)} · ${event.title}`;
}

function compareWeekDates(a, b) {
  return a.date.localeCompare(b.date) || a.start - b.start || a.end - b.end;
}

function weekListRow(event, id, note) {
  const row = document.createElement(id === null ? "li" : "label");
  row.className = "week-entry";
  if (id !== null) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = id;
    row.append(input);
  }
  const colour = document.createElement("span");
  colour.className = "weekly-category-swatch";
  colour.style.backgroundColor = event.colour;
  const copy = document.createElement("span");
  const title = document.createElement("strong");
  title.textContent = event.title;
  const detail = document.createElement("small");
  const name = weeklyColours.find(([hex]) => hex === event.colour.toLowerCase())?.[1];
  detail.textContent = [formatDate(event.date), `${formatWeekTime(event.start)}–${formatWeekTime(event.end)}`,
    weekCategoryLabel(event.category), name ? t(name) : event.colour, note].filter(Boolean).join(" · ");
  copy.append(title, detail);
  row.append(colour, copy);
  return row;
}

function selectedWeekIds(list) {
  return new Set([...list.querySelectorAll(".week-entry input:checked")].map(input => input.value));
}

function selectWeekRows(list, checked) {
  for (const input of list.querySelectorAll(".week-entry input")) input.checked = checked;
}

function updateTrashCount() {
  const total = trashList.querySelectorAll(".week-entry").length;
  const count = selectedWeekIds(trashList).size;
  document.querySelector("#trash-count").textContent = t`Выбрано: ${count} из ${total}`;
  trashRestore.disabled = trashPurge.disabled = !count;
  trashEmpty.disabled = document.querySelector("#trash-all").disabled = !total;
  document.querySelector("#trash-none").disabled = !count;
  for (const group of trashList.children) {
    const selector = group.querySelector("[data-operation]");
    if (!selector) continue;
    const size = group.querySelectorAll(".week-entry").length;
    const selected = group.querySelectorAll(".week-entry input:checked").length;
    selector.checked = selected === size;
    selector.indeterminate = selected > 0 && selected < size;
  }
}

function renderTrash(operationId) {
  const groups = new Map();
  const fragment = document.createDocumentFragment();
  const deleted = [...weekRecovery.entries].sort((a, b) => b.deletedAt - a.deletedAt);
  const reasons = { single: "Одиночное удаление", bulk: "Массовое удаление", replacement: "Замена плана" };
  const time = new Intl.DateTimeFormat(interfaceLanguage, { dateStyle: "short", timeStyle: "medium" });
  const now = Date.now();
  for (const entry of deleted) {
    if (!groups.has(entry.operationId)) groups.set(entry.operationId, []);
    groups.get(entry.operationId).push(entry);
  }
  for (const [id, entries] of groups) {
    const group = document.createElement("section");
    group.className = "week-group";
    const header = document.createElement("header");
    header.className = "week-row";
    const first = entries[0];
    const label = document.createElement("strong");
    const days = Math.ceil((first.expiresAt - now) / 86400000);
    label.textContent = `${t(reasons[first.reason])} · ${time.format(first.deletedAt)} · ${t`Осталось суток: ${days}`}`;
    header.append(label);
    if (entries.length > 1) {
      const select = document.createElement("label");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.dataset.operation = id;
      select.append(check, " ", t`Вся операция (${entries.length})`);
      header.append(select);
    }
    const restore = document.createElement("button");
    restore.type = "button";
    restore.className = "day-secondary";
    restore.textContent = entries.length === 1 ? t("Восстановить") : t("Восстановить группу");
    restore.addEventListener("click", () => reviewTrash(entries, restore));
    header.append(restore);
    group.append(header);
    for (const item of entries) group.append(weekListRow(item.event, item.id));
    if (id === operationId) selectWeekRows(group, true);
    fragment.append(group);
  }
  trashList.replaceChildren(fragment);
  if (!deleted.length) trashList.textContent = t("Корзина пуста.");
  updateTrashCount();
}

function openWeekTrash(operationId) {
  showEventStorageError(trashResult);
  showEventStorageError(trashError);
  trashList.replaceChildren();
  updateTrashCount();
  openDialog(trashDialog, null, trashDialog.querySelector(".settings-close"));
  try {
    expireWeekTrash();
    renderTrash(operationId);
    trashList.scrollTop = 0;
  } catch (error) { showEventStorageError(trashError, storageErrorMessage(error)); }
}

document.querySelector("#open-week-trash").addEventListener("click", () => openWeekTrash());
trashList.addEventListener("change", event => {
  if (event.target.hasAttribute("data-operation")) selectWeekRows(event.target.closest(".week-group"), event.target.checked);
  updateTrashCount();
});
for (const [id, checked] of [["trash-all", true], ["trash-none", false]]) {
  document.getElementById(id).addEventListener("click", () => {
    selectWeekRows(trashList, checked);
    updateTrashCount();
  });
}

function weekSourceId(event) {
  return validWeekId(event.sourceId) ? event.sourceId : null;
}

function validateWeekSources(events) {
  const sources = events.map(weekSourceId).filter(Boolean);
  if (new Set(sources).size !== sources.length) throw new CalendarStorageError(t("План содержит повторяющиеся идентификаторы источника."));
}

function validateWeekBackup(events) {
  validateWeekSources(events);
  const overlaps = scheduleOverlaps(events);
  if (overlaps.length) throw new CalendarStorageError(overlaps[0]);
}

function weekRestoreConflict(event, schedule) {
  if (schedule.some(other => other.id === event.id)) return t("Этот ID события уже используется.");
  const source = weekSourceId(event);
  if (source && schedule.some(other => weekSourceId(other) === source)) return t("Событие с таким sourceId уже в расписании.");
  const overlap = schedule.find(other => weekEventsOverlap(event, other));
  return overlap ? weekOverlapMessage(event, overlap) : "";
}

function restoredCategory(event) {
  return event.category && !categoryOptions().some(([id]) => id === event.category)
    ? { ...event, category: "uncategorized" } : event;
}

function reviewTrash(entries, opener, permanent = false) {
  try {
    expireWeekTrash();
    if (!permanent) checkWeeklyCategories();
    if (!entries.length || entries.some(entry => !weekRecovery.entries.includes(entry))) {
      throw new CalendarStorageError(t("Срок хранения истёк. Проверьте оставшиеся записи."));
    }
    const conflicts = [];
    const accepted = [];
    const next = [...weeklyEvents];
    for (const entry of entries) {
      if (!permanent) {
        const conflict = weekRestoreConflict(entry.event, next);
        if (conflict) {
          conflicts.push(`${weekEventLine(entry.event)} — ${conflict}`);
          continue;
        }
        next.push(restoredCategory(entry.event));
      }
      accepted.push(entry);
    }
    const title = permanent ? t("Удалить навсегда?") : t("Восстановить события?");
    const label = permanent ? t`Удалить навсегда (${accepted.length})` : t`Восстановить (${accepted.length})`;
    const cancelsUndo = accepted.some(entry => entry.operationId === weekRecovery.lastReplacement?.id);
    let details = permanent ? t`Будет удалено навсегда: ${accepted.length}. Это действие нельзя отменить.`
      : [t`Можно восстановить: ${accepted.length}. Конфликтов: ${conflicts.length}.`, ...conflicts,
        ...accepted.map(item => weekEventLine(item.event))].join("\n");
    if (cancelsUndo) details += t("\nЭти записи нужны для отмены замены плана. После подтверждения отмена станет недоступна.");
    reviewWeekAction(title, details, label, opener, !accepted.length ? null : () => {
      if (!permanent) checkWeeklyCategories();
      if (accepted.some(entry => !weekRecovery.entries.includes(entry))) {
        throw new CalendarStorageError(t("Срок хранения истёк. Проверьте оставшиеся записи."));
      }
      const removed = new Set(accepted);
      const remaining = weekRecovery.entries.filter(entry => !removed.has(entry));
      const state = { ...weekRecovery, entries: remaining };
      if (cancelsUndo) state.lastReplacement = null;
      commitWeekRecovery(state, permanent ? weeklyEvents : next);
      if (!permanent) renderWeekEvents();
      pendingWeekReview = null;
      renderTrash();
      showEventStorageError(trashResult, permanent ? t`Удалено навсегда: ${accepted.length}.` : t`Восстановлено: ${accepted.length}.`);
      openDialog(trashDialog, null, trashDialog.querySelector(".settings-close"));
    }, permanent ? accepted.map(entry => entry.event) : []);
  } catch (error) { showEventStorageError(trashError, storageErrorMessage(error)); }
}

function selectedTrashEntries() {
  const ids = selectedWeekIds(trashList);
  return weekRecovery.entries.filter(entry => ids.has(entry.id));
}

trashRestore.addEventListener("click", () => reviewTrash(selectedTrashEntries(), trashRestore));
trashPurge.addEventListener("click", () => reviewTrash(selectedTrashEntries(), trashPurge, true));
trashEmpty.addEventListener("click", () => reviewTrash(weekRecovery.entries, trashEmpty, true));
