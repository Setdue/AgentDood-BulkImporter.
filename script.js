
/* =========================================================
   AGENT DOOD BULK IMPORTER
   Version: 0.2.0
   Security and reliability improvements
   ========================================================= */


/* 1. CONFIGURATION */

const CONFIG = {
    MAX_BATCH_SIZE: 50,
    MAX_COLLECTION_SIZE: 500,
    MAX_HISTORY_SIZE: 100,

    STORAGE_KEYS: {
        COLLECTION: "agentDood_collection",
        HISTORY: "agentDood_history",
        PREPARED: "agentDood_preparedBatches"
    }
};


/* 2. APPLICATION STATE */

let reels = [];
let history = [];
let preparedBatches = [];

let currentSearch = "";


/* 3. DOM ELEMENTS */

const elements = {
    reelForm: document.getElementById("reelForm"),
    reelInput: document.getElementById("reelInput"),

    totalReels: document.getElementById("totalReels"),
    selectedReels: document.getElementById("selectedReels"),
    preparedBatches: document.getElementById("preparedBatches"),

    inputCount: document.getElementById("inputCount"),

    collectionList: document.getElementById("collectionList"),
    collectionCount: document.getElementById("collectionCount"),

    searchInput: document.getElementById("searchInput"),

    batchCount: document.getElementById("batchCount"),
    batchProgress: document.getElementById("batchProgress"),
    batchNotice: document.getElementById("batchNotice"),

    historyList: document.getElementById("historyList"),

    toastContainer: document.getElementById("toastContainer"),

    urlFileInput: document.getElementById("urlFileInput"),

    currentDate: document.getElementById("currentDate")
};


/* 4. ID GENERATION */

function createID() {
    if (window.crypto?.randomUUID) {
        return window.crypto.randomUUID();
    }

    return (
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2)
    );
}


/* 5. URL VALIDATION */

function normalizeURL(value) {
    try {
        if (typeof value !== "string") return null;

        const url = new URL(value.trim());

        const hostname = url.hostname.toLowerCase();

        const allowedHosts = [
            "instagram.com",
            "www.instagram.com",
            "m.instagram.com"
        ];

        if (!allowedHosts.includes(hostname)) {
            return null;
        }

        if (url.protocol !== "https:") {
            return null;
        }

        if (url.username || url.password || url.port) {
            return null;
        }

        const match = url.pathname.match(
            /^\/reel\/([a-zA-Z0-9_-]+)\/?$/
        );

        if (!match) return null;

        return `https://www.instagram.com/reel/${match[1]}/`;

    } catch {
        return null;
    }
}


function extractURLs(text) {
    return text
        .split(/[\s,;]+/)
        .map(item => item.trim())
        .filter(Boolean);
}


/* 6. NOTIFICATIONS */

function showToast(message, type = "success") {
    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;

    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3500);
}


/* 7. STORAGE */

function saveData() {
    try {
        localStorage.setItem(
            CONFIG.STORAGE_KEYS.COLLECTION,
            JSON.stringify(reels)
        );

        localStorage.setItem(
            CONFIG.STORAGE_KEYS.HISTORY,
            JSON.stringify(history)
        );

        localStorage.setItem(
            CONFIG.STORAGE_KEYS.PREPARED,
            JSON.stringify(preparedBatches)
        );

        return true;

    } catch (error) {
        console.error("Storage error:", error);

        showToast(
            "Unable to save data. Browser storage may be full or unavailable.",
            "error"
        );

        return false;
    }
}


/* 8. STORAGE RECOVERY */

