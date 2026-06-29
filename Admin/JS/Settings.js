// ==========================================
// SETTINGS PAGE
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // ===============================
    // Sidebar Menu
    // ===============================
    const menuItems = document.querySelectorAll(".menu-item");
    const tabs = document.querySelectorAll(".tab-content");

    menuItems.forEach(item => {

        item.addEventListener("click", () => {

            menuItems.forEach(btn => btn.classList.remove("active"));
            item.classList.add("active");

            tabs.forEach(tab => tab.classList.remove("active"));

            const target = item.dataset.tab;

            document
                .getElementById(target)
                .classList.add("active");

        });

    });

    // ===============================
    // Theme Cards
    // ===============================

    const themeCards = document.querySelectorAll(".theme-card[data-theme]");

    function applyTheme(theme) {

        if (theme === "dark") {

            document.documentElement.classList.add("dark-theme");

        } else {

            document.documentElement.classList.remove("dark-theme");

        }

        localStorage.setItem("site-theme", theme);

        themeCards.forEach(card => {

            card.classList.remove("active");

            if (card.dataset.theme === theme) {

                card.classList.add("active");

            }

        });

    }

    // Load saved theme
    const savedTheme = localStorage.getItem("site-theme") || "light";

    applyTheme(savedTheme);

    themeCards.forEach(card => {

        card.addEventListener("click", () => {

            applyTheme(card.dataset.theme);

        });

    });

    // ===============================
    // Language Cards
    // ===============================

    const languageCards = document.querySelectorAll("#language .theme-card");

    languageCards.forEach(card => {

        card.addEventListener("click", () => {

            languageCards.forEach(c => c.classList.remove("active"));

            card.classList.add("active");

            const language = card.innerText.trim();

            localStorage.setItem("language", language);

        });

    });

    // Restore Language

    const savedLanguage = localStorage.getItem("language");

    if (savedLanguage) {

        languageCards.forEach(card => {

            if (card.innerText.includes(savedLanguage)) {

                card.classList.add("active");

            } else {

                card.classList.remove("active");

            }

        });

    }

});