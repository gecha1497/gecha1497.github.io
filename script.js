
// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.toggle("show");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close menu after clicking a navigation link
const sectionLinks = document.querySelectorAll(".nav-links a[href^='#']");
let pendingActiveLink = null;

sectionLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.classList.remove("show");
        menuToggle.setAttribute("aria-expanded", "false");
        pendingActiveLink = link;
        setActiveLink(link);
    });
});

const sections = document.querySelectorAll("section[id]");
let scrollUpdateScheduled = false;

function setActiveLink(activeLink) {
    sectionLinks.forEach(link => {
        const isActive = link === activeLink;
        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function updateActiveLink() {
    const headerHeight = document.querySelector("header").offsetHeight;
    let activeSection = sections[0];

    sections.forEach(section => {
        if (section.getBoundingClientRect().top <= headerHeight + 80) {
            activeSection = section;
        }
    });

    if (window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2) {
        activeSection = sections[sections.length - 1];
    }

    if (pendingActiveLink) {
        const pendingSection = document.querySelector(
            pendingActiveLink.getAttribute("href")
        );

        if (pendingSection === activeSection) {
            pendingActiveLink = null;
        } else {
            setActiveLink(pendingActiveLink);
            return;
        }
    }

    const activeLink = document.querySelector(
        `.nav-links a[href="#${activeSection.id}"]`
    );

    if (activeLink) {
        setActiveLink(activeLink);
    }
}

window.addEventListener("scroll", function () {
    if (!scrollUpdateScheduled) {
        window.requestAnimationFrame(function () {
            updateActiveLink();
            scrollUpdateScheduled = false;
        });
        scrollUpdateScheduled = true;
    }
}, { passive: true });

function cancelPendingNavigation() {
    if (pendingActiveLink) {
        pendingActiveLink = null;
        updateActiveLink();
    }
}

window.addEventListener("wheel", cancelPendingNavigation, { passive: true });
window.addEventListener("touchstart", cancelPendingNavigation, { passive: true });
window.addEventListener("keydown", function (event) {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]
        .includes(event.key)) {
        cancelPendingNavigation();
    }
});

window.addEventListener("resize", updateActiveLink);
window.addEventListener("hashchange", function () {
    const activeLink = Array.from(sectionLinks).find(
        link => link.getAttribute("href") === window.location.hash
    );

    if (activeLink) {
        pendingActiveLink = activeLink;
        setActiveLink(activeLink);
    } else {
        updateActiveLink();
    }
});

const initialLink = Array.from(sectionLinks).find(
    link => link.getAttribute("href") === window.location.hash
);

if (initialLink) {
    setActiveLink(initialLink);
} else {
    updateActiveLink();
}

// Automatically update copyright year
document.getElementById("year").textContent =
    new Date().getFullYear();
