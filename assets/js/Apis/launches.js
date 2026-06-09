
/**
 * Fetch Planets
 */
const planetsGrid = document.getElementById("planets-grid");
const sidebarItems = document.querySelectorAll("[data-section]");
const loader = document.getElementById("planets-loading");

async function fetchPlanets() {
    try {
        planetsGrid.innerHTML = "";
        loader.classList.remove("hidden");

        const res = await fetch(
            "https://solar-system-opendata-proxy.vercel.app/api/planets",
            {
                headers: {
                    "Content-Type": "application/json",
                },
                cache: "force-cache",
                // Time For Cache : 1 minute
                "cache-control": "max-age=60",
            },
        );
        const data = await res.json();
        //  Save In Locale Storage
        localStorage.setItem("planetsData", JSON.stringify(data));
        const planets = data?.bodies?.slice(0, 8) || [];

        planetsGrid.innerHTML = planets.map(createPlanetCard).join("");
        return planets;
    } catch (err) {
        console.error(err);

        planetsGrid.innerHTML = `
                <div class="text-red-400 text-center py-4">
                    Failed to load planets.
                </div>
            `;
    } finally {
        loader.classList.add("hidden");
    }
}
/**
 * Create Planet Card
 */
function createPlanetCard(planet) {
    return `
            <button href="#" class="block">
                <div class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group"
                     data-planet-id="${planet?.id}"
                     style="--planet-color:#eab308">

                    <div class="relative mb-3 h-24 flex items-center justify-center">
                        <img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform"
                             src="${planet.image}"
                             alt="${planet.name}" />
                    </div>

                    <h4 class="font-semibold text-center text-sm">${planet.name}</h4>
                    <p class="text-xs text-slate-400 text-center">
                        ${planet.density} g/cm³
                    </p>
                </div>
            </button>
        `;
}

/**
 * Planet Click Handler
 */
function handlePlanetClick(e) {
    const card = e.target.closest(".planet-card");
    if (!card) return;

    const planetId = card.dataset.planetId;
    const planetDetails = getPlanetDetails(planetId);

    // console.log(planetDetails[0].description);
    //  Local Storage For Planet Details
    localStorage.setItem("planetDetails", JSON.stringify(planetDetails[0]));
    handleplanetDetailsDesign(planetDetails[0]);
}

function handleplanetDetailsDesign(planet) {

    document.getElementById("planet-detail-name").textContent =
        planet?.name || "Unknown Planet";

    document.getElementById("planet-detail-description").textContent =
        planet?.description || "No description available.";

    document.getElementById("planet-detail-image").src =
        planet?.image || "";

    document.getElementById("planet-distance").textContent =
        `${planet.semimajorAxis.toLocaleString()} km`;

    document.getElementById("planet-radius").textContent =
        `${planet.equaRadius.toLocaleString()} km`;

    document.getElementById("planet-mass").innerHTML =
        `${planet.mass.massValue} × 10<sup>${planet.mass.massExponent}</sup> kg`;

    document.getElementById("planet-rotation").textContent =
        `${Math.round(Math.abs(planet.sideralRotation))} hours`;

    document.getElementById("planet-moons").textContent =
        planet?.moons?.length || 0;

    document.getElementById("planet-gravity").textContent =
        `${planet.gravity} m/s²`;

    document.getElementById("planet-discoverer").textContent =
        planet?.discoveredBy || "Unknown";

    document.getElementById("planet-discovery-date").textContent =
        planet?.discoveryDate || "Unknown";

    document.getElementById("planet-density").textContent =
        `${planet.density} g/cm³`;

    // =========================
    // ORBIT + PHYSICS SECTION
    // =========================

    document.getElementById("planet-perihelion").textContent =
        planet?.perihelion
            ? `${(planet.perihelion / 1000000).toFixed(1)}M km`
            : "N/A";

    document.getElementById("planet-aphelion").textContent =
        planet?.aphelion
            ? `${(planet.aphelion / 1000000).toFixed(1)}M km`
            : "N/A";

    document.getElementById("planet-eccentricity").textContent =
        planet?.eccentricity ?? "N/A";

    document.getElementById("planet-inclination").textContent =
        planet?.inclination !== undefined
            ? `${planet.inclination}°`
            : "N/A";

    document.getElementById("planet-axial-tilt").textContent =
        planet?.axialTilt !== undefined
            ? `${planet.axialTilt}°`
            : "N/A";

    document.getElementById("planet-temp").textContent =
        planet?.avgTemp !== undefined
            ? `${planet.avgTemp}°C`
            : "N/A";

    document.getElementById("planet-escape").textContent =
        planet?.escape
            ? `${(planet.escape / 1000).toFixed(2)} km/s`
            : "N/A";

    renderMathComparison(planet);

    const tbody = document.getElementById("planet-comparison-tbody");
    tbody.innerHTML = createComparisonRows(planet);
}