function loadData() {
    try {
        const savedReels = JSON.parse(
            localStorage.getItem(CONFIG.STORAGE_KEYS.COLLECTION) || "[]"
        );

        const savedHistory = JSON.parse(
            localStorage.getItem(CONFIG.STORAGE_KEYS.HISTORY) || "[]"
        );

        const savedPrepared = JSON.parse(
            localStorage.getItem(CONFIG.STORAGE_KEYS.PREPARED) || "[]"
        );

        if (
            !Array.isArray(savedReels) ||
            !Array.isArray(savedHistory) ||
            !Array.isArray(savedPrepared)
        ) {
            throw new Error("Invalid storage structure.");
        }

        const seen = new Set();

        reels = savedReels
            .slice(0, CONFIG.MAX_COLLECTION_SIZE)
            .filter(item => item && typeof item === "object")
            .map(item => {
                const url = normalizeURL(item.url);

                if (!url || seen.has(url)) return null;

                seen.add(url);

                return {
                    id: typeof item.id === "string"
                        ? item.id.slice(0, 100)
                        : createID(),

                    url,

                    selected: item.selected === true,

                    addedAt:
                        typeof item.addedAt === "string" &&
                        !Number.isNaN(Date.parse(item.addedAt))
                            ? item.addedAt
                            : new Date().toISOString()
                };
            })
            .filter(Boolean);


        // Enforce the selection limit.

        let selectionCount = 0;

        reels.forEach(reel => {
            if (reel.selected) {
                selectionCount++;

                if (selectionCount > CONFIG.MAX_BATCH_SIZE) {
                    reel.selected = false;
                }
            }
        });


        // Recover prepared batches.

        preparedBatches = savedPrepared
            .slice(0, CONFIG.MAX_HISTORY_SIZE)
            .filter(item => item && typeof item === "object")
            .map(item => {

                const urls = Array.isArray(item.urls)
                    ? item.urls
                        .map(normalizeURL)
                        .filter(Boolean)
                        .slice(0, CONFIG.MAX_BATCH_SIZE)
                    : [];

                return {
                    id: typeof item.id === "string"
                        ? item.id.slice(0, 100)
                        : createID(),

                    name: typeof item.name === "string"
                        ? item.name.slice(0, 80)
                        : "Recovered Batch",

                    urls,

                    count: urls.length,

                    createdAt:
                        typeof item.createdAt === "string" &&
                        !Number.isNaN(Date.parse(item.createdAt))
                            ? item.createdAt
                            : new Date().toISOString(),

                    status: "Prepared - Not Submitted"
                };
            });


        // Recover history.

        history = savedHistory
            .slice(0, CONFIG.MAX_HISTORY_SIZE)
            .filter(item => item && typeof item === "object")
            .map(item => ({
                id: typeof item.id === "string"
                    ? item.id.slice(0, 100)
                    : createID(),

                name: typeof item.name === "string"
                    ? item.name.slice(0, 80)
                    : "Recovered Batch",

                count: Number.isInteger(item.count)
                    ? Math.max(0, Math.min(item.count, 50))
                    : 0,

                date:
                    typeof item.date === "string" &&
                    !Number.isNaN(Date.parse(item.date))
                        ? item.date
                        : new Date().toISOString(),

                status: "Prepared - Not Submitted"
            }));


    } catch (error) {
        console.error("Storage recovery error:", error);

        reels = [];
        history = [];
        preparedBatches = [];

        showToast(
            "Saved data was invalid. A fresh collection has been loaded.",
            "error"
        );
    }
}


/* 9. COLLECTION MANAGEMENT */

function addReels(input) {
    const urls = extractURLs(input);

    if (urls.length === 0) {
        showToast("Please enter at least one URL.", "error");
        return;
    }

    let added = 0;
    let duplicates = 0;
    let invalid = 0;
    let full = 0;

    const existingURLs = new Set(
        reels.map(reel => reel.url)
    );

    for (const rawURL of urls) {
        const url = normalizeURL(rawURL);

        if (!url) {
            invalid++;
            continue;
        }

        if (existingURLs.has(url)) {
            duplicates++;
            continue;
        }

        if (reels.length >= CONFIG.MAX_COLLECTION_SIZE) {
            full++;
            continue;
        }

        reels.push({
            id: createID(),
            url,
            selected: false,
            addedAt: new Date().toISOString()
        });

        existingURLs.add(url);
        added++;
    }

    if (!saveData()) {
        showToast("Some changes may not have been saved.", "error");
    }

    renderAll();

    elements.reelInput.value = "";
    updateInputCount();

    showToast(
        `${added} added · ${duplicates} duplicates · ${invalid} invalid · ${full} rejected`,
        added > 0 ? "success" : "error"
    );
}


