import { account } from "./appwriteConfig.js";
// ==========================================
// 🌓 THEME ENGINE MODULE
// ==========================================
function setTheme(theme) {
  const isDark = theme === "dark";
  if (isDark) document.documentElement.classList.add("dark-theme");
  else document.documentElement.classList.remove("dark-theme");
  localStorage.setItem("site-theme", theme);

  const themeToggle = document.getElementById("theme-toggle");
  const icon = themeToggle?.querySelector("i");

  if (icon) {
    icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
  if (themeToggle) {
    themeToggle.title = isDark ? "Switch to light mode" : "Switch to dark mode";
  }
}

function initThemeToggle() {
  const themeToggle = document.getElementById("theme-toggle");
  if (!themeToggle) return;

  const savedTheme = localStorage.getItem("site-theme");
  const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  setTheme(savedTheme || preferredTheme);

  themeToggle.addEventListener("click", () => {
    setTheme(document.documentElement.classList.contains("dark-theme") ? "light" : "dark");
  });
}

// ==========================================
// 🧱 DYNAMIC COMPONENTS INJECTION
// ==========================================

// 1. Navbar Loader
const navbarContainer = document.getElementById("navbar-container");
if (navbarContainer) {
  fetch("../Components/navbar.html")
    .then((res) => res.text())
    .then((data) => {
      navbarContainer.innerHTML = data;
      initThemeToggle();
    });
} else {
  initThemeToggle();
}

// 2. Sidebar Loader & Interactive Controls
const sidebarContainer = document.getElementById("sidebar-container");
if (sidebarContainer) {
  fetch("../Components/sidebar.html")
    .then((res) => res.text())
    .then((data) => {
      sidebarContainer.innerHTML = data;
      setActiveSidebar();
      // --- Account Dropdown Settings ---
      const accountBtn = document.getElementById("account-btn");
      const accountDropdown = document.getElementById("account-dropdown");

      if (accountBtn && accountDropdown) {
        accountBtn.addEventListener("click", () => {
          accountDropdown.classList.toggle("active");
        });
      }

      // --- Mobile Sidebar Drawer Toggles ---
      // ===============================
// 📱 MOBILE SIDEBAR CONTROLS
// ===============================

const menuToggle = document.getElementById("menu-toggle");
const closeMenuBtn = document.getElementById("close-menu-btn");
const slider = document.querySelector("#sidebar-container .slider");
const overlay = document.getElementById("menu-overlay");

// OPEN
if (menuToggle && slider && overlay) {
  menuToggle.addEventListener("click", () => {
    slider.classList.add("active");
    overlay.classList.add("active");
  });
}

// CLOSE (X button)
if (closeMenuBtn && slider && overlay) {
  closeMenuBtn.addEventListener("click", () => {
    slider.classList.remove("active");
    overlay.classList.remove("active");
  });
}

// CLOSE (click outside)
if (overlay) {
  overlay.addEventListener("click", () => {
    slider.classList.remove("active");
    overlay.classList.remove("active");
  });
}

      // Automatically drop/hide menu drawer layout when clicking an internal link link
      const sidebarItems = document.querySelectorAll('.slider a .item');
      sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
          slider.classList.remove("active");
        });
      });

      // Handle the Mobile Drawer Logout action redirection
     const mobileLogout = document.getElementById("mobile-logout-action");

if (mobileLogout) {
    mobileLogout.addEventListener("click", async () => {

        const confirmLogout = confirm("Are you sure you want to logout?");

        if (!confirmLogout) {
            return;
        }

        try {
            await account.deleteSession("current");
        } catch (error) {
            console.log(error);
        }

        localStorage.clear();

        window.location.replace("indexLogin.html");
    });
}

      // --- Expand / collapse sidebar sublists (e.g., Classes) ---
      const childParents = document.querySelectorAll('.slider .item.has-children');
      childParents.forEach((parent) => {
        parent.addEventListener('click', (e) => {
          // Prevent link clicks inside sub-items from toggling parent layout state
          if (e.target.closest('.sub-items')) return;
          
          parent.classList.toggle('open');
          const chevron = parent.querySelector('.right i');
          if (chevron) chevron.classList.toggle('fa-rotate-90');
        });
      });
      
    });
}

function setActiveSidebar() {
  const currentPage = window.location.pathname.split('/').pop();

document.querySelectorAll(".slider a").forEach((link) => {
  const href = link.getAttribute("href");

  const item = link.querySelector(".item");

  if (!item) return;

  if (href && href.includes(currentPage)) {
    item.classList.add("active");
  } else {
    item.classList.remove("active");
  }
  });
  
}