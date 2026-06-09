const APOD_KEY = "YFoiuvq8GMAJ8dzgv64FIkZH5We8JQQkG5mZBEHj";
const STORAGE_KEY = "apod_cache";

const APOD_START_DATE = "1995-06-16";

/* ==================================
Helpers
================================== */

function getTodayDate() {
    return new Date().toISOString().split("T")[0];
}

function isValidDate(dateStr) {
    const date = new Date(dateStr);

    const minDate = new Date(APOD_START_DATE);
    const maxDate = new Date();

    maxDate.setHours(23, 59, 59, 999);

    return date >= minDate && date <= maxDate;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

function formatShortDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

/* ==================================
Date Label
================================== */

function updateDateLabel(date) {
    const label = document.getElementById("selected-date-label");

    if (!label) return;

    label.textContent = formatShortDate(date);
}

/* ==================================
Loading State
================================== */
function setLoading(isLoading) {
    const loader = document.getElementById("apod-loading");
    const image = document.getElementById("apod-image");

    if (!loader || !image) return;

    if (isLoading) {
        loader.classList.remove("hidden");
        loader.classList.add("flex");

        image.style.opacity = "0.2";
    } else {
        loader.classList.add("hidden");
        loader.classList.remove("flex");

        image.style.opacity = "1";
    }
}

/* ==================================
Render APOD
================================== */

function renderAPOD(data, date) {
    if (!data) return;
    console.log(data);

    const image = document.getElementById("apod-image");

    const title = document.getElementById("apod-title");

    const explanation = document.getElementById("apod-explanation");

    const copyright = document.getElementById("apod-copyright");

    const dateText = document.getElementById("apod-date");

    const dateDetail = document.getElementById("apod-date-detail");

    const dateInfo = document.getElementById("apod-date-info");

    const mediaType = document.getElementById("apod-media-type");

    const formattedDate = formatDate(date);

    if (data.media_type === "image") {
        image.src = data.url;

        image.alt = data.title || "NASA APOD";

        image.onerror = () => {
            image.src = "./assets/images/placeholder.webp";
        };
    } else {
        image.src = "./assets/images/placeholder.webp";
    }

    title.textContent = data.title || "No Title";

    explanation.textContent = data.explanation || "No Description";

    copyright.textContent = data.copyright ? `© ${data.copyright}` : "© NASA";

    mediaType.textContent = data.media_type
        ? data.media_type.charAt(0).toUpperCase() + data.media_type.slice(1)
        : "Unknown";

    dateText.textContent = `Astronomy Picture of the Day - ${formattedDate}`;

    dateDetail.innerHTML = `<i class="far fa-calendar mr-2"></i>${formattedDate}`;

    dateInfo.textContent = formattedDate;
}

/* ==================================
Fetch APOD
================================== */

async function getToday(selectedDate = getTodayDate()) {

    if (!isValidDate(selectedDate)) {
        alert("Please select a valid date.");
        return;
    }

    try {

        // ✅ ALWAYS show loading first
        setLoading(true);

        const cacheKey = `${STORAGE_KEY}_${selectedDate}`;
        const cached = localStorage.getItem(cacheKey);

        if (cached) {

            // simulate loading feel (important)
            await new Promise(res => setTimeout(res, 300));

            renderAPOD(JSON.parse(cached), selectedDate);

            return;
        }

        const url = new URL("https://api.nasa.gov/planetary/apod");

        url.searchParams.append("api_key", APOD_KEY);
        url.searchParams.append("date", selectedDate);

        const response = await fetch(url.toString());

        if (!response.ok) {
            throw new Error("NASA API Error");
        }

        const data = await response.json();

        localStorage.setItem(cacheKey, JSON.stringify(data));

        renderAPOD(data, selectedDate);

    } catch (error) {
        console.error(error);
        alert("Failed to load APOD.");
    } finally {
        setLoading(false);
    }
}

/* ==================================
Initialize
================================== */

function initializeAPOD() {
    const dateInput = document.getElementById("apod-date-input");

    const loadBtn = document.getElementById("load-date-btn");

    const todayBtn = document.getElementById("today-apod-btn");

    if (!dateInput) return;

    const today = getTodayDate();

    dateInput.min = APOD_START_DATE;

    dateInput.max = today;

    dateInput.value = today;

    updateDateLabel(today);

    dateInput.addEventListener("change", () => {
        updateDateLabel(dateInput.value);
    });

    loadBtn?.addEventListener("click", () => {
        getToday(dateInput.value);
    });

    todayBtn?.addEventListener("click", () => {
        dateInput.value = today;

        updateDateLabel(today);

        getToday(today);
    });

    getToday(today);
}

/* ==================================
Start
================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeAPOD();
});

export { getToday, renderAPOD, initializeAPOD };
