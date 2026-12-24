document.addEventListener("DOMContentLoaded", () => {
  const directoryView = document.getElementById("directory-view");
  const profileView = document.getElementById("profile-view");
  const characterGrid = document.getElementById("character-grid");
  const searchInput = document.getElementById("search-input");
  const creatorFilter = document.getElementById("creator-filter");
  const tagFilter = document.getElementById("tag-filter");
  const filterToggle = document.getElementById("filter-toggle");
  const filterPanel = document.getElementById("filter-panel");
  const tagMatchMode = document.getElementById("tag-match-mode");
  const selectAllFilterValues = document.getElementById("select-all-filter-values");
  const clearFilters = document.getElementById("clear-filters");
  const backBtn = document.getElementById("back-btn");
  const themeBtn = document.getElementById("theme-btn");

  const cwModal = document.getElementById("cw-modal");
  const cwMessage = document.getElementById("cw-message");
  const cwTags = document.getElementById("cw-tags");
  const cwCancel = document.getElementById("cw-cancel");
  const cwProceed = document.getElementById("cw-proceed");
  const acknowledgedCWs = new Set();

  const audioWidget = document.getElementById("audio-widget");
  const bgAudio = document.getElementById("bg-audio");
  const audioToggle = document.getElementById("audio-toggle");
  const audioTitle = document.getElementById("audio-title");
  const audioVolume = document.getElementById("audio-volume");

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCaption = document.getElementById("lb-caption");
  const lbCredit = document.getElementById("lb-credit");
  let currentGallery = [];
  let currentGalleryIndex = 0;

  const headerDirectoryTools = document.getElementById("header-directory-tools");

  // THEME SWITCHER
  const savedTheme = localStorage.getItem("theme-mode");
  document.body.classList.toggle("dark-mode", savedTheme === "dark");
  document.documentElement.classList.toggle("dark-mode", savedTheme === "dark");

  function updateThemeIcon() {
    const isDark = document.body.classList.contains("dark-mode");
    themeBtn.textContent = isDark ? "☀" : "☾";
    themeBtn.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    themeBtn.setAttribute("aria-label", themeBtn.title);
  }

  updateThemeIcon();
  themeBtn.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-mode");
    document.body.classList.toggle("dark-mode", isDark);
    document.documentElement.classList.toggle("dark-mode", isDark);
    localStorage.setItem("theme-mode", isDark ? "dark" : "light");
    updateThemeIcon();
  });

  // 1. POPULATE CREATOR & TAG CHIPS
  const creators = [...new Set(CHARACTERS.map(c => c.creator))];
  creators.forEach(creator => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "filter-chip";
    chip.textContent = creator;
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      chip.classList.toggle("selected");
      chip.setAttribute("aria-pressed", String(chip.classList.contains("selected")));
      updateFilter();
    });
    creatorFilter.appendChild(chip);
  });

  const allTags = [...new Set(CHARACTERS.flatMap(c => c.tags || []))].sort();
  allTags.forEach(tag => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "filter-chip";
    chip.textContent = `#${tag}`;
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      chip.classList.toggle("selected");
      chip.setAttribute("aria-pressed", String(chip.classList.contains("selected")));
      updateFilter();
    });
    tagFilter.appendChild(chip);
  });

  // 2. RENDER & FILTER DIRECTORY CARDS
  function renderDirectory() {
    const query = searchInput.value.toLowerCase().trim();
    const selectedCreators = [...creatorFilter.querySelectorAll(".filter-chip.selected")]
      .map(chip => chip.textContent);
    const selectedTags = [...tagFilter.querySelectorAll(".filter-chip.selected")]
      .map(chip => chip.textContent.replace(/^#/, ""));

    characterGrid.innerHTML = "";

    const filtered = CHARACTERS.filter(char => {
      const matchesCreator = selectedCreators.length === 0 || selectedCreators.includes(char.creator);
      const characterTags = char.tags || [];
      const matchesTag = selectedTags.length === 0 || (
        tagMatchMode.value === "any"
          ? selectedTags.some(tag => characterTags.includes(tag))
          : selectedTags.every(tag => characterTags.includes(tag))
      );

      const searchableText = [
        char.name,
        char.creator,
        char.tagline,
        ...(char.tags || []),
        ...Object.values(char.meta || {})
      ].join(" ").toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);
      return matchesCreator && matchesTag && matchesSearch;
    });

    if (filtered.length === 0) {
      characterGrid.innerHTML = `<p style="color:var(--text-muted); grid-column:1/-1;">No characters match your search filters.</p>`;
      return;
    }

    filtered.forEach(char => {
      const card = document.createElement("div");
      card.className = "dir-card";
      card.style.setProperty("--char-accent", char.accentColor || "#7d9b76");

      const tagsHTML = (char.tags || []).map(t => `<span class="tag-pill">#${t}</span>`).join("");
      const cwBadge = char.contentWarning ? `<span class="dir-cw-badge">⚠ CW</span>` : "";

      card.innerHTML = `
        ${cwBadge}
        <img class="dir-thumb" src="${char.avatar}" alt="${char.name}">
        <div class="dir-info">
          <h3>${char.name}</h3>
          <span class="dir-creator">Created by ${char.creator}</span>
          <p class="dir-tagline">${char.tagline || ""}</p>
          <div class="tag-list">${tagsHTML}</div>
        </div>
      `;
      card.addEventListener("click", () => navigateToCharacter(char.id));
      characterGrid.appendChild(card);
    });
  }

  function updateFilter() {
    syncSelectAllState();
    renderDirectory();
  }

  function closeFilterMenu() {
    filterPanel.classList.add("hidden");
    filterToggle.setAttribute("aria-expanded", "false");
    filterToggle.classList.remove("open");
  }

  function syncSelectAllState() {
    if (!selectAllFilterValues) return;
    const chips = [...document.querySelectorAll("#creator-filter .filter-chip, #tag-filter .filter-chip")];
    const selectedCount = chips.filter(chip => chip.classList.contains("selected")).length;
    selectAllFilterValues.checked = chips.length > 0 && selectedCount === chips.length;
  }

  filterToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const opening = filterPanel.classList.contains("hidden");
    filterPanel.classList.toggle("hidden");
    filterToggle.setAttribute("aria-expanded", String(opening));
    filterToggle.classList.toggle("open", opening);
    if (opening) {
      document.getElementById("search-input").focus();
      syncSelectAllState();
    }
  });

  if (selectAllFilterValues) {
    selectAllFilterValues.addEventListener("change", () => {
      if (selectAllFilterValues.checked) tagMatchMode.value = "any";
      document.querySelectorAll("#creator-filter .filter-chip, #tag-filter .filter-chip").forEach(chip => {
        chip.classList.toggle("selected", selectAllFilterValues.checked);
        chip.setAttribute("aria-pressed", String(selectAllFilterValues.checked));
      });
      updateFilter();
    });
  }

  if (clearFilters) {
    clearFilters.addEventListener("click", () => {
      document.querySelectorAll("#creator-filter .filter-chip, #tag-filter .filter-chip").forEach(chip => {
        chip.classList.remove("selected");
        chip.setAttribute("aria-pressed", "false");
      });
      document.getElementById("search-input").value = "";
      tagMatchMode.value = "all";
      syncSelectAllState();
      updateFilter();
      document.getElementById("search-input").focus();
    });
  }

  document.addEventListener("click", (event) => {
    if (!headerDirectoryTools.contains(event.target)) closeFilterMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeFilterMenu();
  });

  // 3. CONTENT WARNING CHECK & NAVIGATION
  function navigateToCharacter(charId) {
    window.history.pushState({}, "", `?id=${charId}`);
    requestCharacter(charId);
  }

  function requestCharacter(charId) {
    const char = CHARACTERS.find(c => c.id === charId);
    if (!char) return showDirectory();

    if (char.contentWarning && !acknowledgedCWs.has(char.id)) {
      cwMessage.textContent = char.contentWarning.message || "This profile contains sensitive content.";
      cwTags.innerHTML = (char.contentWarning.warnings || [])
        .map(w => `<span class="cw-tag">${w}</span>`).join("");

      cwModal.classList.remove("hidden");

      cwProceed.onclick = () => {
        acknowledgedCWs.add(char.id);
        cwModal.classList.add("hidden");
        loadCharacter(char);
      };

      cwCancel.onclick = () => {
        cwModal.classList.add("hidden");
        window.history.pushState({}, "", "index.html");
        showDirectory();
      };
      return;
    }

    loadCharacter(char);
  }

  // 4. LOAD SINGLE CHARACTER PROFILE
  function loadCharacter(char) {
    directoryView.classList.add("hidden");
    profileView.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = `${char.name} | OC Archive`;

    const characterAccent = char.accentColor || "#7d9b76";
    document.documentElement.style.setProperty("--accent", characterAccent);
    document.documentElement.style.setProperty("--accent-soft", `color-mix(in srgb, ${characterAccent} 16%, transparent)`);
    document.documentElement.style.setProperty("--char-accent", characterAccent);
    profileView.style.setProperty("--accent", characterAccent);
    profileView.style.setProperty("--char-accent", characterAccent);

    document.getElementById("char-avatar").src = char.avatar;
    document.getElementById("char-name").textContent = char.name;
    document.getElementById("char-creator").textContent = `by ${char.creator}`;
    document.getElementById("char-tags").innerHTML = (char.tags || [])
      .map(t => `<span class="tag-pill">#${t}</span>`).join("");
    document.getElementById("char-quote").textContent = char.quote ? `"${char.quote}"` : "";

    const metaTable = document.getElementById("char-meta-table");
    metaTable.innerHTML = "";
    Object.entries(char.meta || {}).forEach(([key, val]) => {
      metaTable.innerHTML += `<tr><td>${key}</td><td>${val}</td></tr>`;
    });

    const paletteEl = document.getElementById("char-palette");
    paletteEl.innerHTML = "";
    (char.palette || []).forEach(hex => {
      const swatch = document.createElement("div");
      swatch.className = "swatch";
      swatch.style.background = hex;
      swatch.title = hex;
      swatch.addEventListener("click", () => {
        navigator.clipboard.writeText(hex);
        const notice = document.getElementById("copy-notice");
        notice.textContent = `Copied ${hex}!`;
        setTimeout(() => (notice.textContent = "Click to copy"), 1500);
      });
      paletteEl.appendChild(swatch);
    });

    renderTabsAndSections(char.tabs || []);
    setupAudio(char.audio);

    if (headerDirectoryTools) headerDirectoryTools.classList.add("hidden");
  }

  // 5. BUILD DYNAMIC TABS, SPOILERS & CLICKABLE RELATIONSHIPS
  function renderTabsAndSections(tabs) {
    const tabsNav = document.getElementById("profile-tabs");
    const sectionsContainer = document.getElementById("profile-sections");
    tabsNav.innerHTML = "";
    sectionsContainer.innerHTML = "";

    tabs.forEach((tab, index) => {
      const btn = document.createElement("button");
      btn.className = `tab-btn ${index === 0 ? "active" : ""}`;
      btn.textContent = tab.tabTitle;

      const panel = document.createElement("section");
      panel.className = `tab-content ${index === 0 ? "active" : ""}`;

      (tab.sections || []).forEach(sec => {
        panel.appendChild(buildSectionCard(sec));
      });

      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(p => p.classList.remove("active"));
        btn.classList.add("active");
        panel.classList.add("active");
      });

      tabsNav.appendChild(btn);
      sectionsContainer.appendChild(panel);
    });
  }

  function buildSectionCard(sec) {
    const card = document.createElement("div");
    card.className = "card";
    const header = `<div class="card-header">${sec.heading}</div>`;
    const body = document.createElement("div");
    body.className = "card-body";

    const contentWrapper = document.createElement("div");

    if (sec.type === "text") {
      contentWrapper.innerHTML = `<p>${sec.content}</p>`;
    } else if (sec.type === "list") {
      const items = (sec.items || []).map(i => `<li>${i}</li>`).join("");
      contentWrapper.innerHTML = `<ul style="padding-left:20px;">${items}</ul>`;
    } else if (sec.type === "stats") {
      contentWrapper.innerHTML = (sec.items || []).map(s => `
        <div class="stat-row">
          <div class="stat-label"><span>${s.label}</span><span>${s.value}%</span></div>
          <div class="progress-bg"><div class="progress-fill" style="width:${s.value}%"></div></div>
        </div>
      `).join("");
    } else if (sec.type === "relationships") {
      (sec.items || []).forEach(r => {
        const linkedChar = r.linkId ? CHARACTERS.find(c => c.id === r.linkId) : null;
        const relCard = document.createElement("div");
        relCard.className = `rel-card ${linkedChar ? "clickable" : ""}`;

        relCard.innerHTML = `
          <img class="rel-avatar" src="${r.avatar || (linkedChar && linkedChar.avatar) || ""}" alt="${r.name}">
          <div>
            <div class="rel-header">
              <h4>${r.name}</h4>
              <span class="rel-tag">${r.tag}</span>
              ${linkedChar ? `<span class="rel-link-hint">↗ View Profile</span>` : ""}
            </div>
            <p style="font-size:0.9rem;">${r.description}</p>
          </div>
        `;

        if (linkedChar) {
          relCard.addEventListener("click", () => navigateToCharacter(linkedChar.id));
        }
        contentWrapper.appendChild(relCard);
      });
    } else if (sec.type === "gallery") {
const normalizedImages = (sec.images || []).map(img =>
typeof img === "string" ? { src: img, credit: "", caption: "" } : img
);
const grid = document.createElement("div");
grid.className = "gallery-grid";
normalizedImages.forEach((imgObj, idx) => {
const item = document.createElement("div");
item.className = "gallery-item";
item.innerHTML = `<img src="${imgObj.src}" alt="${imgObj.caption || "Gallery Art"}"> ${imgObj.credit ? `Art by ${imgObj.credit}` : ""}`;
item.addEventListener("click", () => openLightbox(normalizedImages, idx));
grid.appendChild(item);
});
contentWrapper.appendChild(grid);
} else if (sec.type === "html") {
contentWrapper.innerHTML = sec.content;
}
contentWrapper.querySelectorAll(".inline-spoiler").forEach(sp => {
sp.title = "Click to reveal spoiler";
sp.addEventListener("click", () => sp.classList.toggle("revealed"));
});
if (sec.spoiler) {
contentWrapper.classList.add("hidden");
const shield = document.createElement("div");
shield.className = "spoiler-shield";
shield.innerHTML = `
Spoiler Warning: ${sec.spoiler}
Reveal Content
`;
shield.querySelector("button").addEventListener("click", () => {
shield.remove();
contentWrapper.classList.remove("hidden");
});
body.appendChild(shield);
}
body.appendChild(contentWrapper);
card.innerHTML = header;
card.appendChild(body);
return card;
}
// 6. LIGHTBOX CONTROLS
function openLightbox(images, index) {
currentGallery = images;
currentGalleryIndex = index;
updateLightbox();
lightbox.classList.remove("hidden");
}
function updateLightbox() {
const item = currentGallery[currentGalleryIndex];
lbImg.src = item.src;
lbCaption.textContent = item.caption || "";
lbCredit.textContent = item.credit ? `Art by ${item.credit}` : "";
}
document.getElementById("lb-close").addEventListener("click", () => lightbox.classList.add("hidden"));
lightbox.addEventListener("click", (e) => {
if (e.target === lightbox) lightbox.classList.add("hidden");
});
document.getElementById("lb-prev").addEventListener("click", (e) => {
e.stopPropagation();
currentGalleryIndex = (currentGalleryIndex - 1 + currentGallery.length) % currentGallery.length;
updateLightbox();
});
document.getElementById("lb-next").addEventListener("click", (e) => {
e.stopPropagation();
currentGalleryIndex = (currentGalleryIndex + 1) % currentGallery.length;
updateLightbox();
});
document.addEventListener("keydown", (e) => {
if (lightbox.classList.contains("hidden")) return;
if (e.key === "Escape") lightbox.classList.add("hidden");
if (e.key === "ArrowLeft") document.getElementById("lb-prev").click();
if (e.key === "ArrowRight") document.getElementById("lb-next").click();
});
// 7. AUTOMATIC PAGE AUDIO HANDLER
function setupAudio(audioData) {
if (!audioData || !audioData.src) {
bgAudio.pause();
audioWidget.classList.add("hidden");
return;
}
audioWidget.classList.remove("hidden");
audioTitle.textContent = audioData.title || "Character Theme";
bgAudio.src = audioData.src;
bgAudio.volume = parseFloat(audioVolume.value);
const playPromise = bgAudio.play();
if (playPromise !== undefined) {
playPromise.then(() => {
audioToggle.textContent = "❚❚";
}).catch(() => {
audioToggle.textContent = "▶";
const unlockAudio = () => {
bgAudio.play().then(() => (audioToggle.textContent = "❚❚"));
document.removeEventListener("click", unlockAudio);
};
document.addEventListener("click", unlockAudio, { once: true });
});
}
}
audioToggle.addEventListener("click", (e) => {
e.stopPropagation();
if (bgAudio.paused) {
bgAudio.play();
audioToggle.textContent = "❚❚";
} else {
bgAudio.pause();
audioToggle.textContent = "▶";
}
});
audioVolume.addEventListener("input", (e) => (bgAudio.volume = parseFloat(e.target.value)));
// 8. NAVIGATION & THEME
function showDirectory() {
bgAudio.pause();
audioWidget.classList.add("hidden");
profileView.classList.add("hidden");
directoryView.classList.remove("hidden");
document.title = "Character Archive";
document.documentElement.style.setProperty("--accent", "#7d9b76");
document.documentElement.style.setProperty("--accent-soft", "rgba(125, 155, 118, 0.16)");
document.documentElement.style.removeProperty("--char-accent");
profileView.style.removeProperty("--accent");
profileView.style.removeProperty("--accent-soft");
profileView.style.removeProperty("--char-accent");
if (headerDirectoryTools) headerDirectoryTools.classList.remove("hidden");
}
backBtn.addEventListener("click", () => {
window.history.pushState({}, "", "index.html");
showDirectory();
});
function handleRoute() {
const id = new URLSearchParams(window.location.search).get("id");
id ? requestCharacter(id) : showDirectory();
}
window.addEventListener("popstate", handleRoute);
renderDirectory();
handleRoute();
searchInput.addEventListener("input", renderDirectory);
tagMatchMode.addEventListener("change", updateFilter);
});