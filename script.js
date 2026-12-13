let today = new Date();
today.setHours(0, 0, 0, 0);
const currentYear = today.getFullYear();
let displayedYear = currentYear;
const minimumYear = 1;
const maximumYear = 9999;
const weekDays = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];
const events = {};
const calendarPalette = [
  { value: "yellow", label: "Солнечный" },
  { value: "amber", label: "Янтарный" },
  { value: "peach", label: "Персиковый" },
  { value: "coral", label: "Коралловый" },
  { value: "pink", label: "Розовый" },
  { value: "rose", label: "Пудровый" },
  { value: "violet", label: "Фиолетовый" },
  { value: "indigo", label: "Индиго" },
  { value: "blue", label: "Голубой" },
  { value: "sky", label: "Небесный" },
  { value: "mint", label: "Мятный" },
  { value: "teal", label: "Бирюзовый" },
  { value: "green", label: "Зелёный" },
  { value: "lime", label: "Лаймовый" },
  { value: "sand", label: "Песочный" },
  { value: "slate", label: "Серый" },
];
const colourNames = {
  study: "Синий",
  work: "Зелёный",
  project: "Жёлтый",
  personal: "Розовый",
  finance: "Бирюзовый",
};
const monthNamesGenitive = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];
const calendar = document.querySelector(".year-columns");
const calendarScroll = document.querySelector(".calendar-scroll");
const dayMarkStorageKey = "my-calendar-year-day-marks-v2";
const dayMarkError = document.querySelector("#day-mark-error");
const dayMarkPalette = document.querySelector("#day-mark-palette");
const dayEraseDialog = document.querySelector("#day-mark-erase-dialog");
const dayEraseActions = document.querySelector("#day-mark-erase-actions");
const dayEraseHelp = document.querySelector("#day-mark-erase-help");
const dayEraseError = document.querySelector("#day-mark-erase-error");
const dayEraseConfirm = document.querySelector("#confirm-day-erase");
const dayEraseCancel = document.querySelector("#cancel-day-erase");
let pendingDayErase = null;
const calendarToolButtons = [...document.querySelectorAll("[data-calendar-tool]")];
let dayMarks = {};
let dayMarkStorageSnapshot = null;
let dayMarkStorageBlocked = false;
let activeCalendarTool = null;
let activeCalendarToolColour = "yellow";
let ringLayoutFrame = null;
const dayMarkColours = {
  yellow: { fill: "#ffe39a", ring: "#bd8400" }, amber: { fill: "#ffd08a", ring: "#be7100" },
  peach: { fill: "#ffd5bb", ring: "#bb6841" }, coral: { fill: "#ffb9a8", ring: "#c85239" },
  pink: { fill: "#ffcac9", ring: "#c54f63" }, rose: { fill: "#f5c6d4", ring: "#aa526d" },
  violet: { fill: "#e3d2fa", ring: "#7653bd" }, indigo: { fill: "#c9cdf9", ring: "#4e59ba" },
  blue: { fill: "#cfe0fb", ring: "#3f73bc" }, sky: { fill: "#c9e7f7", ring: "#4286a8" },
  mint: { fill: "#c8f0ee", ring: "#328e88" }, teal: { fill: "#bfe8df", ring: "#218276" },
  green: { fill: "#cdf0ad", ring: "#5b9432" }, lime: { fill: "#d9ed9a", ring: "#799923" },
  sand: { fill: "#eadcbf", ring: "#9b7651" }, slate: { fill: "#d9dfe7", ring: "#667386" },
};
const ringShapes = [
  { x: -8, y: -7, main: "M7 11 C15 1 37 1 45 12 C50 22 40 38 28 42 C14 45 2 35 3 22 C2 18 4 13 7 11 Z", echo: "M11 10 C20 5 35 5 42 12 C44 14 45 17 46 20" },
  { x: -7, y: -6, main: "M6 12 C13 2 36 1 44 10 C49 19 42 36 29 41 C16 45 3 37 3 24 C2 19 3 15 6 12 Z", echo: "M9 11 C18 6 34 5 41 11 C44 14 46 17 46 21" },
  { x: -9, y: -7, main: "M8 10 C19 2 39 3 46 13 C49 24 39 39 25 42 C12 43 2 33 4 20 C3 16 5 12 8 10 Z", echo: "M12 10 C22 6 37 6 43 13 C45 16 46 19 46 22" },
  { x: -7, y: -6, main: "M5 13 C13 3 35 1 44 11 C48 22 40 37 27 41 C13 44 3 35 3 23 C2 19 3 16 5 13 Z", echo: "M10 12 C18 7 34 6 41 12 C44 15 45 18 46 21" },
];
const yearNavigationButtons = [...document.querySelectorAll("[data-year-nav]")];
const todayButton = document.querySelector("[data-go-today]");
const dayHelper = todayButton.closest(".day-helper");
const helperTools = document.querySelector("#day-helper-tools");
const helperSwatch = dayHelper.querySelector(".day-helper-swatch");
let todayFocusTimer = null;
const app = document.querySelector(".app");
const creationDialog = document.querySelector("#yearly-event-dialog");
const cardDialog = document.querySelector("#event-card-dialog");
const listDialog = document.querySelector("#day-events-dialog");
const dayEventList = document.querySelector("#day-event-list");
const createFromList = document.querySelector("#create-event-from-list");
const eventForm = document.querySelector("#yearly-event-form");
const nameInput = document.querySelector("#yearly-event-name");
const eventDateInput = document.querySelector("#yearly-event-date-input");
const placedThoughtText = document.querySelector("#yearly-placed-thought-text");
const editButton = document.querySelector("#edit-event");
const deleteButton = document.querySelector("#delete-event");
const cardActions = document.querySelector("#event-card-actions");
const deleteNotice = document.querySelector("#event-delete-notice");
const deleteConfirm = document.querySelector("#event-delete-confirm");
const cancelDeleteButton = document.querySelector("#cancel-event-delete");
const filtersDialog = document.querySelector("#year-filters");
const filtersButton = document.querySelector("#open-year-filters");
const filterList = document.querySelector("#year-filter-list");
const filterSummary = document.querySelector("#filter-summary");
const resetFiltersButton = document.querySelector("#reset-year-filters");
const selectedEventFilters = new Set();
const thoughtStorageKey = "my-calendar-year-thoughts-v3";
const placementStorageKey = "my-calendar-year-thought-placements-v2";
let thoughtPlacements = [];
let placementStorageSnapshot = null;
let placementStorageBlocked = false;
const placedEvents = new WeakMap();
const thoughtColours = ["", ...calendarPalette.map(({ value }) => value)];
const templateStorageKey = "my-calendar-year-templates-v2";
const templateColourNames = Object.fromEntries(calendarPalette.map(({ value, label }) => [toEventColour(value), label]));
templateColourNames["thought-"] = "Без цвета";
const eventColourPalette = document.querySelector("#event-colour-palette");
const thoughtColourPalette = document.querySelector("#thought-colour-palette");
const legacyEventColour = document.querySelector("#event-legacy-colour");
const templateSelect = document.querySelector("#yearly-event-template");
const templateField = document.querySelector("#yearly-event-template-field");
const templateHelp = document.querySelector("#yearly-event-template-help");
const templateNotice = document.querySelector("#event-template-notice");
let savedTemplates = [];
const templatesButton = document.querySelector("#open-templates");
const templatesDialog = document.querySelector("#templates-dialog");
const templateList = document.querySelector("#template-list");
const templatesError = document.querySelector("#templates-error");
const templatesNotice = document.querySelector("#templates-notice");
const createTemplateButton = document.querySelector("#create-template");
const templateDialog = document.querySelector("#template-card-dialog");
const templateForm = document.querySelector("#template-form");
const templateName = document.querySelector("#template-name");
const templateDescription = document.querySelector("#template-description");
const templatePalette = document.querySelector("#template-colour-palette");
const templateSaveError = document.querySelector("#template-save-error");
const templateDeleteButton = document.querySelector("#delete-template");
const templateDeleteDialog = document.querySelector("#template-delete-dialog");
const templateDeleteError = document.querySelector("#template-delete-error");
let templateLibrary = [];
let templateEditorSnapshot = null;
let activeTemplateId = null;
let pendingTemplateId = null;
const templateFutureDialog = document.querySelector("#template-future-dialog");
const templateFutureHelp = document.querySelector("#template-future-help");
const templateFutureError = document.querySelector("#template-future-error");
const templateFutureList = document.querySelector("#template-future-list");
const templateFutureApply = document.querySelector("#apply-template-future");
let pendingTemplateUpdate = null;
const templateUseButton = document.querySelector("#use-template");
const calendarPlacementToast = document.querySelector("#calendar-copy-toast");
const calendarPlacementMessage = document.querySelector("#calendar-copy-message");
const calendarPlacementError = document.querySelector("#calendar-copy-error");
const calendarPlacementConfirm = document.querySelector("#confirm-template-placement");
let calendarPlacement = null;
const thoughtDialog = document.querySelector("#thought-dialog");
const thoughtForm = document.querySelector("#thought-form");
const thoughtText = document.querySelector("#thought-text");
const thoughtAddButton = document.querySelector("#add-thought");
const thoughtScroll = document.querySelector("#thought-scroll");
const thoughtTrack = document.querySelector("#thought-track");
const thoughtLoadError = document.querySelector("#thought-load-error");
const thoughtSaveError = document.querySelector("#thought-save-error");
const thoughtOrderError = document.querySelector("#thought-order-error");
const thoughtUndoToast = document.querySelector("#thought-undo-toast");
const thoughtUndoMessage = document.querySelector("#thought-undo-message");
const returnThoughtButton = document.querySelector("#return-thought");
const thoughtReturnError = document.querySelector("#event-return-error");
let undoThoughtPlacementId = null;
let undoThoughtTimer = null;
let draggedThoughtId = null;
let suppressThoughtClick = false;
const thoughtDeleteButton = document.querySelector("#delete-thought");
const thoughtDeleteDialog = document.querySelector("#thought-delete-dialog");
const thoughtDeleteError = document.querySelector("#thought-delete-error");
let activeThoughtId = null;
let thoughts = [];
let thoughtStorageSnapshot = null;
let thoughtStorageBlocked = false;
let pendingThought = null;
let activeDialog = null;
let dialogOpener = null;
const eventPreview = document.querySelector("#event-preview");
const eventPreviewContent = document.querySelector("#event-preview-content");
let previewSource = null;
let dismissedPreviewSource = null;
let previewCloseTimer = null;
let dialogOpenerDate = null;
let creationDate = null;
let listDate = null;
let dayListScrollTop = 0;
let selectedEvent = null;
let editingEvent = null;
let pendingDeletion = null;
let historyRecords = [];
const historyTimeline = document.querySelector("#history-timeline");
const historyScroll = document.querySelector("#history-scroll");
const historyDeleteDialog = document.querySelector("#history-delete-dialog");
let historyEntryToDelete = null;
const historyStorageKey = "my-calendar-year-history-v2";
const legacyHistoryStorageKey = "my-calendar-year-history-v1";
const historyLoadError = document.querySelector("#history-load-error");
const historyDeleteError = document.querySelector("#history-delete-error");
let historyStorageSnapshot = null;
let legacyHistorySnapshot = null;
let historyUsesLegacy = false;
let historyStorageBlocked = false;
const historyDetailDialog = document.querySelector("#history-detail-dialog");
const editHistoryButton = document.querySelector("#edit-history-entry");
let viewedHistoryEntry = null;
const settingsStorageKey = "my-calendar-settings-v1";
const yearScales = ["compact", "standard", "large"];
const settingsDialog = document.querySelector("#year-settings");
const settingsButton = document.querySelector("#open-year-settings");
const scaleButtons = [...settingsDialog.querySelectorAll("[data-year-scale]")];
const settingsError = document.querySelector("#year-settings-error");
let yearScale = "standard";
let yearScaleDraft = yearScale;
let yearSettingsSnapshot;
const yearLanguage = document.querySelector("#year-language");
const weekLanguage = document.querySelector("#week-language");
const eventStorageKey = "my-calendar-year-events-v2";
const storedEventRecords = new WeakMap();
const eventLoadError = document.querySelector("#event-load-error");
const eventSaveError = document.querySelector("#event-save-error");
const eventDeleteError = document.querySelector("#event-delete-error");
let eventStorageSnapshot = null;
let eventStorageBlocked = false;
const backupFile = document.querySelector("#backup-file");
const importButton = document.querySelector("#import-calendar");
const restoreDialog = document.querySelector("#backup-restore-dialog");
const restoreConfirm = document.querySelector("#confirm-backup-restore");
const restoreError = document.querySelector("#backup-restore-error");
let backupReadToken = 0;
let pendingRestore = null;
let restoreNeedsReload = false;

function parseDayMarks(raw) {
  const stored = raw === null ? {} : JSON.parse(raw);
  if (!stored || typeof stored !== "object" || Array.isArray(stored)
    || !Object.entries(stored).every(([date, mark]) => isCalendarDate(date)
      && mark && typeof mark === "object" && !Array.isArray(mark)
      && ["fill", "ring"].every((part) => !Object.hasOwn(mark, part) || mark[part] === ""
        || calendarPalette.some(({ value }) => value === mark[part])))) throw new Error("Invalid day marks");
  return stored;
}

function loadDayMarks() {
  try {
    dayMarkStorageSnapshot = localStorage.getItem(dayMarkStorageKey);
    dayMarks = parseDayMarks(dayMarkStorageSnapshot);
  } catch {
    dayMarkStorageBlocked = true;
    showPersistentMessage(dayMarkError, "Не удалось загрузить отметки дней: данные повреждены или хранилище недоступно. Запись отметок заблокирована, исходные данные не изменены. После восстановления перезагрузите страницу.");
  }
}

function setCalendarTool(tool) {
  hideEventPreview();
  if (tool) stopCalendarPlacement(false);
  activeCalendarTool = activeCalendarTool === tool ? null : tool;
  calendarToolButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.calendarTool === activeCalendarTool)));
  calendar.classList.toggle("day-tool-active", Boolean(activeCalendarTool));
  updateHelperIndicator();
}

function setCalendarToolColour(colour) {
  activeCalendarToolColour = colour;
  updateColourPalette(dayMarkPalette, colour);
  updateHelperIndicator();
}

function updateHelperIndicator() {
  const { fill, ring } = dayMarkColours[activeCalendarToolColour];
  dayHelper.style.setProperty("--mark-fill", fill);
  dayHelper.style.setProperty("--mark-ring", ring);
  dayHelper.dataset.tool = activeCalendarTool || "";
  const tool = calendarToolButtons.find(button => button.dataset.calendarTool === activeCalendarTool);
  const badge = dayHelper.querySelector(".day-helper-badge");
  badge.replaceChildren();
  if (tool && activeCalendarTool !== "ring") badge.append(tool.querySelector("svg").cloneNode(true));
  const colour = dayMarkPalette.querySelector('[aria-pressed="true"]')?.getAttribute("aria-label");
  document.querySelector("#day-helper-state").textContent = tool
    ? [tool.getAttribute("aria-label"), activeCalendarTool !== "erase" && colour].filter(Boolean).join(", ") : "";
  helperSwatch.setAttribute("aria-label", [t("Цвет отметки дня"), colour].filter(Boolean).join(", "));
}

function applyDayMark(cell) {
  const mark = dayMarks[cell.dataset.date] || {};
  cell.classList.toggle("day-has-fill", Boolean(mark.fill));
  cell.classList.toggle("day-has-ring", Boolean(mark.ring));
  cell.style.setProperty("--day-fill-colour", mark.fill ? dayMarkColours[mark.fill].fill : "");
}

function saveDayMark(cell) {
  if (restoreNeedsReload) return false;
  if (dayMarkStorageBlocked) return;
  const date = cell.dataset.date;
  if (!isCalendarDate(date) || Number(date.slice(0, 4)) !== displayedYear) return;
  try {
    if (localStorage.getItem(dayMarkStorageKey) !== dayMarkStorageSnapshot) {
      showPersistentMessage(dayMarkError, "Отметки изменились в другой вкладке. Запись остановлена: перезагрузите страницу, чтобы не затереть изменения.");
      return;
    }
    if (dayMarks[date]?.[activeCalendarTool] === activeCalendarToolColour) return;
    const next = { ...dayMarks, [date]: { ...dayMarks[date], [activeCalendarTool]: activeCalendarToolColour } };
    const serialized = JSON.stringify(next);
    localStorage.setItem(dayMarkStorageKey, serialized);
    dayMarkStorageSnapshot = serialized;
    dayMarks = next;
  } catch {
    showPersistentMessage(dayMarkError, "Не удалось сохранить отметку дня. Отметки не изменены. Проверьте доступ к хранилищу и повторите попытку.");
    return;
  }
  showEventStorageError(dayMarkError);
  applyDayMark(cell);
  scheduleDayRings();
}

function openDayErase(cell) {
  const key = cell.dataset.date;
  if (!isCalendarDate(key)) return;
  const mark = dayMarks[key] || {};
  const count = events[key]?.length || 0;
  const choices = [
    mark.fill && ["fill", t("Только заливку")],
    mark.ring && ["ring", t("Только обводку")],
    count && ["events", count === 1 ? t("Событие") : t("Все события дня")],
  ].filter(Boolean);
  pendingDayErase = { key, part: null, completed: [] };
  document.querySelector("#day-mark-erase-title").textContent = t("Что удалить?");
  document.querySelector("#day-mark-erase-date").textContent = formatDate(key);
  dayEraseHelp.textContent = t`В этой ячейке: ${[mark.fill && t("заливка"), mark.ring && t("обводка"), count && t`записей: ${count}`].filter(Boolean).join(", ") || t("нет доступных слоёв")}.`;
  dayEraseActions.replaceChildren();
  if (choices.length > 1) choices.push(["all", t("Удалить всё")]);
  for (const [part, label] of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = part === "all" ? "day-primary" : "day-secondary";
    button.dataset.eraseDayMark = part;
    button.textContent = label;
    dayEraseActions.append(button);
  }
  dayEraseActions.hidden = false;
  dayEraseConfirm.hidden = true;
  dayEraseConfirm.textContent = t("Удалить");
  showEventStorageError(dayEraseError);
  openDialog(dayEraseDialog, cell.querySelector("button[data-date]"), dayEraseCancel);
}

function chooseDayErase(part) {
  if (!pendingDayErase || pendingDayErase.part) return;
  pendingDayErase.part = part;
  dayEraseActions.hidden = true;
  dayEraseConfirm.hidden = false;
  const { key } = pendingDayErase;
  const count = events[key]?.length || 0;
  const mark = dayMarks[key] || {};
  const layers = [
    (part === "fill" || part === "all") && mark.fill && t("заливка"),
    (part === "ring" || part === "all") && mark.ring && t("обводка"),
    (part === "events" || part === "all") && count && t`события и размещённые мысли — записей: ${count}`,
  ].filter(Boolean);
  dayEraseHelp.textContent = t`Будут удалены: ${layers.join(", ")}. Размещённые мысли не возвращаются в ленту.`;
  if ((part === "events" || part === "all") && count) {
    document.querySelector("#day-mark-erase-title").textContent = t("Подтвердите удаление");
    dayEraseCancel.focus({ preventScroll: true });
  } else executeDayErase();
}

function checkDayEraseStorage(part) {
  const stores = [];
  if (part !== "events") stores.push([dayMarkStorageKey, dayMarkStorageSnapshot, dayMarkStorageBlocked]);
  if (part === "events" || part === "all") {
    stores.push([eventStorageKey, eventStorageSnapshot, eventStorageBlocked],
      [placementStorageKey, placementStorageSnapshot, placementStorageBlocked],
      [thoughtStorageKey, thoughtStorageSnapshot, thoughtStorageBlocked]);
  }
  for (const [key, snapshot, blocked] of stores) {
    if (blocked) throw new CalendarStorageError(t("Хранилище повреждено или недоступно. Восстановите данные и перезагрузите страницу."));
    if (localStorage.getItem(key) !== snapshot) throw new CalendarStorageError(t("Данные изменились в другой вкладке. Перезагрузите страницу перед повторной попыткой."));
  }
}

function executeDayErase() {
  if (restoreNeedsReload) return false;
  if (activeDialog !== dayEraseDialog || !pendingDayErase?.part) return;
  const operation = pendingDayErase;
  const { key, part, completed } = operation;
  const removedFiles = (part === "events" || part === "all") && events[key]?.some(item => item.yearAttachments?.length);
  let step = t("проверка хранилищ");
  // Each successful write is committed to memory independently. Never roll back
  // over another tab. A retry derives only the remaining work from this state.
  const write = (label, storageKey, value, commit) => {
    step = label;
    checkDayEraseStorage(part);
    const raw = JSON.stringify(value);
    localStorage.setItem(storageKey, raw);
    commit(raw);
    completed.push(label);
  };
  try {
    checkDayEraseStorage(part);
    if (part === "events" || part === "all") {
      const removed = thoughtPlacements.filter((item) => item.date === key);
      const ids = new Set(removed.map((item) => item.id));
      const thoughtIds = new Set(removed.map((item) => item.thoughtId));
      const inbox = parseThoughts(thoughtStorageSnapshot);
      const remainingInbox = inbox.filter((item) => !thoughtIds.has(item.id));
      // Remove only these placements' recovery copies BEFORE deleting placements.
      // If the next write fails, the placement remains authoritative after reload.
      if (remainingInbox.length !== inbox.length) {
        write(t("удаление резервных копий выбранных мыслей"), thoughtStorageKey, remainingInbox, (raw) => {
          thoughtStorageSnapshot = raw;
          thoughts = undatedThoughts(remainingInbox);
        });
      }
      if (removed.length) {
        write(t`удаление размещённых мыслей: ${removed.length}`, placementStorageKey,
          thoughtPlacements.filter((item) => !ids.has(item.id)), (raw) => {
            placementStorageSnapshot = raw;
            thoughtPlacements = thoughtPlacements.filter((item) => !ids.has(item.id));
            events[key] = (events[key] || []).filter((event) => !ids.has(placedEvents.get(event)));
            if (ids.has(undoThoughtPlacementId)) hideThoughtUndo();
          });
      }
      const normalCount = (events[key] || []).filter((event) => !placedEvents.has(event)).length;
      if (normalCount) {
        const next = JSON.parse(eventStorageSnapshot);
        delete next[key];
        write(t`удаление обычных событий: ${normalCount}`, eventStorageKey, next, (raw) => {
          eventStorageSnapshot = raw;
          events[key] = (events[key] || []).filter((event) => placedEvents.has(event));
        });
      }
    }
    const mark = dayMarks[key] || {};
    const parts = ["fill", "ring"].filter((layer) => (part === layer || part === "all") && mark[layer]);
    if (parts.length) {
      const nextMark = { ...mark };
      parts.forEach((layer) => { nextMark[layer] = ""; });
      write(t`удаление отметок: ${parts.map((layer) => layer === "fill" ? t("заливка") : t("обводка")).join(", ")}`,
        dayMarkStorageKey, { ...dayMarks, [key]: nextMark }, (raw) => {
          dayMarkStorageSnapshot = raw;
          dayMarks = { ...dayMarks, [key]: nextMark };
        });
    }
  } catch (error) {
    showEventStorageError(dayEraseError, t`${completed.length ? t`Выполнено: ${completed.join("; ")}.` : t("Ничего не удалено.")} Не выполнено: ${step}; оставшаяся часть операции остановлена. ${storageErrorMessage(error)} После устранения проблемы нажмите «Повторить оставшееся». Выполненные шаги при закрытии окна не отменяются.`);
    dayEraseConfirm.textContent = t("Повторить оставшееся");
    dayEraseCancel.focus({ preventScroll: true });
    return;
  } finally {
    if (removedFiles) yearFiles.cleanUnused();
    if (events[key]?.length === 0) delete events[key];
    refreshDate(key);
    applyDayMark(calendar.querySelector(`.calendar-cell[data-date="${key}"]`));
    scheduleDayRings();
  }
  pendingDayErase = null;
  closeDialog();
}

function scheduleDayRings() {
  window.cancelAnimationFrame(ringLayoutFrame);
  ringLayoutFrame = window.requestAnimationFrame(renderDayRings);
}

function renderDayRings() {
  ringLayoutFrame = null;
  calendar.querySelector(".day-ring-layer")?.remove();
  const layer = document.createElement("div");
  layer.className = "day-ring-layer";
  layer.setAttribute("aria-hidden", "true");
  calendar.append(layer);
  const origin = layer.getBoundingClientRect();
  for (const cell of calendar.querySelectorAll(".day-has-ring[data-date]")) {
    const shape = ringShapes[Number(cell.dataset.date.slice(-2)) % ringShapes.length];
    const rect = cell.getBoundingClientRect();
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("day-ring");
    svg.dataset.date = cell.dataset.date;
    svg.setAttribute("viewBox", "0 0 50 44");
    svg.style.left = `${rect.left - origin.left + shape.x}px`;
    svg.style.top = `${rect.top - origin.top + shape.y}px`;
    svg.style.setProperty("--day-ring-colour", dayMarkColours[dayMarks[cell.dataset.date].ring].ring);
    for (const part of ["main", "echo"]) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.classList.add(`${part}-stroke`);
      path.setAttribute("d", shape[part]);
      svg.append(path);
    }
    layer.append(svg);
  }
}

class CalendarStorageError extends Error {}

function storageErrorMessage(error) {
  return error instanceof CalendarStorageError ? error.message
    : t("Проверьте данные, доступ к хранилищу и свободное место.");
}

function showPersistentMessage(element, key) {
  showEventStorageError(element, t(key));
  element.dataset.messageKey = key;
}

function showEventStorageError(element, message = "") {
  delete element.dataset.messageKey;
  element.textContent = message;
  element.hidden = !message;
}