function removeReel(id) {
    const originalLength = reels.length;

    reels = reels.filter(item => item.id !== id);

    if (reels.length === originalLength) return;

    saveData();
    renderAll();

    showToast("Reel removed from collection.");
}


function clearCollection() {
    if (reels.length === 0) {
        showToast("Collection is already empty.", "error");
        return;
    }

    if (!confirm("Remove every Reel from your collection?")) {
        return;
    }

    const previous = reels;

    reels = [];

    if (!saveData()) {
        reels = previous;
        renderAll();
        return;
    }

    renderAll();

    showToast("Collection cleared.");
}


/* 10. SELECTION MANAGEMENT */

function getSelectedReels() {
    return reels.filter(reel => reel.selected);
}


function toggleSelection(id, checked) {
    const reel = reels.find(item => item.id === id);

    if (!reel) return;

    if (
        checked &&
        getSelectedReels().length >= CONFIG.MAX_BATCH_SIZE
    ) {
        showToast("Maximum batch capacity is 50 Reels.", "error");

        renderCollection();
        updateDashboard();

        return;
    }

    reel.selected = checked;

    saveData();
    renderAll();
}


function toggleSelectAll() {
    const visibleReels = getFilteredReels();

    if (visibleReels.length === 0) return;

    const visibleSelected = visibleReels.filter(
        reel => reel.selected
    ).length;

    const shouldSelect =
        visibleSelected !== visibleReels.length;

    if (shouldSelect) {
        const currentCount = getSelectedReels().length;

        const unselected = visibleReels.filter(
            reel => !reel.selected
        );

        const availableSlots =
            CONFIG.MAX_BATCH_SIZE - currentCount;

        if (availableSlots <= 0) {
            showToast("Batch is already full.", "error");
            return;
        }

        unselected
            .slice(0, availableSlots)
            .forEach(reel => {
                reel.selected = true;
            });

    } else {
        visibleReels.forEach(reel => {
            reel.selected = false;
        });
    }

    saveData();
    renderAll();
}


function clearSelection() {
    reels.forEach(reel => {
        reel.selected = false;
    });

    saveData();
    renderAll();

    showToast("Selection cleared.");
}


function removeSelected() {
    const selected = getSelectedReels();

    if (selected.length === 0) {
        showToast("No Reels selected.", "error");
        return;
    }

    if (!confirm(`Remove ${selected.length} selected Reels?`)) {
        return;
    }

    const previous = reels;

    reels = reels.filter(reel => !reel.selected);

    if (!saveData()) {
        reels = previous;
        renderAll();
        return;
    }

    renderAll();

    showToast(`${selected.length} Reels removed.`);
}


/* 11. SEARCH */

function getFilteredReels() {
    if (!currentSearch) return reels;

    return reels.filter(reel =>
        reel.url.toLowerCase().includes(
            currentSearch.toLowerCase()
        )
    );
}


/* 12. COLLECTION RENDERING */

