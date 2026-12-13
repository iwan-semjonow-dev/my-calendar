// The offer is scoped to the records accepted by this import, not every import in the same month.
const planColourOffer = document.querySelector("#plan-colour-offer");
const configurePlanColours = document.querySelector("#configure-plan-colours");
let importedColourScope = null;

function offerPlanColours(events, from, to) {
  dismissPaintNotice();
  importedColourScope = { from, to, sources: new Map(events.map(event => [event.id, event.sourceId])) };
  planColourOffer.hidden = !events.length;
}

function hidePlanColours() {
  planColourOffer.hidden = true;
  importedColourScope = null;
}

weekView.addEventListener("click", event => {
  if (!planColourOffer.hidden && !planColourOffer.contains(event.target)) hidePlanColours();
});
document.querySelector("#dismiss-plan-colours").addEventListener("click", () => {
  hidePlanColours();
  planButton.focus({ preventScroll: true });
});

const titleDialog = document.querySelector("#week-title-colours");
const titlePeriod = document.querySelector("#title-period");
const titleStart = document.querySelector("#title-start");
const titleEnd = document.querySelector("#title-end");
const titleSource = document.querySelector("#title-source");
const titlePlanOnly = document.querySelector("#title-plan-only");
const titleSearch = document.querySelector("#title-search");
const titleList = document.querySelector("#title-groups");
const titlePicker = document.querySelector("#title-picker");
const titlePalette = titlePicker.querySelector(".weekly-event-colours");
const titlePaint = document.querySelector("#title-paint");
const titleRemember = document.querySelector("#title-remember");
const titleRemove = document.querySelector("#title-remove");
const titleApply = document.querySelector("#apply-title-colours");
const titleError = document.querySelector("#title-colour-error");
const titleDrafts = new Map();
let titleSettings;
let titleGroups;
let expandedTitle;

function openTitleColours(scope) {
  try {
    if (weeklyStorageBlocked) throw new CalendarStorageError(weekLoadError.textContent);
    titleSettings = readWeekColourRules();
  } catch (error) {
    showEventStorageError(scope ? paintError : actionsError, storageErrorMessage(error));
    return;
  }
  titleDrafts.clear();
  titlePeriod.value = scope ? "custom" : "all";
  [titleStart.value, titleEnd.value] = scope ? [scope.from, scope.to] : weekPeriodBounds("week");
  titlePlanOnly.parentElement.hidden = !scope;
  titlePlanOnly.checked = Boolean(scope);
  titleSource.value = "imported";
  titleSearch.value = "";
  showEventStorageError(titleError);
  renderTitleGroups();
  openDialog(titleDialog, scope ? configurePlanColours : weekMore, titleSearch);
  titleDialog.querySelector(".week-scroll").scrollTop = 0;
}

document.querySelector("#open-title-colours").addEventListener("click", () => openTitleColours(null));
configurePlanColours.addEventListener("click", () => openTitleColours(importedColourScope));

function renderTitleGroups() {
  titlePicker.hidden = true;
  expandedTitle = null;
  if (titleList.contains(titlePicker)) titleList.after(titlePicker);
  titleList.replaceChildren();
  titleGroups = new Map();
  document.querySelector("#title-dates").hidden = titlePeriod.value !== "custom";
  const [from, to] = weekPeriodBounds(titlePeriod.value, titleStart.value, titleEnd.value);
  const valid = weekPeriodValid(from, to);
  const bounds = document.querySelector("#title-bounds");
  bounds.hidden = titlePeriod.value === "all";
  bounds.textContent = valid ? weekPeriodText(from, to)
    : t("Проверьте даты. Конец периода должен совпадать с началом или идти позже.");
  bounds.classList.toggle("weekly-event-error", !valid);
  const query = titleSearch.value.trim().toLocaleLowerCase(interfaceLanguage);
  const matches = title => title.toLocaleLowerCase(interfaceLanguage).includes(query);
  if (valid) {
    for (const event of weeklyEvents) {
      if (!withinPeriod(event, from, to) || !matches(event.title)) continue;
      if (titleSource.value !== "all" && weekEventOrigin(event) !== titleSource.value) continue;
      if (titlePlanOnly.checked && importedColourScope.sources.get(event.id) !== event.sourceId) continue;
      if (!titleGroups.has(event.title)) titleGroups.set(event.title, []);
      titleGroups.get(event.title).push(event);
    }
    // A saved rule can outlive its last event. Show it only in the unrestricted list.
    if (titlePeriod.value === "all" && titleSource.value === "all") {
      for (const title of titleSettings.rules.keys()) {
        if (matches(title) && !titleGroups.has(title)) titleGroups.set(title, []);
      }
    }
    for (const title of [...titleGroups.keys()].sort((a, b) => a.localeCompare(b, interfaceLanguage))) {
      titleList.append(titleGroupRow(title, titleGroups.get(title)));
    }
    if (!titleGroups.size) titleList.textContent = t("Нет подходящих названий.");
  }
  previewTitleColours();
}

for (const field of [titleSearch, titleStart, titleEnd, titlePeriod, titleSource, titlePlanOnly]) {
  field.addEventListener("input", () => {
    if (field === titlePlanOnly && titlePlanOnly.checked) titleSource.value = "imported";
    if (titleSource.value !== "imported") titlePlanOnly.checked = false;
    renderTitleGroups();
  });
}