function isCalendarDate(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function parseYearEvents(raw) {
  if (raw === null) return {};
  const stored = JSON.parse(raw);
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) throw new Error("Invalid events data");
  return Object.fromEntries(Object.entries(stored).map(([date, records]) => {
    if (!isCalendarDate(date) || !Array.isArray(records)) throw new Error("Invalid event date or collection");
    return [date, records.map((record) => {
      if (!Array.isArray(record) || record.length < 2
        || typeof record[0] !== "string" || !record[0].trim()
        || typeof record[1] !== "string" || !Object.hasOwn({ ...colourNames, ...templateColourNames }, record[1])
        || (record.length > 2 && typeof record[2] !== "string")
        || record[3] === "thought") throw new Error("Unsupported event record");
      const event = { title: record[0], colour: record[1], description: record[2] ?? "" };
      const refs = yearFiles.tupleRefs(record);
      if (refs !== undefined) event.yearAttachments = yearFiles.validate(refs);
      // Keep the original tuple, including opaque metadata beyond the visible fields.
      storedEventRecords.set(event, record);
      return event;
    })];
  }));
}

function yearlyTuple(event) {
  const record = [...(storedEventRecords.get(event) || ["", "", ""])];
  record[0] = event.title;
  record[1] = event.colour;
  if (record.length > 2 || event.description !== "" || event.yearAttachments) record[2] = event.description;
  return yearFiles.withRefs(record, event.yearAttachments);
}

function serializeYearEvents(state) {
  return JSON.stringify(Object.fromEntries(Object.entries(state).map(([date, dayEvents]) => [date,
    dayEvents.filter(event => !placedEvents.has(event)).map(yearlyTuple),
  ])));
}

function loadYearEvents() {
  try {
    eventStorageSnapshot = localStorage.getItem(eventStorageKey);
    Object.assign(events, parseYearEvents(eventStorageSnapshot));
  } catch {
    eventStorageBlocked = true;
    showPersistentMessage(eventLoadError, "Не удалось загрузить события: данные повреждены, имеют неподдерживаемый формат или хранилище недоступно. Запись событий заблокирована, исходные данные не изменены. После восстановления данных или доступа перезагрузите страницу.");
  }
}

function saveYearEvents(nextEvents, errorElement, nextHistory) {
  if (restoreNeedsReload) return false;
  if (eventStorageBlocked) {
    showEventStorageError(errorElement, eventLoadError.textContent);
    return false;
  }
  try {
    if (localStorage.getItem(eventStorageKey) !== eventStorageSnapshot) {
      showEventStorageError(errorElement, t("Сохранённые события изменились после загрузки страницы, возможно в другой вкладке. Запись остановлена. Скопируйте несохранённый ввод перед обновлением страницы: он будет потерян при перезагрузке."));
      return false;
    }
    const serialized = serializeYearEvents(nextEvents);
    if (nextHistory) {
      if (!saveHistory(nextHistory, errorElement,
        { key: eventStorageKey, before: eventStorageSnapshot, after: serialized })) return false;
    } else localStorage.setItem(eventStorageKey, serialized);
    eventStorageSnapshot = serialized;
  } catch {
    showEventStorageError(errorElement, t("Не удалось сохранить события. Операция не выполнена: текущие события и несохранённый ввод не изменены. Проверьте доступ к хранилищу и повторите попытку или отмените действие."));
    return false;
  }
  showEventStorageError(errorElement);
  return true;
}

function parseYearSettings(raw) {
  if (raw === null) return {};
  const settings = JSON.parse(raw);
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    throw new Error("Invalid settings structure");
  }
  return settings;
}

function readYearSettings() {
  return parseYearSettings(localStorage.getItem(settingsStorageKey));
}

function showSettingsError(message = "") {
  settingsError.textContent = message;
  settingsError.hidden = !message;
}

function applyYearScale(scale) {
  document.body.dataset.yearScale = scale;
  scaleButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.yearScale === scale));
  });
  scheduleDayRings();
}

function loadYearScale() {
  let settings = {};
  try {
    settings = readYearSettings();
  } catch {
    showSettingsError(t("Не удалось прочитать настройки. Используется обычный масштаб. Исходные данные не изменены."));
  }
  setInterfaceLanguage(savedLanguage(settings));
  yearScale = yearScales.includes(settings.yearScale) ? settings.yearScale : "standard";
  applyYearScale(yearScale);
}

function openYearSettings() {
  showEventStorageError(document.querySelector("#backup-export-error"));
  document.querySelector("#backup-export-status").hidden = true;
  showEventStorageError(document.querySelector("#backup-import-error"));
  document.querySelector("#backup-read-status").hidden = true;
  yearSettingsSnapshot = undefined;
  yearScaleDraft = yearScale;
  yearLanguage.value = interfaceLanguage;
  try {
    const raw = localStorage.getItem(settingsStorageKey);
    const settings = parseYearSettings(raw);
    yearSettingsSnapshot = raw;
    yearScaleDraft = yearScales.includes(settings.yearScale) ? settings.yearScale : "standard";
    yearLanguage.value = savedLanguage(settings);
    showSettingsError();
  } catch {
    showSettingsError(t("Не удалось прочитать текущие настройки. Сохранение остановлено, чтобы не затереть исходные данные. Можно повторить попытку или отменить выбор."));
  }
  applyYearScale(yearScaleDraft);
  settingsButton.setAttribute("aria-expanded", "true");
  openDialog(settingsDialog, settingsButton, settingsDialog.querySelector('[aria-pressed="true"]'));
}

function saveSettings(snapshot, language, update, errorElement) {
  try {
    if (snapshot === undefined) {
      showEventStorageError(errorElement, t("Не удалось проверить исходные настройки. Закройте настройки и откройте их снова."));
      return false;
    }
    if (localStorage.getItem(settingsStorageKey) !== snapshot) {
      showEventStorageError(errorElement, t("Настройки изменились в другой вкладке. Сохранение остановлено. Запомните выбранные значения, закройте и снова откройте настройки, чтобы загрузить актуальные данные."));
      return false;
    }
    const settings = parseYearSettings(snapshot);
    update(settings);
    if (language !== savedLanguage(settings)) settings.language = language;
    localStorage.setItem(settingsStorageKey, JSON.stringify(settings));
    return true;
  } catch {
    showEventStorageError(errorElement, t("Не удалось сохранить настройки. Проверьте доступность хранилища и повторите попытку или отмените выбор."));
    return false;
  }
}

function refreshLanguage(language) {
  if (language === interfaceLanguage) return;
  setInterfaceLanguage(language);
  updateHelperIndicator();
  updateWeekPaintControls();
  const left = calendarScroll.scrollLeft;
  renderCalendar(displayedYear);
  syncYearFilters();
  calendarScroll.scrollLeft = left;
  renderThoughts();
  renderHistory();
  const placement = thoughtPlacements.find(item => item.id === undoThoughtPlacementId);
  if (placement) thoughtUndoMessage.textContent = t`Мысль перенесена на ${formatDate(placement.date)}.`;
  for (const element of document.querySelectorAll("[data-message-key]")) {
    if (!element.hidden) element.textContent = t(element.dataset.messageKey);
  }
}

function saveYearSettings() {
  if (restoreNeedsReload || activeDialog !== settingsDialog) return;
  if (!saveSettings(yearSettingsSnapshot, yearLanguage.value, settings => {
    if (yearScaleDraft !== (yearScales.includes(settings.yearScale) ? settings.yearScale : "standard")) {
      settings.yearScale = yearScaleDraft;
    }
  }, settingsError)) return;
  yearScale = yearScaleDraft;
  showSettingsError();
  closeDialog();
  refreshLanguage(yearLanguage.value);
}

function readCalendarBackup() {
  const snapshots = new Map();
  function read(key, label, parse) {
    try {
      const raw = localStorage.getItem(key);
      snapshots.set(key, raw);
      return parse(raw);
    } catch {
      throw new CalendarStorageError(t`Не удалось прочитать раздел «${label}»: хранилище недоступно или данные повреждены. Копия не создана, исходные данные не изменены.`);
    }
  }
  const backup = {
    format: "my-calendar-backup",
    version: 2,
    exportedAt: new Date().toISOString(),
  };
  for (const [name, key, parse, label] of backupSections(backup.version)) {
    backup[name] = read(key, label, parse);
  }
  checkWeekJournal();
  snapshots.set(weekJournalKey, null);
  backup.weeklyRecovery = currentWeekRecovery(read(weekRecoveryKey, t("Корзина"), parseWeekRecovery));
  validateWeekBackup(backup.weeklyEvents);
  // An explicitly saved empty v2 history takes precedence over legacy history.
  if (snapshots.get(historyStorageKey) === null) {
    backup.history = read(legacyHistoryStorageKey, t("История"), parseHistory);
  }
  // Detect a concurrent change during collection instead of exporting a mixed snapshot.
  for (const [key, raw] of snapshots) {
    let current;
    try {
      current = localStorage.getItem(key);
    } catch {
      throw new CalendarStorageError(t("Не удалось проверить хранилище перед скачиванием. Копия не создана, исходные данные не изменены."));
    }
    if (current !== raw) {
      throw new CalendarStorageError(t("Данные изменились во время создания копии. Скачивание не начато; повторите попытку."));
    }
  }
  return { backup, snapshots };
}

async function exportCalendarBackup() {
  if (activeDialog !== settingsDialog) return;
  const error = document.querySelector("#backup-export-error");
  const status = document.querySelector("#backup-export-status");
  showEventStorageError(error);
  status.hidden = true;
  let backup, blob;
  try {
    const snapshot = readCalendarBackup();
    backup = snapshot.backup;
    blob = await yearFiles.pack(backup);
    if (!restoreStorageMatches(snapshot.snapshots)) throw new CalendarStorageError(t("Данные изменились во время создания копии. Скачивание не начато; повторите попытку."));
    if (activeDialog !== settingsDialog) return;
  } catch (cause) {
    showEventStorageError(error, cause instanceof CalendarStorageError ? cause.message : t("Не удалось прочитать хранилище. Копия не создана."));
    return;
  }
  let url;
  const link = document.createElement("a");
  try {
    url = URL.createObjectURL(blob);
    link.href = url;
    const extension = blob.type.startsWith("application/json") ? "json" : "mycalendar";
    link.download = `my-calendar-backup-${backup.exportedAt.slice(0, 10)}.${extension}`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    status.textContent = t("Скачивание копии запущено. Проверьте список загрузок браузера.");
    status.hidden = false;
  } catch {
    showEventStorageError(error, t("Не удалось запустить скачивание. Данные календаря не изменены. Повторите попытку."));
  } finally {
    link.remove();
    // Give the browser time to acquire the Blob before releasing the URL.
    if (url) window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}

function backupSections(version) {
  const sections = [
    ["settings", settingsStorageKey, parseYearSettings, t("настройки")],
    ["events", eventStorageKey, (raw) => {
      parseYearEvents(raw);
      // Keep original tuples, including template links and opaque metadata.
      return raw === null ? {} : JSON.parse(raw);
    }, t("годовые события")],
    ["thoughtPlacements", placementStorageKey, parseThoughtPlacements, t("размещения мыслей")],
    ["dayMarks", dayMarkStorageKey, parseDayMarks, t("отметки дней")],
    ["templates", templateStorageKey, parseTemplates, t("шаблоны")],
    ["thoughts", thoughtStorageKey, parseThoughts, t("мысли")],
    ["history", historyStorageKey, parseHistory, t("история")],
  ];
  if (version >= 2) sections.push(
    ["weeklyEvents", weeklyEventStorageKey, parseWeeklyEvents, t("недельные события")],
    ["weeklyCategories", weeklyCategoryStorageKey, raw => raw === null ? null : parseWeeklyCategories(raw), t("недельные категории")],
    ["weeklyTemplates", weeklyTemplateStorageKey, parseWeeklyTemplates, t("недельные шаблоны")],
  );
  return sections;
}

function validateCalendarBackup(text, binary = false) {
  let backup;
  try { backup = JSON.parse(text); }
  catch { throw new CalendarStorageError(t("Файл не содержит корректный JSON.")); }
  if (!backup || typeof backup !== "object" || Array.isArray(backup)
    || backup.format !== "my-calendar-backup" || !(binary ? backup.version === 3 : [1, 2].includes(backup.version))) {
    throw new CalendarStorageError(t("Неподдерживаемый формат копии. Выберите JSON версии 1 или 2 либо файл .mycalendar версии 3."));
  }
  const writes = new Map();
  for (const [name, key, parse, label] of backupSections(backup.version)) {
    if (!Object.hasOwn(backup, name)) throw new CalendarStorageError(t`В файле отсутствует обязательный раздел: ${label}.`);
    // An absent category key activates the built-ins. A stored [] disables them.
    const raw = key === weeklyCategoryStorageKey && backup[name] === null ? null : JSON.stringify(backup[name]);
    try { parse(raw); }
    catch { throw new CalendarStorageError(t`Некорректные данные в разделе: ${label}.`); }
    writes.set(key, raw);
  }
  if (backup.version >= 2) validateWeekBackup(backup.weeklyEvents);
  if (Object.hasOwn(backup, "weeklyRecovery")) {
    if (backup.version === 1) throw new CalendarStorageError(t("Данные корзины повреждены. Проверьте резервную копию."));
    try { parseWeekRecovery(JSON.stringify(backup.weeklyRecovery)); }
    catch { throw new CalendarStorageError(t("Данные корзины повреждены. Проверьте резервную копию.")); }
  }
  // Older readers do not require this informational timestamp.
  if (Object.hasOwn(backup, "exportedAt")
    && (typeof backup.exportedAt !== "string" || !Number.isFinite(Date.parse(backup.exportedAt)))) {
    throw new CalendarStorageError(t("Некорректное время создания резервной копии."));
  }
  return { backup, writes };
}

function snapshotRestoreStorage(writes) {
  const keys = new Set([...writes.keys(), legacyHistoryStorageKey]);
  if (writes.has(weeklyEventStorageKey)) {
    checkWeekJournal();
    keys.add(weekJournalKey);
    keys.add(weekRecoveryKey);
  }
  return new Map([...keys].map(key => [key, localStorage.getItem(key)]));
}

function restoreStorageMatches(snapshot) {
  return [...snapshot].every(([key, raw]) => localStorage.getItem(key) === raw);
}

async function prepareBackupRestore() {
  const file = backupFile.files?.[0];
  backupFile.value = "";
  const token = ++backupReadToken;
  if (!file || activeDialog !== settingsDialog || restoreNeedsReload) return;
  const error = document.querySelector("#backup-import-error");
  const status = document.querySelector("#backup-read-status");
  showEventStorageError(error);
  status.textContent = t("Чтение и проверка файла…");
  status.hidden = false;
  try {
    const { backup, writes, blobs } = await yearFiles.unpack(file);
    if (token !== backupReadToken || activeDialog !== settingsDialog) return;
    let original;
    try { original = snapshotRestoreStorage(writes); }
    catch { throw new CalendarStorageError(t("Хранилище недоступно. Восстановление не подготовлено, данные не изменены.")); }
    if (backup.weeklyRecovery) {
      // Only discard expired entries after verifying the original backup bytes.
      backup.weeklyRecovery = currentWeekRecovery(backup.weeklyRecovery);
      writes.set(weekRecoveryKey, JSON.stringify(backup.weeklyRecovery));
    } else if (backup.version >= 2 && original.get(weekRecoveryKey) !== null) {
      // An old full backup replaces the active schedule. Its recipient keeps
      // their trash, but an undo from a different schedule cannot be applied.
      const current = currentWeekRecovery(parseWeekRecovery(original.get(weekRecoveryKey)));
      if (current.lastReplacement) writes.set(weekRecoveryKey, JSON.stringify({ ...current, lastReplacement: null }));
    }
    pendingRestore = { original, writes, blobs };
    const count = Object.values(backup.events).reduce((sum, records) => sum + records.length, 0);
    const weeklySummary = backup.version === 1
      ? t("Годовая копия версии 1. Недельные события, категории и шаблоны останутся без изменений.")
      : t`Будут заменены недельные события за все годы (${backup.weeklyEvents.length}), категории (${backup.weeklyCategories?.length ?? t("встроенный список")}) и недельные шаблоны (${backup.weeklyTemplates.length}).`;
    document.querySelector("#backup-restore-summary").textContent = t`Файл: ${file.name}\nГодовые данные за все годы и общие настройки будут заменены. Записи не объединяются.\nГодовой календарь: ${eventCount(count)}; мысли: ${backup.thoughts.length}; размещения мыслей: ${backup.thoughtPlacements.length}; годовые шаблоны: ${backup.templates.length}; записи истории: ${backup.history.length}; даты с отметками: ${Object.keys(backup.dayMarks).length}.\n${weeklySummary}\nПосле восстановления страница перезагрузится.`;
    showEventStorageError(restoreError);
    document.querySelector("#backup-restore-summary").textContent += backup.weeklyRecovery
      ? t`\nЗаписей в корзине: ${backup.weeklyRecovery.entries.length}. Сроки удаления сохраняются.`
      : backup.version === 1 ? t("\nТекущая корзина и отмена замены плана сохранятся.")
        : t("\nТекущая корзина сохранится. Отмена прежней замены плана станет недоступна.");
    if (backup.weeklyRecovery?.lastReplacement) document.querySelector("#backup-restore-summary").textContent += t("\nБудет восстановлена последняя операция замены плана.");
    if (blobs.size) document.querySelector("#backup-restore-summary").textContent += t`\nФайлов для восстановления: ${blobs.size}.`;
    restoreConfirm.disabled = false;
    openDialog(restoreDialog, null, document.querySelector("#cancel-backup-restore"));
  } catch (cause) {
    if (token === backupReadToken && activeDialog === settingsDialog) showEventStorageError(error, storageErrorMessage(cause));
  } finally {
    if (token === backupReadToken) status.hidden = true;
  }
}

function rollbackBackupRestore(original, writes, attempted) {
  for (const key of [...attempted].reverse()) {
    try {
      const current = localStorage.getItem(key);
      if (current === original.get(key)) continue;
      // Never overwrite a value that no longer matches this operation's write.
      if (current !== writes.get(key)) continue;
      if (original.get(key) === null) localStorage.removeItem(key);
      else localStorage.setItem(key, original.get(key));
    } catch { /* Verify each key below, including a failed rollback. */ }
  }
  const unresolved = [];
  for (const [key, raw] of original) {
    try { if (localStorage.getItem(key) === raw) continue; }
    catch { /* An unreadable key cannot be claimed as restored. */ }
    unresolved.push(key === weekRecoveryKey || key === weekJournalKey ? t("Корзина")
      : backupSections(2).find(([, candidate]) => candidate === key)?.[3] || t("старая история"));
  }
  return unresolved;
}

function requireRestoreReload(message) {
  restoreNeedsReload = true;
  pendingRestore = null;
  hideThoughtUndo();
  thoughtUndoToast.inert = true;
  restoreDialog.querySelectorAll("[data-close-dialog]").forEach((button) => { button.hidden = true; });
  restoreConfirm.hidden = true;
  const reload = document.querySelector("#reload-after-restore");
  reload.hidden = false;
  showEventStorageError(restoreError, message);
  reload.focus();
}

function writeStorageBatch(original, writes, attempted) {
  const expected = new Map(original);
  for (const [key, raw] of writes) {
    if (!restoreStorageMatches(expected)) throw new Error("conflict");
    if (raw === original.get(key)) continue;
    attempted.push(key);
    if (raw === null) localStorage.removeItem(key);
    else localStorage.setItem(key, raw);
    expected.set(key, raw);
  }
  if (!restoreStorageMatches(expected)) throw new Error("verification failed");
}

async function confirmBackupRestore() {
  if (activeDialog !== restoreDialog || !pendingRestore || restoreConfirm.disabled || restoreNeedsReload) return;
  const operation = pendingRestore;
  const { original, writes, blobs } = operation;
  restoreConfirm.disabled = true;
  showEventStorageError(restoreError);
  try {
    if (!restoreStorageMatches(original)) throw new Error("conflict");
  } catch {
    pendingRestore = null;
    showEventStorageError(restoreError, t("Данные изменились после подготовки или хранилище недоступно. Ничего не записано. Отмените действие и заново выберите файл."));
    document.querySelector("#cancel-backup-restore").focus();
    return;
  }
  let restored = false;
  try {
    await yearFiles.restore(blobs, () => {
      if (pendingRestore !== operation || activeDialog !== restoreDialog) return;
      if (!restoreStorageMatches(original)) {
        pendingRestore = null;
        showEventStorageError(restoreError, t("Данные изменились после подготовки или хранилище недоступно. Ничего не записано. Отмените действие и заново выберите файл."));
        document.querySelector("#cancel-backup-restore").focus();
        return;
      }
      const attempted = [];
      try {
        if (writes.has(weekRecoveryKey)) {
          writes.set(weekRecoveryKey, JSON.stringify(currentWeekRecovery(parseWeekRecovery(writes.get(weekRecoveryKey)))));
        }
        writeStorageBatch(original, writes, attempted);
        restored = true;
      } catch {
        // Keep old file contents protected until recovery of the original references finishes.
        const unresolved = rollbackBackupRestore(original, writes, attempted);
        if (unresolved.length) {
          requireRestoreReload(t`Восстановление не завершено. Исходное состояние не подтверждено для разделов: ${unresolved.join(", ")}. Там могут остаться данные файла или другой вкладки. Дальнейшие изменения заблокированы. Перезагрузите страницу, проверьте данные и при необходимости заново восстановите копию.`);
        } else {
          showEventStorageError(restoreError, t("Запись не завершена. Исходные значения всех разделов восстановлены и проверены. Можно повторить попытку или отменить действие."));
          restoreConfirm.disabled = false;
          document.querySelector("#cancel-backup-restore").focus();
        }
      }
    });
  } catch {
    if (pendingRestore !== operation || activeDialog !== restoreDialog) return;
    restoreConfirm.disabled = false;
    showEventStorageError(restoreError, t("Не удалось восстановить копию. Проверьте файлы, свободное место и изменения в другой вкладке. Текущие записи сохранены."));
    return;
  }
  if (!restored) {
    if (blobs.size) yearFiles.cleanUnused();
    return;
  }
  requireRestoreReload(t("Все разделы записаны и проверены. Перезагрузка календаря…"));
  try {
    if (blobs.size || [...original.values()].some(raw => raw?.includes('"yearAttachments"'))) await yearFiles.cleanUnused();
    window.location.reload();
  }
  catch { showEventStorageError(restoreError, t("Данные восстановлены. Перезагрузите страницу, чтобы работать с ними.")); }
}

function historyTitle(record) {
  return Object.hasOwn(record, "title") ? record.title : record.label;
}

function parseHistory(raw) {
  if (raw === null) return [];
  const records = JSON.parse(raw);
  const ids = new Set();
  if (!Array.isArray(records) || !records.every((record) => {
    if (!record || typeof record !== "object" || Array.isArray(record)
      || typeof record.id !== "string" || !record.id.trim() || ids.has(record.id)
      || typeof record.date !== "string" || !isCalendarDate(record.date)) return false;
    const full = Object.hasOwn(record, "title");
    if (record.yearAttachments !== undefined) yearFiles.validate(record.yearAttachments);
    const title = historyTitle(record);
    if (typeof title !== "string" || !title.trim()
      || ((full || Object.hasOwn(record, "colour")) && typeof record.colour !== "string")
      || ((full || Object.hasOwn(record, "description")) && typeof record.description !== "string")
      || (Object.hasOwn(record, "label") && typeof record.label !== "string")) return false;
    ids.add(record.id);
    return true;
  })) throw new Error("Invalid history data");
  // Preserve legacy records and extra fields without inventing missing snapshot data.
  return records;
}

function loadHistory() {
  try {
    historyStorageSnapshot = localStorage.getItem(historyStorageKey);
    historyUsesLegacy = historyStorageSnapshot === null;
    if (historyUsesLegacy) legacyHistorySnapshot = localStorage.getItem(legacyHistoryStorageKey);
    const records = parseHistory(historyUsesLegacy ? legacyHistorySnapshot : historyStorageSnapshot);
    records.forEach((record) => historyRecords.push(record));
  } catch {
    historyStorageBlocked = true;
    showPersistentMessage(historyLoadError, "Не удалось загрузить историю: данные повреждены, имеют неподдерживаемый формат или хранилище недоступно. Запись истории заблокирована, исходные данные не изменены. После восстановления данных или доступа перезагрузите страницу.");
  }
  renderHistory();
}

function tupleHistoryId(tuple) {
  return tuple?.slice(3).find(field => typeof field?.historyEventId === "string" && field.historyEventId.startsWith("event:"))?.historyEventId;
}

function eventHistoryId(event) {
  return placedEvents.has(event) ? `placement:${placedEvents.get(event)}` : tupleHistoryId(storedEventRecords.get(event));
}

function historyFields(event, date) {
  const fields = { date, title: event.title, colour: event.colour, description: event.description };
  if (event.yearAttachments !== undefined) fields.yearAttachments = event.yearAttachments;
  return fields;
}

function historyWithChanges(changes) {
  if (!changes?.size) return null;
  if (!historyRecords.some(record => changes.has(record.sourceEventId))) return historyRecords;
  return historyRecords.map(record => changes.has(record.sourceEventId)
    ? { ...record, ...changes.get(record.sourceEventId) } : record);
}

function saveHistory(nextRecords, errorElement, source = null) {
  if (restoreNeedsReload) return false;
  if (historyStorageBlocked) {
    showEventStorageError(errorElement, historyLoadError.textContent);
    return false;
  }
  const original = new Map([[historyStorageKey, historyStorageSnapshot]]);
  if (historyUsesLegacy) original.set(legacyHistoryStorageKey, legacyHistorySnapshot);
  const writes = new Map();
  if (source) {
    original.set(source.key, source.before);
    writes.set(source.key, source.after);
  }
  if (nextRecords !== historyRecords) writes.set(historyStorageKey, JSON.stringify(nextRecords));
  const attempted = [];
  try {
    if (!restoreStorageMatches(original)) {
      showEventStorageError(errorElement, t("Данные изменились в другой вкладке. Перезагрузите страницу перед повторной попыткой."));
      return false;
    }
    writeStorageBatch(original, writes, attempted);
  } catch {
    let message = t("Не удалось сохранить изменения. Проверьте доступ к хранилищу и повторите попытку.");
    if (attempted.length && rollbackBackupRestore(original, writes, attempted).length) {
      historyStorageBlocked = true;
      message = t("Сохранение прервано. Не удалось подтвердить исходные данные события и истории. Перезагрузите страницу и проверьте обе записи.");
      showEventStorageError(historyLoadError, message);
      if (source?.key === eventStorageKey) {
        eventStorageBlocked = true;
        showEventStorageError(eventLoadError, message);
      }
      if (source?.key === placementStorageKey) placementStorageBlocked = true;
    }
    showEventStorageError(errorElement, message);
    return false;
  }
  if (writes.has(historyStorageKey)) {
    historyStorageSnapshot = writes.get(historyStorageKey);
    historyUsesLegacy = false;
    historyRecords = nextRecords;
    renderHistory();
  }
  showEventStorageError(errorElement);
  return true;
}

function showHistoryDetail(record, opener) {
  viewedHistoryEntry = record;
  document.querySelector("#history-detail-title").textContent = historyTitle(record);
  document.querySelector("#history-detail-date").textContent = formatDate(record.date);
  document.querySelector("#history-detail-description").textContent = record.description || t("Без описания");
  yearFiles.view(document.querySelector("#history-files"), record.yearAttachments);
  openDialog(historyDetailDialog, opener, opener ? historyDetailDialog.querySelector("[data-close-dialog]") : editHistoryButton);
}

function openHistoryEditor() {
  const record = viewedHistoryEntry;
  if (!record) return;
  const matches = [];
  if (typeof record.sourceEventId === "string" && record.sourceEventId) {
    for (const [date, dayEvents] of Object.entries(events)) {
      for (const event of dayEvents) {
        if (eventHistoryId(event) === record.sourceEventId) matches.push({ date, event });
      }
    }
  }
  prepareEventForm(matches[0]?.date ?? record.date, matches[0]?.event,
    { date: record.date, title: historyTitle(record), description: record.description ?? "" });
  if (matches.length > 1) {
    eventForm.querySelector("[type=submit]").disabled = true;
    showEventStorageError(eventSaveError, t("Этому идентификатору соответствуют несколько событий. Изменения не сохранены."));
  }
  creationDialog.querySelector("[data-back-to-list]").hidden = true;
  openDialog(creationDialog, null, getEventTitleInput());
}

function returnToHistoryDetail() {
  const record = historyRecords.find(item => item.id === viewedHistoryEntry.id);
  // Saving can reorder the strip and replace the button that originally opened the dialog.
  dialogOpener = [...historyTimeline.querySelectorAll(".history-open")].find(button => button.dataset.entryId === record.id);
  editingEvent = null;
  creationDate = null;
  showHistoryDetail(record, null);
}

function createHistoryCard(record) {
  const card = document.createElement("article");
  card.className = "history-card";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "history-open";
  copy.setAttribute("aria-haspopup", "dialog");
  copy.dataset.entryId = record.id;
  copy.addEventListener("click", () => showHistoryDetail(record, copy));
  const title = document.createElement("span");
  title.className = "history-title";
  title.textContent = historyTitle(record);
  const date = document.createElement("span");
  date.className = "history-date";
  date.textContent = formatDate(record.date);
  copy.append(title, date);
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "history-delete";
  remove.dataset.historyId = record.id;
  remove.setAttribute("aria-label", t`Удалить «${historyTitle(record)}» из истории, ${formatDate(record.date)}`);
  remove.append(cardDialog.querySelector(".settings-close svg").cloneNode(true));
  card.append(copy, remove);
  return card;
}

function renderHistory() {
  const scrollLeft = historyScroll.scrollLeft;
  const entries = [...historyRecords].sort((a, b) => a.date.localeCompare(b.date));
  const fragment = document.createDocumentFragment();
  entries.forEach((record, index) => {
    fragment.append(createHistoryCard(record));
    const line = document.createElement("span");
    line.className = index === entries.length - 1 ? "history-continuation" : "history-connector";
    line.setAttribute("aria-hidden", "true");
    fragment.append(line);
  });
  historyTimeline.replaceChildren(fragment);
  document.querySelector("#history-empty").hidden = entries.length > 0 || historyStorageBlocked;
  historyScroll.scrollLeft = scrollLeft;
}

function addEventHistory() {
  if (!selectedEvent || pendingDeletion || activeDialog !== cardDialog) return;
  const { event, key } = selectedEvent;
  const placed = placedEvents.has(event);
  if (placed ? placementStorageBlocked : eventStorageBlocked) {
    showEventStorageError(templateNotice, t("Хранилище повреждено или недоступно. Восстановите данные и перезагрузите страницу."));
    return;
  }
  const existingId = eventHistoryId(event);
  const sourceEventId = existingId || `event:${crypto.randomUUID()}`;
  const alreadyAdded = historyRecords.some(record => record.sourceEventId === sourceEventId);
  let tuple;
  const source = placed
    ? { key: placementStorageKey, before: placementStorageSnapshot, after: placementStorageSnapshot }
    : { key: eventStorageKey, before: eventStorageSnapshot, after: eventStorageSnapshot };
  if (!existingId) {
    // Assign identity on demand, leaving all original tuple fields in place.
    tuple = yearlyTuple(event);
    tuple[2] = event.description;
    tuple.push({ historyEventId: sourceEventId });
    const linked = { ...event };
    storedEventRecords.set(linked, tuple);
    source.after = serializeYearEvents({ ...events, [key]: events[key].map(item => item === event ? linked : item) });
  }
  const next = alreadyAdded ? historyRecords : [...historyRecords,
    { id: `history-${crypto.randomUUID()}`, sourceEventId, ...historyFields(event, key) }];
  if (!saveHistory(next, templateNotice, source)) return;
  if (tuple) {
    storedEventRecords.set(event, tuple);
    eventStorageSnapshot = source.after;
  }
  showEventStorageError(templateNotice, alreadyAdded ? t("Событие уже в истории.") : t("Событие добавлено в историю."));
}

function openHistoryDelete(button) {
  const record = historyRecords.find((item) => item.id === button.dataset.historyId);
  if (!record) return;
  historyEntryToDelete = record.id;
  showEventStorageError(historyDeleteError);
  document.querySelector("#history-delete-copy").textContent = t`Удалить «${historyTitle(record)}» (${formatDate(record.date)})? Будет удалена только запись истории.`;
  openDialog(historyDeleteDialog, button, document.querySelector("#cancel-history-delete"));
}

function confirmHistoryDeletion() {
  if (activeDialog !== historyDeleteDialog || !historyEntryToDelete) return;
  const index = historyRecords.findIndex((item) => item.id === historyEntryToDelete);
  if (index < 0) return;
  const buttons = [...historyTimeline.querySelectorAll(".history-delete")];
  const position = buttons.findIndex((button) => button.dataset.historyId === historyEntryToDelete);
  const nextId = (buttons[position + 1] || buttons[position - 1])?.dataset.historyId;
  const removed = historyRecords[index];
  if (!saveHistory(historyRecords.filter((_, position) => position !== index), historyDeleteError)) return;
  if (removed.yearAttachments?.length) yearFiles.cleanUnused();
  dialogOpener = [...historyTimeline.querySelectorAll(".history-delete")]
    .find((button) => button.dataset.historyId === nextId) || historyScroll;
  closeDialog();
}

function showThoughtError(element, message) {
  showEventStorageError(element, message);
}

function parseThoughts(raw) {
  if (raw === null) return [];
  const items = JSON.parse(raw);
  const ids = new Set();
  if (!Array.isArray(items) || !items.every((item) => {
    if (!item || typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)
      || typeof item.text !== "string" || !item.text.trim() || !thoughtColours.includes(item.colour)) return false;
    ids.add(item.id);
    return true;
  })) throw new Error("Invalid thoughts data");
  return items.map((item) => ({ ...item }));
}

