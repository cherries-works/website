// cookie consent. the umami script tag lives here now, not in the
// html, so it stays unloaded until the visitor actually agrees.
// the choice is remembered in localStorage.

const CONSENT_KEY = "cw_consent";

const get_consent = () => {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
};

const set_consent = (value) => {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
};

const load_analytics = () => {
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://cloud.umami.is/script.js";
    s.setAttribute("data-website-id", "afc38d0b-2235-4520-9659-a413ebfa712e");
    document.head.appendChild(s);
};

const build_banner = () => {
    const bar = document.createElement("div");
    bar.className = "consent_bar";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "cookie consent");

    bar.innerHTML =
        '<p>we use umami, a small privacy-friendly analytics tool, ' +
        'to count how often pages are visited. no ads, no cross-site ' +
        'tracking. it only loads if you agree.</p>' +
        '<div class="consent_buttons">' +
        '<button type="button" class="consent_yes">accept</button>' +
        '<button type="button" class="consent_no">decline</button>' +
        '</div>';

    bar.querySelector(".consent_yes").addEventListener("click", () => {
        set_consent("granted");
        load_analytics();
        bar.remove();
    });

    bar.querySelector(".consent_no").addEventListener("click", () => {
        set_consent("denied");
        bar.remove();
    });

    document.body.appendChild(bar);
};

const consent = get_consent();

if (consent === "granted") {
    load_analytics();
} else if (consent === null) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", build_banner);
    } else {
        build_banner();
    }
}
