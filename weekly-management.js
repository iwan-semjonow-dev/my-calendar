const managementDialog = document.querySelector("#week-management");
const managePeriod = document.querySelector("#manage-period");
const manageStart = document.querySelector("#manage-start");
const manageEnd = document.querySelector("#manage-end");
const manageSearch = document.querySelector("#manage-search");
const manageSource = document.querySelector("#manage-source");
const manageList = document.querySelector("#manage-list");
const manageCategories = document.querySelector("#manage-categories");
const manageColours = document.querySelector("#manage-colours");
const manageDelete = document.querySelector("#manage-delete");
const manageSuccess = document.querySelector("#manage-success");
const manageError = document.querySelector("#manage-error");
let matchingWeekEvents = [];

function weekEventOrigin(event) {
  if (weekSourceId(event)) return "imported";
  if (["sourceId", "source", "importId", "origin"].some(key => Object.hasOwn(event, key))) return "unknown";
  return "manual";
}

function weekOriginLabel(event) {
  const labels = { manual: "Вручную", imported: "Из плана", unknown: "Неизвестный источник" };
  return t(labels[weekEventOrigin(event)]);
}

function monthBounds(month) {
  const [year, number] = month.split("-").map(Number);
  return [month + "-01", month + "-" + getDaysInMonth(year, number - 1)];
}

function weekPeriodValid(from, to) {
  return isCalendarDate(from) && isCalendarDate(to) && from >= "0001-01-01" && to <= "9999-12-31" && from <= to;
}

function weekPeriodText(from, to) {
  return t`Включительно: ${formatDate(from)} — ${formatDate(to)}`;
}

function managementBounds() {
  return weekPeriodBounds(managePeriod.value, manageStart.value, manageEnd.value);
}

function weekPeriodBounds(period, start, end) {
  const date = displayedWeekDate;
  const year = date.slice(0, 4);
  switch (period) {
    case "all": return ["0001-01-01", "9999-12-31"];
    case "day": return [date, date];
    case "month": return monthBounds(date.slice(0, 7));
    case "year": return [year + "-01-01", year + "-12-31"];
    case "custom": return [start, end];
    default: {
      const week = getSelectedWeek(date).filter(Boolean);
      return [week[0], week.at(-1)];
    }
  }
}

function weekFilterChoices(group, options, allLabel) {
  const clear = document.createElement("button");
  clear.type = "button";
  clear.className = "day-secondary";
  clear.textContent = allLabel;
  clear.addEventListener("click", () => {
    for (const input of group.querySelectorAll("input")) input.checked = false;
    updateWeekResults();
  });
  group.replaceChildren(clear);
  for (const [id, label] of options) {
    const field = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = id;
    field.append(box);
    if (group === manageColours) {
      const swatch = document.createElement("span");
      swatch.className = "weekly-category-swatch";
      swatch.style.backgroundColor = id;
      field.append(swatch);
    }
    field.append(label);
    group.append(field);
  }
}

function resetWeekFilters() {
  managePeriod.value = "week";
  [manageStart.value, manageEnd.value] = managementBounds();
  manageSource.value = "all";
  manageSearch.value = "";
  const colours = new Map(weeklyColours.map(([id, name]) => [id, t(name)]));
  const categories = new Map(categoryOptions());
  for (const event of weeklyEvents) {
    const colour = event.colour.toLowerCase();
    if (!colours.has(colour)) colours.set(colour, colour);
    if (event.category && !categories.has(event.category)) categories.set(event.category, weekCategoryLabel(event.category));
  }
  weekFilterChoices(manageCategories, categories, t("Все категории"));
  weekFilterChoices(manageColours, colours, t("Все цвета"));
  managementDialog.querySelectorAll("details").forEach(details => { details.open = false; });
  manageList.replaceChildren();
  updateWeekResults();
  managementDialog.querySelector(".week-scroll").scrollTop = 0;
}

function checkedFilters(group) {
  return new Map([...group.querySelectorAll("input:checked")].map(box => [box.value, box.parentElement.textContent]));
}

