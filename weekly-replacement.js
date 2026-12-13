const planMode = document.querySelector("#plan-mode");
const planStart = document.querySelector("#plan-start");
const planEnd = document.querySelector("#plan-end");
const planDates = document.querySelector("#plan-dates");
const planWarning = document.querySelector("#plan-warning");
const planReduction = document.querySelector("#plan-reduction");
const acceptReduction = planReduction.querySelector("input");

function withinPeriod(event, from, to) {
  return event.date >= from && event.date <= to;
}

function resetPlanMode() {
  planMode.hidden = planDates.hidden = planWarning.hidden = planReduction.hidden = true;
  planMode.querySelector('[value="add"]').checked = true;
  acceptReduction.checked = false;
  planList.classList.remove("plan-groups");
  document.querySelector("#plan-body").scrollTop = 0;
}

function preparePlanMode(preview) {
  const { month, coverage, events } = preview.plan;
  const [first, last] = monthBounds(month);
  const declared = coverage?.complete === true && typeof coverage.from === "string" && typeof coverage.to === "string"
    && weekPeriodValid(coverage.from, coverage.to) && coverage.from >= first && coverage.to <= last
    && coverage.eventCount === events.length && events.every(item => typeof item?.date === "string" && withinPeriod(item, coverage.from, coverage.to));
  preview.complete = declared && events.length > 0;
  planStart.value = planStart.min = planEnd.min = declared ? coverage.from : first;
  planEnd.value = planStart.max = planEnd.max = declared ? coverage.to : last;
  planMode.hidden = false;
  showPlanMode();
}

function showPlanMode() {
  if (!planPreview?.plan) return;
  const replace = planMode.querySelector('[value="replace"]').checked;
  planDates.hidden = !replace;
  planList.classList.toggle("plan-groups", replace);
  planList.replaceChildren();
  showEventStorageError(planError);
  planWarning.hidden = planReduction.hidden = true;
  acceptReduction.checked = false;
  planPreview.replacement = null;
  if (replace) {
    showPlanReplacement(planPreview);
    return;
  }
  const { plan, rows } = planPreview;
  planSummary.textContent = t`Месяц: ${plan.month}. Записей в файле: ${rows.length}. Новые будут добавлены. Для замены отметьте изменённую запись.`;
  const fragment = document.createDocumentFragment();
  for (const row of rows) fragment.append(renderPlanRow(row));
  planList.append(fragment);
  updatePlanConfirmation();
}

planMode.addEventListener("change", showPlanMode);
planDates.addEventListener("input", showPlanMode);
acceptReduction.addEventListener("change", updateReplacementButton);

function describePlanEvent(event) {
  return [weekEventLine(event), event.description].filter(Boolean).join("\n");
}

function describePlanChange({ before, after }) {
  return t`Было: ${describePlanEvent(before)}\nСтанет: ${describePlanEvent(after)}`;
}

function scheduleOverlaps(events) {
  const conflicts = [];
  let previous;
  for (const event of [...events].sort(compareWeekDates)) {
    if (previous && weekEventsOverlap(event, previous)) {
      conflicts.push(`${weekEventLine(event)} — ${weekOverlapMessage(event, previous)}`);
      if (previous.end >= event.end) continue;
    }
    previous = event;
  }
  return conflicts;
}

function previewReplacement(rows, from, to) {
  const added = [];
  const changed = [];
  const unchanged = [];
  const removed = [];
  const manual = [];
  const unknown = [];
  const conflicts = [];
  const inside = event => withinPeriod(event, from, to);
  const sources = new Set();
  const outside = [];
  for (const [index, row] of rows.entries()) {
    if (validWeekId(row.input?.sourceId)) sources.add(row.input.sourceId);
    if (!row.record) {
      conflicts.push(t`Строка ${index + 1}: ${row.reason}`);
      continue;
    }
    const { record, previous } = row;
    if (!inside(record)) outside.push(record);
    if (previous && inside(previous) !== inside(record)) {
      conflicts.push(t`Перенос через границу периода (${record.sourceId}): ${weekEventLine(previous)} → ${weekEventLine(record)}.`);
      continue;
    }
    if (!inside(record)) continue;
    if (!previous) added.push(newWeeklyEvent(record));
    else if (row.status === "existing") unchanged.push(previous);
    else changed.push({ before: previous, after: { ...record, day: weeklyDayKey(record.date) } });
  }
  const changes = new Map(changed.map(change => [change.before, change.after]));
  const next = [];
  for (const event of weeklyEvents) {
    if (inside(event)) {
      const origin = weekEventOrigin(event);
      if (origin === "manual") manual.push(event);
      if (origin === "unknown") unknown.push(event);
      if (origin === "imported" && !sources.has(event.sourceId)) {
        removed.push(event);
        continue;
      }
    }
    next.push(changes.get(event) || event);
  }
  next.push(...added);
  // Only the proposed schedule matters: old slots of moved or removed events are free.
  try { validateWeekSources(weeklyEvents); }
  catch (error) { conflicts.push(storageErrorMessage(error)); }
  // Validate the rest of the file too, without comparing it with out-of-scope events.
  conflicts.push(...scheduleOverlaps(next.filter(inside)), ...scheduleOverlaps(outside));
  return { from, to, added, changed, unchanged, removed, manual, unknown, conflicts, next };
}

