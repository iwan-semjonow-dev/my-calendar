// A file's digest identifies its immutable bytes; its name and type belong to each reference.
const yearFiles = (() => {
  const maxBytes = 20_000_000;
  const storeName = "blobs";
  const magic = "MYCAL3\n";
  const encoder = new TextEncoder();
  const fail = () => new CalendarStorageError(t("Вложение отсутствует или повреждено. Проверьте копию и хранилище файлов."));
  let connection;
  let draft;

  function database() {
    if (!connection) connection = new Promise((resolve, reject) => {
      const request = indexedDB.open("my-calendar-year-files", 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); connection = null; };
        resolve(db);
      };
    }).catch(error => { connection = null; throw error; });
    return connection;
  }

  async function transaction(mode, run) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const result = run(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(result?.result);
      tx.onabort = tx.onerror = () => reject(tx.error || fail());
    });
  }

  function exclusive(work) {
    return navigator.locks ? navigator.locks.request("my-calendar-year-files", work) : work();
  }

  async function digest(bytes) {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    return Array.from(hash, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function validate(refs) {
    if (!Array.isArray(refs) || !refs.every(ref => ref && typeof ref.name === "string" && ref.name.length
      && typeof ref.type === "string" && typeof ref.hash === "string" && /^[0-9a-f]{64}$/.test(ref.hash)
      && Number.isSafeInteger(ref.size) && ref.size >= 0 && ref.size <= maxBytes)) throw fail();
    return refs;
  }

  function tupleRefs(tuple) {
    const fields = tuple.slice(3).filter(field => field && Object.hasOwn(field, "yearAttachments"));
    if (fields.length > 1) throw fail();
    return fields[0]?.yearAttachments;
  }

  function withRefs(tuple, refs) {
    if (refs === undefined) return tuple;
    const copy = [...tuple];
    const index = copy.findIndex((field, i) => i >= 3 && field && Object.hasOwn(field, "yearAttachments"));
    if (index >= 0) copy[index] = { ...copy[index], yearAttachments: refs };
    else copy.push({ yearAttachments: refs });
    return copy;
  }

  function inventory(calendar) {
    const files = new Map();
    const linked = new Map();
    function collect(refs) {
      if (refs === undefined) return;
      for (const ref of validate(refs)) {
        if (files.has(ref.hash) && files.get(ref.hash).size !== ref.size) throw fail();
        files.set(ref.hash, ref);
      }
    }
    for (const entries of Object.values(calendar.events)) {
      for (const tuple of entries) {
        const refs = tupleRefs(tuple);
        collect(refs);
        const id = tupleHistoryId(tuple);
        if (id) linked.set(id, refs || []);
      }
    }
    for (const item of calendar.thoughtPlacements) {
      collect(item.yearAttachments);
      linked.set(`placement:${item.id}`, item.yearAttachments || []);
      collect(item.sourceThought?.placementMetadata?.yearAttachments);
    }
    for (const item of calendar.history) {
      collect(item.yearAttachments);
      const source = linked.get(item.sourceEventId);
      const refs = item.yearAttachments || [];
      if (source && (source.length !== refs.length || refs.some((ref, i) =>
        ref.hash !== source[i].hash || ref.name !== source[i].name || ref.type !== source[i].type))) throw fail();
    }
    for (const item of calendar.thoughts) collect(item.placementMetadata?.yearAttachments);
    return files;
  }

  async function checkedBytes(blob, ref) {
    if (!(blob instanceof Blob) || blob.size !== ref.size) throw fail();
    const bytes = await blob.arrayBuffer();
    if (await digest(bytes) !== ref.hash) throw fail();
    return bytes;
  }

  async function storedBlob(ref) {
    const blob = await transaction("readonly", store => store.get(ref.hash));
    await checkedBytes(blob, ref);
    return blob;
  }

  function storeBytes(hash, bytes) {
    return transaction("readwrite", store => store.put(new Blob([bytes]), hash));
  }

  // Writers stage bytes before publishing references. GC takes the same lock and reads
  // live owners, including scheduled/inbox recovery data. On uncertain ownership, keep the bytes.
  function cleanUnused() {
    if (!navigator.locks) return;
    return exclusive(async () => {
      const keys = await transaction("readonly", store => store.getAllKeys());
      if (!keys.length) return;
      const used = inventory(readCalendarBackup().backup);
      await transaction("readwrite", store => {
        for (const key of keys) if (!used.has(key)) store.delete(key);
      });
    }).catch(() => { /* Retry on a subsequent removal or restore. */ });
  }

  function reset(refs) {
    draft = { entries: (refs || []).map(ref => ({ ref })), hadRefs: refs !== undefined };
    eventForm.inert = false;
    showEventStorageError(document.querySelector("#file-selection-error"));
    renderDraft();
  }

  function discard() {
    draft = null;
    document.querySelector("#draft-files").replaceChildren();
    eventForm.inert = false;
  }

  function button(label, action) {
    const node = document.createElement("button");
    node.type = "button";
    node.className = "day-secondary";
    node.textContent = label;
    node.addEventListener("click", action);
    return node;
  }

  function row(file) {
    const item = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = t`${file.name} · ${file.size.toLocaleString(interfaceLanguage)} байт`;
    item.append(text);
    return item;
  }

  function renderDraft() {
    const list = document.querySelector("#draft-files");
    list.replaceChildren(...draft.entries.map((entry, index) => {
      const item = row(entry.file || entry.ref);
      appendFileActions(item, entry.file || entry.ref, document.querySelector("#file-selection-error"), entry.file);
      const remove = button(t("Убрать"), () => {
        draft.entries.splice(index, 1);
        renderDraft();
        (list.children[index]?.querySelector("[data-remove-file]") || list.lastElementChild?.querySelector("[data-remove-file]")
          || document.querySelector("#choose-year-files")).focus({ preventScroll: true });
      });
      remove.dataset.removeFile = "";
      item.append(remove);
      return item;
    }));
  }

  const picker = document.querySelector("#year-files-input");
  document.querySelector("#choose-year-files").addEventListener("click", () => picker.click());
  picker.addEventListener("change", () => {
    const errors = [];
    for (const file of picker.files) {
      if (file.size > maxBytes) errors.push(t`Файл «${file.name}» превышает лимит 20 000 000 байт.`);
      else draft.entries.push({ file });
    }
    picker.value = "";
    renderDraft();
    showEventStorageError(document.querySelector("#file-selection-error"), errors.join("\n"));
  });

  async function saveDraft(commit) {
    const current = draft;
    if (!current.hadRefs && !current.entries.length) { commit({}); return; }
    if (eventForm.inert) return;
    const focused = document.activeElement;
    eventForm.inert = true;
    try {
      await exclusive(async () => {
        const refs = [];
        for (const { file, ref } of current.entries) {
          if (draft !== current) return;
          if (file) {
            const bytes = await file.arrayBuffer();
            const hash = await digest(bytes);
            refs.push({ hash, name: file.name, size: file.size, type: file.type });
            await storeBytes(hash, bytes);
          } else {
            await storedBlob(ref);
            refs.push(ref);
          }
        }
        if (draft === current && activeDialog === creationDialog) commit({ yearAttachments: refs });
      });
    } catch (error) {
      if (draft === current && activeDialog === creationDialog) showEventStorageError(eventSaveError,
        error instanceof CalendarStorageError ? error.message : t("Не удалось сохранить файлы. Проверьте доступ и свободное место. Черновик сохранён."));
    } finally {
      if (draft === current) {
        eventForm.inert = false;
        if (document.activeElement === document.body && focused?.isConnected) focused.focus({ preventScroll: true });
      }
      cleanUnused();
    }
  }

  const previews = new Map([
    ["application/pdf", [37, 80, 68, 70, 45]],
    ["image/png", [137, 80, 78, 71, 13, 10, 26, 10]],
    ["image/jpeg", [255, 216, 255]],
  ]);

  function appendFileActions(item, ref, error, localFile) {
    async function access(open) {
      const tab = open ? window.open("about:blank", "_blank") : null;
      if (tab) tab.opener = null;
      try {
        if (open && !tab) throw new Error("popup blocked");
        const blob = localFile || await storedBlob(ref);
        if (open) {
          const signature = previews.get(ref.type);
          const prefix = new Uint8Array(await blob.slice(0, signature.length).arrayBuffer());
          if (!signature.every((byte, i) => prefix[i] === byte)) throw fail();
        }
        const url = URL.createObjectURL(blob.slice(0, blob.size, open ? ref.type : "application/octet-stream"));
        try {
          if (open) tab.location.replace(url);
          else {
            const link = document.createElement("a");
            link.href = url;
            link.download = ref.name;
            link.click();
          }
        } finally { setTimeout(() => URL.revokeObjectURL(url), 60000); }
        showEventStorageError(error);
      } catch {
        tab?.close();
        showEventStorageError(error, t("Не удалось открыть файл. Проверьте хранилище или попробуйте скачать файл."));
      }
    }
    if (previews.has(ref.type)) item.append(button(t("Открыть файл"), () => access(true)));
    item.append(button(t("Скачать файл"), () => access(false)));
  }

  function view(container, refs = []) {
    container.replaceChildren();
    container.hidden = !refs.length;
    if (!refs.length) return;
    const heading = document.createElement("h3");
    heading.textContent = t("Вложения");
    const list = document.createElement("ul");
    const error = document.createElement("p");
    error.className = "settings-error";
    error.setAttribute("role", "alert");
    error.hidden = true;
    container.append(heading, list, error);
    for (const ref of refs) {
      const item = row(ref);
      appendFileActions(item, ref, error);
      list.append(item);
    }
  }

  // Keep the expected post-replacement state paired with the schedule that was
  // actually exported, including any legitimate edits made since replacement.
  function weeklyDigest(backup) {
    return digest(encoder.encode(JSON.stringify([backup.weeklyEvents, backup.weeklyRecovery])));
  }

  async function pack(backup) {
    const files = inventory(backup);
    backup.weeklyRecoverySha256 = await weeklyDigest(backup);
    if (!files.size) return new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
    const parts = [];
    const manifest = { ...backup, version: 3, files: [] };
    for (const ref of files.values()) {
      parts.push(await storedBlob(ref));
      manifest.files.push({ hash: ref.hash, size: ref.size });
    }
    const header = encoder.encode(JSON.stringify(manifest));
    const length = new DataView(new ArrayBuffer(4));
    length.setUint32(0, header.length);
    return new Blob([magic, length, header, ...parts], { type: "application/octet-stream" });
  }

  async function unpack(file) {
    const binary = await file.slice(0, magic.length).text() === magic;
    let offset = magic.length + 4;
    let header;
    if (binary) {
      if (file.size < offset) throw fail();
      const length = new DataView(await file.slice(magic.length, offset).arrayBuffer()).getUint32(0);
      if (offset + length > file.size) throw fail();
      header = await file.slice(offset, offset + length).text();
      offset += length;
    } else header = await file.text();
    const result = validateCalendarBackup(header, binary);
    const { backup } = result;
    if (backup.weeklyRecovery || Object.hasOwn(backup, "weeklyRecoverySha256")) {
      if (!backup.weeklyRecovery || backup.weeklyRecoverySha256 !== await weeklyDigest(backup)) {
        throw new CalendarStorageError(t("Недельное расписание или корзина в копии повреждены. Выберите другой файл."));
      }
    }
    const refs = inventory(backup);
    const blobs = new Map();
    if (binary) {
      const entries = result.backup.files;
      if (!Array.isArray(entries) || entries.length !== refs.size) throw fail();
      for (const entry of entries) {
        const ref = refs.get(entry?.hash);
        if (!ref || entry.size !== ref.size || blobs.has(ref.hash) || offset + ref.size > file.size) throw fail();
        const blob = file.slice(offset, offset + ref.size);
        await checkedBytes(blob, ref);
        blobs.set(ref.hash, { blob, ref });
        offset += ref.size;
      }
      if (offset !== file.size) throw fail();
    } else if (refs.size) throw fail();
    return { ...result, blobs };
  }

  async function restore(blobs, commit) {
    try {
      await exclusive(async () => {
        // Stage one verified file at a time; publish the calendar only after every transaction completes.
        for (const [hash, { blob, ref }] of blobs) await storeBytes(hash, await checkedBytes(blob, ref));
        commit();
      });
    } catch (error) {
      if (blobs.size) cleanUnused();
      throw error;
    }
  }

  return { reset, discard, saveDraft, view, validate, tupleRefs, withRefs, cleanUnused, pack, unpack, restore };
})();
