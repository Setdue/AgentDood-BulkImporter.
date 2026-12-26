
/* =========================================================
   AGENT DOOD BULK IMPORTER
   AUTOMATED QUALITY ASSURANCE
   Version: 1.0.0
   ========================================================= */

const TEST_STORAGE_KEYS = [
    "agentDood_collection",
    "agentDood_history",
    "agentDood_preparedBatches"
];

const results = [];

let passed = 0;
let failed = 0;

const frame = document.getElementById("applicationFrame");

const runButton = document.getElementById("runTests");

const resultList = document.getElementById("resultsList");

const progressFill = document.getElementById("progressFill");


/* =========================================================
   1. TEST UTILITIES
   ========================================================= */

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}


function sleep(ms = 150) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


function getApp() {
    return frame.contentWindow;
}


function getDocument() {
    return frame.contentDocument;
}


function addTestResult(name, status, details = "") {

    results.push({
        name,
        status,
        details
    });

    if (status === "passed") {
        passed++;
    } else {
        failed++;
    }

    renderResults();
}


function renderResults() {

    resultList.replaceChildren();

    results.forEach(result => {

        const row = document.createElement("div");

        row.className = "test-result";

        const name = document.createElement("span");
        name.textContent = result.name;

        const status = document.createElement("strong");

        status.className = result.status;

        status.textContent =
            result.status.toUpperCase();

        row.append(name, status);

        if (result.details) {
            const details = document.createElement("small");

            details.textContent = result.details;

            details.style.color = "#A2AEC0";

            row.appendChild(details);
        }

        resultList.appendChild(row);

    });

    document.getElementById("totalTests").textContent =
        results.length;

    document.getElementById("passedTests").textContent =
        passed;

    document.getElementById("failedTests").textContent =
        failed;
}


async function executeTest(name, callback) {

    try {

        await callback();

        addTestResult(name, "passed");

    } catch (error) {

        console.error(`FAILED: ${name}`, error);

        addTestResult(
            name,
            "failed",
            error.message
        );

    }

}


/* =========================================================
   2. APPLICATION CONTROL
   ========================================================= */

async function loadApplication() {

    return new Promise((resolve, reject) => {

        frame.onload = () => {

            setTimeout(() => {

                try {

                    const doc = getDocument();

                    assert(
                        doc.getElementById("reelForm"),
                        "Application did not initialize."
                    );

                    resolve();

                } catch (error) {
                    reject(error);
                }

            }, 250);

        };

        frame.onerror = () => {
            reject(new Error("Application failed to load."));
        };

        frame.src = `index.html?test=${Date.now()}`;

    });

}


function submitURLs(urls) {

    const doc = getDocument();

    const input = doc.getElementById("reelInput");

    const form = doc.getElementById("reelForm");

    input.value = urls;

    form.dispatchEvent(
        new Event("submit", {
            bubbles: true,
            cancelable: true
        })
    );

}


function getReelCount() {

    return Number(
        getDocument().getElementById("totalReels").textContent
    );

}


function selectNextReel() {

    const doc = getDocument();

    const checkbox = doc.querySelector(
        ".reel-checkbox:not(:checked)"
    );

    if (!checkbox) {
        throw new Error("No unselected Reel found.");
    }

    checkbox.checked = true;

    checkbox.dispatchEvent(
        new Event("change", {
            bubbles: true
        })
    );

}


/* =========================================================
   3. MAIN TEST SUITE
   ========================================================= */