function loadThoughts() {
  try {
    thoughtStorageSnapshot = localStorage.getItem(thoughtStorageKey);
    thoughts = undatedThoughts(parseThoughts(thoughtStorageSnapshot));
  } catch {
    thoughtStorageBlocked = true;
    showPersistentMessage(thoughtLoadError, "Не удалось загрузить мысли: сохранённые данные повреждены или хранилище недоступно. Добавление заблокировано, чтобы не потерять сохранения. После восстановления данных или доступа перезагрузите страницу.");
  }
}

function undatedThoughts(items) {
  return items.filter((thought) => !thoughtPlacements.some((placement) => placement.thoughtId === thought.id));
}

function parseThoughtPlacements(raw) {
  const items = raw === null ? [] : JSON.parse(raw);
  const ids = new Set();
  if (!Array.isArray(items) || !items.every((item) => {
    if (!item || typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)
      || typeof item.thoughtId !== "string" || !item.thoughtId.trim()
      || !isCalendarDate(item.date) || typeof item.title !== "string" || !item.title.trim()
      || !thoughtColours.includes(item.colour) || item.type !== toEventColour(item.colour)
      || typeof item.description !== "string") return false;
    ids.add(item.id);
    return true;
  })) throw new Error("Invalid thought placements");
  for (const item of items) if (item.yearAttachments !== undefined) yearFiles.validate(item.yearAttachments);
  return items;
}

function loadThoughtPlacements() {
  try {
    placementStorageSnapshot = localStorage.getItem(placementStorageKey);
    thoughtPlacements = parseThoughtPlacements(placementStorageSnapshot);
    for (const placement of thoughtPlacements) attachThoughtPlacement(placement);
  } catch {
    placementStorageBlocked = true;
    showPersistentMessage(thoughtOrderError, "Не удалось загрузить размещения мыслей. Данные не изменены; перенос и изменение мыслей заблокированы до восстановления данных и перезагрузки страницы.");
  }
}

function attachThoughtPlacement(placement) {
  const event = { title: placement.title, colour: placement.type, description: placement.description };
  if (placement.yearAttachments) event.yearAttachments = placement.yearAttachments;
  placedEvents.set(event, placement.id);
  (events[placement.date] ||= []).push(event);
}

function checkThoughtStorage() {
  if (thoughtStorageBlocked || placementStorageBlocked) throw new Error("Storage unavailable");
  if (localStorage.getItem(thoughtStorageKey) !== thoughtStorageSnapshot
    || localStorage.getItem(placementStorageKey) !== placementStorageSnapshot) {
    throw new Error("Thoughts changed in another tab");
  }
}

function saveThoughtPlacements(nextPlacements, errorElement, nextHistory) {
  if (restoreNeedsReload) return false;
  try {
    checkThoughtStorage();
    const serialized = JSON.stringify(nextPlacements);
    if (nextHistory) {
      if (!saveHistory(nextHistory, errorElement,
        { key: placementStorageKey, before: placementStorageSnapshot, after: serialized })) return false;
    } else localStorage.setItem(placementStorageKey, serialized);
    placementStorageSnapshot = serialized;
    thoughtPlacements = nextPlacements;
    showThoughtError(errorElement, "");
    return true;
  } catch {
    showThoughtError(errorElement, t("Не удалось сохранить размещение мысли. Хранилище недоступно, повреждено или изменилось в другой вкладке. Исходные записи и ввод сохранены. При конфликте перезагрузите страницу; иначе повторите попытку."));
    return false;
  }
}

function savePlacedEvent(event, changes, errorElement, nextHistory) {
  const id = placedEvents.get(event);
  if (thoughtStorageBlocked || placementStorageBlocked) {
    showThoughtError(errorElement, t("Изменение размещения заблокировано: сначала восстановите данные мыслей и перезагрузите страницу."));
    return false;
  }
  // Finish an interrupted inbox cleanup before editing or deleting its placement.
  // Otherwise deleting the placement could make the old inbox copy reappear.
  if (parseThoughts(thoughtStorageSnapshot).some((thought) =>
    thoughtPlacements.some((placement) => placement.thoughtId === thought.id))) {
    if (!saveThoughts(thoughts, errorElement)) return false;
  }
  const next = changes
    ? thoughtPlacements.map((item) => item.id === id
      ? { ...item, ...changes, date: changes.date ?? item.date, colour: changes.colour.slice("thought-".length), type: changes.colour }
      : item)
    : thoughtPlacements.filter((item) => item.id !== id);
  return saveThoughtPlacements(next, errorElement, nextHistory);
}

function clearCalendarDropTarget() {
  calendar.querySelectorAll(".thought-drop-target").forEach((cell) => cell.classList.remove("thought-drop-target"));
}

function hideThoughtUndo() {
  window.clearTimeout(undoThoughtTimer);
  undoThoughtTimer = null;
  if (thoughtUndoToast.contains(document.activeElement)) {
    const placement = thoughtPlacements.find((item) => item.id === undoThoughtPlacementId);
    const target = placement && calendar.querySelector(`[data-action="open-day"][data-date="${placement.date}"]`);
    (target || thoughtAddButton).focus({ preventScroll: true });
  }
  undoThoughtPlacementId = null;
  thoughtUndoToast.hidden = true;
}

function showThoughtUndo(placement) {
  window.clearTimeout(undoThoughtTimer);
  undoThoughtPlacementId = placement.id;
  thoughtUndoMessage.textContent = t`Мысль перенесена на ${formatDate(placement.date)}.`;
  thoughtUndoToast.hidden = false;
  undoThoughtTimer = window.setTimeout(() => {
    if (undoThoughtPlacementId === placement.id) hideThoughtUndo();
  }, 9000);
}

function returnPlacedThought(id, errorElement) {
  const placement = thoughtPlacements.find((item) => item.id === id);
  if (!placement) return false;
  let nextThoughts;
  try {
    checkThoughtStorage();
    if (thoughtPlacements.some((item) => item.id !== id && item.thoughtId === placement.thoughtId)) {
      showThoughtError(errorElement, t("У этой мысли несколько размещений. Возврат остановлен, чтобы не создать копию в ленте одновременно с другим размещением."));
      return false;
    }
    const source = placement.sourceThought || parseThoughts(thoughtStorageSnapshot).find((item) => item.id === placement.thoughtId) || {};
    const { id: placementId, thoughtId, date, title, colour, type, description, sourceThought, ...extra } = placement;
    const returned = {
      ...source, id: thoughtId, text: title, colour,
      scheduledDescription: description,
      placementMetadata: { ...source.placementMetadata, ...extra },
    };
    nextThoughts = [returned, ...thoughts.filter((item) => item.id !== thoughtId)];
  } catch {
    showThoughtError(errorElement, t("Не удалось вернуть мысль: хранилище недоступно, повреждено или изменилось в другой вкладке. Данные не изменены. При конфликте перезагрузите страницу, иначе повторите попытку."));
    return false;
  }
  // Prepare the inbox copy first. While the placement exists, load/saveThoughts
  // keep this copy out of the visible inbox, including after an interrupted return.
  if (!saveThoughts(nextThoughts, errorElement)) return false;
  if (!saveThoughtPlacements(thoughtPlacements.filter((item) => item.id !== id), errorElement)) {
    showThoughtError(errorElement, t("Возврат не завершён: копия мысли сохранена, но удалить размещение не удалось. Мысль остаётся на дате, в том числе после перезагрузки. Повторите возврат; при конфликте сначала перезагрузите страницу."));
    return false;
  }
  thoughts = nextThoughts;
  const remaining = (events[placement.date] || []).filter((event) => placedEvents.get(event) !== id);
  if (remaining.length) events[placement.date] = remaining;
  else delete events[placement.date];
  renderThoughts();
  const button = calendar.querySelector(`[data-action="open-day"][data-date="${placement.date}"]`);
  if (button) updateEventButton(button, placement.date);
  syncYearFilters();
  showThoughtError(thoughtOrderError, "");
  if (undoThoughtPlacementId === id) hideThoughtUndo();
  if (activeDialog === cardDialog) {
    if (remaining.length) openDayEvents(placement.date);
    else {
      dialogOpener = getThoughtCard(placement.thoughtId) || thoughtAddButton;
      closeDialog();
    }
  } else {
    (getThoughtCard(placement.thoughtId) || thoughtAddButton).focus({ preventScroll: true });
  }
  return true;
}

function previewCalendarDrop(event) {
  if (draggedThoughtId === null) return;
  clearCalendarDropTarget();
  const cell = event.target.closest(".calendar-cell[data-date]");
  if (!cell || !calendar.contains(cell) || !isCalendarDate(cell.dataset.date)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  cell.classList.add("thought-drop-target");
}

function dropThoughtOnDate(event) {
  const cell = event.target.closest(".calendar-cell[data-date]");
  const index = thoughts.findIndex((thought) => thought.id === draggedThoughtId);
  if (!cell || !calendar.contains(cell) || index < 0 || !isCalendarDate(cell.dataset.date)) return;
  event.preventDefault();
  const thought = thoughts[index];
  const focusId = thoughts[index + 1]?.id || thoughts[index - 1]?.id;
  endThoughtDrag();
  if (thoughtPlacements.some((item) => item.thoughtId === thought.id)) return;
  const placement = {
    ...thought.placementMetadata,
    id: `placed-thought-${crypto.randomUUID()}`, thoughtId: thought.id,
    date: cell.dataset.date, title: thought.text, colour: thought.colour,
    type: toEventColour(thought.colour), description: typeof thought.scheduledDescription === "string" ? thought.scheduledDescription : t("Мысль добавлена из верхней ленты"),
    sourceThought: { ...thought },
  };
  // The placement write is the commit point. Inbox removal is recoverable cleanup:
  // on reload, an existing placement always takes precedence over an inbox copy.
  if (!saveThoughtPlacements([...thoughtPlacements, placement], thoughtOrderError)) return;
  const nextThoughts = undatedThoughts(thoughts);
  if (!saveThoughts(nextThoughts, thoughtOrderError)) {
    thoughts = nextThoughts;
    showPersistentMessage(thoughtOrderError, "Мысль сохранена на дате, но резервную запись в хранилище ленты удалить не удалось. После перезагрузки она останется только на дате. Очистка повторится при следующем сохранении мыслей.");
  }
  attachThoughtPlacement(placement);
  renderThoughts();
  refreshDate(placement.date);
  (getThoughtCard(focusId) || thoughtAddButton).focus({ preventScroll: true });
  showThoughtUndo(placement);
}

function renderThoughts() {
  const scrollLeft = thoughtScroll.scrollLeft;
  thoughtTrack.replaceChildren(...thoughts.map((thought) => {
    const card = document.createElement("article");
    card.className = `thought ${thought.colour}`.trim();
    card.dataset.thoughtId = thought.id;
    card.draggable = true;
    card.title = t("Нажмите, чтобы отредактировать. Перетащите внутри ленты или на дату календаря.");
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", t`Редактировать мысль: ${thought.text}`);
    card.setAttribute("aria-haspopup", "dialog");
    card.textContent = thought.text;
    return card;
  }));
  document.querySelector("#thought-empty").hidden = thoughts.length > 0 || thoughtStorageBlocked;
  thoughtScroll.scrollLeft = Math.min(scrollLeft, Math.max(0, thoughtScroll.scrollWidth - thoughtScroll.clientWidth));
}

function getThoughtCard(id) {
  return [...thoughtTrack.querySelectorAll("[data-thought-id]")].find((card) => card.dataset.thoughtId === id);
}

function clearThoughtDropTarget() {
  thoughtTrack.querySelectorAll(".drag-over").forEach((card) => card.classList.remove("drag-over", "drop-after"));
}

function endThoughtDrag() {
  draggedThoughtId = null;
  thoughtTrack.querySelector(".dragging")?.classList.remove("dragging");
  clearThoughtDropTarget();
  clearCalendarDropTarget();
}

function getThoughtDropTarget(clientX) {
  const cards = [...thoughtTrack.querySelectorAll("[data-thought-id]")]
    .filter((card) => card.dataset.thoughtId !== draggedThoughtId);
  const before = cards.find((card) => {
    const rect = card.getBoundingClientRect();
    return clientX < rect.left + rect.width / 2;
  });
  return { card: before || cards.at(-1), after: !before };
}

function startThoughtDrag(event) {
  hideEventPreview();
  const card = event.target.closest("[data-thought-id]");
  if (!card || activeDialog) return;
  stopCalendarPlacement(false);
  draggedThoughtId = card.dataset.thoughtId;
  suppressThoughtClick = true;
  event.dataTransfer.setData("text/plain", draggedThoughtId);
  event.dataTransfer.effectAllowed = "move";
  card.classList.add("dragging");
  showThoughtError(thoughtOrderError, "");
}

function previewThoughtDrop(event) {
  if (draggedThoughtId === null) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  clearThoughtDropTarget();
  const { card, after } = getThoughtDropTarget(event.clientX);
  if (card) {
    card.classList.add("drag-over");
    card.classList.toggle("drop-after", after);
  }
}

function dropThought(event) {
  if (draggedThoughtId === null) return;
  event.preventDefault();
  const id = draggedThoughtId;
  const moved = thoughts.find((thought) => thought.id === id);
  const { card, after } = getThoughtDropTarget(event.clientX);
  endThoughtDrag();
  if (!moved || !card) return;
  const nextThoughts = thoughts.filter((thought) => thought.id !== id);
  const index = nextThoughts.findIndex((thought) => thought.id === card.dataset.thoughtId);
  if (index < 0) return;
  nextThoughts.splice(index + Number(after), 0, moved);
  if (nextThoughts.every((thought, position) => thought.id === thoughts[position].id)) return;
  if (!saveThoughts(nextThoughts, thoughtOrderError)) return;
  renderThoughts();
  getThoughtCard(id)?.focus({ preventScroll: true });
}

function openThoughtDialog(id = null) {
  const thought = thoughts.find((item) => item.id === id);
  if (id !== null && !thought) return;
  activeThoughtId = thought?.id ?? null;
  thoughtForm.reset();
  thoughtText.maxLength = Math.max(240, thought?.text.length || 0);
  thoughtText.value = thought?.text ?? "";
  setThoughtColour(thought?.colour ?? "yellow");
  document.querySelector("#thought-dialog-title").textContent = thought ? t("Редактировать мысль") : t("Новая мысль");
  document.querySelector("#thought-dialog-help").textContent = thought
    ? t("Измените текст и цвет или удалите мысль. Её место в ленте сохраняется.")
    : t("Мысль сохраняется в этом браузере без даты, времени и приоритета — только в верхней ленте.");
  thoughtForm.querySelector('[type="submit"]').textContent = thought ? t("Сохранить изменения") : t("Сохранить мысль");
  thoughtDeleteButton.hidden = !thought;
  thoughtText.setCustomValidity("");
  pendingThought = null;
  showThoughtError(thoughtSaveError, thoughtStorageBlocked ? thoughtLoadError.textContent : "");
  openDialog(thoughtDialog, getThoughtCard(activeThoughtId) || thoughtAddButton, thoughtText);
}

function saveThoughts(nextThoughts, errorElement) {
  if (restoreNeedsReload) return false;
  if (thoughtStorageBlocked) {
    showThoughtError(errorElement, thoughtLoadError.textContent);
    return false;
  }
  try {
    checkThoughtStorage();
    const serialized = JSON.stringify(nextThoughts);
    localStorage.setItem(thoughtStorageKey, serialized);
    thoughts = undatedThoughts(nextThoughts);
    thoughtStorageSnapshot = serialized;
  } catch {
    showThoughtError(errorElement, t("Не удалось сохранить изменения мыслей. Исходные записи не изменены. Проверьте доступ к хранилищу и свободное место. Если данные изменены в другой вкладке, скопируйте ввод и перезагрузите страницу."));
    return false;
  }
  return true;
}

function finishThoughtChange(focusId) {
  renderThoughts();
  dialogOpener = getThoughtCard(focusId) || thoughtAddButton;
  closeDialog();
}

function submitThought(event) {
  event.preventDefault();
  if (activeDialog !== thoughtDialog) return;
  const text = thoughtText.value.trim();
  thoughtText.setCustomValidity(text ? "" : t("Введите текст мысли."));
  if (!thoughtForm.reportValidity()) return;
  const colour = thoughtForm.elements.colour.value;
  const isEditing = activeThoughtId !== null;
  let nextThoughts;
  if (isEditing) {
    if (!thoughts.some((item) => item.id === activeThoughtId)) return;
    nextThoughts = thoughts.map((item) => item.id === activeThoughtId ? { ...item, text, colour } : item);
  } else {
    if (!pendingThought) pendingThought = { id: `thought-${crypto.randomUUID()}` };
    nextThoughts = [...thoughts, { ...pendingThought, text, colour }];
  }
  if (!saveThoughts(nextThoughts, thoughtSaveError)) return;
  finishThoughtChange(activeThoughtId);
  if (!isEditing) thoughtScroll.scrollTo({ left: thoughtScroll.scrollWidth, behavior: "instant" });
}

function requestThoughtDeletion() {
  const thought = thoughts.find((item) => item.id === activeThoughtId);
  if (!thought || activeDialog !== thoughtDialog) return;
  document.querySelector("#thought-delete-copy").textContent = t`Удалить мысль «${thought.text}»?`;
  showThoughtError(thoughtDeleteError, "");
  openDialog(thoughtDeleteDialog, null, document.querySelector("#cancel-thought-delete"));
}

function cancelThoughtDeletion() {
  openDialog(thoughtDialog, null, thoughtDeleteButton);
}

function confirmThoughtDeletion() {
  if (activeDialog !== thoughtDeleteDialog) return;
  const index = thoughts.findIndex((item) => item.id === activeThoughtId);
  if (index < 0) return;
  const nextId = thoughts[index + 1]?.id ?? thoughts[index - 1]?.id;
  const nextThoughts = thoughts.filter((item) => item.id !== activeThoughtId);
  const removedFiles = thoughts[index].placementMetadata?.yearAttachments?.length;
  if (!saveThoughts(nextThoughts, thoughtDeleteError)) return;
  if (removedFiles) yearFiles.cleanUnused();
  finishThoughtChange(nextId);
}

function getEventColourName(colour) {
  return t(colourNames[colour] || templateColourNames[colour]);
}

function parseTemplates(raw) {
  const items = raw === null ? [] : JSON.parse(raw);
  const ids = new Set();
  if (!Array.isArray(items) || !items.every((item) => {
    if (!item || typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)
      || typeof item.title !== "string" || !item.title.trim() || typeof item.description !== "string"
      || typeof item.type !== "string" || !Object.hasOwn({ ...colourNames, ...templateColourNames }, item.type)) return false;
    ids.add(item.id);
    return true;
  })) throw new Error("Invalid templates data");
  return items;
}