function createComparisonRows(selectedPlanet) {

    const planets =
        JSON.parse(localStorage.getItem("planetsData"))?.bodies || [];
    console.log(planets);
    return planets.map((p) => {

        const isSelected = p.id === selectedPlanet.id;

        return `
            <tr class="hover:bg-slate-800/30 transition-colors ${isSelected ? "bg-blue-500/10" : ""}">

                <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
                    <div class="flex items-center space-x-2 md:space-x-3">

                        <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0 ${isSelected ? 'img-planet' : ''} "
                             style="background-color:#3b82f6">

                             <img class="w-full h-full object-contain ms-6"  src="${p.image}" alt="${p.name}" />
                        </div>

                        <span class="font-semibold text-sm md:text-base whitespace-nowrap">
                            ${p.name || "Unknown"}
                        </span>

                    </div>
                </td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300">
                    ${(p.semimajorAxis / 149597870.7).toFixed(2)} 
                </td>

                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300">
                    ${(p.equaRadius * 2).toLocaleString()}
                </td>

                <td class="px-4 md:px-6 py-3 md:py-4 fs-5 text-slate-300">
                    ${p.mass.massValue} × 10<sup>${p.mass.massExponent}</sup>
                </td>

                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300">
                    ${Math.round(p.sideralOrbit)} days
                </td>

                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300">
                    ${p.moons?.length || 0}
                </td>

                <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                    
                    <span class="px-2 py-1 rounded text-xs  ${p.name + '-type'} ">${p.type || "Unknown"} </span>
                </td>

            </tr>
        `;
    }).join("");
}


function renderMathComparison(planet) {

    const planets =
        JSON.parse(localStorage.getItem("planetsData"))?.bodies || [];

    const earth = planets.find(p => p.id === "earth");

    if (!earth) return;

    const earthMass = getMassNumber(earth);
    const planetMass = getMassNumber(planet);

    document.getElementById("planet-math-comparison").innerHTML = `
        <div class="grid md:grid-cols-3 gap-4 mt-6">

            <div class="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <h4 class="text-slate-400 text-sm mb-2">
                    Mass vs Earth
                </h4>

                <p class="text-2xl font-bold text-blue-400">
                    ${(planetMass / earthMass).toFixed(2)}×
                </p>
            </div>

            <div class="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <h4 class="text-slate-400 text-sm mb-2">
                    Radius vs Earth
                </h4>

                <p class="text-2xl font-bold text-green-400">
                    ${(planet.equaRadius / earth.equaRadius).toFixed(2)}×
                </p>
            </div>

            <div class="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <h4 class="text-slate-400 text-sm mb-2">
                    Gravity vs Earth
                </h4>

                <p class="text-2xl font-bold text-purple-400">
                    ${(planet.gravity / earth.gravity).toFixed(2)}×
                </p>
            </div>

        </div>
    `;
}

function getPlanetDetails(planetId) {
    console.log(planetId);

    // Placeholder for fetching and showing planet details
    fetchPlanets(planetId);
    const planets = JSON.parse(localStorage.getItem("planetsData"))?.bodies || []; // Get planets data from local storage
    const findPlanet = planets.filter((p) => p.id === planetId); // Find the planet details by ID
    return findPlanet; // Return the planet details
}


planetsGrid?.addEventListener("click", handlePlanetClick);


export { fetchPlanets, planetsGrid, getPlanetDetails, renderMathComparison, handleplanetDetailsDesign };