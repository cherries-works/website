const create_particles = (class_name, amount) => {
    const svg = document.querySelector(class_name);
    if (!svg) return;

    const width = svg.clientWidth;
    const height = svg.clientHeight;
    const centerX = width / 2;
    const centerY = height / 2;

    const colors = ["#ff123f", "#ff123f", "#ff123f", "#f2550c", "#efd342"];
    const max_size = 12;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = [];

    for (let i = 0; i < amount; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;

        // keep things sparse around the middle so the title stays readable
        const dx = (x - centerX) / centerX;
        const dy = (y - centerY) / centerY;
        const dist = Math.min(Math.sqrt(dx * dx + dy * dy) / Math.SQRT2, 1);

        if (Math.random() > Math.pow(dist, 2.5)) continue;

        const size = 2 + Math.pow(dist, 1.5) * (max_size - 2);

        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y);
        rect.setAttribute("width", size);
        rect.setAttribute("height", size);
        rect.setAttribute("fill", colors[(Math.random() * colors.length) | 0]);
        rect.classList.add("pixel");
        svg.appendChild(rect);

        dots.push({
            el: rect,
            x: x,
            y: y,
            size: size,
            vx: (Math.random() - 0.5) * 0.18,
            vy: -(0.05 + Math.random() * 0.15), // slow drift up
            phase: Math.random() * Math.PI * 2,
            breathe: 0.4 + Math.random() * 0.8,
            twinkle: 0.5 + Math.random() * 1.2,
        });
    }

    // no rAF? let the css float animation handle it
    if (reduced || typeof requestAnimationFrame !== "function") {
        for (const d of dots) {
            d.el.style.animationDelay = `${Math.random() * 4}s`;
            d.el.style.animationDuration = `${3 + Math.random() * 4}s`;
        }
        return;
    }

    const mouse = { x: -9999, y: -9999 };

    svg.parentElement.addEventListener("mousemove", (e) => {
        const box = svg.getBoundingClientRect();
        mouse.x = e.clientX - box.left;
        mouse.y = e.clientY - box.top;
    });

    svg.parentElement.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    let last = performance.now();

    const frame = (now) => {
        const dt = Math.min((now - last) / 16.67, 3);
        last = now;
        const t = now / 1000;

        for (const d of dots) {
            d.x += d.vx * dt;
            d.y += d.vy * dt;

            // wrap around the edges
            if (d.y < -max_size) d.y = height;
            if (d.y > height + max_size) d.y = 0;
            if (d.x < -max_size) d.x = width;
            if (d.x > width + max_size) d.x = 0;

            // the cursor pushes them around a little
            const dx = d.x - mouse.x;
            const dy = d.y - mouse.y;
            const dist_sq = dx * dx + dy * dy;
            if (dist_sq < 110 * 110) {
                const dist = Math.sqrt(dist_sq) || 1;
                const push = (1 - dist / 110) * 0.9;
                d.x += (dx / dist) * push * dt;
                d.y += (dy / dist) * push * dt;
            }

            const wobble = Math.sin(t * d.breathe + d.phase);
            const size = Math.max(1, d.size + wobble * d.size * 0.35);
            const glow = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * d.twinkle + d.phase * 1.7));

            d.el.setAttribute("x", d.x);
            d.el.setAttribute("y", d.y);
            d.el.setAttribute("width", size);
            d.el.setAttribute("height", size);
            d.el.setAttribute("opacity", glow.toFixed(3));
        }

        requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
};
