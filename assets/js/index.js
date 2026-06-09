import {
    fetchPlanets,
    planetsGrid,
    getPlanetDetails,
    renderMathComparison,
    handleplanetDetailsDesign
} from "./Apis/launches.js";
import {
    getToday,


    renderAPOD,
    initializeAPOD
} from "./Apis/todaySpace.js";

import { getUpcoming } from "./Apis/upcoming.js";
(function () {
    const sidebarItems = document.querySelectorAll("[data-section]");
    const sections = document.querySelectorAll(".app-section");
    const loader = document.getElementById("planets-loading");

    /**
     * Show Section
     */
    function showSection(sectionName) {
        if (!sectionName) return;

        // Hide all sections
        sections.forEach((section) => {
            section.classList.add("hidden");
            section.classList.remove("active");
        });

        // Remove active state from sidebar
        sidebarItems.forEach((item) => {
            item.classList.remove("bg-blue-500/10", "text-blue-400");
        });

        // Show target section
        const target = document.getElementById(sectionName);

        if (!target) {
            console.warn(`Section "${sectionName}" not found`);
            return;
        }

        target.classList.remove("hidden");
        target.classList.add("active");

        // Activate sidebar item
        const activeItem = document.querySelector(
            `[data-section="${sectionName}"]`,
        );
        if (activeItem) {
            activeItem.classList.add("bg-blue-500/10", "text-blue-400");
        }

        // Save state
        localStorage.setItem("activeSection", sectionName);
        window.location.hash = sectionName;
    }

    /**
     * Handle Section Action
     */
    async function handleSectionAction(sectionName) {
        const actions = {
            planets: fetchPlanets,
            "today-in-space": () => "today-in-space loaded",
            launches: () => "launches loaded",
        };


        if (sectionName === "today-in-space") {
            getToday();
            renderAPOD();
            initializeAPOD();
        } else if (sectionName === "launches") {
            getUpcoming();
        }
        // Get Planets Count
        const planets = await fetchPlanets();
        if (planets) {
            RenderGlobalCount(planets?.length || 0);
        }
        console.log("New planets");
        console.log(planets.length);


        console.log(sectionName);

        (
            actions[sectionName] ||
            (() => console.log("Unknown section:", sectionName))
        )();
    }


    function RenderGlobalCount(count) {
        let planetCount = document.getElementById("planets-count");

        if (!planetCount) return;

        planetCount.classList.remove("hidden");
        planetCount.classList.add('text-success');
        planetCount.textContent = count + " Planets" || 0;
    }

    /**
     * Sidebar Events
     */
    sidebarItems.forEach((item) => {
        item.addEventListener("click", (e) => {
            e.preventDefault();

            const sectionName = item.dataset.section;

            handleSectionAction(sectionName);

            showSection(sectionName);
        });
    });

    /**
     * First Load
     */

    function init() {
        const hashSection = window.location.hash.replace("#", "");
        const savedSection = localStorage.getItem("activeSection");
        const firstSection = sidebarItems[0]?.dataset.section;

        const initialSection = hashSection || savedSection || firstSection;

        showSection(initialSection);
        handleSectionAction(initialSection);

        if (localStorage.getItem("planetDetails")) {
            const planetDetails = JSON.parse(localStorage.getItem("planetDetails"));
            handleplanetDetailsDesign(planetDetails);
        }
    }
    /**
     * Init App
     */
    init();
})();