function renderCollection() {
    const filtered = getFilteredReels();

    elements.collectionList.replaceChildren();

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("i");
        icon.setAttribute("data-lucide", "folder-open");

        const heading = document.createElement("h3");
        heading.textContent = reels.length
            ? "No matching Reels"
            : "Your collection is empty";

        const description = document.createElement("p");
        description.textContent = reels.length
            ? "Try another search."
            : "Paste Instagram Reel links above to get started.";

        empty.append(icon, heading, description);

        elements.collectionList.appendChild(empty);

    } else {
        filtered.forEach(reel => {
            const item = document.createElement("article");

            item.className = "reel-item";

            if (reel.selected) {
                item.classList.add("selected");
            }

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.className = "reel-checkbox";
            checkbox.checked = reel.selected;
            checkbox.setAttribute("aria-label", "Select Reel");

            checkbox.addEventListener("change", () => {
                toggleSelection(reel.id, checkbox.checked);
            });


            const details = document.createElement("div");
            details.className = "reel-details";

            const title = document.createElement("strong");

            title.textContent =
                `Instagram Reel #${reels.indexOf(reel) + 1}`;

            const link = document.createElement("a");

            link.href = reel.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = reel.url;

            details.append(title, link);


            const actions = document.createElement("div");
            actions.className = "reel-actions";

            const copyButton = document.createElement("button");

            copyButton.type = "button";
            copyButton.className = "icon-button";
            copyButton.title = "Copy URL";
            copyButton.setAttribute("aria-label", "Copy URL");

            const copyIcon = document.createElement("i");
            copyIcon.setAttribute("data-lucide", "copy");

            copyButton.appendChild(copyIcon);

            copyButton.addEventListener("click", () => {
                copyText(reel.url);
            });


            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "icon-button";
            deleteButton.title = "Remove Reel";
            deleteButton.setAttribute("aria-label", "Remove Reel");

            const deleteIcon = document.createElement("i");
            deleteIcon.setAttribute("data-lucide", "trash-2");

            deleteButton.appendChild(deleteIcon);

            deleteButton.addEventListener("click", () => {
                removeReel(reel.id);
            });

            actions.append(copyButton, deleteButton);

            item.append(checkbox, details, actions);

            elements.collectionList.appendChild(item);
        });
    }

    refreshIcons();
}


/* 13. DASHBOARD */

function updateDashboard() {
    const selected = getSelectedReels().length;

    elements.totalReels.textContent = reels.length;
    elements.selectedReels.textContent = selected;

    elements.preparedBatches.textContent =
        preparedBatches.length;

    elements.collectionCount.textContent =
        `${reels.length} Reels in collection`;

    elements.batchCount.textContent =
        `${selected} / ${CONFIG.MAX_BATCH_SIZE}`;

    const percentage =
        (selected / CONFIG.MAX_BATCH_SIZE) * 100;

    elements.batchProgress.style.width = `${percentage}%`;

    elements.currentDate.textContent =
        new Intl.DateTimeFormat("en", {
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(new Date());
}


/* 14. BATCH PREPARATION */

function prepareBatch() {
    const selected = getSelectedReels();

    if (selected.length === 0) {
        showToast("Select Reels before preparing a batch.", "error");
        return;
    }

    if (selected.length > CONFIG.MAX_BATCH_SIZE) {
        showToast("Batch exceeds the 50 Reel limit.", "error");
        return;
    }

    const batch = {
        id: createID(),
        name: `Batch ${preparedBatches.length + 1}`,
        urls: selected.map(reel => reel.url),
        count: selected.length,
        createdAt: new Date().toISOString(),
        status: "Prepared - Not Submitted"
    };

    const historyEntry = {
        id: batch.id,
        name: batch.name,
        count: batch.count,
        date: batch.createdAt,
        status: batch.status
    };

    const previousReels = reels;
    const previousBatches = preparedBatches;
    const previousHistory = history;

    preparedBatches = [
        batch,
        ...preparedBatches
    ].slice(0, CONFIG.MAX_HISTORY_SIZE);

    history = [
        historyEntry,
        ...history
    ].slice(0, CONFIG.MAX_HISTORY_SIZE);

    reels = reels.map(reel => ({
        ...reel,
        selected: reel.selected ? false : reel.selected
    }));

    if (!saveData()) {
        reels = previousReels;
        preparedBatches = previousBatches;
        history = previousHistory;

        renderAll();

        showToast("Batch could not be saved.", "error");
        return;
    }

    renderAll();

    elements.batchNotice.textContent =
        `${batch.name} prepared with ${batch.count} Reels. It has NOT been sent to Agent Dood.`;

    showToast(`${batch.name} prepared successfully.`);
}


/* 15. CLIPBOARD */

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);

        showToast("Copied to clipboard.");

    } catch (error) {
        console.error("Clipboard error:", error);

        showToast(
            "Clipboard unavailable. Use localhost or HTTPS.",
            "error"
        );
    }
}


