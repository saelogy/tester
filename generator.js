document.addEventListener("DOMContentLoaded", () => {
  const metaContainer = document.getElementById("meta-rows");
  const tabsContainer = document.getElementById("tabs-builder");
  const outputBox = document.getElementById("code-output");

  function slugify(str) {
    return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-") || "character-id";
  }

  function addMetaRow(key = "", val = "") {
    const row = document.createElement("div");
    row.className = "inline-row";

    const kInput = document.createElement("input");
    kInput.type = "text";
    kInput.className = "meta-k";
    kInput.placeholder = "Label (e.g. Age)";
    kInput.value = key;
    kInput.style.flex = "1";
    kInput.addEventListener("input", generateCode);

    const vInput = document.createElement("input");
    vInput.type = "text";
    vInput.className = "meta-v";
    vInput.placeholder = "Value (e.g. 24)";
    vInput.value = val;
    vInput.style.flex = "1";
    vInput.addEventListener("input", generateCode);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-del";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => {
      row.remove();
      generateCode();
    });

    row.append(kInput, vInput, delBtn);
    metaContainer.appendChild(row);
    generateCode();
  }

  function addSectionBuilder(secList, type) {
    const sec = document.createElement("div");
    sec.className = "sec-item";
    sec.dataset.type = type;

    let placeholder = "Write paragraph text here...";
    if (type === "list") placeholder = "One bullet point per line...";
    if (type === "stats") placeholder = "Format: Stat Name : 85 (one per line)";
    if (type === "relationships") placeholder = "Format: Name | Role Tag | linked-character-id (optional) | Avatar URL | Description";
    if (type === "gallery") placeholder = "Format: imageURL | Artist Credit | Optional Caption (one per line)";

    const topRow = document.createElement("div");
    topRow.className = "inline-row";
    topRow.style.marginBottom = "6px";

    const badge = document.createElement("span");
    badge.className = "badge-type";
    badge.textContent = type.toUpperCase();

    const headingInput = document.createElement("input");
    headingInput.type = "text";
    headingInput.className = "sec-heading";
    headingInput.placeholder = "Section Heading";
    headingInput.style.flex = "1";
    headingInput.addEventListener("input", generateCode);

    const spoilerInput = document.createElement("input");
    spoilerInput.type = "text";
    spoilerInput.className = "sec-spoiler";
    spoilerInput.placeholder = "Optional Spoiler Warning...";
    spoilerInput.style.flex = "1";
    spoilerInput.addEventListener("input", generateCode);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-del";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => {
      sec.remove();
      generateCode();
    });

    const bodyArea = document.createElement("textarea");
    bodyArea.className = "sec-body";
    bodyArea.rows = 3;
    bodyArea.placeholder = placeholder;
    bodyArea.addEventListener("input", generateCode);

    topRow.append(badge, headingInput, spoilerInput, delBtn);
    sec.append(topRow, bodyArea);
    secList.appendChild(sec);
    generateCode();

    setupSectionDrag(sec, secList);
  }

  function addTabBuilder(title = "Overview") {
    const tabBox = document.createElement("div");
    tabBox.className = "builder-box";

    const topRow = document.createElement("div");
    topRow.className = "inline-row tab-top-row";
    topRow.style.marginBottom = "10px";

    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.className = "tab-title-in";
    titleInput.placeholder = "Tab Name";
    titleInput.value = title;
    titleInput.style.flex = "1";
    titleInput.addEventListener("input", generateCode);

    const secList = document.createElement("div");
    secList.className = "sec-list";

    const actionRow = document.createElement("div");
    actionRow.className = "section-action-row";

    const sectionTypes = [
      { type: "text", label: "+ Text" },
      { type: "list", label: "+ List" },
      { type: "stats", label: "+ Stats" },
      { type: "relationships", label: "+ Bonds" },
      { type: "gallery", label: "+ Gallery" }
    ];

    topRow.appendChild(titleInput);

    sectionTypes.forEach(st => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-small";
      btn.textContent = st.label;
      btn.addEventListener("click", () => addSectionBuilder(secList, st.type));
      actionRow.appendChild(btn);
    });

    const delTabBtn = document.createElement("button");
    delTabBtn.type = "button";
    delTabBtn.className = "btn-del";
    delTabBtn.textContent = "✕";
    delTabBtn.addEventListener("click", () => {
      tabBox.remove();
      generateCode();
    });

    topRow.appendChild(delTabBtn);
    tabBox.append(topRow, secList, actionRow);
    tabsContainer.appendChild(tabBox);
    setupTabDrag(tabBox);
    return secList;
  }

  function generateCode() {
    const name = document.getElementById("g-name").value.trim() || "Character Name";
    const meta = {};
    document.querySelectorAll("#meta-rows .inline-row").forEach(r => {
      const k = r.querySelector(".meta-k").value.trim();
      const v = r.querySelector(".meta-v").value.trim();
      if (k) meta[k] = v;
    });

    const cwTagsRaw = document.getElementById("g-cw-tags").value.trim();
    const cwMsgRaw = document.getElementById("g-cw-msg").value.trim();
    const contentWarning = (cwTagsRaw || cwMsgRaw) ? {
      message: cwMsgRaw || "This profile contains sensitive content.",
      warnings: cwTagsRaw.split(",").map(s => s.trim()).filter(Boolean)
    } : undefined;

    const tabs = [];
    document.querySelectorAll("#tabs-builder .builder-box").forEach((tb, idx) => {
      const tTitle = tb.querySelector(".tab-title-in").value.trim() || `Tab ${idx + 1}`;
      const sections = [];

      tb.querySelectorAll(".sec-item").forEach(si => {
        const type = si.dataset.type;
        const heading = si.querySelector(".sec-heading").value.trim() || "Section";
        const spoiler = si.querySelector(".sec-spoiler").value.trim() || undefined;
        const raw = si.querySelector(".sec-body").value.trim();

        if (type === "text") {
          sections.push({ type, heading, ...(spoiler && { spoiler }), content: raw });
        } else if (type === "list") {
          sections.push({ type, heading, ...(spoiler && { spoiler }), items: raw.split("\n").map(s => s.trim()).filter(Boolean) });
        } else if (type === "stats") {
          const items = raw.split("\n").filter(Boolean).map(line => {
            const [label, val] = line.split(":");
            return { label: (label || "Stat").trim(), value: parseInt(val) || 50 };
          });
          sections.push({ type, heading, ...(spoiler && { spoiler }), items });
        } else if (type === "relationships") {
          const items = raw.split("\n").filter(Boolean).map(line => {
            const [rName, tag, linkId, avatar, description] = line.split("|").map(s => s.trim());
            return {
              ...(linkId && { linkId: slugify(linkId) }),
              name: rName || "Character",
              tag: tag || "Connection",
              avatar: avatar || "https://placehold.co",
              description: description || ""
            };
          });
          sections.push({ type, heading, ...(spoiler && { spoiler }), items });
        } else if (type === "gallery") {
          const images = raw.split("\n").filter(Boolean).map(line => {
            const [src, credit, caption] = line.split("|").map(s => s.trim());
            return { src: src || "", credit: credit || "Unknown Artist", caption: caption || "" };
          });
          sections.push({ type, heading, ...(spoiler && { spoiler }), images });
        }
      });

      tabs.push({ tabId: slugify(tTitle), tabTitle: tTitle, sections });
    });

    const charObj = {
      id: slugify(name),
      name,
      creator: document.getElementById("g-creator").value.trim() || "Creator",
      accentColor: document.getElementById("g-accent").value,
      avatar: document.getElementById("g-avatar").value.trim() || "https://placehold.co",
      tagline: document.getElementById("g-tagline").value.trim(),
      quote: document.getElementById("g-quote").value.trim(),
      tags: document.getElementById("g-tags").value.split(",").map(s => s.trim()).filter(Boolean),
      ...(contentWarning && { contentWarning }),
      audio: {
        title: document.getElementById("g-audio-title").value.trim(),
        src: document.getElementById("g-audio-src").value.trim()
      },
      meta,
      palette: document.getElementById("g-palette").value.split(",").map(s => s.trim()).filter(Boolean),
      tabs
    };

    outputBox.value = JSON.stringify(charObj, null, 2) + ",";
  }

  document.getElementById("btn-add-meta").addEventListener("click", () => addMetaRow());
  document.getElementById("btn-add-tab").addEventListener("click", () => addTabBuilder("New Tab"));

  document.querySelectorAll("#g-name, #g-creator, #g-accent, #g-avatar, #g-tags, #g-tagline, #g-quote, #g-cw-tags, #g-cw-msg, #g-audio-title, #g-audio-src, #g-palette")
    .forEach(el => el.addEventListener("input", generateCode));

  document.getElementById("copy-code-btn").addEventListener("click", () => {
    outputBox.select();
    navigator.clipboard.writeText(outputBox.value);
    const btn = document.getElementById("copy-code-btn");
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = "Copy Code"), 1500);
  });

  let draggedSection = null;
  let draggedTab = null;

  function getDragAfterElement(container, y) {
    const elements = [...container.querySelectorAll(":scope > :not(.dragging)")];
    return elements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) return { offset, element: child };
      return closest;
    }, { offset: Number.NEGATIVE_INFINITY, element: null }).element;
  }

  function setupSectionDrag(sec, secList) {
    const handle = document.createElement("span");
    handle.className = "drag-handle section-drag-handle";
    handle.textContent = "⋮⋮";
    handle.title = "Drag to reorder section";
    handle.draggable = true;

    handle.addEventListener("dragstart", event => {
      draggedSection = sec;
      sec.classList.add("dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", "section");
    });

    handle.addEventListener("dragend", () => {
      sec.classList.remove("dragging");
      draggedSection = null;
      generateCode();
    });

    secList.addEventListener("dragover", event => {
      if (!draggedSection) return;
      event.preventDefault();
      const afterElement = getDragAfterElement(secList, event.clientY);
      if (afterElement) secList.insertBefore(draggedSection, afterElement);
      else secList.appendChild(draggedSection);
    });

    secList.addEventListener("drop", event => {
      if (!draggedSection) return;
      event.preventDefault();
      generateCode();
    });

    const sectionTopRow = sec.querySelector(".inline-row");
    if (sectionTopRow) sectionTopRow.prepend(handle);
  }

  function setupTabDrag(tabBox) {
    const handle = document.createElement("span");
    handle.className = "drag-handle tab-drag-handle";
    handle.textContent = "⋮⋮";
    handle.title = "Drag to reorder tab";
    handle.draggable = true;

    handle.addEventListener("dragstart", event => {
      draggedTab = tabBox;
      tabBox.classList.add("dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", "tab");
    });

    handle.addEventListener("dragend", () => {
      tabBox.classList.remove("dragging");
      draggedTab = null;
      generateCode();
    });

    tabsContainer.addEventListener("dragover", event => {
      if (!draggedTab) return;
      event.preventDefault();
      const afterElement = getDragAfterElement(tabsContainer, event.clientY);
      if (afterElement) tabsContainer.insertBefore(draggedTab, afterElement);
      else tabsContainer.appendChild(draggedTab);
    });

    tabsContainer.addEventListener("drop", event => {
      if (!draggedTab) return;
      event.preventDefault();
      generateCode();
    });

    tabBox.querySelector(".tab-top-row").prepend(handle);
  }

  // Initialize default starter rows
  addMetaRow("Full Name", "");
  addMetaRow("Age", "");
  addMetaRow("Pronouns", "");
  const firstSecList = addTabBuilder("Overview");
  addSectionBuilder(firstSecList, "text");
});