function readTemplateStore() {
  const raw = localStorage.getItem(templateStorageKey);
  return { raw, items: parseTemplates(raw) };
}

function readSavedTemplates() {
  return readTemplateStore().items;
}

function findMatchingTemplate(items, candidate) {
  return items.find((item) => item.title === candidate.title && item.type === candidate.type && item.description === candidate.description);
}

function writeTemplates(items, expectedRaw, errorElement) {
  if (restoreNeedsReload) return false;
  try {
    if (localStorage.getItem(templateStorageKey) !== expectedRaw) {
      showEventStorageError(errorElement, t("Шаблоны изменились в другой вкладке. Запись остановлена. Скопируйте черновик перед закрытием редактора и откройте библиотеку заново."));
      return false;
    }
    localStorage.setItem(templateStorageKey, JSON.stringify(items));
  } catch {
    showEventStorageError(errorElement, t("Не удалось сохранить шаблоны. Данные и черновик не изменены. Проверьте доступ к хранилищу и повторите попытку."));
    return false;
  }
  savedTemplates = items;
  templateLibrary = items;
  showEventStorageError(errorElement);
  return true;
}

function loadTemplateLibrary() {
  try {
    const store = readTemplateStore();
    templateLibrary = store.items;
    templateEditorSnapshot = store.raw;
    showEventStorageError(templatesError);
    createTemplateButton.disabled = false;
    return true;
  } catch {
    showEventStorageError(templatesError, t("Не удалось загрузить шаблоны: данные повреждены или хранилище недоступно. Сохранения не изменены. После восстановления закройте и снова откройте библиотеку."));
    createTemplateButton.disabled = true;
    return false;
  }
}

function getTemplateRow(id) {
  return [...templateList.querySelectorAll("button")].find((button) => button.dataset.templateId === id);
}

function showTemplateLibrary(focusId = null, notice = "", reload = true) {
  const available = !reload || loadTemplateLibrary();
  templateList.replaceChildren();
  document.querySelector("#templates-empty").hidden = !available || templateLibrary.length > 0;
  if (available) for (const template of templateLibrary) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "day-event-row";
    row.dataset.templateId = template.id;
    const dot = document.createElement("span");
    dot.className = `day-event-dot ${template.type}`;
    dot.setAttribute("aria-hidden", "true");
    const copy = document.createElement("span");
    copy.className = "day-event-copy";
    const title = document.createElement("span");
    title.className = "day-event-name";
    title.textContent = template.title;
    const description = document.createElement("span");
    description.className = "day-event-description";
    description.textContent = template.description || t`${getEventColourName(template.type)} · шаблон события`;
    copy.append(title, description);
    row.append(dot, copy);
    templateList.append(row);
  }
  activeTemplateId = null;
  pendingTemplateId = null;
  showEventStorageError(templatesNotice, notice);
  openDialog(templatesDialog, templatesButton, getTemplateRow(focusId) || (available ? createTemplateButton : templatesDialog.querySelector("[data-close-dialog]")));
}

function setTemplateColour(colour) {
  templateForm.elements.colour.value = colour;
  updateColourPalette(templatePalette, colour);
  const legacy = document.querySelector("#template-legacy-colour");
  legacy.hidden = calendarPalette.some(({ value }) => toEventColour(value) === colour);
  legacy.textContent = legacy.hidden ? "" : t`Текущий цвет: ${getEventColourName(colour)}. Он останется, пока вы не выберете другой.`;
}

function openTemplateEditor(id = null) {
  if (!loadTemplateLibrary()) return;
  const template = templateLibrary.find((item) => item.id === id);
  if (id !== null && !template) {
    showTemplateLibrary(null, t("Этот шаблон уже удалён. Список обновлён."));
    return;
  }
  activeTemplateId = id;
  pendingTemplateId = null;
  templateForm.reset();
  templateName.maxLength = Math.max(60, template?.title.length || 0);
  templateDescription.maxLength = Math.max(240, template?.description.length || 0);
  templateName.value = template?.title ?? "";
  templateDescription.value = template?.description ?? "";
  templateName.setCustomValidity("");
  setTemplateColour(template?.type ?? toEventColour("yellow"));
  document.querySelector("#template-card-title").textContent = template ? t("Редактировать шаблон") : t("Новый шаблон");
  templateForm.querySelector("[type=submit]").textContent = template ? t("Сохранить изменения") : t("Создать шаблон");
  templateDeleteButton.hidden = !template;
  templateUseButton.hidden = !template;
  showEventStorageError(templateSaveError);
  openDialog(templateDialog, null, templateName);
}

function submitTemplate(event) {
  event.preventDefault();
  if (activeDialog !== templateDialog) return;
  const title = templateName.value;
  templateName.setCustomValidity(title.trim() ? "" : t("Введите название шаблона."));
  if (!templateForm.reportValidity()) return;
  const changes = { title, type: templateForm.elements.colour.value, description: templateDescription.value };
  const existing = templateLibrary.find((item) => item.id === activeTemplateId);
  const duplicate = activeTemplateId === null && findMatchingTemplate(templateLibrary, changes);
  if (duplicate) {
    // A no-op still must not claim a stale template exists after a remote change.
    try {
      if (localStorage.getItem(templateStorageKey) !== templateEditorSnapshot) throw new Error();
    } catch {
      showEventStorageError(templateSaveError, t("Не удалось проверить шаблоны: хранилище недоступно или изменилось в другой вкладке. Черновик сохранён; откройте библиотеку заново после проверки."));
      return;
    }
    showTemplateLibrary(duplicate.id, t("Такой шаблон уже сохранён. Новая запись не создана."), false);
    return;
  }
  if (activeTemplateId !== null && !existing) return;
  const id = existing?.id ?? (pendingTemplateId ||= `template-${crypto.randomUUID()}`);
  const next = existing
    ? templateLibrary.map((item) => item.id === id ? { ...item, ...changes } : item)
    : [...templateLibrary, { id, ...changes }];
  if (!writeTemplates(next, templateEditorSnapshot, templateSaveError)) return;
  renderTemplateOptions();
  if (existing) {
    offerTemplateUpdate(next.find((item) => item.id === id));
    return;
  }
  showTemplateLibrary(id, t("Шаблон сохранён."), false);
}

function localTodayKey(now = new Date()) {
  return getDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function futureTemplateRecords(id, todayKey) {
  return Object.entries(events).flatMap(([date, items]) => date > todayKey
    ? items.filter((item) => {
      const record = storedEventRecords.get(item);
      return !placedEvents.has(item) && record?.[3] === "template" && record[4] === id;
    }).map((item) => ({ date, item })) : []);
}

function describeTemplateUpdate(count) {
  const { template, todayKey } = pendingTemplateUpdate;
  templateFutureHelp.textContent = t`Шаблон «${template.title}» уже сохранён. Связанных событий после ${formatDate(todayKey)} во всех годах: ${count}. Сегодняшний день не входит. Выберите записи для обновления. Только у выбранных событий название, цвет и описание будут заменены значениями сохранённого шаблона, включая изменения, внесённые вручную. Даты, порядок и невыбранные записи сохранятся. «Только шаблон» оставит все события без изменений.`;
}

function updateTemplateSelection() {
  const { selected, items } = pendingTemplateUpdate;
  document.querySelector("#template-future-count").textContent = t`Выбрано: ${selected.size} из ${items.length}`;
  templateFutureApply.disabled = selected.size === 0;
}

function renderTemplateCandidates() {
  const { items, selected } = pendingTemplateUpdate;
  templateFutureList.replaceChildren();
  for (const { date, item } of items) {
    const row = document.createElement("label");
    row.className = "day-event-row future-event-row";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = selected.has(item);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) selected.add(item);
      else selected.delete(item);
      updateTemplateSelection();
    });
    const copy = document.createElement("span");
    copy.className = "day-event-copy";
    const dateLabel = document.createElement("span");
    dateLabel.className = "day-event-name";
    dateLabel.textContent = formatDate(date);
    const content = document.createElement("span");
    content.className = "day-event-description";
    content.textContent = t`${item.title}\nЦвет: ${getEventColourName(item.colour)}\n${item.description || t("Без описания")}`;
    copy.append(dateLabel, content);
    row.append(checkbox, copy);
    templateFutureList.append(row);
  }
  updateTemplateSelection();
}

function selectTemplateCandidates(all) {
  if (!pendingTemplateUpdate) return;
  const { items, selected } = pendingTemplateUpdate;
  selected.clear();
  if (all) items.forEach(({ item }) => selected.add(item));
  templateFutureList.querySelectorAll("input").forEach((input) => { input.checked = all; });
  updateTemplateSelection();
}

function finishTemplateUpdate(message) {
  const id = pendingTemplateUpdate.template.id;
  pendingTemplateUpdate = null;
  showTemplateLibrary(id, message);
}

function offerTemplateUpdate(template) {
  if (eventStorageBlocked) {
    showTemplateLibrary(template.id, t("Шаблон сохранён. События недоступны: обновление не выполнено. Восстановите хранилище и перезагрузите страницу."), false);
    return;
  }
  const todayKey = localTodayKey();
  const items = futureTemplateRecords(template.id, todayKey);
  const count = items.length;
  if (!count) {
    showTemplateLibrary(template.id, t("Шаблон сохранён. Связанных будущих событий в загруженном календаре нет; события не записывались."), false);
    return;
  }
  pendingTemplateUpdate = {
    template: structuredClone(template), snapshot: JSON.stringify(template), todayKey,
    eventSnapshot: eventStorageSnapshot, items, selected: new Set(items.map(({ item }) => item)),
  };
  describeTemplateUpdate(count);
  renderTemplateCandidates();
  showEventStorageError(templateFutureError);
  openDialog(templateFutureDialog, null, document.querySelector("#decline-template-future"));
}

function applyTemplateUpdate() {
  if (!pendingTemplateUpdate || activeDialog !== templateFutureDialog) return;
  const { template, snapshot } = pendingTemplateUpdate;
  try {
    const current = readSavedTemplates().find((item) => item.id === template.id);
    if (!current || JSON.stringify(current) !== snapshot) {
      showEventStorageError(templateFutureError, t("Шаблон был сохранён, но затем изменён или удалён в другой вкладке. События не обновлены. Закройте окно и заново откройте актуальный шаблон."));
      return;
    }
    if (localStorage.getItem(eventStorageKey) !== pendingTemplateUpdate.eventSnapshot
      || eventStorageSnapshot !== pendingTemplateUpdate.eventSnapshot) {
      showEventStorageError(templateFutureError, t("Шаблон сохранён. События изменены в другой вкладке; обновление остановлено. Чужие изменения не перезаписаны. Закройте окно и перезагрузите страницу."));
      return;
    }
  } catch {
    showEventStorageError(templateFutureError, t("Шаблон был сохранён. Проверить хранилища не удалось; события не обновлены. Проверьте доступ и повторите попытку."));
    return;
  }
  const todayKey = localTodayKey();
  if (todayKey !== pendingTemplateUpdate.todayKey) {
    pendingTemplateUpdate.todayKey = todayKey;
    pendingTemplateUpdate.items = futureTemplateRecords(template.id, todayKey);
    const eligible = new Set(pendingTemplateUpdate.items.map(({ item }) => item));
    for (const item of pendingTemplateUpdate.selected) {
      if (!eligible.has(item)) pendingTemplateUpdate.selected.delete(item);
    }
    describeTemplateUpdate(pendingTemplateUpdate.items.length);
    renderTemplateCandidates();
    if (templateFutureApply.disabled) document.querySelector("#decline-template-future").focus();
    showEventStorageError(templateFutureError, t("Наступила новая дата. Граница будущих событий пересчитана; подтвердите обновление ещё раз."));
    return;
  }
  const { selected } = pendingTemplateUpdate;
  const targets = pendingTemplateUpdate.items.filter(({ item }) => selected.has(item));
  if (!targets.length) return;
  const historyChanges = new Map();
  const nextEvents = Object.fromEntries(Object.entries(events).map(([date, items]) => [date, items.map((item) => {
    if (!selected.has(item)) return item;
    const updated = { ...item, title: template.title, colour: template.type, description: template.description };
    storedEventRecords.set(updated, structuredClone(storedEventRecords.get(item)));
    const sourceId = eventHistoryId(item);
    if (sourceId) historyChanges.set(sourceId, historyFields(updated, date));
    return updated;
  })]));
  if (!saveYearEvents(nextEvents, templateFutureError, historyWithChanges(historyChanges))) {
    templateFutureError.textContent = t`Шаблон уже сохранён. ${templateFutureError.textContent}`;
    return;
  }
  Object.assign(events, nextEvents);
  for (const date of new Set(targets.map((target) => target.date))) refreshDate(date);
  finishTemplateUpdate(t`Шаблон сохранён. Обновлено будущих событий: ${targets.length}.`);
}

function updatePlacementSelection() {
  calendar.classList.toggle("copy-mode", Boolean(calendarPlacement));
  calendar.querySelectorAll(".calendar-cell[data-date]").forEach((cell) => {
    const selected = calendarPlacement?.dates.has(cell.dataset.date) || false;
    cell.classList.toggle("template-selected", selected);
    cell.querySelectorAll("button[data-date]").forEach((button) => {
      if (calendarPlacement) button.setAttribute("aria-pressed", String(selected));
      else button.removeAttribute("aria-pressed");
    });
  });
  if (!calendarPlacement) return;
  const count = calendarPlacement.dates.size;
  calendarPlacementMessage.textContent = t`«${calendarPlacement.record[0]}»: выберите даты в календаре. Повторное нажатие снимает выбор. Выбрано: ${count}. До подтверждения события не сохраняются.`;
  calendarPlacementConfirm.textContent = t`Разместить (${count})`;
  calendarPlacementConfirm.disabled = count === 0;
}

function stopCalendarPlacement(returnFocus = true) {
  if (!calendarPlacement) return;
  const originDate = calendarPlacement.originDate;
  calendarPlacement = null;
  calendarPlacementToast.hidden = true;
  updatePlacementSelection();
  if (returnFocus) {
    const origin = originDate && calendar.querySelector(`[data-action="open-day"][data-date="${originDate}"]`);
    const bounds = origin?.getBoundingClientRect();
    const viewport = calendarScroll.getBoundingClientRect();
    const visible = bounds && bounds.left >= Math.max(0, viewport.left)
      && bounds.right <= Math.min(innerWidth, viewport.right) && bounds.top >= 0 && bounds.bottom <= innerHeight;
    const target = originDate ? (visible ? origin : calendarScroll) : templatesButton;
    target.focus({ preventScroll: true });
  }
}

function startCalendarPlacement(record, source = {}) {
  hideEventPreview();
  closeDialog();
  setCalendarTool(null);
  calendarPlacement = { record, ...source, dates: new Set() };
  showEventStorageError(calendarPlacementError);
  calendarPlacementToast.hidden = false;
  updatePlacementSelection();
}

function startTemplatePlacement() {
  const template = templateLibrary.find((item) => item.id === activeTemplateId);
  if (!template || activeDialog !== templateDialog) return;
  // Use the saved template, as in the reference; editor drafts are not applied.
  startCalendarPlacement([template.title, template.type, template.description, "template", template.id], {
    templateId: template.id, snapshot: JSON.stringify(template),
  });
}

function copyEventRecord(event) {
  const record = structuredClone(yearlyTuple(event));
  // Extra tuple fields have no reference schema. Retain their data, but not
  // top-level record identities or thought ownership in metadata objects.
  for (const metadata of record.slice(3)) {
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) continue;
    for (const key of ["id", "eventId", "historyEventId", "placementId", "thoughtId", "sourceThought"]) delete metadata[key];
  }
  return record;
}

function startEventRepeat() {
  if (!selectedEvent || pendingDeletion || activeDialog !== cardDialog) return;
  const { key, event } = selectedEvent;
  if (!events[key]?.includes(event)) return;
  const placement = placedEvents.has(event);
  // A repeated thought becomes an ordinary event, never another placement.
  const record = copyEventRecord(event);
  startCalendarPlacement(record, { originDate: key, placementSnapshot: placement ? placementStorageSnapshot : undefined });
}

function selectPlacementDate(key) {
  const year = Number(key.slice(0, 4));
  if (!calendarPlacement || !isCalendarDate(key) || year < minimumYear || year > maximumYear) return;
  const dates = calendarPlacement.dates;
  if (dates.has(key)) dates.delete(key);
  else dates.add(key);
  updatePlacementSelection();
}

function confirmCalendarPlacement() {
  if (!calendarPlacement || !calendarPlacement.dates.size || activeDialog) return;
  const { record, templateId, snapshot, dates, placementSnapshot } = calendarPlacement;
  try {
    const current = templateId ? readSavedTemplates().find((item) => item.id === templateId) : null;
    if (templateId && (!current || JSON.stringify(current) !== snapshot)) {
      showPersistentMessage(calendarPlacementError, "Шаблон изменён или удалён в другой вкладке. Ничего не размещено. Выбор дат сохранён; отмените операцию и заново откройте нужный шаблон.");
      return;
    }
    if (placementSnapshot !== undefined && localStorage.getItem(placementStorageKey) !== placementSnapshot) {
      showPersistentMessage(calendarPlacementError, "Размещённые мысли изменились в другой вкладке. Ничего не размещено. Выбор дат сохранён; отмените операцию и обновите страницу перед повторением.");
      return;
    }
  } catch {
    showPersistentMessage(calendarPlacementError, "Не удалось проверить источник. Ничего не размещено. Выбор дат сохранён; проверьте хранилище и повторите попытку.");
    return;
  }
  const nextEvents = { ...events };
  for (const key of dates) {
    const item = { title: record[0], colour: record[1], description: record[2] ?? "" };
    const refs = yearFiles.tupleRefs(record);
    if (refs) item.yearAttachments = refs;
    storedEventRecords.set(item, structuredClone(record));
    nextEvents[key] = [...(events[key] || []), item];
  }
  // One write commits the entire batch; keep selection and memory on failure.
  if (!saveYearEvents(nextEvents, calendarPlacementError)) return;
  for (const key of dates) events[key] = nextEvents[key];
  for (const key of dates) refreshDate(key);
  stopCalendarPlacement();
}

function requestTemplateDeletion() {
  const template = templateLibrary.find((item) => item.id === activeTemplateId);
  if (!template || activeDialog !== templateDialog) return;
  document.querySelector("#template-delete-help").textContent = t`Удалить шаблон «${template.title}»? Уже созданные события и история останутся без изменений.`;
  showEventStorageError(templateDeleteError);
  openDialog(templateDeleteDialog, null, document.querySelector("#cancel-template-delete"));
}

function confirmTemplateDeletion() {
  if (activeDialog !== templateDeleteDialog || activeTemplateId === null) return;
  const index = templateLibrary.findIndex((item) => item.id === activeTemplateId);
  if (index < 0) return;
  const next = templateLibrary.filter((item) => item.id !== activeTemplateId);
  if (!writeTemplates(next, templateEditorSnapshot, templateDeleteError)) return;
  renderTemplateOptions();
  showTemplateLibrary((next[index] || next[index - 1])?.id, t("Шаблон удалён."), false);
}

function renderTemplateOptions() {
  let error = "";
  try {
    savedTemplates = readSavedTemplates();
  } catch {
    savedTemplates = [];
    error = t("Не удалось загрузить шаблоны: данные повреждены или хранилище недоступно. Сохранения не изменены. Событие можно создать вручную.");
  }
  const empty = document.createElement("option");
  empty.value = "";
  empty.textContent = error ? t("Шаблоны недоступны") : (savedTemplates.length ? t("Без шаблона") : t("Шаблонов пока нет"));
  templateSelect.replaceChildren(empty);
  for (const template of savedTemplates) {
    const option = document.createElement("option");
    option.value = template.id;
    option.textContent = `${template.title} · ${getEventColourName(template.type)}`;
    templateSelect.append(option);
  }
  templateSelect.disabled = savedTemplates.length === 0;
  templateHelp.textContent = error || (savedTemplates.length
    ? t("Шаблон заполнит название, цвет и описание. Дата останется выбранной здесь.")
    : t("Создайте шаблон в библиотеке «Шаблоны» или сохраните его из карточки события."));
}

function toEventColour(colour) {
  return `thought-${colour}`;
}

function createColourPalette(container, toValue, onSelect) {
  container.replaceChildren(...calendarPalette.map(({ value, label }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `colour-option ${value}`;
    button.dataset.colour = toValue(value);
    bindInterfaceAttribute(button, "aria-label", label);
    bindInterfaceAttribute(button, "title", label);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => onSelect(button.dataset.colour));
    return button;
  }));
}

function updateColourPalette(container, colour) {
  container.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.colour === colour));
  });
}

function setThoughtColour(colour) {
  thoughtForm.elements.colour.value = colour;
  updateColourPalette(thoughtColourPalette, colour);
}

function setEventColour(colour) {
  eventForm.elements.colour.value = colour;
  updateColourPalette(eventColourPalette, colour);
  const isLegacy = Object.hasOwn(colourNames, colour);
  legacyEventColour.hidden = !isLegacy;
  legacyEventColour.textContent = isLegacy ? t`Текущий цвет: ${getEventColourName(colour)} (сохранённый). Он останется, пока вы не выберете другой.` : "";
}

function applyEventTemplate() {
  if (editingEvent) return;
  const template = savedTemplates.find((item) => item.id === templateSelect.value);
  if (!template) return;
  nameInput.value = template.title;
  nameInput.maxLength = Math.max(60, template.title.length);
  nameInput.setCustomValidity("");
  setEventColour(template.type);
  eventForm.elements.description.value = template.description;
  eventForm.elements.description.maxLength = Math.max(240, template.description.length);
  nameInput.focus({ preventScroll: true });
}

function saveEventTemplate() {
  if (!selectedEvent || pendingDeletion || activeDialog !== cardDialog) return;
  const { title, colour: type, description } = selectedEvent.event;
  templateNotice.hidden = false;
  let store;
  try {
    store = readTemplateStore();
  } catch {
    templateNotice.textContent = t("Не удалось прочитать шаблоны: данные повреждены или хранилище недоступно. Сохранение отменено, существующие данные не изменены.");
    return;
  }
  if (findMatchingTemplate(store.items, { title, type, description })) {
    templateNotice.textContent = t`Шаблон «${title}» уже сохранён.`;
    return;
  }
  const template = { id: `template-${crypto.randomUUID()}`, title, type, description };
  if (!writeTemplates([...store.items, template], store.raw, templateNotice)) return;
  templateNotice.textContent = t`Шаблон «${title}» сохранён. Его можно выбрать при создании следующего события.`;
  templateNotice.hidden = false;
}