async function copyBatch() {
    const selected = getSelectedReels();

    if (selected.length === 0) {
        showToast("Select Reels to copy.", "error");
        return;
    }

    const urls = selected
        .map(reel => reel.url)
        .join("\n");

    await copyText(urls);
}


/* 16. HISTORY */

function renderHistory() {
    elements.historyList.replaceChildren();

    if (history.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("i");
        icon.setAttribute("data-lucide", "history");

        const heading = document.createElement("h3");
        heading.textContent = "No activity yet";

        const description = document.createElement("p");
        description.textContent =
            "Prepared batches will appear here.";

        empty.append(icon, heading, description);

        elements.historyList.appendChild(empty);

    } else {
        history.forEach(batch => {
            const item = document.createElement("div");
            item.className = "history-item";

            const details = document.createElement("div");

            const title = document.createElement("strong");
            title.textContent = batch.name;

            const description = document.createElement("p");

            description.textContent =
                `${batch.count} Reels · ${new Date(
                    batch.date
                ).toLocaleString()}`;

            details.append(title, description);

            const status = document.createElement("span");

            status.className = "setting-value";
            status.textContent = "Prepared only";

            item.append(details, status);

            elements.historyList.appendChild(item);
        });
    }

    refreshIcons();
}


/* 17. FILE IMPORT */

async function importURLFile(file) {
    if (!file) return;

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    if (!["txt", "csv"].includes(extension)) {
        showToast("Only TXT and CSV files are supported.", "error");
        return;
    }

    if (file.size > 1024 * 1024) {
        showToast("File exceeds the 1 MB upload limit.", "error");
        return;
    }

    try {
        const content = await file.text();

        addReels(content);

    } catch (error) {
        console.error(error);

        showToast("Unable to read the selected file.", "error");
    }
}


/* 18. INPUT COUNTER */

function updateInputCount() {
    const values = extractURLs(elements.reelInput.value);

    elements.inputCount.textContent =
        `${values.length} URLs detected`;
}


/* 19. ICONS */

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}


/* 20. COMPLETE RENDER */

function renderAll() {
    renderCollection();
    renderHistory();
    updateDashboard();
}


/* 21. EVENT LISTENERS */

function initializeEvents() {

    elements.reelForm.addEventListener("submit", event => {
        event.preventDefault();

        addReels(elements.reelInput.value);
    });


    elements.reelInput.addEventListener(
        "input",
        updateInputCount
    );


    document.getElementById("clearInput")
        .addEventListener("click", () => {
            elements.reelInput.value = "";
            updateInputCount();
        });


    document.getElementById("selectAllButton")
        .addEventListener("click", toggleSelectAll);


    document.getElementById("removeSelectedButton")
        .addEventListener("click", removeSelected);


    document.getElementById("clearCollectionButton")
        .addEventListener("click", clearCollection);


    elements.searchInput.addEventListener("input", event => {
        currentSearch = event.target.value;

        renderCollection();
    });


    document.getElementById("prepareBatchButton")
        .addEventListener("click", prepareBatch);


    document.getElementById("copyBatchButton")
        .addEventListener("click", copyBatch);


    document.getElementById("clearSelectionButton")
        .addEventListener("click", clearSelection);


    document.getElementById("importFileButton")
        .addEventListener("click", () => {
            elements.urlFileInput.click();
        });


    elements.urlFileInput.addEventListener("change", event => {
        const file = event.target.files[0];

        importURLFile(file);

        event.target.value = "";
    });


    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });


    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            sidebar.classList.remove("open");

            document.querySelectorAll(".nav-link")
                .forEach(item => item.classList.remove("active"));

            link.classList.add("active");
        });
    });


    document.addEventListener("click", event => {
        if (
            window.innerWidth <= 768 &&
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            sidebar.classList.remove("open");
        }
    });
}


/* 22. APPLICATION STARTUP */

function initializeApp() {
    loadData();

    initializeEvents();

    renderAll();

    updateInputCount();

    refreshIcons();

    console.log(
        "Agent Dood Bulk Importer initialized successfully."
    );
}


document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);
