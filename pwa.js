function isInstalled() {
    return window.matchMedia("(display-mode: standalone)").matches ||
           window.navigator.standalone === true;
}

function updateAppVisibility() {
    document.body.classList.toggle("is-installed", isInstalled());
}

updateAppVisibility();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .catch(error => console.error("Service Worker:", error));
    });
}

let deferredPrompt = null;
const installButton = document.getElementById("gateInstallBtn");

window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
});

if (installButton) {
    installButton.addEventListener("click", async () => {
        if (!deferredPrompt) {
            alert("افتح قائمة المتصفح واختر Install app أو Add to Home Screen.");
            return;
        }

        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
    });
}

window.addEventListener("appinstalled", () => {
    if (installButton) {
        installButton.textContent = "تم التثبيت! افتحي التطبيق من الأيقونة.";
    }
});