function appendPlanGroup(label, items, describe = describePlanEvent) {
  const row = document.createElement("li");
  const section = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = `${label} (${items.length})`;
  section.append(summary);
  if (items.length) {
    section.addEventListener("toggle", () => {
      if (!section.open || section.childElementCount > 1) return;
      const list = document.createElement("ul");
      for (const item of items) {
        const line = document.createElement("li");
        line.textContent = describe(item);
        list.append(line);
      }
      section.append(list);
    });
  }
  row.append(section);
  planList.append(row);
}

function showPlanReplacement(preview) {
  const from = planStart.value;
  const to = planEnd.value;
  planConfirm.disabled = true;
  planConfirm.textContent = t("Заменить план");
  planSummary.textContent = t`Месяц плана: ${preview.plan.month}`;
  if (!weekPeriodValid(from, to) || from < planStart.min || to > planEnd.max) {
    showEventStorageError(planWarning, t("Выберите период в пределах заявленного охвата файла."));
    return;
  }
  planSummary.textContent = weekPeriodText(from, to);
  const result = previewReplacement(preview.rows, from, to);
  preview.replacement = result;
  const { added, changed, unchanged, removed, manual, unknown, conflicts } = result;
  const incoming = added.length + changed.length + unchanged.length;
  const existing = weeklyEvents.filter(event => weekSourceId(event) && withinPeriod(event, from, to)).length;
  if (!preview.complete) conflicts.unshift(t("Для замены нужен непустой план с подтверждённым охватом и точным количеством записей (coverage). Вы можете дополнить план."));
  else if (!incoming) conflicts.push(t("В выбранном периоде нет событий плана. Замена заблокирована."));
  appendPlanGroup(t("Новые события"), added);
  appendPlanGroup(t("Изменения"), changed, describePlanChange);
  appendPlanGroup(t("Без изменений"), unchanged);
  appendPlanGroup(t("В корзину"), removed);
  appendPlanGroup(t("Сохранённые ручные события"), manual);
  if (unknown.length) appendPlanGroup(t("Неизвестный источник"), unknown);
  appendPlanGroup(t("Конфликты"), conflicts, message => message);
  if (conflicts.length) {
    showEventStorageError(planWarning, conflicts[0]);
  } else if (existing && incoming <= existing * 0.75) {
    showEventStorageError(planWarning, t`В плане заметно меньше событий: ${incoming} вместо ${existing}. Проверьте записи для корзины.`);
    planReduction.hidden = false;
  }
  updateReplacementButton();
}

function updateReplacementButton() {
  const result = planPreview?.replacement;
  planConfirm.disabled = !result || result.conflicts.length > 0 || (!planReduction.hidden && !acceptReduction.checked)
    || !(result.added.length || result.changed.length || result.removed.length);
}

function confirmPlanReplacement(preview) {
  const result = preview.replacement;
  const { from, to, added, changed, removed, next } = result;
  const text = [
    weekPeriodText(from, to),
    t`Добавить: ${added.length}. Изменить: ${changed.length}. В корзину на 30 суток: ${removed.length}.`,
    t("В течение 30 суток можно отменить только последнюю замену плана."),
  ];
  reviewWeekAction(t("Заменить план?"), text.join("\n"), t("Заменить план"), planConfirm, () => {
    checkPlanSnapshot(preview);
    const rules = readWeekColourRules().rules;
    if (added.some(event => event.colour !== (rules.get(event.title) ?? weeklyColours[0][0]))) throw colourRulesChanged();
    const id = crypto.randomUUID();
    const deletedAt = Date.now();
    const deleted = deletedWeekEntries(removed, "replacement", id, deletedAt);
    const lastReplacement = {
      id, from, to, deletedAt, expiresAt: deletedAt + weekRetention, added, changed,
      removedIds: deleted.map(entry => entry.id),
    };
    const state = { ...weekRecovery, entries: [...deleted, ...weekRecovery.entries], lastReplacement };
    validateReplacementHistory(state);
    commitWeekRecovery(state, next);
    offerPlanColours([...added, ...changed.map(item => item.after), ...result.unchanged], from, to);
    pendingWeekReview = null;
    renderWeekEvents();
    closeDialog();
  });
}