function getDateKey(year, monthIndex, day) {
  return `${String(year).padStart(4, "0")}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDayMonth(day, month) {
  return t`${day} ${t(monthNamesGenitive[month - 1])}`;
}

function formatDate(key) {
  const [year, month, day] = key.split("-").map(Number);
  return `${formatDayMonth(day, month)} ${String(year).padStart(4, "0")} · ${getWeekday(year, month - 1, day)}`;
}

function updateEventButton(button, key) {
  if (previewSource === button) hideEventPreview();
  const dayEvents = events[key] || [];
  if (dayEvents.length) button.setAttribute("aria-keyshortcuts", "ArrowDown");
  else button.removeAttribute("aria-keyshortcuts");
  const event = dayEvents[0];
  const hiddenCount = dayEvents.length - 1;
  button.className = event ? `cell-button event ${event.colour}` : "cell-button empty-event";
  button.classList.toggle("has-more", hiddenCount > 0);
  button.replaceChildren();
  updateEventFilter(button, key);
  if (event) {
    const label = document.createElement("span");
    label.className = "event-label";
    label.textContent = event.title;
    button.append(label);
    if (hiddenCount > 0) {
      const corner = document.createElement("span");
      corner.className = "more-corner";
      corner.setAttribute("aria-hidden", "true");
      const count = document.createElement("span");
      count.textContent = `+${hiddenCount}`;
      corner.append(count);
      button.append(corner);
    }
  }
}

function updateEventFilter(button, key) {
  const dayEvents = events[key] || [];
  const matches = dayEvents.filter((event) => selectedEventFilters.has(event.title));
  const label = dayEvents.length > 1
    ? `${eventCount(dayEvents.length)}, ${formatDate(key)}`
    : (dayEvents.length === 1
      ? t`Открыть событие «${dayEvents[0].title}», ${formatDate(key)}`
      : t`Создать событие, ${formatDate(key)}`);
  const matchSummary = selectedEventFilters.size && dayEvents.length
    ? t`; совпадений с фильтром: ${matches.length}${matches.length ? ` — ${[...new Set(matches.map((event) => event.title))].join(", ")}` : ""}`
    : "";
  button.setAttribute("aria-label", label + matchSummary);
  button.classList.toggle("is-filtered", matches.length > 0);
  button.closest(".calendar-cell")?.classList.toggle("filter-has-selected", matches.length > 0);
}

function updateYearFilters() {
  const hasFilters = selectedEventFilters.size > 0;
  calendar.classList.toggle("filter-active", hasFilters);
  dayEventList.classList.toggle("filter-active", hasFilters);
  filtersButton.classList.toggle("filter-active", hasFilters);
  filtersButton.setAttribute("aria-label", hasFilters ? t`Фильтры: выбрано ${selectedEventFilters.size}` : t("Фильтры"));
  filterSummary.textContent = t`Выбрано: ${selectedEventFilters.size}`;
  resetFiltersButton.disabled = !hasFilters;
  calendar.querySelectorAll('[data-action="open-day"]').forEach((button) => {
    updateEventFilter(button, button.dataset.date);
  });
}

function renderFilterOptions(titles) {
  filterList.replaceChildren();
  document.querySelector("#year-filters-empty").hidden = titles.size > 0;
  for (const title of titles) {
    const option = document.createElement("label");
    option.className = "filter-option";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = title;
    checkbox.checked = selectedEventFilters.has(title);
    const label = document.createElement("span");
    label.textContent = title;
    option.append(checkbox, label);
    filterList.append(option);
  }
}

function syncYearFilters() {
  const titles = new Set(Object.entries(events)
    .filter(([date]) => Number(date.slice(0, 4)) === displayedYear)
    .flatMap(([, dayEvents]) => dayEvents.map((event) => event.title)));
  for (const title of selectedEventFilters) {
    if (!titles.has(title)) selectedEventFilters.delete(title);
  }
  renderFilterOptions(titles);
  updateYearFilters();
}

function createEventButton(year, monthIndex, day) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.date = getDateKey(year, monthIndex, day);
  button.dataset.action = "open-day";
  updateEventButton(button, button.dataset.date);
  return button;
}

function createLocalDate(year, monthIndex, day) {
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  // setFullYear preserves years 0–99 instead of interpreting them as 1900–1999.
  date.setFullYear(year, monthIndex, day);
  return date;
}

function getDaysInMonth(year, monthIndex) {
  return createLocalDate(year, monthIndex + 1, 0).getDate();
}

function getWeekday(year, monthIndex, day) {
  const date = createLocalDate(year, monthIndex, day);
  return t(weekDays[(date.getDay() + 6) % 7]);
}

function applyDayState(row, date) {
  const weekday = date.getDay();
  if (weekday === 0 || weekday === 6) {
    row.classList.add("weekend");
  }

  if (date.getTime() === today.getTime()) {
    row.classList.add("today");
    row.setAttribute("aria-current", "date");
  } else if (date < today) {
    row.classList.add("past");
  }
}

const weekView = document.querySelector("#week-view");
const weekDaysContainer = document.querySelector("#week-days");
const weekNavigationButtons = [...document.querySelectorAll("[data-week-nav]")];
const weekEventDialog = document.querySelector("#week-event-dialog");
const weekEventForm = document.querySelector("#week-event-form");
const weekEventError = document.querySelector("#week-event-error");
const addWeekEventButton = document.querySelector("#add-week-event");
let weeklyEvents = [];
const weeklyEventStorageKey = "my-calendar-week-created-events-v1";
const weekLoadError = document.querySelector("#week-load-error");
const weekDeleteError = document.querySelector("#week-delete-error");
let weeklyStorageSnapshot = null;
let weeklyStorageBlocked = false;
const weekEventElements = new WeakMap();
let editingWeekEvent = null;
const deleteWeekEventButton = document.querySelector("#delete-week-event");
const weekDeleteDialog = document.querySelector("#week-delete-dialog");
let pendingWeekDeletion = null;
const weeklyColours = [
  ["#4169e1", "Синий"], ["#2999db", "Голубой"], ["#169c93", "Бирюзовый"],
  ["#39995d", "Зелёный"], ["#819a31", "Оливковый"], ["#c99919", "Жёлтый"],
  ["#d66f21", "Оранжевый"], ["#df5e45", "Коралловый"], ["#c83d46", "Красный"],
  ["#d44e87", "Розовый"], ["#9d488c", "Сливовый"], ["#754cb3", "Фиолетовый"],
  ["#4d55a7", "Индиго"], ["#536f91", "Серо-синий"], ["#8b5a3d", "Коричневый"],
  ["#687582", "Серый"],
];
let displayedWeekDate = null;
let preferredWeekday = 0;
let yearlyReturnContext = null;
const weeklyDayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const weeklyCategoryStorageKey = "my-calendar-week-categories-v1";
const defaultWeekCategory = "uncategorized";
const initialWeeklyCategories = [
  { id: "study", label: "Учёба", defaultColour: "#4169e1" },
  { id: "work", label: "Работа", defaultColour: "#39995d" },
  { id: "project", label: "Проект", defaultColour: "#c99919" },
  { id: "personal", label: "Личное", defaultColour: "#d44e87" },
  { id: "finance", label: "Финансы", defaultColour: "#169c93" },
];
let weeklyCategories = initialWeeklyCategories;
let categorySnapshot;
let categoryReadError = false;
let pendingCategoryDeletion = null;
const categoryDialog = document.querySelector("#week-categories");
const categoryDeleteDialog = document.querySelector("#week-category-delete");
const categoryName = document.querySelector("#week-category-name");
const categoryNotice = document.querySelector("#week-category-notice");
const categoryDeleteError = document.querySelector("#week-category-delete-error");
const manageCategoriesButton = document.querySelector("#manage-week-categories");

function hasOriginalCategoryLabel(category) {
  return initialWeeklyCategories.some(item => item.id === category.id && item.label === category.label);
}

function categoryDisplayName(category) {
  return hasOriginalCategoryLabel(category) ? t(category.label) : category.label;
}

function categoryOptions() {
  return [["uncategorized", t("Без категории")], ...weeklyCategories.map(item => [item.id, categoryDisplayName(item)])];
}

function weekCategoryLabel(category) {
  if (category === undefined) return t("Без категории (не задана)");
  return categoryOptions().find(([id]) => id === category)?.[1]
    ?? t`Сохранённая категория: ${category || t("(пустая строка)")}`;
}

function parseWeeklyCategories(raw) {
  if (raw === null) return initialWeeklyCategories.map((item) => ({ ...item }));
  const items = JSON.parse(raw);
  const ids = new Set();
  if (!Array.isArray(items) || items.some((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)
      || typeof item.id !== "string" || !/^[a-z][a-z0-9-]{0,39}$/.test(item.id)
      || item.id === "uncategorized" || ids.has(item.id)
      || typeof item.label !== "string" || !item.label.trim()
      || (item.defaultColour !== undefined && typeof item.defaultColour !== "string")) return true;
    ids.add(item.id);
    return false;
  })) throw new CalendarStorageError(t("Данные категорий повреждены или не поддерживаются."));
  return items;
}

function loadWeeklyCategories() {
  try {
    categorySnapshot = localStorage.getItem(weeklyCategoryStorageKey);
    weeklyCategories = parseWeeklyCategories(categorySnapshot);
  } catch { categoryReadError = true; }
}

function checkWeeklyCategories() {
  const raw = localStorage.getItem(weeklyCategoryStorageKey);
  parseWeeklyCategories(raw);
  if (categoryReadError || raw !== categorySnapshot) {
    throw new CalendarStorageError(t("Категории недоступны или изменились в другой вкладке. Скопируйте черновик и перезагрузите страницу."));
  }
}

function saveWeeklyCategories(items) {
  checkWeeklyCategories();
  const raw = JSON.stringify(items);
  localStorage.setItem(weeklyCategoryStorageKey, raw);
  categorySnapshot = raw;
  weeklyCategories = items;
}

function renderWeekCategoryOptions(category) {
  const field = weekEventForm.elements.category;
  field.replaceChildren();
  categoryOptions().forEach(([id, label]) => field.add(new Option(label, id)));
  if (!categoryOptions().some(([id]) => id === category)) {
    field.add(new Option(weekCategoryLabel(category), category ?? ""));
  }
  field.value = category ?? "";
}

function renderWeeklyCategoryList() {
  const list = document.querySelector("#week-category-list");
  list.replaceChildren();
  weeklyCategories.forEach((category) => {
    const row = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "weekly-category-swatch";
    swatch.style.backgroundColor = /^#[\da-f]{6}$/i.test(category.defaultColour || "") ? category.defaultColour : "#687582";
    swatch.setAttribute("aria-hidden", "true");
    const label = document.createElement("strong");
    label.textContent = categoryDisplayName(category);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day-secondary weekly-delete";
    button.textContent = t("Удалить");
    button.dataset.categoryId = category.id;
    button.setAttribute("aria-label", t`Удалить категорию «${categoryDisplayName(category)}»`);
    button.addEventListener("click", () => {
      pendingCategoryDeletion = category;
      showEventStorageError(categoryDeleteError);
      document.querySelector("#week-category-delete-copy").textContent = t`Удалить категорию «${categoryDisplayName(category)}»? Связанные события останутся без категории, со своими цветами и остальными данными.`;
      openDialog(categoryDeleteDialog, null, document.querySelector("#cancel-week-category-delete"));
    });
    row.append(swatch, label, button);
    list.append(row);
  });
  document.querySelector("#week-categories-empty").hidden = weeklyCategories.length > 0;
}

function returnToWeeklyCategories() {
  const id = pendingCategoryDeletion?.id;
  pendingCategoryDeletion = null;
  const button = [...categoryDialog.querySelectorAll("[data-category-id]")].find((item) => item.dataset.categoryId === id);
  openDialog(categoryDialog, null, button || categoryName);
}

manageCategoriesButton.addEventListener("click", () => {
  categoryName.value = "";
  showEventStorageError(categoryNotice);
  try { checkWeeklyCategories(); }
  catch (error) { showEventStorageError(categoryNotice, t`${storageErrorMessage(error)} Исходные данные не изменены.`); }
  renderWeeklyCategoryList();
  openDialog(categoryDialog, null, categoryName);
});

document.querySelector("#week-category-add").addEventListener("submit", (event) => {
  event.preventDefault();
  if (activeDialog !== categoryDialog || restoreNeedsReload) return;
  const label = categoryName.value.trim();
  if (!label || label.length > 32) {
    showEventStorageError(categoryNotice, t("Введите название от 1 до 32 символов, не только пробелы."));
    return;
  }
  const matchesLabel = name => name.trim().localeCompare(label, interfaceLanguage, { sensitivity: "accent" }) === 0;
  const duplicate = weeklyCategories.some(category => hasOriginalCategoryLabel(category)
    ? Object.values(interfaceMessages).some(messages => matchesLabel(messages[category.label]))
    : matchesLabel(category.label));
  if (duplicate) {
    showEventStorageError(categoryNotice, t`Категория «${label}» уже есть в списке.`);
    return;
  }
  const category = { id: `custom-${crypto.randomUUID().replaceAll("-", "")}`, label, defaultColour: "#687582" };
  try { saveWeeklyCategories([...weeklyCategories, category]); }
  catch (error) { showEventStorageError(categoryNotice, t`Не удалось добавить категорию. ${storageErrorMessage(error)} Черновик сохранён; повторите попытку после устранения причины.`); return; }
  renderWeekCategoryOptions(category.id);
  renderWeeklyCategoryList();
  categoryName.value = "";
  showEventStorageError(categoryNotice, t`Категория «${label}» добавлена и выбрана для события.`);
  categoryName.focus({ preventScroll: true });
});

document.querySelector("#confirm-week-category-delete").addEventListener("click", () => {
  if (activeDialog !== categoryDeleteDialog || !pendingCategoryDeletion || restoreNeedsReload) return;
  const category = pendingCategoryDeletion;
  let eventsUpdated = false;
  try {
    checkWeeklyCategories();
    if (weeklyStorageBlocked || localStorage.getItem(weeklyEventStorageKey) !== weeklyStorageSnapshot) {
      throw new CalendarStorageError(t("Недельные события недоступны или изменились в другой вкладке. Скопируйте черновик и перезагрузите страницу."));
    }
    const previous = editingWeekEvent;
    const next = weeklyEvents.map((item) => item.category === category.id ? { ...item, category: "uncategorized" } : item);
    if (next.some((item, index) => item !== weeklyEvents[index])) {
      const editedIndex = weeklyEvents.indexOf(previous);
      if (!saveWeeklyEvents(next, categoryDeleteError)) return;
      eventsUpdated = true;
      if (editedIndex >= 0) editingWeekEvent = next[editedIndex];
      renderWeekEvents();
      if (editingWeekEvent) dialogOpener = weekEventElements.get(editingWeekEvent) || addWeekEventButton;
      if (weekEventForm.elements.category.value === category.id) renderWeekCategoryOptions("uncategorized");
    }
    // Events first: if the category write fails, the category remains and deletion is retryable.
    saveWeeklyCategories(weeklyCategories.filter((item) => item.id !== category.id));
  } catch (error) {
    showEventStorageError(categoryDeleteError, t`${eventsUpdated ? t("Связанные события уже сохранены без категории. ") : ""}Категория не удалена. ${storageErrorMessage(error)} Повторите попытку после устранения причины.`);
    return;
  }
  if (weekEventForm.elements.category.value === category.id) renderWeekCategoryOptions("uncategorized");
  else renderWeekCategoryOptions(weekEventForm.elements.category.value === "" && editingWeekEvent?.category === undefined
    ? undefined : weekEventForm.elements.category.value);
  renderWeeklyCategoryList();
  showEventStorageError(categoryNotice, t`Категория «${categoryDisplayName(category)}» удалена. События сохранены.`);
  returnToWeeklyCategories();
});
const weekSettingsDialog = document.querySelector("#week-settings");
const weekSettingsButton = document.querySelector("#open-week-settings");
const firstDaySelect = document.querySelector("#first-day-select");
const weekSettingsError = document.querySelector("#week-settings-error");
const rangeStartSelect = document.querySelector("#range-start-select");
const rangeEndSelect = document.querySelector("#range-end-select");
const timeStepSelect = document.querySelector("#time-step-select");
const weekBackgroundInput = document.querySelector("#week-background");
const defaultWeekBackground = weekBackgroundInput.defaultValue;
let weekTimeStep = 30;
const validRangeStarts = Array.from({ length: 24 }, (_, hour) => hour * 60);
const validRangeEnds = Array.from({ length: 24 }, (_, hour) => (hour + 1) * 60);
let weekRange = { rangeStart: 360, rangeEnd: 1320 };
let firstWeekDay = "mon";
let weekSettingsSnapshot;

function savedFirstWeekDay(settings) {
  return weeklyDayKeys.includes(settings.firstDay) ? settings.firstDay : "mon";
}

function savedWeekTimeStep(settings) {
  return [15, 30].includes(Number(settings.timeStep)) ? Number(settings.timeStep) : 30;
}

function savedWeekRange(settings) {
  const minutes = (value) => typeof value === "number" || (typeof value === "string" && /^\d+$/.test(value)) ? Number(value) : NaN;
  const start = minutes(settings.rangeStart);
  const end = minutes(settings.rangeEnd);
  const rangeStart = validRangeStarts.includes(start) ? start : 360;
  const rangeEnd = validRangeEnds.includes(end) ? end : 1320;
  return rangeEnd > rangeStart ? { rangeStart, rangeEnd } : { rangeStart: 360, rangeEnd: 1320 };
}

function savedWeekBackground(settings) {
  const value = settings.calendarBackground;
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value.toLowerCase() : defaultWeekBackground;
}

function applyWeekBackground(colour) {
  weekDaysContainer.style.setProperty("--week-background", colour);
  if (colour === defaultWeekBackground) {
    delete weekDaysContainer.dataset.gridLines;
    return;
  }
  const [red, green, blue] = colour.slice(1).match(/../g).map(channel => parseInt(channel, 16));
  const brightness = 0.299 * red + 0.587 * green + 0.114 * blue;
  weekDaysContainer.dataset.gridLines = brightness < 128 ? "light" : "dark";
}

function loadWeekSettings() {
  try {
    const settings = readYearSettings();
    firstWeekDay = savedFirstWeekDay(settings);
    weekRange = savedWeekRange(settings);
    weekTimeStep = savedWeekTimeStep(settings);
    applyWeekBackground(savedWeekBackground(settings));
  } catch { /* Display defaults; opening settings reports the read error. */ }
}

function syncWeekRangeOptions() {
  const start = Number(rangeStartSelect.value);
  const end = Number(rangeEndSelect.value);
  [...rangeStartSelect.options].forEach((option) => { option.disabled = Number(option.value) >= end; });
  [...rangeEndSelect.options].forEach((option) => { option.disabled = Number(option.value) <= start; });
}

const weekGridScroller = weekDaysContainer.parentElement;
let weekGridHeight = 0;
let weekGridViewportHeight = 0;
let weekGridMinute = 0;
let weekGridResizeFrame = 0;

function resizeWeekGrid(scrollToRange = false, behavior = "instant") {
  if (weekView.hidden) return;
  const heading = weekDaysContainer.querySelector(".weekly-day-title");
  if (!heading) return;
  // clientHeight excludes borders and the horizontal scrollbar.
  const viewportHeight = weekGridScroller.clientHeight;
  const availableHeight = viewportHeight - heading.getBoundingClientRect().height;
  if (availableHeight <= 0) return;
  const height = Math.round(Math.max(360, availableHeight) * 1440 / Math.max(60, weekRange.rangeEnd - weekRange.rangeStart));
  const pixelsPerMinute = height / 1440;
  const minute = scrollToRange ? weekRange.rangeStart : weekGridMinute;
  if (height !== weekGridHeight || scrollToRange) {
    if (height !== weekGridHeight) {
      weekDaysContainer.style.setProperty("--week-hour-height", `${height / 24}px`);
      weekGridHeight = height;
    }
    weekGridScroller.scrollTo({ top: minute * pixelsPerMinute, behavior });
  }
  weekGridViewportHeight = viewportHeight;
  weekGridMinute = weekGridScroller.scrollTop / pixelsPerMinute;
}

function scheduleWeekGridResize() {
  if (weekView.hidden || weekGridResizeFrame) return;
  weekGridResizeFrame = requestAnimationFrame(() => {
    weekGridResizeFrame = 0;
    resizeWeekGrid();
  });
}

weekGridScroller.addEventListener("scroll", () => {
  // Retain the time before a resize can clamp the old grid's scroll position.
  if (!weekView.hidden && weekGridHeight && weekGridScroller.clientHeight === weekGridViewportHeight) {
    weekGridMinute = weekGridScroller.scrollTop / (weekGridHeight / 1440);
  }
}, { passive: true });
new ResizeObserver(scheduleWeekGridResize).observe(weekGridScroller);

const weekRangeButton = document.querySelector("#week-return-to-range");
weekRangeButton.addEventListener("click", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  resizeWeekGrid(true, reduceMotion ? "instant" : "smooth");
});

function applyWeekRange(scrollToRange = true) {
  resizeWeekGrid(scrollToRange);
  const label = `${formatWeekTime(weekRange.rangeStart)}–${formatWeekTime(weekRange.rangeEnd)}`;
  document.querySelector("#week-range-info").textContent = t`Основной диапазон: ${label}`;
  weekRangeButton.textContent = t`Диапазон · ${label}`;
  weekRangeButton.setAttribute("aria-label", t`Вернуться к диапазону ${label}`);
}

function openWeekSettings() {
  if (weekView.hidden || activeDialog || restoreNeedsReload) return;
  weekSettingsSnapshot = undefined;
  weekLanguage.value = interfaceLanguage;
  weekBackgroundInput.value = weekDaysContainer.style.getPropertyValue("--week-background") || defaultWeekBackground;
  firstDaySelect.value = firstWeekDay;
  timeStepSelect.value = String(weekTimeStep);
  let range = weekRange;
  showEventStorageError(weekSettingsError);
  try {
    weekSettingsSnapshot = localStorage.getItem(settingsStorageKey);
    const settings = parseYearSettings(weekSettingsSnapshot);
    weekLanguage.value = savedLanguage(settings);
    firstDaySelect.value = savedFirstWeekDay(settings);
    timeStepSelect.value = String(savedWeekTimeStep(settings));
    range = savedWeekRange(settings);
    weekBackgroundInput.value = savedWeekBackground(settings);
  } catch {
    showEventStorageError(weekSettingsError, t("Не удалось прочитать настройки. Исходные данные не изменены. Проверьте доступ к хранилищу или исправьте повреждённые данные и повторите попытку."));
  }
  rangeStartSelect.value = String(range.rangeStart);
  rangeEndSelect.value = String(range.rangeEnd);
  syncWeekRangeOptions();
  weekSettingsButton.setAttribute("aria-expanded", "true");
  openDialog(weekSettingsDialog, weekSettingsButton, firstDaySelect);
}

function saveWeekSettings() {
  if (activeDialog !== weekSettingsDialog || restoreNeedsReload) return;
  const selected = firstDaySelect.value;
  if (!weeklyDayKeys.includes(selected)) return;
  const timeStep = Number(timeStepSelect.value);
  if (![15, 30].includes(timeStep)) {
    showEventStorageError(weekSettingsError, t("Выберите шаг времени: 15 или 30 минут."));
    return;
  }
  const rangeStart = Number(rangeStartSelect.value);
  const rangeEnd = Number(rangeEndSelect.value);
  if (rangeStartSelect.value === "" || rangeEndSelect.value === ""
    || !validRangeStarts.includes(rangeStart) || !validRangeEnds.includes(rangeEnd) || rangeEnd <= rangeStart) {
    showEventStorageError(weekSettingsError, t("Выберите начало от 00:00 до 23:00 и конец от 01:00 до 24:00 с шагом один час. Конец должен быть позже начала."));
    return;
  }
  if (!saveSettings(weekSettingsSnapshot, weekLanguage.value, settings => {
    const range = savedWeekRange(settings);
    if (rangeStart !== range.rangeStart || rangeEnd !== range.rangeEnd) {
      Object.assign(settings, { rangeStart, rangeEnd });
    }
    if (selected !== savedFirstWeekDay(settings)) settings.firstDay = selected;
    if (timeStep !== savedWeekTimeStep(settings)) settings.timeStep = timeStep;
    if (weekBackgroundInput.value !== savedWeekBackground(settings)) settings.calendarBackground = weekBackgroundInput.value;
  }, weekSettingsError)) return;

  const reposition = firstWeekDay !== selected || weekRange.rangeStart !== rangeStart || weekRange.rangeEnd !== rangeEnd;
  firstWeekDay = selected;
  applyWeekBackground(weekBackgroundInput.value);
  weekRange = { rangeStart, rangeEnd };
  weekTimeStep = timeStep;
  closeDialog();
  refreshLanguage(weekLanguage.value);
  renderSelectedWeek(displayedWeekDate, getSelectedWeek(displayedWeekDate));
  if (reposition) scrollToSelectedWeekday();
  applyWeekRange(reposition);
}

// JS weekday numbers remain absolute; only their column positions depend on firstDay.
function weekDayOffset(weekday) {
  return (weekday - weeklyDayKeys.indexOf(firstWeekDay) + 7) % 7;
}

weekSettingsButton.addEventListener("click", openWeekSettings);
document.querySelector("#save-week-settings").addEventListener("click", saveWeekSettings);
for (const [select, values] of [[rangeStartSelect, validRangeStarts], [rangeEndSelect, validRangeEnds]]) {
  values.forEach((minutes) => select.add(new Option(formatWeekTime(minutes), String(minutes))));
  select.addEventListener("change", () => {
    const start = Number(rangeStartSelect.value);
    const end = Number(rangeEndSelect.value);
    if (rangeStartSelect.value !== "" && rangeEndSelect.value !== ""
      && validRangeStarts.includes(start) && validRangeEnds.includes(end) && end <= start) {
      if (select === rangeStartSelect) rangeEndSelect.value = String(start + 60);
      else rangeStartSelect.value = String(end - 60);
    }
    syncWeekRangeOptions();
  });
}

function weeklyDayKey(date) {
  const [year, month, day] = date.split("-").map(Number);
  return ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][createLocalDate(year, month - 1, day).getDay()];
}

function parseWeeklyEvents(raw) {
  if (raw === null) return [];
  return validateWeeklyRecords(JSON.parse(raw));
}

function validateWeeklyRecords(records) {
  if (!Array.isArray(records)) throw new Error("Invalid weekly collection");
  const ids = new Set();
  for (const record of records) {
    if (!record || typeof record !== "object" || Array.isArray(record)
      || typeof record.id !== "string" || !record.id.trim() || ids.has(record.id)
      || !isCalendarDate(record.date) || record.date < "0001-01-01" || record.date > "9999-12-31"
      || (record.day !== undefined && record.day !== weeklyDayKey(record.date))
      || !Number.isInteger(record.start) || !Number.isInteger(record.end)
      || record.start < 0 || record.end > 1440 || record.end <= record.start
      || typeof record.title !== "string" || !record.title.trim()
      || (record.description !== undefined && typeof record.description !== "string")
      || (record.category !== undefined && typeof record.category !== "string")
      || typeof record.colour !== "string" || !/^#[0-9a-f]{6}$/i.test(record.colour)) {
      throw new Error("Unsupported weekly record");
    }
    ids.add(record.id);
  }
  // Retain complete records, including fields unknown to this version.
  return records;
}

function loadWeeklyEvents() {
  try {
    weeklyStorageSnapshot = localStorage.getItem(weeklyEventStorageKey);
    weeklyEvents = parseWeeklyEvents(weeklyStorageSnapshot);
  } catch {
    weeklyStorageBlocked = true;
    showPersistentMessage(weekLoadError, "Не удалось загрузить недельные события: хранилище недоступно или данные повреждены либо не поддерживаются. Каждой записи нужна полная дата, одного дня недели недостаточно. Исходные данные не изменены; запись заблокирована. После восстановления данных или доступа перезагрузите страницу.");
  }
}

function saveWeeklyEvents(nextEvents, errorElement) {
  if (restoreNeedsReload) return false;
  if (weeklyStorageBlocked) {
    showEventStorageError(errorElement, weekLoadError.textContent);
    return false;
  }
  try {
    checkWeekJournal();
    if (localStorage.getItem(weeklyEventStorageKey) !== weeklyStorageSnapshot) {
      showEventStorageError(errorElement, t("Недельные события изменились в другой вкладке после загрузки страницы. Запись остановлена. Скопируйте черновик и перезагрузите страницу, чтобы работать с актуальными данными."));
      return false;
    }
    const serialized = JSON.stringify(nextEvents);
    localStorage.setItem(weeklyEventStorageKey, serialized);
    weeklyStorageSnapshot = serialized;
    weeklyEvents = nextEvents;
  } catch {
    showEventStorageError(errorElement, t("Не удалось сохранить недельные события. Записи и черновик не изменены. Проверьте доступ к хранилищу и свободное место; повторите попытку или отмените действие."));
    return false;
  }
  showEventStorageError(errorElement);
  return true;
}

function formatWeekTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function parseWeekTime(value, allowEndOfDay = false, step = weekTimeStep) {
  if (allowEndOfDay && value === "24:00") return 1440;
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
  const [hour, minute] = value.split(":").map(Number);
  const minutes = hour * 60 + minute;
  return minutes % step === 0 ? minutes : NaN;
}

function setWeekEventColour(colour) {
  weekEventForm.elements.colour.value = colour;
  weekEventForm.querySelectorAll("[data-week-colour]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.weekColour === colour));
  });
}

const weeklyTemplateStorageKey = "my-calendar-year-templates-v1";
const weekTemplateSelect = document.querySelector("#week-template-select");
const weekTemplateNotice = document.querySelector("#week-template-notice");
let weekTemplates = [];
let weekTemplateSnapshot;
let weekTemplateReadError = false;
let appliedWeekTemplate = null;
let beforeWeekTemplate = null;
let appliedWeekTemplateValue = "";

function weeklyTemplateCategory(template) {
  return template.type ?? template.category ?? "uncategorized";
}

function parseWeeklyTemplates(raw) {
  if (raw === null) return [];
  const items = JSON.parse(raw);
  if (!Array.isArray(items) || items.some((item) => !item || typeof item !== "object" || Array.isArray(item)
    || typeof item.title !== "string" || !item.title.trim()
    || ["description", "type", "category"].some((key) => item[key] !== undefined && typeof item[key] !== "string")
    || (item.colour !== undefined && typeof item.colour !== "string"))) {
    throw new CalendarStorageError(t("Хранилище недельных шаблонов повреждено или не поддерживается."));
  }
  return items;
}

function checkWeekTemplates() {
  if (weekTemplateReadError) throw new CalendarStorageError(t("Не удалось прочитать шаблоны. Закройте и снова откройте форму после восстановления доступа или данных."));
  if (localStorage.getItem(weeklyTemplateStorageKey) !== weekTemplateSnapshot) {
    throw new CalendarStorageError(t("Шаблоны изменились в другой вкладке. Скопируйте черновик и снова откройте форму для загрузки актуальных данных."));
  }
}

function renderWeekTemplates() {
  weekTemplateSelect.replaceChildren(new Option(weekTemplates.length ? t("Без шаблона") : t("Шаблонов пока нет"), ""));
  weekTemplates.forEach((template, index) => {
    weekTemplateSelect.add(new Option(`${template.title} · ${weekCategoryLabel(weeklyTemplateCategory(template))}`, String(index)));
  });
  weekTemplateSelect.disabled = weekTemplateReadError || !weekTemplates.length;
}

function setWeekTextFields(title, description) {
  const fields = weekEventForm.elements;
  const input = document.createElement(/[\r\n]/.test(title) ? "textarea" : "input");
  input.name = "title";
  input.required = true;
  input.placeholder = t("Например: тренировка");
  input.maxLength = Math.max(60, title.length);
  input.value = title;
  fields.title.replaceWith(input);
  fields.description.maxLength = Math.max(240, description.length);
  fields.description.value = description;
}

weekTemplateSelect.addEventListener("change", () => {
  if (activeDialog !== weekEventDialog || editingWeekEvent || restoreNeedsReload) return;
  const fields = weekEventForm.elements;
  const help = document.querySelector("#week-template-help");
  if (weekTemplateSelect.value === "") {
    if (beforeWeekTemplate) {
      setWeekTextFields(beforeWeekTemplate.title, beforeWeekTemplate.description);
      renderWeekCategoryOptions(beforeWeekTemplate.category);
      manualWeekColour = beforeWeekTemplate.manualColour;
      setWeekEventColour(beforeWeekTemplate.colour);
    }
    appliedWeekTemplate = null;
    beforeWeekTemplate = null;
    appliedWeekTemplateValue = "";
    help.textContent = t("Шаблон не меняет дату и время события.");
    return;
  }
  try { checkWeekTemplates(); checkWeeklyCategories(); }
  catch (error) {
    weekTemplateSelect.value = appliedWeekTemplateValue;
    showEventStorageError(weekTemplateNotice, storageErrorMessage(error));
    return;
  }
  const template = weekTemplates[Number(weekTemplateSelect.value)];
  if (!template) return;
  beforeWeekTemplate ??= { title: fields.title.value, description: fields.description.value, category: fields.category.value, colour: fields.colour.value, manualColour: manualWeekColour };
  const category = weeklyTemplateCategory(template);
  const defaultColour = weeklyCategories.find((item) => item.id === category)?.defaultColour;
  const colour = /^#[\da-f]{6}$/i.test(template.colour || "") ? template.colour
    : /^#[\da-f]{6}$/i.test(defaultColour || "") ? defaultColour : "#687582";
  appliedWeekTemplate = { title: template.title, description: template.description ?? "", category, colour };
  setWeekTextFields(appliedWeekTemplate.title, appliedWeekTemplate.description);
  renderWeekCategoryOptions(category);
  if (!manualWeekColour) updateSuggestedWeekColour();
  appliedWeekTemplateValue = weekTemplateSelect.value;
  help.textContent = t`Шаблон заполнил название, категорию, цвет и описание.${typeof template.timeHint === "string" && /^\d{2}:\d{2}$/.test(template.timeHint) ? t` Обычное время: ${template.timeHint}.` : ""}${Number.isFinite(template.duration) && template.duration > 0 ? t` Обычная длительность: ${template.duration} мин.` : ""} Дата и время остались выбранными здесь.`;
  showEventStorageError(weekTemplateNotice);
  fields.title.focus({ preventScroll: true });
});

document.querySelector("#save-week-template").addEventListener("click", () => {
  if (activeDialog !== weekEventDialog || restoreNeedsReload) return;
  const fields = weekEventForm.elements;
  const title = fields.title.value.trim();
  if (!title) { showEventStorageError(weekTemplateNotice, t("Сначала укажите название события, не только пробелы.")); fields.title.focus(); return; }
  const type = fields.category.value;
  const description = fields.description.value.trim();
  try {
    checkWeekTemplates();
    checkWeeklyCategories();
    if (weekTemplates.some((item) => item.title === title && weeklyTemplateCategory(item) === type && (item.description ?? "") === description)) {
      showEventStorageError(weekTemplateNotice, t("Такой шаблон уже сохранён. Само событие не изменилось."));
      return;
    }
    // Hints retain exact saved minutes, independently of the current input increment.
    const minutes = (value) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : value === "24:00" ? 1440 : NaN;
    const start = minutes(fields.start.value);
    const end = minutes(fields.end.value);
    const template = { title, type, description, colour: fields.colour.value, calendar: "week",
      duration: Number.isFinite(start) && end > start ? end - start : null,
      timeHint: Number.isFinite(start) && start < 1440 ? fields.start.value : null };
    const next = [...weekTemplates, template];
    const raw = JSON.stringify(next);
    localStorage.setItem(weeklyTemplateStorageKey, raw);
    weekTemplates = next;
    weekTemplateSnapshot = raw;
    const selected = weekTemplateSelect.value;
    renderWeekTemplates();
    weekTemplateSelect.value = selected;
    showEventStorageError(weekTemplateNotice, t("Шаблон сохранён. Само событие не сохранено этим действием."));
  } catch (error) { showEventStorageError(weekTemplateNotice, t`Не удалось сохранить шаблон. ${storageErrorMessage(error)} Черновик сохранён.`); }
});

function openWeekEventForm(eventToEdit = null, opener = addWeekEventButton, initialSlot = null) {
  if (weekView.hidden || activeDialog || restoreNeedsReload) return;
  if (eventToEdit && !weeklyEvents.includes(eventToEdit)) return;
  editingWeekEvent = eventToEdit;
  pendingWeekDeletion = null;
  deleteWeekEventButton.hidden = !eventToEdit;
  weekEventForm.reset();
  manualWeekColour = false;
  appliedWeekTemplate = null;
  beforeWeekTemplate = null;
  appliedWeekTemplateValue = "";
  weekTemplates = [];
  weekTemplateReadError = false;
  showEventStorageError(weekTemplateNotice);
  try {
    weekTemplateSnapshot = localStorage.getItem(weeklyTemplateStorageKey);
    weekTemplates = parseWeeklyTemplates(weekTemplateSnapshot);
  } catch {
    weekTemplateReadError = true;
    showEventStorageError(weekTemplateNotice, t("Не удалось загрузить недельные шаблоны. Хранилище недоступно или повреждено; оно не будет перезаписано. Обычное событие можно сохранить отдельно."));
  }
  renderWeekTemplates();
  document.querySelector("#week-template-field").hidden = Boolean(eventToEdit);
  document.querySelector("#week-template-help").textContent = t("Шаблон не меняет дату и время события. «Без шаблона» возвращает поля до применения.");
  weekEventError.hidden = true;
  weekEventError.textContent = "";
  document.querySelector("#week-event-title").textContent = eventToEdit ? t("Редактировать событие") : t("Новое событие");
  weekEventForm.querySelector('[type="submit"]').textContent = eventToEdit ? t("Сохранить изменения") : t("Сохранить событие");
  const fields = weekEventForm.elements;
  setWeekTextFields(eventToEdit?.title || "", eventToEdit?.description || "");
  fields.date.replaceChildren();
  getSelectedWeek(displayedWeekDate).filter(Boolean).forEach((date) => {
    fields.date.add(new Option(formatDate(date), date));
  });
  fields.date.value = eventToEdit?.date || initialSlot?.date || displayedWeekDate;
  renderWeekCategoryOptions(eventToEdit ? eventToEdit.category : defaultWeekCategory);
  for (const [field, first, last] of [[fields.start, 0, 1440 - weekTimeStep], [fields.end, weekTimeStep, 1440]]) {
    field.replaceChildren();
    for (let minutes = first; minutes <= last; minutes += weekTimeStep) {
      const time = formatWeekTime(minutes);
      field.add(new Option(time, time));
    }
    const savedTime = eventToEdit?.[field.name];
    if (savedTime !== undefined && savedTime % weekTimeStep !== 0) {
      const time = formatWeekTime(savedTime);
      field.add(new Option(t`${time} · сохранённое время`, time));
    }
  }
  fields.title.value = eventToEdit?.title || "";
  fields.description.value = eventToEdit?.description || "";
  fields.start.value = formatWeekTime(eventToEdit?.start ?? initialSlot?.start ?? 1080);
  fields.end.value = formatWeekTime(eventToEdit?.end ?? initialSlot?.end ?? (1080 + weekTimeStep));
  setWeekEventColour(eventToEdit?.colour || weeklyColours[0][0]);
  if (!eventToEdit) {
    try { draftColourRules = readWeekColourRules().rules; }
    catch (error) { draftColourRules = null; showEventStorageError(weekEventError, storageErrorMessage(error)); }
  }
  openDialog(weekEventDialog, opener, fields.title);
}

function validateWeekEventFields(record, source, step) {
  if (!record.title.trim()) return t("Введите название события: одних пробелов недостаточно.");
  if (!categoryOptions().some(([id]) => id === record.category)
    && (!source || record.category !== source.category)) return t("Выберите категорию события.");
  if (record.title.length > Math.max(60, source?.title.length || 0)
    || record.description.length > Math.max(240, source?.description?.length || 0)) return t("Название — до 60 символов, описание — до 240; длинные сохранённые значения можно сохранить без сокращения.");
  if (!Number.isFinite(record.start) || !Number.isFinite(record.end) || record.end <= record.start) {
    if (step) return t`Выберите начало и конец с шагом ${step} минут. Конец должен быть позже начала, не позднее 24:00.`;
    return t("Укажите время в формате ЧЧ:ММ. Конец должен быть позже начала; 24:00 допустимо только для конца.");
  }
  if (!weeklyColours.some(([colour]) => colour === record.colour) && record.colour !== source?.colour) return t("Выберите цвет события.");
  return "";
}

function weekEventsOverlap(a, b) {
  return a.date === b.date && a.start < b.end && b.start < a.end;
}

function weekOverlapMessage(record, conflict) {
  return t`${formatDate(record.date)}: интервал пересекается с «${conflict.title}» (${formatWeekTime(conflict.start)}–${formatWeekTime(conflict.end)}). Выберите другое время.`;
}

function validateWeekEvent(record, ignoredEvent = null) {
  if (!getSelectedWeek(displayedWeekDate).includes(record.date) || !isCalendarDate(record.date)) {
    return t("Выберите действительную дату этой недели.");
  }
  const error = validateWeekEventFields(record, ignoredEvent || appliedWeekTemplate, weekTimeStep);
  if (error) return error;
  const conflict = weeklyEvents.find(event => event !== ignoredEvent && weekEventsOverlap(event, record));
  return conflict ? weekOverlapMessage(record, conflict) : "";
}

function newWeeklyEvent(record) {
  return { ...record, id: `created-${crypto.randomUUID()}`, day: weeklyDayKey(record.date) };
}

const planButton = document.querySelector("#import-monthly-plan");
const planFile = document.querySelector("#monthly-plan-file");
const planDialog = document.querySelector("#monthly-plan-dialog");
const planList = document.querySelector("#monthly-plan-rows");
const planSummary = document.querySelector("#monthly-plan-summary");
const planError = document.querySelector("#monthly-plan-error");
const planConfirm = document.querySelector("#confirm-monthly-plan");
let planPreview = null;

function validatePlanHeader(plan) {
  if (plan?.format !== "my-calendar-monthly-plan" || plan.version !== 1) {
    return t("Нужен JSON-файл my-calendar-monthly-plan версии 1.");
  }
  if (plan.timeZone !== "Europe/Berlin") return t("В плане должен быть указан часовой пояс Europe/Berlin.");
  if (typeof plan.month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(plan.month) || plan.month.startsWith("0000")) {
    return t("Укажите месяц в формате ГГГГ-ММ, год от 0001 до 9999.");
  }
  if (!Array.isArray(plan.events)) return t("Поле events должно быть массивом.");
  return "";
}

function reviewPlanRow(input, month, repeatedIds, rules) {
  const row = { input, status: "invalid", selected: false };
  if (typeof input?.sourceId !== "string" || !input.sourceId.trim()) {
    row.reason = t("Укажите непустой строковый sourceId.");
    return row;
  }
  const matches = weeklyEvents.filter(event => event.sourceId === input.sourceId);
  if (repeatedIds.has(input.sourceId) || matches.length > 1) {
    row.reason = t("sourceId встречается несколько раз в файле или календаре.");
    return row;
  }
  const previous = matches[0];
  row.previous = previous;
  if (typeof input.date !== "string" || !input.date.startsWith(month + "-") || !isCalendarDate(input.date)) {
    row.reason = t("Нужна действительная дата указанного месяца в формате ГГГГ-ММ-ДД.");
    return row;
  }
  if (typeof input.title !== "string" || (Object.hasOwn(input, "description") && typeof input.description !== "string")) {
    row.reason = t("Название и описание должны быть текстом.");
    return row;
  }
  if (/[\r\n]/.test(input.title)) {
    row.reason = t("Введите название в одну строку. Переводы строк можно использовать в описании.");
    return row;
  }
  const record = {
    ...(previous || { category: defaultWeekCategory, colour: rules.get(input.title) ?? weeklyColours[0][0] }),
    sourceId: input.sourceId, date: input.date, title: input.title, description: input.description ?? "",
    start: parseWeekTime(input.start, false, 1), end: parseWeekTime(input.end, true, 1),
  };
  const error = validateWeekEventFields(record, previous);
  if (error) {
    row.reason = error;
    return row;
  }
  row.record = record;
  const sameSlotAndTitle = event => event.date === record.date && event.start === record.start
    && event.end === record.end && event.title === record.title;
  const alreadyPresent = previous
    ? sameSlotAndTitle(previous) && (previous.description ?? "") === record.description
    : weeklyEvents.some(event => !event.sourceId && sameSlotAndTitle(event));
  if (alreadyPresent) {
    row.status = "existing";
    return row;
  }
  const conflict = weeklyEvents.find(event => event !== previous && weekEventsOverlap(event, record));
  if (conflict) {
    row.status = "conflict";
    row.reason = weekOverlapMessage(record, conflict);
  } else {
    row.status = previous ? "changed" : "new";
    row.selected = !previous;
  }
  return row;
}

function reviewMonthlyPlan(plan, rules) {
  const ids = new Set();
  const repeated = new Set();
  for (const input of plan.events) {
    const id = input?.sourceId;
    if (typeof id !== "string") continue;
    if (ids.has(id)) repeated.add(id);
    ids.add(id);
  }
  const rows = plan.events.map(input => reviewPlanRow(input, plan.month, repeated, rules));
  // Mark both sides of an overlap, independently of file order.
  const timed = rows.filter(row => row.record).sort((a, b) =>
    a.record.date.localeCompare(b.record.date) || a.record.start - b.record.start);
  let longest;
  for (const row of timed) {
    if (longest && weekEventsOverlap(row.record, longest.record)) {
      for (const [item, other] of [[row, longest], [longest, row]]) {
        if (item.status !== "existing") item.status = "conflict";
        item.selected = false;
        item.reason = t`Пересечение внутри файла с записью ${other.record.sourceId}.`;
      }
      if (row.record.end > longest.record.end) longest = row;
    } else longest = row;
  }
  return rows;
}

function updatePlanConfirmation() {
  const count = planPreview.rows.filter(row => row.selected).length;
  planConfirm.disabled = count === 0;
  planConfirm.textContent = t`Применить (${count})`;
}

function renderPlanRow(row) {
  const item = document.createElement("li");
  const statuses = { new: "Новое", existing: "Уже добавлено", changed: "Изменено", conflict: "Конфликт", invalid: "Некорректная запись" };
  const heading = document.createElement("strong");
  heading.textContent = [t(statuses[row.status]), row.input?.sourceId].filter(value => typeof value === "string").join(" · ");
  item.append(heading);
  function line(text) {
    const p = document.createElement("p");
    p.textContent = text;
    item.append(p);
  }
  if (row.previous && row.status !== "existing") {
    const old = row.previous;
    line(t`Сохранено: ${formatDate(old.date)} · ${formatWeekTime(old.start)}–${formatWeekTime(old.end)} · ${old.title}\n${old.description ?? ""}`);
  }
  const input = row.input || {};
  const text = value => typeof value === "string" ? value : "—";
  const date = row.record ? formatDate(row.record.date) : text(input.date);
  line(t`В файле: ${date} · ${text(input.start)}–${text(input.end)} · ${text(input.title)}\n${text(input.description ?? "")}`);
  if (row.reason) line(row.reason);
  if (row.status === "changed") {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = row.selected;
    checkbox.addEventListener("change", () => {
      row.selected = checkbox.checked;
      updatePlanConfirmation();
    });
    label.append(checkbox, " ", t`Заменить запись ${input.sourceId}`);
    item.append(label);
  }
  return item;
}

planButton.addEventListener("click", () => planFile.click());
planFile.addEventListener("change", async () => {
  const file = planFile.files[0];
  planFile.value = "";
  if (!file || activeDialog || weekView.hidden || restoreNeedsReload) return;
  const preview = { snapshot: weeklyStorageSnapshot, rows: [] };
  planPreview = preview;
  resetPlanMode();
  planList.replaceChildren();
  showEventStorageError(planError);
  updatePlanConfirmation();
  planSummary.textContent = t("Чтение и проверка файла…");
  openDialog(planDialog, planButton, document.querySelector("#cancel-monthly-plan"));
  let content;
  try { content = await file.text(); }
  catch { /* Report the read failure only if this preview is still open. */ }
  if (planPreview !== preview) return;
  planSummary.textContent = file.name;
  try {
    if (content === undefined) throw new CalendarStorageError(t("Не удалось прочитать файл. Выберите его ещё раз."));
    let plan;
    try { plan = JSON.parse(content); }
    catch { throw new CalendarStorageError(t("Файл не содержит корректный JSON.")); }
    const error = validatePlanHeader(plan);
    if (error) throw new CalendarStorageError(error);
    checkPlanSnapshot(preview);
    preview.plan = plan;
    preview.rows = reviewMonthlyPlan(plan, readWeekColourRules().rules);
    preparePlanMode(preview);
  } catch (error) { showEventStorageError(planError, storageErrorMessage(error)); }
});

function checkPlanSnapshot(preview) {
  if (weeklyStorageBlocked) throw new CalendarStorageError(weekLoadError.textContent);
  if (preview.snapshot !== weeklyStorageSnapshot || localStorage.getItem(weeklyEventStorageKey) !== preview.snapshot) {
    throw new CalendarStorageError(t("Недельные события изменились. Закройте предпросмотр, перезагрузите страницу и выберите файл снова."));
  }
  checkWeeklyCategories();
}

planConfirm.addEventListener("click", () => {
  if (activeDialog !== planDialog || !planPreview || planConfirm.disabled) return;
  if (planPreview.replacement) {
    confirmPlanReplacement(planPreview);
    return;
  }
  try {
    checkPlanSnapshot(planPreview);
    const rules = readWeekColourRules().rules;
    for (const { selected, previous, record } of planPreview.rows) {
      if (selected && !previous && record.colour !== (rules.get(record.title) ?? weeklyColours[0][0])) throw colourRulesChanged();
    }
  }
  catch (error) { showEventStorageError(planError, storageErrorMessage(error)); return; }
  const replacements = new Map();
  const additions = [];
  for (const { selected, record, previous } of planPreview.rows) {
    if (!selected) continue;
    if (previous) replacements.set(previous, { ...record, day: weeklyDayKey(record.date) });
    else additions.push(newWeeklyEvent(record));
  }
  const next = weeklyEvents.map(event => replacements.get(event) || event).concat(additions);
  if (!saveWeeklyEvents(next, planError)) return;
  const unchanged = planPreview.rows.filter(row => row.previous && row.status === "existing" && !row.reason);
  offerPlanColours([...additions, ...replacements.values(), ...unchanged.map(row => row.previous)], planStart.min, planEnd.max);
  renderWeekEvents();
  closeDialog();
});

function submitWeekEvent(event) {
  event.preventDefault();
  if (activeDialog !== weekEventDialog || restoreNeedsReload) return;
  const fields = weekEventForm.elements;
  const record = {
    date: fields.date.value,
    title: fields.title.value.trim(),
    start: editingWeekEvent && fields.start.value === formatWeekTime(editingWeekEvent.start) ? editingWeekEvent.start : parseWeekTime(fields.start.value),
    end: editingWeekEvent && fields.end.value === formatWeekTime(editingWeekEvent.end) ? editingWeekEvent.end : parseWeekTime(fields.end.value, true),
    colour: fields.colour.value,
    description: fields.description.value.trim(),
  };
  // Preserve an absent legacy field until a category is explicitly selected.
  if (!editingWeekEvent || Object.hasOwn(editingWeekEvent, "category") || fields.category.value !== "") {
    record.category = fields.category.value;
  }
  const error = validateWeekEvent(record, editingWeekEvent);
  weekEventError.textContent = error;
  weekEventError.hidden = !error;
  if (error) return;
  const editedEvent = editingWeekEvent;
  try {
    checkWeeklyCategories();
    if (!editedEvent && !manualWeekColour) {
      const current = readWeekColourRules().rules;
      if (!draftColourRules || current.get(record.title) !== draftColourRules.get(record.title)) throw colourRulesChanged();
    }
  }
  catch (error) { showEventStorageError(weekEventError, storageErrorMessage(error)); return; }
  const updatedEvent = editedEvent
    ? { ...editedEvent, ...record }
    : newWeeklyEvent(record);
  if (editedEvent && Object.hasOwn(editedEvent, "day")) updatedEvent.day = weeklyDayKey(record.date);
  const nextEvents = editedEvent
    ? weeklyEvents.map((item) => item === editedEvent ? updatedEvent : item)
    : [...weeklyEvents, updatedEvent];
  if (!saveWeeklyEvents(nextEvents, weekEventError)) return;
  renderWeekEvents();
  const updatedButton = editedEvent ? weekEventElements.get(updatedEvent) : null;
  if (updatedButton) dialogOpener = updatedButton;
  closeDialog();
  updatedButton?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}

function requestWeekDeletion() {
  if (activeDialog !== weekEventDialog || !weeklyEvents.includes(editingWeekEvent)) return;
  pendingWeekDeletion = editingWeekEvent;
  showEventStorageError(weekDeleteError);
  document.querySelector("#week-delete-copy").textContent = `«${pendingWeekDeletion.title}»\n${formatDate(pendingWeekDeletion.date)}\n${formatWeekTime(pendingWeekDeletion.start)}–${formatWeekTime(pendingWeekDeletion.end)}`;
  openDialog(weekDeleteDialog, null, document.querySelector("#cancel-week-delete"));
}

function cancelWeekDeletion() {
  pendingWeekDeletion = null;
  openDialog(weekEventDialog, null, deleteWeekEventButton);
}

function confirmWeekDeletion() {
  if (activeDialog !== weekDeleteDialog || !pendingWeekDeletion || restoreNeedsReload) return;
  const event = pendingWeekDeletion;
  const index = weeklyEvents.indexOf(event);
  if (index < 0) {
    dialogOpener = addWeekEventButton;
    closeDialog();
    return;
  }
  const visibleEvents = weeklyEvents.filter((item) => weekEventElements.get(item)?.isConnected)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const position = visibleEvents.indexOf(event);
  const neighbour = visibleEvents[position + 1] || visibleEvents[position - 1];
  runWeekAction(weekDeleteError, () => {
    moveWeekEventsToTrash([event], "single");
    pendingWeekDeletion = null;
    weekEventElements.delete(event);
    const focusTarget = weekEventElements.get(neighbour) || addWeekEventButton;
    dialogOpener = focusTarget;
    closeDialog();
    focusTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  });
}

deleteWeekEventButton.addEventListener("click", requestWeekDeletion);
document.querySelector("#confirm-week-delete").addEventListener("click", confirmWeekDeletion);

let weekClockTimer;

function updateCurrentWeekEvents() {
  clearTimeout(weekClockTimer);
  if (weekView.hidden || document.hidden) return;

  const now = new Date();
  const date = localTodayKey(now);
  const minute = now.getHours() * 60 + now.getMinutes();
  // Each displayed interval starts and ends on a local minute boundary.
  weekClockTimer = setTimeout(updateCurrentWeekEvents, 60000 - now.getTime() % 60000);
  for (const column of weekDaysContainer.querySelectorAll(".weekly-day")) {
    for (const card of column.querySelectorAll(".weekly-event")) {
      const current = column.dataset.date === date && minute >= Number(card.dataset.start) && minute < Number(card.dataset.end);
      if (current === card.hasAttribute("aria-current")) continue;
      if (current) {
        card.setAttribute("aria-current", "time");
        card.setAttribute("aria-description", t("Сейчас"));
        const badge = document.createElement("span");
        badge.className = "weekly-event-now";
        badge.setAttribute("aria-hidden", "true");
        badge.textContent = t("Сейчас");
        card.querySelector(".weekly-event-time").prepend(badge);
      } else {
        card.removeAttribute("aria-current");
        card.removeAttribute("aria-description");
        card.querySelector(".weekly-event-now").remove();
      }
    }
  }
}

document.addEventListener("visibilitychange", updateCurrentWeekEvents);
window.addEventListener("pageshow", updateCurrentWeekEvents);
window.addEventListener("focus", updateCurrentWeekEvents);

function renderWeekEvents() {
  weekDaysContainer.querySelectorAll(".weekly-event").forEach((element) => element.remove());
  weeklyEvents.forEach((event) => {
    const column = weekDaysContainer.querySelector(`[data-date="${event.date}"] .weekly-timeline`);
    if (!column) return;
    const card = document.createElement("button");
    card.type = "button";
    if (!weekPainting) card.setAttribute("aria-haspopup", "dialog");
    card.className = "weekly-event";
    card.dataset.start = event.start;
    card.dataset.end = event.end;
    card.style.top = `${event.start / 1440 * 100}%`;
    card.style.height = `${(event.end - event.start) / 1440 * 100}%`;
    card.style.setProperty("--weekly-event-colour", event.colour);
    const time = `${formatWeekTime(event.start)}–${formatWeekTime(event.end)}`;
    const category = weekCategoryLabel(event.category);
    card.setAttribute("aria-label", weekPainting ? t`Покрасить: ${event.title}, ${formatDate(event.date)}, ${time}`
      : t`Редактировать: ${event.title}, ${formatDate(event.date)}, ${time}, ${category}${event.description ? ", " + event.description : ""}`);
    const content = document.createElement("span");
    content.className = "weekly-event-content";
    for (const [className, text] of [["weekly-event-time", time], ["weekly-event-name", event.title], ["weekly-event-note", event.description || category]]) {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = text;
      content.append(span);
    }
    card.append(content);
    card.addEventListener("click", () => {
      if (weekPainting) event = paintWeekCard(event, card);
      else openWeekEventForm(event, card);
    });
    weekEventElements.set(event, card);
    column.append(card);
  });
  updateCurrentWeekEvents();
}

function weekColourButton(colour, name, selected, choose) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "weekly-colour";
  button.dataset.weekColour = colour;
  button.style.setProperty("--weekly-event-colour", colour);
  bindInterfaceAttribute(button, "aria-label", name);
  button.setAttribute("aria-pressed", String(colour === selected));
  button.addEventListener("click", () => choose(colour));
  return button;
}

weeklyColours.forEach(([colour, name]) => {
  weekEventForm.querySelector(".weekly-event-colours").append(weekColourButton(colour, name, weeklyColours[0][0], chosen => {
    manualWeekColour = true;
    setWeekEventColour(chosen);
  }));
});
addWeekEventButton.addEventListener("click", () => openWeekEventForm());
weekDaysContainer.addEventListener("click", (event) => {
  // Only the empty timeline accepts creation; event text, headers and the scale do not.
  if (weekPainting || !event.target.matches(".weekly-timeline") || event.button !== 0) return;
  const date = event.target.closest(".weekly-day").dataset.date;
  if (!isCalendarDate(date) || !getSelectedWeek(displayedWeekDate).includes(date)) return;
  const bounds = event.target.getBoundingClientRect();
  const offset = event.clientY - bounds.top;
  if (bounds.height <= 0 || offset < 0 || offset >= bounds.height) return;
  const step = weekTimeStep;
  const start = Math.min(1440 - step, Math.floor(offset / (bounds.height * step / 1440)) * step);
  openWeekEventForm(null, weekDaysContainer.parentElement, { date, start, end: start + step });
});
weekEventForm.addEventListener("submit", submitWeekEvent);

function getSelectedWeek(key) {
  if (!isCalendarDate(key)) return [];
  const [year, month, day] = key.split("-").map(Number);
  if (year < minimumYear || year > maximumYear) return [];
  const selected = createLocalDate(year, month - 1, day);
  const offset = weekDayOffset(selected.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const date = createLocalDate(year, month - 1, day - offset + index);
    if (date.getFullYear() < minimumYear || date.getFullYear() > maximumYear) return null;
    return getDateKey(date.getFullYear(), date.getMonth(), date.getDate());
  });
}

function adjacentWeekDate(direction) {
  if (!displayedWeekDate || ![-1, 1].includes(direction)) return null;
  const [year, month, day] = displayedWeekDate.split("-").map(Number);
  const offset = weekDayOffset(createLocalDate(year, month - 1, day).getDay());
  const date = createLocalDate(year, month - 1, day - offset + direction * 7 + weekDayOffset(preferredWeekday));
  const key = date.getFullYear() < minimumYear ? getDateKey(minimumYear, 0, 1)
    : date.getFullYear() > maximumYear ? getDateKey(maximumYear, 11, 31)
    : getDateKey(date.getFullYear(), date.getMonth(), date.getDate());
  // Clamping retains partial boundary weeks, but cannot navigate beyond them.
  return getSelectedWeek(key)[0] === getSelectedWeek(displayedWeekDate)[0] ? null : key;
}

function scrollToSelectedWeekday() {
  const selected = weekDaysContainer.querySelector(".active");
  const scroller = weekDaysContainer.parentElement;
  scroller.scrollLeft = selected.offsetLeft - weekDaysContainer.offsetLeft - (scroller.clientWidth - selected.offsetWidth) / 2;
}

function navigateWeek(direction) {
  if (weekView.hidden) return;
  const key = adjacentWeekDate(direction);
  if (!key) return;
  renderSelectedWeek(key, getSelectedWeek(key));
  scrollToSelectedWeekday();
}

function goToCurrentWeek() {
  if (weekView.hidden) return;
  const now = new Date();
  const key = getDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  const dates = getSelectedWeek(key);
  if (!dates.length) return;
  preferredWeekday = now.getDay();
  renderSelectedWeek(key, dates);
  scrollToSelectedWeekday();
}

function createWeekTimeScale() {
  const scale = document.createElement("div");
  scale.className = "weekly-time-scale";
  const corner = document.createElement("div");
  corner.className = "weekly-time-corner";
  corner.textContent = t("Время");
  const labels = document.createElement("div");
  labels.className = "weekly-time-labels";
  for (let hour = 0; hour <= 24; hour += 1) {
    const label = document.createElement("span");
    label.className = "weekly-time-label";
    label.style.top = `${hour / 24 * 100}%`;
    label.textContent = `${String(hour).padStart(2, "0")}:00`;
    labels.append(label);
  }
  scale.append(corner, labels);
  return scale;
}

function renderSelectedWeek(key, dates) {
  displayedWeekDate = key;
  weekDaysContainer.style.setProperty("--week-time-step", `calc(var(--week-hour-height) * ${weekTimeStep} / 60)`);
  weekDaysContainer.parentElement.setAttribute("aria-label", t`Недельная сетка с 00:00 до 24:00, шаг ${weekTimeStep} минут`);
  weekDaysContainer.replaceChildren(createWeekTimeScale());
  dates.forEach((date, index) => {
    const column = document.createElement("section");
    column.className = "weekly-day";
    const heading = document.createElement("h2");
    heading.className = "weekly-day-title";
    const weekday = document.createElement("span");
    weekday.className = "weekly-weekday";
    const weekdayNumber = (weeklyDayKeys.indexOf(firstWeekDay) + index) % 7;
    weekday.textContent = t(weekDays[(weekdayNumber + 6) % 7]) + (date === key ? t(" · выбрано") : "");
    const label = document.createElement(date ? "time" : "span");
    label.className = "weekly-date";
    if (date) {
      column.dataset.date = date;
      label.dateTime = date;
      const [, month, day] = date.split("-").map(Number);
      label.textContent = formatDayMonth(day, month);
      column.setAttribute("aria-label", `${formatDate(date)}${date === key ? t(", выбранная дата") : ""}`);
    } else {
      label.textContent = t("Вне диапазона");
      column.classList.add("unavailable");
      column.setAttribute("aria-disabled", "true");
    }
    column.classList.toggle("weekend", weekdayNumber === 0 || weekdayNumber === 6);
    column.classList.toggle("active", date === key);
    heading.append(weekday, label);
    const timeline = document.createElement("div");
    timeline.className = "weekly-timeline";
    column.append(heading, timeline);
    weekDaysContainer.append(column);
  });
  renderWeekEvents();
  const valid = dates.filter(Boolean);
  document.querySelector("#week-range").textContent = `${formatDate(valid[0])} — ${formatDate(valid.at(-1))}`;
  document.querySelector("#week-selected").textContent = t`Выбран день: ${formatDate(key)}`;
  document.querySelector("#week-boundary").hidden = valid.length === 7;
  weekNavigationButtons.forEach((button) => {
    button.setAttribute("aria-disabled", String(adjacentWeekDate(Number(button.dataset.weekNav)) === null));
  });
}

function openSelectedWeek(key, opener) {
  if (activeDialog || draggedThoughtId || restoreNeedsReload || !weekView.hidden) return;
  const dates = getSelectedWeek(key);
  if (!dates.length) return;
  yearlyReturnContext = { key, opener, left: calendarScroll.scrollLeft, x: window.scrollX, y: window.scrollY };
  hideEventPreview();
  clearTodayFocus();
  hideThoughtUndo();
  endThoughtDrag();
  const [year, month, day] = key.split("-").map(Number);
  preferredWeekday = createLocalDate(year, month - 1, day).getDay();
  app.hidden = true;
  app.inert = true;
  weekView.hidden = false;
  weekView.inert = false;
  renderSelectedWeek(key, dates);
  weekView.scrollTop = 0;
  document.body.classList.add("viewing-week");
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.querySelector("#week-title").focus({ preventScroll: true });
  scrollToSelectedWeekday();
  applyWeekRange();
}

function returnToYear() {
  if (!yearlyReturnContext || weekView.hidden) return;
  const context = yearlyReturnContext;
  setWeekPainting(false);
  weekView.hidden = true;
  clearTimeout(weekClockTimer);
  weekView.inert = true;
  app.hidden = false;
  app.inert = false;
  document.body.classList.remove("viewing-week");
  calendarScroll.scrollLeft = context.left;
  scheduleDayRings();
  const target = context.opener.isConnected ? context.opener
    : calendar.querySelector(`[data-action="open-week"][data-date="${context.key}"]`) || calendarScroll;
  target.focus({ preventScroll: true });
  window.scrollTo({ left: context.x, top: context.y, behavior: "instant" });
  yearlyReturnContext = null;
}

document.querySelector("#open-current-week").addEventListener("click", event => {
  openSelectedWeek(localTodayKey(), event.currentTarget);
});
document.querySelector("#back-to-year").addEventListener("click", returnToYear);
weekNavigationButtons.forEach((button) => button.addEventListener("click", () => navigateWeek(Number(button.dataset.weekNav))));
document.querySelector("#week-today").addEventListener("click", goToCurrentWeek);

function createDayRow(year, monthIndex, day) {
  const row = document.createElement("div");
  row.className = "calendar-cell";
  row.dataset.date = getDateKey(year, monthIndex, day);
  applyDayState(row, createLocalDate(year, monthIndex, day));
  applyDayMark(row);

  const line = document.createElement("div");
  line.className = "day-line";

  const number = document.createElement("button");
  number.type = "button";
  number.className = "date-number";
  number.dataset.date = row.dataset.date;
  number.dataset.action = "open-week";
  number.setAttribute("aria-label", t`Открыть неделю, ${formatDate(row.dataset.date)}`);
  number.textContent = day;

  const weekday = document.createElement("button");
  weekday.type = "button";
  weekday.className = "cell-weekday";
  weekday.dataset.date = getDateKey(year, monthIndex, day);
  weekday.dataset.action = "create-event";
  weekday.setAttribute("aria-label", t`Создать ещё одно событие, ${formatDate(weekday.dataset.date)}`);
  const label = document.createElement("span");
  label.className = "weekday-label";
  label.textContent = getWeekday(year, monthIndex, day);
  weekday.append(label);

  line.append(number, weekday, createEventButton(year, monthIndex, day));
  row.append(line);
  return row;
}

function createBlankRow() {
  const row = document.createElement("div");
  row.className = "calendar-cell blank";
  row.setAttribute("aria-hidden", "true");
  return row;
}

function renderMonth(column, year, monthIndex) {
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const rows = document.createDocumentFragment();

  for (let day = 1; day <= 31; day += 1) {
    rows.append(
      day <= daysInMonth
        ? createDayRow(year, monthIndex, day)
        : createBlankRow(),
    );
  }

  column.replaceChildren(column.querySelector(".month-name"), rows);
}

function renderCalendar(year) {
  hideEventPreview();
  document.querySelector("#calendar-year").textContent = String(year).padStart(4, "0");
  document.querySelectorAll(".month-column").forEach((column, monthIndex) => {
    renderMonth(column, year, monthIndex);
  });
  scheduleDayRings();
  updatePlacementSelection();
}

function showCalendarYear(year) {
  if (!Number.isInteger(year) || year < minimumYear || year > maximumYear || activeDialog) return;
  clearTodayFocus();
  const scrollLeft = calendarScroll.scrollLeft;
  displayedYear = year;
  renderCalendar(displayedYear);
  // Rows must be attached before applying matching styles to their parent cells.
  syncYearFilters();
  calendarScroll.scrollLeft = Math.min(scrollLeft, Math.max(0, calendarScroll.scrollWidth - calendarScroll.clientWidth));
  yearNavigationButtons.forEach((button) => {
    const atBoundary = button.dataset.yearNav === "previous" ? year === minimumYear : year === maximumYear;
    button.setAttribute("aria-disabled", String(atBoundary));
  });
}

function clearTodayFocus() {
  window.clearTimeout(todayFocusTimer);
  todayFocusTimer = null;
  calendar.querySelector(".today-focus")?.classList.remove("today-focus");
}

function scrollToTodayCell(cell) {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const cellRect = cell.getBoundingClientRect();
  const scrollRect = calendarScroll.getBoundingClientRect();
  calendarScroll.scrollTo({
    left: calendarScroll.scrollLeft + cellRect.left - scrollRect.left - (calendarScroll.clientWidth - cellRect.width) / 2,
    behavior,
  });
  window.scrollTo({
    top: window.scrollY + cellRect.top - (window.innerHeight - cellRect.height) / 2,
    behavior,
  });
}

function goToToday() {
  if (activeDialog) return;
  today = new Date();
  today.setHours(0, 0, 0, 0);
  showCalendarYear(today.getFullYear());
  const cell = calendar.querySelector(".today");
  if (!cell) return;
  todayButton.focus({ preventScroll: true });
  scrollToTodayCell(cell);
  cell.classList.add("today-focus");
  todayFocusTimer = window.setTimeout(clearTodayFocus, 1800);
}

function openDialog(dialog, opener, focusTarget) {
  if (restoreNeedsReload) return;
  if (activeDialog === creationDialog && dialog !== creationDialog) yearFiles.discard();
  hideEventPreview();
  stopCalendarPlacement(false);
  if (activeDialog === listDialog) dayListScrollTop = listDialog.querySelector(".day-dialog").scrollTop;
  if (activeDialog) activeDialog.hidden = true;
  else {
    dialogOpener = opener;
    dialogOpenerDate = opener?.dataset.date || null;
  }
  activeDialog = dialog;
  app.inert = true;
  weekView.inert = true;
  dialog.hidden = false;
  focusTarget.focus({ preventScroll: true });
}

function restoreDialogFocus() {
  const available = (element) => element?.isConnected && !element.disabled && element.getClientRects().length > 0;
  const dateButton = dialogOpenerDate
    ? calendar.querySelector(`[data-action="open-day"][data-date="${dialogOpenerDate}"]`) : null;
  const target = [dialogOpener, dateButton, ...app.querySelectorAll("button")].find(available);
  target?.focus({ preventScroll: true });
}

function closeDialog() {
  if (restoreNeedsReload) return;
  planPreview = null;
  backupReadToken += 1;
  pendingRestore = null;
  if (!activeDialog) return;
  if (activeDialog === creationDialog) yearFiles.discard();
  if (activeDialog === settingsDialog) {
    applyYearScale(yearScale);
    settingsButton.setAttribute("aria-expanded", "false");
  }
  if (activeDialog === filtersDialog) filtersButton.setAttribute("aria-expanded", "false");
  activeDialog.hidden = true;
  if (activeDialog === weekSettingsDialog) {
    weekSettingsButton.setAttribute("aria-expanded", "false");
    weekSettingsSnapshot = undefined;
  }
  app.inert = app.hidden;
  weekView.inert = weekView.hidden;
  restoreDialogFocus();
  activeDialog = null;
  editingWeekEvent = null;
  pendingWeekDeletion = null;
  dialogOpener = null;
  dialogOpenerDate = null;
  creationDate = null;
  listDate = null;
  dayListScrollTop = 0;
  selectedEvent = null;
  editingEvent = null;
  pendingDeletion = null;
  historyEntryToDelete = null;
  viewedHistoryEntry = null;
  activeThoughtId = null;
  pendingThought = null;
  pendingDayErase = null;
}

function getEventTitleInput() {
  return nameInput.disabled ? placedThoughtText : nameInput;
}

function prepareEventForm(key, event = null, historyValues = null) {
  creationDate = key;
  editingEvent = event;
  eventForm.reset();
  yearFiles.reset(historyValues ? viewedHistoryEntry.yearAttachments : event?.yearAttachments);
  const historyHelp = document.querySelector("#history-edit-help");
  historyHelp.hidden = !historyValues;
  document.querySelector("#yearly-event-help").hidden = Boolean(historyValues);
  creationDialog.setAttribute("aria-describedby", historyValues ? historyHelp.id : "yearly-event-help");
  if (historyValues) historyHelp.textContent = event ? t("Изменения сохранятся в истории и в связанном событии календаря.")
    : t("Изменения сохранятся только в этой записи истории.");
  const values = historyValues ?? event;
  eventDateInput.closest("label").hidden = !values;
  eventDateInput.disabled = !values;
  eventDateInput.value = historyValues?.date ?? key;
  eventDateInput.setCustomValidity("");
  document.querySelector("#yearly-event-date").hidden = Boolean(values);
  const isPlacedThought = placedEvents.has(event);
  const multiline = isPlacedThought || Boolean(historyValues && /[\r\n]/.test(values.title));
  nameInput.closest("label").hidden = nameInput.disabled = multiline;
  placedThoughtText.closest("label").hidden = placedThoughtText.disabled = !multiline;
  document.querySelector("#yearly-multiline-title-label").textContent = isPlacedThought ? t("Текст мысли") : t("Название");
  showEventStorageError(eventSaveError, eventStorageBlocked && !historyValues ? eventLoadError.textContent : "");
  nameInput.maxLength = Math.max(60, values?.title.length || 0);
  placedThoughtText.maxLength = Math.max(isPlacedThought ? 240 : 60, values?.title.length || 0);
  eventForm.elements.description.maxLength = Math.max(240, values?.description.length || 0);
  eventForm.elements.colour.closest(".colour-field").hidden = Boolean(historyValues);
  templateField.hidden = Boolean(values);
  if (!values) renderTemplateOptions();
  setEventColour(event ? event.colour : toEventColour("yellow"));
  nameInput.setCustomValidity("");
  placedThoughtText.setCustomValidity("");
  document.querySelector("#yearly-event-title").textContent = historyValues ? t("Редактировать запись истории")
    : event ? t("Редактировать событие") : t("Новое событие");
  const submit = eventForm.querySelector("[type=submit]");
  submit.disabled = false;
  submit.textContent = values ? t("Сохранить изменения") : t("Создать событие");
  if (values) {
    getEventTitleInput().value = values.title;
    eventForm.elements.description.value = values.description;
  }
  document.querySelector("#yearly-event-date").textContent = t`Дата: ${formatDate(creationDate)}`;
}

function openCreationForm(key, opener = null, fromList = false) {
  prepareEventForm(key);
  creationDialog.querySelector("[data-back-to-list]").hidden = !fromList;
  openDialog(creationDialog, opener, nameInput);
}

function openEventCard(key, index, opener = null, fromList = false) {
  const event = events[key][index];
  selectedEvent = { key, event, fromList };
  returnThoughtButton.hidden = !placedEvents.has(event);
  showThoughtError(thoughtReturnError, "");
  templateNotice.hidden = true;
  setDeleteConfirmation(false);
  cardDialog.querySelector("[data-back-to-list]").hidden = !fromList;
  document.querySelector("#event-card-title").textContent = event.title;
  document.querySelector("#event-card-date").textContent = formatDate(key);
  document.querySelector("#event-card-colour").textContent = getEventColourName(event.colour);
  document.querySelector("#event-card-description").textContent = event.description || t("Без описания");
  yearFiles.view(document.querySelector("#event-files"), event.yearAttachments);
  openDialog(cardDialog, opener, cardDialog.querySelector("[data-close-dialog]"));
}

function openEventEditor() {
  if (!selectedEvent) return;
  prepareEventForm(selectedEvent.key, selectedEvent.event);
  creationDialog.querySelector("[data-back-to-list]").hidden = true;
  openDialog(creationDialog, null, getEventTitleInput());
}

function cancelEditing() {
  const { key, event, fromList } = selectedEvent;
  editingEvent = null;
  creationDate = null;
  openEventCard(key, events[key].indexOf(event), null, fromList);
  editButton.focus({ preventScroll: true });
}

function setDeleteConfirmation(visible) {
  showEventStorageError(eventDeleteError);
  pendingDeletion = visible ? selectedEvent : null;
  cardActions.hidden = visible;
  deleteNotice.hidden = !visible;
  deleteConfirm.hidden = !visible;
  cardDialog.querySelector("[data-back-to-list]").hidden = visible || !selectedEvent?.fromList;
}

function requestDeletion() {
  if (!selectedEvent) return;
  templateNotice.hidden = true;
  showThoughtError(thoughtReturnError, "");
  deleteNotice.textContent = t`Удалить событие «${selectedEvent.event.title}»?`;
  setDeleteConfirmation(true);
  cancelDeleteButton.focus({ preventScroll: true });
}

function cancelDeletion() {
  setDeleteConfirmation(false);
  deleteButton.focus({ preventScroll: true });
}

function refreshDate(key) {
  const button = calendar.querySelector(`[data-action="open-day"][data-date="${key}"]`);
  if (button) updateEventButton(button, key);
  syncYearFilters();
}

function confirmDeletion() {
  if (!pendingDeletion || activeDialog !== cardDialog) return;
  const { key, event } = pendingDeletion;
  const index = events[key]?.indexOf(event) ?? -1;
  if (index < 0) return;
  const remaining = events[key].filter((_, position) => position !== index);
  const nextEvents = { ...events, [key]: remaining };
  if (!remaining.length) delete nextEvents[key];
  if (placedEvents.has(event)) {
    if (!savePlacedEvent(event, null, eventDeleteError)) return;
  } else if (!saveYearEvents(nextEvents, eventDeleteError)) return;
  if (event.yearAttachments?.length) yearFiles.cleanUnused();
  if (undoThoughtPlacementId === placedEvents.get(event)) hideThoughtUndo();
  setDeleteConfirmation(false);
  events[key].splice(index, 1);
  if (events[key].length === 0) delete events[key];
  refreshDate(key);
  if (events[key]?.length) openDayEvents(key, null, remaining[index] || remaining[remaining.length - 1]);
  else closeDialog();
}

function dismissDialog() {
  if (restoreNeedsReload || weekActionBusy) return;
  if (activeDialog === weekReview) { returnFromWeekReview(); return; }
  if (activeDialog === categoryDeleteDialog) { returnToWeeklyCategories(); return; }
  if (activeDialog === categoryDialog) {
    pendingCategoryDeletion = null;
    openDialog(weekEventDialog, null, manageCategoriesButton);
    return;
  }
  if (activeDialog === restoreDialog) {
    backupReadToken += 1;
    pendingRestore = null;
    openDialog(settingsDialog, null, importButton);
  }
  else if (activeDialog === templateFutureDialog) finishTemplateUpdate(t("Шаблон сохранён. События оставлены без изменений."));
  else if (activeDialog === templateDialog) showTemplateLibrary(activeTemplateId);
  else if (activeDialog === templateDeleteDialog) openDialog(templateDialog, null, templateDeleteButton);
  else if (activeDialog === thoughtDeleteDialog) cancelThoughtDeletion();
  else if (activeDialog === weekDeleteDialog) cancelWeekDeletion();
  else if (activeDialog === creationDialog && viewedHistoryEntry) returnToHistoryDetail();
  else if (activeDialog === creationDialog && editingEvent) cancelEditing();
  else if (activeDialog === cardDialog && pendingDeletion) cancelDeletion();
  else closeDialog();
}

function createListEvent(event, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "day-event-row";
  if (selectedEventFilters.has(event.title)) {
    button.classList.add("is-filtered");
    button.setAttribute("aria-label", t`${event.title}, ${event.description || t("Без описания")}; совпадает с фильтром`);
  }
  button.dataset.eventIndex = index;
  const dot = document.createElement("span");
  dot.className = `day-event-dot ${event.colour}`;
  dot.setAttribute("aria-hidden", "true");
  const copy = document.createElement("span");
  copy.className = "day-event-copy";
  const name = document.createElement("span");
  name.className = "day-event-name";
  name.textContent = event.title;
  const description = document.createElement("span");
  description.className = "day-event-description";
  description.textContent = event.description || t("Без описания");
  copy.append(name, description);
  button.append(dot, copy);
  return button;
}

function openDayEvents(key, opener = null, focusEvent = null, focusCreation = false) {
  if (listDate !== key) dayListScrollTop = 0;
  selectedEvent = null;
  listDate = key;
  document.querySelector("#day-events-date").textContent = formatDate(key);
  dayEventList.replaceChildren(...(events[key] || []).map(createListEvent));
  const index = (events[key] || []).indexOf(focusEvent);
  const target = focusCreation ? createFromList
    : dayEventList.querySelector(`[data-event-index="${index}"]`) || dayEventList.querySelector("button") || createFromList;
  openDialog(listDialog, opener, target);
  const panel = listDialog.querySelector(".day-dialog");
  panel.scrollTop = dayListScrollTop;
  const bounds = panel.getBoundingClientRect();
  const focusBounds = target.getBoundingClientRect();
  if (focusBounds.top < bounds.top) panel.scrollTop -= bounds.top - focusBounds.top;
  else if (focusBounds.bottom > bounds.bottom) panel.scrollTop += focusBounds.bottom - bounds.bottom;
}

function returnToDayList() {
  const fromCreation = activeDialog === creationDialog && !editingEvent;
  if (!listDate || (!fromCreation && activeDialog !== cardDialog)) return;
  const focusEvent = fromCreation ? null : selectedEvent?.event;
  if (fromCreation) {
    eventForm.reset();
    creationDate = null;
  }
  openDayEvents(listDate, null, focusEvent, fromCreation);
}

function saveStandaloneHistory(record, nextHistory) {
  // Verify a missing source hasn't reappeared since load, without writing its collection.
  let guard = null;
  if (typeof record.sourceEventId === "string" && /^(event|placement):/.test(record.sourceEventId)) {
    const placed = record.sourceEventId.startsWith("placement:");
    if (placed ? placementStorageBlocked : eventStorageBlocked) {
      showEventStorageError(eventSaveError, t("Хранилище повреждено или недоступно. Восстановите данные и перезагрузите страницу."));
      return false;
    }
    const before = placed ? placementStorageSnapshot : eventStorageSnapshot;
    guard = { key: placed ? placementStorageKey : eventStorageKey, before, after: before };
  }
  return saveHistory(nextHistory, eventSaveError, guard);
}

function submitEvent(event) {
  event.preventDefault();
  if (!creationDate || activeDialog !== creationDialog || eventForm.querySelector("[type=submit]").disabled) return;
  const sourceDate = creationDate;
  const targetDate = editingEvent || viewedHistoryEntry ? eventDateInput.value : sourceDate;
  const targetYear = Number(targetDate.slice(0, 4));
  const validDate = isCalendarDate(targetDate) && targetYear >= minimumYear && targetYear <= maximumYear;
  eventDateInput.setCustomValidity(!validDate ? t("Введите существующую дату от 01.01.0001 до 31.12.9999.") : "");
  const titleInput = getEventTitleInput();
  const title = titleInput.value.trim();
  titleInput.setCustomValidity(title ? "" : (placedEvents.has(editingEvent) ? t("Введите текст мысли.") : t("Введите название события.")));
  if (!eventForm.reportValidity() || !validDate) return;
  yearFiles.saveDraft(fields => commitEventForm(sourceDate, targetDate, titleInput, title, fields));
}

function commitEventForm(sourceDate, targetDate, titleInput, title, attachmentFields) {
  const changes = {
    ...attachmentFields,
    title,
    colour: eventForm.elements.colour.value,
    description: viewedHistoryEntry ? eventForm.elements.description.value : eventForm.elements.description.value.trim(),
  };
  let nextHistory;
  if (viewedHistoryEntry) {
    const record = viewedHistoryEntry;
    const titleKey = Object.hasOwn(record, "title") ? "title" : "label";
    // Text controls normalize line endings; preserve untouched stored text verbatim.
    if (titleInput.value === historyTitle(record).replace(/\r\n?/g, "\n")) changes.title = historyTitle(record);
    if (changes.description === record.description?.replace(/\r\n?/g, "\n")) changes.description = record.description;
    const updated = { ...record, ...attachmentFields, date: targetDate, [titleKey]: changes.title };
    if (Object.hasOwn(record, "description") || changes.description) updated.description = changes.description;
    nextHistory = historyRecords.map(item => item.id === record.id ? updated : item);
    if (!editingEvent) {
      if (saveStandaloneHistory(record, nextHistory)) returnToHistoryDetail();
      return;
    }
    changes.colour = editingEvent.colour;
  } else if (editingEvent && eventHistoryId(editingEvent)) {
    nextHistory = historyWithChanges(new Map([[eventHistoryId(editingEvent), historyFields(changes, targetDate)]]));
  }
  const dayEvents = events[sourceDate] || [];
  const index = editingEvent ? dayEvents.indexOf(editingEvent) : -1;
  if (editingEvent && index < 0) return;
  if (editingEvent) {
    storedEventRecords.set(changes, storedEventRecords.get(editingEvent));
  } else {
    const template = savedTemplates.find((item) => item.id === templateSelect.value);
    if (template) {
      // Reference tuple: title, colour, description, "template", template ID.
      storedEventRecords.set(changes, [title, changes.colour, changes.description, "template", template.id]);
    }
  }
  const moved = editingEvent && targetDate !== sourceDate;
  const nextEvents = { ...events };
  if (moved) {
    nextEvents[sourceDate] = dayEvents.filter((item) => item !== editingEvent);
    if (!nextEvents[sourceDate].length) delete nextEvents[sourceDate];
    nextEvents[targetDate] = [...(events[targetDate] || []), changes];
  } else {
    nextEvents[sourceDate] = editingEvent
      ? dayEvents.map((item, position) => position === index ? changes : item)
      : [...dayEvents, changes];
  }
  if (placedEvents.has(editingEvent)) {
    if (!savePlacedEvent(editingEvent, { ...changes, date: targetDate }, eventSaveError, nextHistory)) return;
  } else {
    if (!saveYearEvents(nextEvents, eventSaveError, nextHistory)) return;
  }
  if (editingEvent) {
    Object.assign(editingEvent, changes);
    if (moved) {
      dayEvents.splice(index, 1);
      if (!dayEvents.length) delete events[sourceDate];
      (events[targetDate] ||= []).push(editingEvent);
      if (undoThoughtPlacementId === placedEvents.get(editingEvent)) hideThoughtUndo();
    }
  } else {
    (events[sourceDate] ||= []).push(changes);
  }
  refreshDate(sourceDate);
  if (moved) refreshDate(targetDate);
  if (viewedHistoryEntry) returnToHistoryDetail();
  else closeDialog();
}

function handleDialogKeydown(event) {
  if (!activeDialog) return;
  if (event.key === "Escape") {
    event.preventDefault();
    dismissDialog();
  } else if (event.key === "Tab") {
    const controls = [...activeDialog.querySelectorAll("button, input, select, textarea, summary, [tabindex='0']")]
      .filter((control) => !control.hidden && !control.disabled && control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function hideEventPreview() {
  window.clearTimeout(previewCloseTimer);
  const source = previewSource;
  const returnFocus = eventPreview.contains(document.activeElement);
  eventPreview.hidden = true;
  source?.removeAttribute("aria-describedby");
  previewSource = null;
  dismissedPreviewSource = source;
  if (returnFocus && source?.isConnected) source.focus({ preventScroll: true });
}

function showEventPreview(button) {
  if (!button || button === dismissedPreviewSource || activeDialog || activeCalendarTool || calendarPlacement || draggedThoughtId) return;
  const entries = events[button.dataset.date] || [];
  if (!entries.length) return;
  if (previewSource === button) {
    window.clearTimeout(previewCloseTimer);
    return;
  }
  hideEventPreview();
  const cell = button.closest(".calendar-cell").getBoundingClientRect();
  const viewport = calendarScroll.getBoundingClientRect();
  if (cell.right <= viewport.left || cell.left >= viewport.right || cell.bottom <= 0 || cell.top >= innerHeight) return;
  previewSource = button;
  eventPreviewContent.textContent = entries.map((entry) => `${entries.length > 1 ? "• " : ""}${entry.title}${entry.description ? `\n${entry.description}` : ""}`).join("\n\n");
  const width = Math.min(cell.width, document.documentElement.clientWidth - 16);
  eventPreview.style.width = `${width}px`;
  eventPreview.style.left = `${Math.max(8, Math.min(cell.left, document.documentElement.clientWidth - width - 8))}px`;
  eventPreview.style.top = "8px";
  eventPreview.hidden = false;
  eventPreview.scrollTop = 0;
  const height = eventPreview.getBoundingClientRect().height;
  eventPreview.style.top = `${Math.max(8, Math.min(cell.top + cell.height / 2 - height / 2, innerHeight - height - 8))}px`;
  button.setAttribute("aria-describedby", "event-preview-content");
}

function schedulePreviewClose() {
  window.clearTimeout(previewCloseTimer);
  previewCloseTimer = window.setTimeout(() => {
    if (!eventPreview.matches(":hover") && !previewSource?.matches(":hover")
      && document.activeElement !== previewSource && !eventPreview.contains(document.activeElement)) hideEventPreview();
  }, 120);
}

calendar.addEventListener("pointerover", (event) => {
  if (event.pointerType === "touch") return;
  const button = event.target.closest('[data-action="open-day"]');
  if (button && !button.contains(event.relatedTarget)) showEventPreview(button);
});
calendar.addEventListener("pointerout", (event) => {
  const button = event.target.closest('[data-action="open-day"]');
  if (button && !button.contains(event.relatedTarget)) {
    if (dismissedPreviewSource === button) dismissedPreviewSource = null;
    schedulePreviewClose();
  }
});
calendar.addEventListener("focusin", (event) => {
  if (event.target.matches('[data-action="open-day"]:focus-visible')) showEventPreview(event.target);
});
calendar.addEventListener("focusout", (event) => {
  if (dismissedPreviewSource === event.target) dismissedPreviewSource = null;
  schedulePreviewClose();
});
eventPreview.addEventListener("pointerenter", () => window.clearTimeout(previewCloseTimer));
eventPreview.addEventListener("pointerleave", schedulePreviewClose);
eventPreview.addEventListener("focusout", schedulePreviewClose);
eventPreviewContent.addEventListener("click", () => {
  if (window.getSelection()?.toString()) return;
  const source = previewSource;
  hideEventPreview();
  source?.click();
});
document.addEventListener("keydown", (event) => {
  if (activeDialog) return;
  if (event.key === "ArrowDown" && document.activeElement.matches('[data-action="open-day"]')) {
    dismissedPreviewSource = null;
    showEventPreview(document.activeElement);
    if (previewSource) {
      event.preventDefault();
      eventPreview.focus({ preventScroll: true });
    }
    return;
  }
  const source = previewSource;
  if (event.key === "Escape" && source) {
    event.preventDefault();
    event.stopImmediatePropagation();
    hideEventPreview();
  } else if (source && document.activeElement === source && event.key === "Tab" && !event.shiftKey) {
    event.preventDefault();
    eventPreview.focus({ preventScroll: true });
  } else if (source && document.activeElement === eventPreview && event.key === "Tab") {
    event.preventDefault();
    const buttons = [...app.querySelectorAll("button")].filter((button) => !button.disabled && button.getClientRects().length);
    const next = event.shiftKey ? source : buttons[buttons.indexOf(source) + 1] || todayButton;
    hideEventPreview();
    next.focus({ preventScroll: true });
  } else if (source && document.activeElement === eventPreview && event.key === "Enter") {
    event.preventDefault();
    hideEventPreview();
    source.click();
  }
}, true);
document.addEventListener("scroll", (event) => {
  if (event.target !== eventPreview && previewSource) hideEventPreview();
}, true);
window.addEventListener("resize", () => hideEventPreview());

calendar.addEventListener("click", (event) => {
  if (app.hidden || draggedThoughtId) return;
  if (suppressThoughtClick && event.detail !== 0) return;
  const cell = event.target.closest(".calendar-cell[data-date]");
  if (calendarPlacement && cell) {
    selectPlacementDate(cell.dataset.date);
    return;
  }
  if (activeCalendarTool && cell) {
    if (activeCalendarTool === "erase") openDayErase(cell);
    else saveDayMark(cell);
    return;
  }
  const button = event.target.closest("button[data-date]");
  if (!button || !calendar.contains(button)) return;
  const key = button.dataset.date;
  if (button.dataset.action === "open-week") {
    openSelectedWeek(key, button);
    return;
  }
  const count = events[key]?.length || 0;
  if (button.dataset.action === "create-event" || count === 0) openCreationForm(key, button);
  else if (count === 1) openEventCard(key, 0, button);
  else openDayEvents(key, button);
});

calendar.addEventListener("pointerdown", () => { suppressThoughtClick = false; });
calendarToolButtons.forEach((button) => button.addEventListener("click", () => setCalendarTool(button.dataset.calendarTool)));
dayEraseActions.addEventListener("click", (event) => {
  const button = event.target.closest("[data-erase-day-mark]");
  if (button) chooseDayErase(button.dataset.eraseDayMark);
});
dayEraseConfirm.addEventListener("click", executeDayErase);
document.querySelector(".calendar-panel").addEventListener("click", (event) => {
  if (calendarPlacement && !event.target.closest(".calendar-cell[data-date], [data-calendar-tool], #day-mark-palette button, [data-go-today], [data-year-nav]")) stopCalendarPlacement();
  if (activeCalendarTool && !event.target.closest(".calendar-cell[data-date], [data-calendar-tool], #day-mark-palette button, [data-go-today]")) setCalendarTool(null);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !activeDialog && !app.hidden) {
    stopCalendarPlacement();
    setCalendarTool(null);
  }
});
new ResizeObserver(scheduleDayRings).observe(calendar);
window.addEventListener("resize", scheduleDayRings);
calendar.addEventListener("dragover", previewCalendarDrop);
calendar.addEventListener("drop", dropThoughtOnDate);
calendar.addEventListener("dragleave", (event) => {
  if (!event.target.closest(".calendar-cell[data-date]")?.contains(event.relatedTarget)) clearCalendarDropTarget();
});

dayEventList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-event-index]");
  if (button) openEventCard(listDate, Number(button.dataset.eventIndex), null, true);
});
createFromList.addEventListener("click", () => openCreationForm(listDate, null, true));
editButton.addEventListener("click", openEventEditor);
returnThoughtButton.addEventListener("click", () => {
  if (activeDialog !== cardDialog || pendingDeletion || !selectedEvent) return;
  returnPlacedThought(placedEvents.get(selectedEvent.event), thoughtReturnError);
});
document.querySelector("#undo-thought-placement").addEventListener("click", () => {
  if (!activeDialog && undoThoughtPlacementId !== null) returnPlacedThought(undoThoughtPlacementId, thoughtOrderError);
});
document.querySelector("#save-event-template").addEventListener("click", saveEventTemplate);
document.querySelector("#add-event-history").addEventListener("click", addEventHistory);
historyTimeline.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-history-id]");
  if (button) openHistoryDelete(button);
});
document.querySelector("#confirm-history-delete").addEventListener("click", confirmHistoryDeletion);
document.querySelectorAll("[data-history-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.historyScroll === "right" ? 1 : -1;
    historyScroll.scrollBy({ left: direction * 376, behavior: "smooth" });
  });
});
templateSelect.addEventListener("change", applyEventTemplate);
deleteButton.addEventListener("click", requestDeletion);
cancelDeleteButton.addEventListener("click", cancelDeletion);
document.querySelector("#confirm-event-delete").addEventListener("click", confirmDeletion);

filtersButton.addEventListener("click", () => {
  syncYearFilters();
  filtersButton.setAttribute("aria-expanded", "true");
  openDialog(filtersDialog, filtersButton, filterList.querySelector("input") || filtersDialog.querySelector("[data-close-dialog]"));
});
filterList.addEventListener("change", (event) => {
  const checkbox = event.target;
  if (!checkbox.matches('input[type="checkbox"]')) return;
  if (checkbox.checked) selectedEventFilters.add(checkbox.value);
  else selectedEventFilters.delete(checkbox.value);
  updateYearFilters();
});
resetFiltersButton.addEventListener("click", () => {
  selectedEventFilters.clear();
  filterList.querySelectorAll("input").forEach((checkbox) => { checkbox.checked = false; });
  updateYearFilters();
  (filterList.querySelector("input") || filtersDialog.querySelector(".filters-done")).focus();
});

thoughtAddButton.addEventListener("click", () => openThoughtDialog());
thoughtTrack.addEventListener("dragstart", startThoughtDrag);
thoughtScroll.addEventListener("dragover", previewThoughtDrop);
thoughtScroll.addEventListener("drop", dropThought);
thoughtScroll.addEventListener("dragleave", (event) => {
  if (!thoughtScroll.contains(event.relatedTarget)) clearThoughtDropTarget();
});
thoughtTrack.addEventListener("dragend", endThoughtDrag);
// A new pointer gesture is a deliberate click; the release ending a drag is not.
thoughtTrack.addEventListener("pointerdown", () => { suppressThoughtClick = false; });
thoughtTrack.addEventListener("click", (event) => {
  if (suppressThoughtClick) return;
  const card = event.target.closest("[data-thought-id]");
  if (card) openThoughtDialog(card.dataset.thoughtId);
});
thoughtTrack.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-thought-id]")) {
    event.preventDefault();
    openThoughtDialog(event.target.dataset.thoughtId);
  }
});
thoughtDeleteButton.addEventListener("click", requestThoughtDeletion);
document.querySelector("#confirm-thought-delete").addEventListener("click", confirmThoughtDeletion);
thoughtText.addEventListener("input", () => thoughtText.setCustomValidity(""));
thoughtForm.addEventListener("submit", submitThought);
document.querySelectorAll("[data-thought-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.thoughtScroll === "right" ? 1 : -1;
    thoughtScroll.scrollBy({ left: direction * 376, behavior: "smooth" });
  });
});

yearNavigationButtons.forEach((button) => button.addEventListener("click", () => {
  showCalendarYear(displayedYear + (button.dataset.yearNav === "previous" ? -1 : 1));
  button.focus({ preventScroll: true });
}));

settingsButton.addEventListener("click", openYearSettings);
function initDayHelper() {
  const positionKey = "my-calendar-year-helper-position-v1";
  let drag = null;
  let skipClick = false;
  let keyboardFocus = false;
  let closeTimer;

  function place(x, y) {
    dayHelper.style.setProperty("--helper-x", `${x}px`);
    dayHelper.style.setProperty("--helper-y", `${y}px`);
  }

  try {
    const saved = JSON.parse(localStorage.getItem(positionKey));
    if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) place(saved.x, saved.y);
  } catch { /* Use the bottom-right corner when the preference is unavailable. */ }

  function fitPalette() {
    if (dayMarkPalette.hidden) return;
    const bounds = dayHelper.getBoundingClientRect();
    const above = bounds.top;
    const below = document.documentElement.clientHeight - bounds.bottom;
    dayHelper.classList.toggle("palette-above", above > below);
    dayHelper.style.setProperty("--palette-space", `${Math.max(0, Math.max(above, below) - 4)}px`);
    const left = Math.min(bounds.left, document.documentElement.clientWidth - dayMarkPalette.offsetWidth - 4);
    dayHelper.style.setProperty("--palette-left", `${Math.max(4, left) - bounds.left}px`);
  }

  function showPalette(open) {
    dayMarkPalette.hidden = !open;
    helperSwatch.setAttribute("aria-expanded", String(open));
    fitPalette();
  }

  function expand(open) {
    clearTimeout(closeTimer);
    if (!open) {
      if (helperTools.contains(document.activeElement)) todayButton.focus({ preventScroll: true });
      showPalette(false);
    }
    helperTools.hidden = !open;
    dayHelper.classList.toggle("expanded", open);
    todayButton.setAttribute("aria-expanded", String(open));
  }

  dayHelper.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") expand(true);
  });
  dayHelper.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" && !keyboardFocus && !drag) {
      closeTimer = setTimeout(() => expand(false), 160);
    }
  });
  dayHelper.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) {
      keyboardFocus = true;
      expand(true);
    }
  });
  dayHelper.addEventListener("focusout", event => {
    if (!dayHelper.contains(event.relatedTarget)) {
      keyboardFocus = false;
      expand(false);
    }
  });
  dayHelper.addEventListener("keydown", event => {
    keyboardFocus = true;
    if (event.target === todayButton && event.key === "ArrowDown") {
      event.preventDefault();
      expand(true);
      calendarToolButtons[0].focus({ preventScroll: true });
      return;
    }
    if (event.key !== "Escape" || helperTools.hidden) return;
    event.stopPropagation();
    if (dayMarkPalette.hidden) expand(false);
    else {
      helperSwatch.focus({ preventScroll: true });
      showPalette(false);
    }
  });
  document.addEventListener("pointerdown", event => {
    keyboardFocus = false;
    if (!helperTools.hidden && !dayHelper.contains(event.target)) expand(false);
  }, true);
  helperSwatch.addEventListener("click", () => showPalette(dayMarkPalette.hidden));
  window.addEventListener("resize", fitPalette);

  todayButton.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    const bounds = dayHelper.getBoundingClientRect();
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY,
      left: bounds.left, top: bounds.top, moved: false };
    skipClick = event.pointerType === "touch" && helperTools.hidden;
    todayButton.setPointerCapture(event.pointerId);
  });
  todayButton.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    skipClick = true;
    place(drag.left + dx, drag.top + dy);
    fitPalette();
  });
  todayButton.addEventListener("pointerup", event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (drag.moved) {
      const { left: x, top: y } = dayHelper.getBoundingClientRect();
      place(x, y);
      try { localStorage.setItem(positionKey, JSON.stringify({ x, y })); }
      catch { /* The position still applies for this session. */ }
    }
    drag = null;
  });
  todayButton.addEventListener("lostpointercapture", () => { drag = null; });
  todayButton.addEventListener("click", event => {
    if (event.detail && skipClick) {
      skipClick = false;
      expand(true);
    } else goToToday();
  });
}
initDayHelper();
scaleButtons.forEach((button) => button.addEventListener("click", () => {
  yearScaleDraft = button.dataset.yearScale;
  applyYearScale(yearScaleDraft);
}));
document.querySelector("#save-year-settings").addEventListener("click", saveYearSettings);
document.querySelector("#export-calendar").addEventListener("click", exportCalendarBackup);
importButton.addEventListener("click", () => {
  if (activeDialog !== settingsDialog || restoreNeedsReload) return;
  backupReadToken += 1;
  backupFile.value = "";
  document.querySelector("#backup-read-status").hidden = true;
  backupFile.click();
});
backupFile.addEventListener("change", prepareBackupRestore);
restoreConfirm.addEventListener("click", confirmBackupRestore);
document.querySelector("#reload-after-restore").addEventListener("click", () => window.location.reload());

for (const dialog of [creationDialog, cardDialog, listDialog, filtersDialog, thoughtDialog, thoughtDeleteDialog, historyDetailDialog, historyDeleteDialog, settingsDialog, dayEraseDialog, templatesDialog, templateDialog, templateDeleteDialog, templateFutureDialog, restoreDialog, weekEventDialog, weekDeleteDialog, weekSettingsDialog, categoryDialog, categoryDeleteDialog, planDialog]) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest("[data-close-dialog]")) dismissDialog();
    else if (event.target.closest("[data-back-to-list]")) returnToDayList();
  });
}
document.addEventListener("keydown", handleDialogKeydown);
nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
eventDateInput.addEventListener("input", () => eventDateInput.setCustomValidity(""));
placedThoughtText.addEventListener("input", () => placedThoughtText.setCustomValidity(""));
eventForm.addEventListener("submit", submitEvent);
editHistoryButton.addEventListener("click", openHistoryEditor);
templatesButton.addEventListener("click", () => showTemplateLibrary());
templateUseButton.addEventListener("click", startTemplatePlacement);
calendarPlacementConfirm.addEventListener("click", confirmCalendarPlacement);
document.querySelector("#repeat-event").addEventListener("click", startEventRepeat);
document.querySelector("#cancel-template-placement").addEventListener("click", () => stopCalendarPlacement());
createTemplateButton.addEventListener("click", () => openTemplateEditor());
templateList.addEventListener("click", (event) => {
  const row = event.target.closest("[data-template-id]");
  if (row) openTemplateEditor(row.dataset.templateId);
});
templateForm.addEventListener("submit", submitTemplate);
templateFutureApply.addEventListener("click", applyTemplateUpdate);
document.querySelector("#select-all-template-future").addEventListener("click", () => selectTemplateCandidates(true));
document.querySelector("#clear-template-future").addEventListener("click", () => selectTemplateCandidates(false));
templateName.addEventListener("input", () => templateName.setCustomValidity(""));
templateDeleteButton.addEventListener("click", requestTemplateDeletion);
document.querySelector("#confirm-template-delete").addEventListener("click", confirmTemplateDeletion);
createColourPalette(templatePalette, toEventColour, setTemplateColour);

createColourPalette(thoughtColourPalette, (colour) => colour, setThoughtColour);
createColourPalette(eventColourPalette, toEventColour, setEventColour);
createColourPalette(dayMarkPalette, (colour) => colour, setCalendarToolColour);
loadYearScale();
setCalendarToolColour(activeCalendarToolColour);
loadDayMarks();
loadWeekSettings();
loadYearEvents();
loadWeeklyEvents();
loadWeeklyCategories();
loadThoughtPlacements();
showCalendarYear(currentYear);
loadHistory();
loadThoughts();
renderThoughts();