async function runTests() {

    runButton.disabled = true;

    results.length = 0;

    passed = 0;
    failed = 0;

    renderResults();

    progressFill.style.width = "0%";

    document.getElementById("testStatus").textContent =
        "Preparing isolated test environment...";


    const originalStorage = {};

    TEST_STORAGE_KEYS.forEach(key => {
        originalStorage[key] = localStorage.getItem(key);
    });


    let testEnvironmentReady = false;

    const totalPlannedTests = 12;

    try {

        // Reset only the application's test data.

        TEST_STORAGE_KEYS.forEach(key => {
            localStorage.removeItem(key);
        });

        await loadApplication();

        testEnvironmentReady = true;


        /* TEST 1 */

        await executeTest(
            "Application initializes",
            async () => {

                assert(
                    getReelCount() === 0,
                    "Initial collection should be empty."
                );

            }
        );


        /* TEST 2 */

        await executeTest(
            "Three valid URLs are accepted",
            async () => {

                submitURLs(`
                    https://www.instagram.com/reel/TEST001/
                    https://www.instagram.com/reel/TEST002/
                    https://www.instagram.com/reel/TEST003/
                `);

                assert(
                    getReelCount() === 3,
                    "Expected three Reels."
                );

            }
        );


        /* TEST 3 */

        await executeTest(
            "Duplicate URLs are rejected",
            async () => {

                submitURLs(
                    "https://www.instagram.com/reel/TEST001/"
                );

                assert(
                    getReelCount() === 3,
                    "Duplicate should not increase collection."
                );

            }
        );


        /* TEST 4 */

        await executeTest(
            "Untrusted domains are rejected",
            async () => {

                submitURLs(
                    "https://www.youtube.com/reel/TEST999/"
                );

                assert(
                    getReelCount() === 3,
                    "Untrusted URL was accepted."
                );

            }
        );


        /* TEST 5 */

        await executeTest(
            "Unsafe URL schemes are rejected",
            async () => {

                submitURLs(
                    "javascript:alert(1)"
                );

                assert(
                    getReelCount() === 3,
                    "Unsafe URL was accepted."
                );

            }
        );


        /* TEST 6 */

        await executeTest(
            "Selection counter updates",
            async () => {

                const doc = getDocument();

                const checkbox = doc.querySelector(
                    ".reel-checkbox"
                );

                checkbox.checked = true;

                checkbox.dispatchEvent(
                    new Event("change", {
                        bubbles: true
                    })
                );

                assert(
                    doc.getElementById("selectedReels")
                        .textContent === "1",
                    "Selection counter failed."
                );

            }
        );


        /* TEST 7 */

        await executeTest(
            "500-Reel collection capacity is enforced",
            async () => {

                const urls = [];

                for (let i = 1; i <= 501; i++) {

                    urls.push(
                        `https://www.instagram.com/reel/BULK${String(i).padStart(3, "0")}/`
                    );

                }

                submitURLs(urls.join("\n"));

                assert(
                    getReelCount() === 54,
                    "Expected 54 total Reels in collection."
                );

            }
        );


        /* TEST 8 */

        await executeTest(
            "Selection is limited to 50",
            async () => {

                const doc = getDocument();

                doc.getElementById("clearSelectionButton")
                    .click();

                for (let i = 0; i < 50; i++) {
                    selectNextReel();
                }

                assert(
                    doc.getElementById("selectedReels")
                        .textContent === "50",
                    "Could not select exactly 50 Reels."
                );

                selectNextReel();

                assert(
                    doc.getElementById("selectedReels")
                        .textContent === "50",
                    "51st Reel was selected."
                );

            }
        );


        /* TEST 9 */

        await executeTest(
            "Batch preparation works",
            async () => {

                const doc = getDocument();

                doc.getElementById("prepareBatchButton").click();

                assert(
                    doc.getElementById("preparedBatches")
                        .textContent === "1",
                    "Batch was not created."
                );

                assert(
                    doc.getElementById("selectedReels")
                        .textContent === "0",
                    "Selection was not cleared."
                );

            }
        );


        /* TEST 10 */

        await executeTest(
            "Prepared batch has correct status",
            async () => {

                const stored = JSON.parse(
                    localStorage.getItem(
                        "agentDood_preparedBatches"
                    )
                );

                assert(
                    stored[0].count === 50,
                    "Batch should contain 50 Reels."
                );

                assert(
                    stored[0].status === "Prepared - Not Submitted",
                    "Incorrect batch status."
                );

            }
        );


        /* TEST 11 */

        await executeTest(
            "Collection survives browser reload",
            async () => {

                await loadApplication();

                assert(
                    getReelCount() === 54,
                    "Collection did not persist."
                );

                assert(
                    getDocument()
                        .getElementById("preparedBatches")
                        .textContent === "1",
                    "Prepared batch did not persist."
                );

            }
        );


        /* TEST 12 */

        await executeTest(
            "Corrupted storage is handled safely",
            async () => {

                localStorage.setItem(
                    "agentDood_collection",
                    "{invalid-json"
                );

                await loadApplication();

                assert(
                    getReelCount() === 0,
                    "Corrupted data was not handled."
                );

            }
        );


    } catch (error) {

        console.error("Test suite error:", error);

        addTestResult(
            "Test environment",
            "failed",
            error.message
        );

    } finally {

        // Restore the user's original browser data.

        TEST_STORAGE_KEYS.forEach(key => {

            if (originalStorage[key] === null) {

                localStorage.removeItem(key);

            } else {

                localStorage.setItem(
                    key,
                    originalStorage[key]
                );

            }

        });


        if (testEnvironmentReady) {

            try {
                await loadApplication();
            } catch (error) {
                console.error("Application restoration error:", error);
            }

        }


        const percentage = results.length
            ? Math.round(
                (results.length / totalPlannedTests) * 100
            )
            : 0;

        progressFill.style.width = `${percentage}%`;

        document.getElementById("testStatus").textContent =
            `${passed} passed · ${failed} failed. Original application data restored.`;

        runButton.disabled = false;

        console.log("Agent Dood automated testing completed.");

    }

}


runButton.addEventListener("click", runTests);