function validateReplacementHistory(state) {
  const op = state.lastReplacement;
  if (!validWeekId(op.id) || !validDeletionTime(op) || typeof op.from !== "string" || typeof op.to !== "string"
    || !weekPeriodValid(op.from, op.to) || op.from.slice(0, 7) !== op.to.slice(0, 7)
    || !Array.isArray(op.added) || !Array.isArray(op.changed) || !Array.isArray(op.removedIds)
    || !(op.added.length || op.changed.length || op.removedIds.length)) throw new Error("Invalid replacement");
  const removed = state.entries.filter(entry => entry.operationId === op.id);
  const ids = new Set(op.removedIds);
  if (ids.size !== op.removedIds.length || removed.length !== ids.size || removed.some(entry =>
    !ids.has(entry.id) || entry.reason !== "replacement" || entry.deletedAt !== op.deletedAt)) throw new Error("Invalid trash references");

  const before = [...removed.map(entry => entry.event), ...op.changed.map(change => change.before)];
  const after = [...op.added, ...op.changed.map(change => change.after)];
  for (const group of [before, after]) {
    validateWeeklyRecords(group);
    validateWeekSources(group);
    if (group.some(event => !weekSourceId(event) || !withinPeriod(event, op.from, op.to))
      || scheduleOverlaps(group).length) throw new Error("Invalid plan schedule");
  }
  const oldIds = new Set(before.map(event => event.id));
  const sources = new Set(before.map(weekSourceId));
  if (op.added.some(event => oldIds.has(event.id) || sources.has(event.sourceId))) throw new Error("Invalid addition");
  // A plan can change only its date, times and text. Even opaque fields must
  // match so undo cannot replace unrelated metadata from a damaged backup.
  function metadata({ date, day, start, end, title, description, ...rest }) {
    return JSON.stringify(rest);
  }
  for (const { before, after } of op.changed) {
    if (metadata(before) !== metadata(after)) throw new Error("Invalid update");
  }
}

function previewUndo(op) {
  const expected = [...op.added, ...op.changed.map(change => change.after)];
  const active = new Map(weeklyEvents.map(event => [event.id, event]));
  const conflicts = [];
  for (const event of expected) {
    if (JSON.stringify(active.get(event.id)) !== JSON.stringify(event)) {
      conflicts.push(t`После замены событие изменено или удалено: ${weekEventLine(event)}.`);
    }
  }
  const affected = new Set(expected.map(event => event.id));
  const others = weeklyEvents.filter(event => !affected.has(event.id));
  const removed = weekRecovery.entries.filter(entry => entry.operationId === op.id);
  const changes = new Map(op.changed.map(({ before }) => [before.id, before]));
  const restore = removed.map(entry => restoredCategory(entry.event));
  const schedule = [...others];
  for (const event of [...changes.values(), ...restore]) {
    const reason = weekRestoreConflict(event, schedule);
    if (reason) conflicts.push(`${weekEventLine(event)} — ${reason}`);
    schedule.push(event);
  }
  const next = weeklyEvents.filter(event => !affected.has(event.id) || changes.has(event.id))
    .map(event => changes.get(event.id) || event).concat(restore);
  return { conflicts, restore, next };
}

undoPlan.addEventListener("click", () => {
  try {
    const op = expireWeekTrash().lastReplacement;
    if (!op) throw new CalendarStorageError(t("Срок отмены замены истёк."));
    checkWeeklyCategories();
    const { conflicts, restore, next } = previewUndo(op);
    const text = [
      weekPeriodText(op.from, op.to),
      t`Вернуть из корзины: ${restore.length}. Вернуть прежнюю версию: ${op.changed.length}. Переместить в корзину: ${op.added.length}.`,
      ...conflicts,
      ...restore.map(describePlanEvent),
      ...op.changed.map(({ before, after }) => describePlanChange({ before: after, after: before })),
      ...op.added.map(event => t`В корзину: ${weekEventLine(event)}`),
    ];
    reviewWeekAction(t("Отменить замену плана?"), text.join("\n"), t("Отменить замену плана"), undoPlan, conflicts.length ? null : () => {
      checkWeeklyCategories();
      if (op !== weekRecovery.lastReplacement) throw new CalendarStorageError(t("Срок отмены замены истёк."));
      const entries = weekRecovery.entries.filter(entry => entry.operationId !== op.id);
      const deleted = deletedWeekEntries(op.added, "replacement", crypto.randomUUID());
      commitWeekRecovery({ ...weekRecovery, entries: [...deleted, ...entries], lastReplacement: null }, next);
      pendingWeekReview = null;
      renderWeekEvents();
      undoPlan.hidden = true;
      showEventStorageError(actionsStatus, t("Предыдущий план восстановлен."));
      openDialog(weekActions, null, document.querySelector("#open-week-management"));
    });
  } catch (error) { showEventStorageError(actionsError, storageErrorMessage(error)); }
});
