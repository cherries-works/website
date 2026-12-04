// pixel cursor and fade-in reveals. both step aside when the user
// prefers reduced motion.

const motion_colors = ["#d21531", "#f2550c", "#efd342", "#f4f1ea"];

const pixel_cursor = () => {
    // only bother on real mice
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.className = "motion_cursor_canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    const size_canvas = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = innerWidth * dpr;
        canvas.height = innerHeight * dpr;
        canvas.style.width = innerWidth + "px";
        canvas.style.height = innerHeight + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size_canvas();
    addEventListener("resize", size_canvas);

    const trail = [];
    const follower = { x: -100, y: -100, tx: -100, ty: -100, seen: false };
    let last_x = 0;
    let last_y = 0;

    const spawn = (x, y, n, speed) => {
        for (let i = 0; i < n; i++) {
            if (trail.length > 150) trail.shift();
            const a = Math.random() * Math.PI * 2;
            const v = speed * (0.3 + Math.random());
            trail.push({
                x: x,
                y: y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v - 0.4,
                size: 3 + Math.random() * 7,
                life: 1,
                decay: 0.02 + Math.random() * 0.03,
                color: motion_colors[(Math.random() * motion_colors.length) | 0],
            });
        }
    };

    addEventListener("mousemove", (e) => {
        follower.tx = e.clientX;
        follower.ty = e.clientY;

        if (!follower.seen) {
            follower.x = e.clientX;
            follower.y = e.clientY;
            last_x = e.clientX;
            last_y = e.clientY;
            follower.seen = true;
            return;
        }

        // drop a dust square now and then while moving
        const dx = e.clientX - last_x;
        const dy = e.clientY - last_y;
        if (dx * dx + dy * dy > 18 * 18) {
            spawn(e.clientX, e.clientY, 1, 0.6);
            last_x = e.clientX;
            last_y = e.clientY;
        }
    }, { passive: true });

    addEventListener("mousedown", (e) => spawn(e.clientX, e.clientY, 14, 2.2), { passive: true });

    const draw = (x, y, size, color, alpha) => {
        const s = Math.max(1, Math.round(size / 2) * 2); // stay on the pixel grid
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
    };

    const frame = () => {
        ctx.clearRect(0, 0, innerWidth, innerHeight);

        for (let i = trail.length - 1; i >= 0; i--) {
            const d = trail[i];
            d.x += d.vx;
            d.y += d.vy;
            d.vx *= 0.94;
            d.vy = d.vy * 0.94 + 0.03;
            d.life -= d.decay;
            if (d.life <= 0) {
                trail.splice(i, 1);
                continue;
            }
            draw(d.x, d.y, d.size * d.life, d.color, d.life * 0.9);
        }

        follower.x += (follower.tx - follower.x) * 0.18;
        follower.y += (follower.ty - follower.y) * 0.18;

        if (follower.seen) {
            const s = 14 * (1 + 0.15 * Math.sin(performance.now() / 300));
            draw(follower.x + 3, follower.y + 3, s, "#141414", 0.5);
            draw(follower.x, follower.y, s, "#d21531", 0.85);
        }

        ctx.globalAlpha = 1;
        requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
};

const watch_sections = () => {
    const sections = document.querySelectorAll([
        ".projects .project",
        ".project_main_title_wrapper",
        ".infos .info",
        ".vision",
        ".philosophy",
        ".future",
        ".informations .information",
    ].join(", "));
    if (!sections.length) return;

    const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("motion_reveal_in");
            io.unobserve(entry.target);
        }
    }, { threshold: 0.12 });

    sections.forEach((s) => {
        s.classList.add("motion_reveal");
        io.observe(s);
    });
};

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pixel_cursor();
    watch_sections();
}