function titleColourLabel(hex) {
  const match = weeklyColours.find(([value]) => value === hex);
  const label = document.createElement("span");
  const dot = document.createElement("span");
  dot.className = "paint-swatch";
  dot.style.setProperty("--paint-colour", hex);
  label.append(dot, match ? t(match[1]) : hex);
  return label;
}

function titleGroupRow(title, events) {
  const row = document.createElement("section");
  row.className = "title-group";
  const info = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = title;
  const details = document.createElement("div");
  details.className = "title-details";
  const colours = new Set(events.map(event => event.colour.toLowerCase()));
  details.append(eventCount(events.length));
  if (colours.size) details.append(" · ", colours.size === 1 ? titleColourLabel([...colours][0]) : t("Разные цвета"));
  const rule = titleSettings.rules.get(title);
  if (rule) details.append(" · ", t("Для новых"), " ", titleColourLabel(rule));
  const pending = document.createElement("div");
  pending.className = "title-pending";
  info.append(heading, details, pending);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "day-secondary";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "title-picker");
  row.append(info, button);
  button.addEventListener("click", () => toggleTitlePicker({ title, row, button }));
  updateTitleRow({ title, row, button });
  return row;
}

function updateTitleRow({ title, row, button }) {
  const draft = titleDrafts.get(title);
  const selected = draft?.colour;
  button.replaceChildren(selected ? titleColourLabel(selected) : t("Выбрать цвет"));
  button.setAttribute("aria-label", t`Выбрать цвет для «${title}»` + (selected ? " · " + button.textContent : ""));
  const actions = [];
  if (selected && draft.paint && titleGroups.get(title).length) actions.push(t("Изменить карточки"));
  if (selected && draft.remember) actions.push(t("Запомнить цвет"));
  if (draft?.remove) actions.push(t("Удалить правило"));
  row.querySelector(".title-pending").textContent = actions.join(" · ");
  row.classList.toggle("has-choice", actions.length > 0);
}

// A single palette follows the expanded row. Draft choices are keyed by the exact stored title.
function toggleTitlePicker(group) {
  const previous = expandedTitle;
  if (previous) previous.button.setAttribute("aria-expanded", "false");
  expandedTitle = null;
  titlePicker.hidden = true;
  if (previous?.button === group.button) return;
  expandedTitle = group;
  group.button.setAttribute("aria-expanded", "true");
  group.row.append(titlePicker);
  titlePicker.hidden = false;
  syncTitlePicker();
  titlePicker.scrollIntoView({ block: "nearest" });
}

function syncTitlePicker() {
  const { title } = expandedTitle;
  const draft = titleDrafts.get(title);
  const hasCards = titleGroups.get(title).length > 0;
  titlePaint.parentElement.hidden = !hasCards;
  titlePaint.checked = hasCards && (draft?.paint ?? true);
  titleRemember.checked = draft?.remember ?? !hasCards;
  titleRemove.parentElement.hidden = !titleSettings.rules.has(title);
  titleRemove.checked = Boolean(draft?.remove);
  for (const button of titlePalette.children) {
    button.setAttribute("aria-pressed", String(button.dataset.weekColour === draft?.colour));
  }
  updateTitleRow(expandedTitle);
}

function editTitleChoice(colour) {
  const { title } = expandedTitle;
  titleDrafts.set(title, {
    colour, paint: titlePaint.checked, remember: titleRemember.checked, remove: titleRemove.checked,
  });
  syncTitlePicker();
  previewTitleColours();
}

for (const [hex, name] of weeklyColours) {
  titlePalette.append(weekColourButton(hex, name, null, editTitleChoice));
}
titlePicker.addEventListener("change", event => {
  if (event.target === titleRemove && titleRemove.checked) titleRemember.checked = false;
  if (event.target === titleRemember && titleRemember.checked) titleRemove.checked = false;
  editTitleChoice(titleDrafts.get(expandedTitle.title)?.colour);
});
document.querySelector("#title-reset").addEventListener("click", () => {
  titleDrafts.delete(expandedTitle.title);
  syncTitlePicker();
  previewTitleColours();
});

function previewTitleColours() {
  const colours = new Map();
  const rules = new Map();
  let groups = 0;
  for (const [title, events] of titleGroups) {
    const draft = titleDrafts.get(title);
    if (!draft) continue;
    if (draft.remove) rules.set(title, undefined);
    if (!draft.colour) continue;
    if (draft.remember && titleSettings.rules.get(title) !== draft.colour) rules.set(title, draft.colour);
    if (!draft.paint) continue;
    const before = colours.size;
    for (const event of events) {
      if (event.colour.toLowerCase() !== draft.colour) colours.set(event.id, draft.colour);
    }
    if (colours.size > before) groups++;
  }
  document.querySelector("#title-colour-count").textContent =
    t`Изменится групп: ${groups}. Карточек: ${colours.size}. Правил: ${rules.size}.`;
  titleApply.disabled = !colours.size && !rules.size;
  showEventStorageError(document.querySelector("#title-colour-warning"), titleApply.disabled ? "" : paintPlanWarning(colours));
  return { colours, rules };
}

titleApply.addEventListener("click", () => {
  if (activeDialog !== titleDialog || titleApply.disabled) return;
  const { colours, rules } = previewTitleColours();
  if (!applyPaintBatch(colours, rules, titleSettings, titleError)) return;
  if (dialogOpener === configurePlanColours) {
    hidePlanColours();
    dialogOpener = planButton;
  }
  closeDialog();
});
