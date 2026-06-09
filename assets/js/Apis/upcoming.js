const LIMIT = 10;

const UPCOMING_API =
    "https://lldev.thespacedevs.com/2.3.0/launches/upcoming";

async function getUpcoming() {
    try {
        setUpcomingLoading(true);
        const url = new URL(UPCOMING_API);
        url.searchParams.append("limit", LIMIT);

        const response = await fetch(url.toString());

        if (!response.ok) {
            throw new Error("Space Dev API Error");
        }

        const data = await response.json();
        const launches = data.results || [];

        console.log("Upcoming:", launches);

        if (!launches.length) return;

        renderFeaturedLaunch(launches[0]);
        renderLaunchesGrid(launches.slice(1));
    } catch (error) {
        console.error(error);
        alert("Failed to load upcoming launches.");
    } finally {
        setUpcomingLoading(false);
    }
}

/* =========================
   Helpers
========================= */

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
    });
}

function formatTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
}

function getDaysLeft(dateStr) {
    const now = new Date();
    const target = new Date(dateStr);
    const diff = target - now;
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function getStatus(launch) {
    if (launch.status?.name) return launch.status.name;
    return "TBD";
}

function getProvider(launch) {
    return launch.launch_service_provider?.name || "-";
}

function getRocket(launch) {
    return launch.rocket?.configuration?.name || "-";
}

function getLocation(launch) {
    return launch.pad?.location?.name || "-";
}

function getCountry(launch) {
    return launch.pad?.location?.country_code || "-";
}

/* =========================
   Featured Launch
========================= */
function getLaunchImage(launch) {
    const placeholder =
        "https://cosmos-space-dashboard-route.vercel.app/images/launch-placeholder.png";

    const img =
        launch?.image ||
        launch?.rocket?.configuration?.image_url;

    if (
        !img ||
        typeof img !== "string" ||
        img.includes("NoSuchKey") ||
        img.includes("<Error>") ||
        img.includes("xml")
    ) {
        return placeholder;
    }

    return img; // ✅ FIXED (missing before)
}
function renderFeaturedLaunch(launch) {
    document.getElementById("featured-name").textContent =
        launch.name || "-";

    const images = document.querySelectorAll(".card-upcoming-image");

    images.forEach((imgEl) => {
        imgEl.src = getLaunchImage(launch);
    });

    document.getElementById("featured-provider").textContent =
        getProvider(launch);

    document.getElementById("featured-rocket").textContent =
        getRocket(launch);

    document.getElementById("featured-date").textContent =
        formatDate(launch.net);

    document.getElementById("featured-time").textContent =
        formatTime(launch.net);

    document.getElementById("featured-location").textContent =
        getLocation(launch);

    document.getElementById("featured-country").textContent =
        getCountry(launch);

    document.getElementById("featured-description").textContent =
        launch.mission?.description || "No description available.";

    document.getElementById("featured-days").textContent =
        getDaysLeft(launch.net);

    document.getElementById("featured-status").textContent =
        getStatus(launch);

    const img = document.getElementById("featured-image");
    setUpcomingLoading(true);
    img.src = getLaunchImage(launch);
}
function setUpcomingLoading(isLoading) {
    const loader = document.getElementById("upcoming-loading");
    const image = document.getElementById("featured-image");

    if (!loader || !image) return;

    if (isLoading) {
        loader.classList.remove("hidden");
        image.style.opacity = "0.3";
    } else {
        loader.classList.add("hidden");
        image.style.opacity = "1";
    }
}


/* =========================
   Grid Rendering
========================= */

function renderLaunchesGrid(launches) {
    const grid = document.getElementById("launches-grid");
    grid.innerHTML = "";

    launches.forEach((launch) => {
        const card = document.createElement("div");

        card.className =
            "bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer";

        card.innerHTML = `
      <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
        <i class="fas fa-rocket text-5xl text-slate-700"></i>

        <div class="absolute top-3 right-3">
          <span class="px-3 py-1 bg-blue-500/90 text-white rounded-full text-xs font-semibold">
            ${getStatus(launch)}
          </span>
        </div>
      </div>

      <div class="p-5">
        <div class="mb-3">
          <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
            ${launch.name || "-"}
          </h4>

          <p class="text-sm text-slate-400 flex items-center gap-2">
            <i class="fas fa-building text-xs"></i>
            ${getProvider(launch)}
          </p>
        </div>

        <div class="space-y-2 mb-4">
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-calendar text-slate-500 w-4"></i>
            <span class="text-slate-300">
              ${formatDate(launch.net)}
            </span>
          </div>

          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-clock text-slate-500 w-4"></i>
            <span class="text-slate-300">
              ${formatTime(launch.net)}
            </span>
          </div>

          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-rocket text-slate-500 w-4"></i>
            <span class="text-slate-300">
              ${getRocket(launch)}
            </span>
          </div>

          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
            <span class="text-slate-300 line-clamp-1">
              ${getLocation(launch)}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
          <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
            Details
          </button>

          <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
            <i class="far fa-heart"></i>
          </button>
        </div>
      </div>
    `;

        grid.appendChild(card);
    });
}

/* =========================
   Export
========================= */

export { getUpcoming };