function updateManageCount() {
  const count = selectedWeekIds(manageList).size;
  document.querySelector("#manage-count").textContent = t`Найдено: ${matchingWeekEvents.length} · Выбрано: ${count}`;
  document.querySelector("#manage-all").disabled = !matchingWeekEvents.length;
  document.querySelector("#manage-none").disabled = !count;
  manageDelete.textContent = t`Переместить в корзину (${count})`;
  manageDelete.disabled = !count;
}

function updateWeekResults() {
  manageSuccess.hidden = true;
  showEventStorageError(manageError);
  const [from, to] = managementBounds();
  const valid = weekPeriodValid(from, to);
  document.querySelector("#manage-dates").hidden = managePeriod.value !== "custom";
  document.querySelector("#manage-bounds").textContent = valid ? weekPeriodText(from, to) : "";
  if (!valid) showEventStorageError(manageError, t("Проверьте даты. Конец периода должен совпадать с началом или идти позже."));
  const source = manageSource.value;
  const search = manageSearch.value.trim().toLocaleLowerCase(interfaceLanguage);
  const categories = checkedFilters(manageCategories);
  const colours = checkedFilters(manageColours);
  document.querySelector("#manage-category-title").textContent = categories.size
    ? t`Категорий выбрано: ${categories.size}` : t("Все категории");
  document.querySelector("#manage-colour-title").textContent = colours.size
    ? t`Цветов выбрано: ${colours.size}` : t("Все цвета");
  const selected = selectedWeekIds(manageList);
  matchingWeekEvents = valid ? weeklyEvents.filter(event => event.date >= from && event.date <= to
    && (source === "all" || source === weekEventOrigin(event))
    && (!search || event.title.toLocaleLowerCase(interfaceLanguage).includes(search))
    && (!categories.size || categories.has(event.category || "uncategorized"))
    && (!colours.size || colours.has(event.colour.toLowerCase()))).sort(compareWeekDates) : [];
  const rows = document.createDocumentFragment();
  for (const event of matchingWeekEvents) {
    const row = weekListRow(event, event.id, weekOriginLabel(event));
    row.querySelector("input").checked = selected.has(event.id);
    rows.append(row);
  }
  manageList.replaceChildren(rows);
  if (!matchingWeekEvents.length && valid) manageList.textContent = t("События не найдены.");
  updateManageCount();
}

document.querySelector("#open-week-management").addEventListener("click", () => {
  resetWeekFilters();
  openDialog(managementDialog, null, managePeriod);
});
document.querySelector("#week-filters").addEventListener("input", updateWeekResults);
document.querySelector("#manage-reset").addEventListener("click", resetWeekFilters);
manageList.addEventListener("change", updateManageCount);
for (const [id, checked] of [["manage-all", true], ["manage-none", false]]) {
  document.getElementById(id).addEventListener("click", () => {
    selectWeekRows(manageList, checked);
    updateManageCount();
  });
}

manageDelete.addEventListener("click", () => {
  const ids = selectedWeekIds(manageList);
  const selected = matchingWeekEvents.filter(event => ids.has(event.id));
  if (!selected.length || activeDialog !== managementDialog) return;
  const filters = [
    t`Событий: ${selected.length}. Срок хранения — 30 суток.`,
    weekPeriodText(...managementBounds()), manageSource.selectedOptions[0].textContent,
    manageSearch.value.trim() ? t`Поиск: «${manageSearch.value.trim()}»` : t("Любое название"),
    t("Категория") + " · " + ([...checkedFilters(manageCategories).values()].join(", ") || t("Все категории")),
    t("Цвет") + " · " + ([...checkedFilters(manageColours).values()].join(", ") || t("Все цвета")),
  ];
  reviewWeekAction(t("Переместить в корзину?"), filters.join("\n"), manageDelete.textContent, manageDelete, () => {
    checkWeeklyCategories();
    const id = moveWeekEventsToTrash(selected, "bulk");
    pendingWeekReview = null;
    updateWeekResults();
    manageSuccess.dataset.operation = id;
    manageSuccess.querySelector("span").textContent = t`Перемещено в корзину: ${selected.length}.`;
    manageSuccess.hidden = false;
    openDialog(managementDialog, null, document.querySelector("#manage-operation"));
  }, selected);
});

document.querySelector("#manage-operation").addEventListener("click", () => openWeekTrash(manageSuccess.dataset.operation));
