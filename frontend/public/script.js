document.addEventListener("DOMContentLoaded", () => {
    // ----------------------
    // 1. Tab Switching Logic
    // ----------------------
    const tabBtns = document.querySelectorAll(".tab-btn");
    const switchLinks = document.querySelectorAll(".switch-link");
    
    const switchTab = (targetTab) => {
        // Update Buttons
        tabBtns.forEach(btn => {
            if (btn.dataset.tab === targetTab) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });

        // Update Forms
        document.querySelectorAll(".form-container").forEach(form => {
            if (form.id === `${targetTab}-form`) {
                form.classList.add("active");
            } else {
                form.classList.remove("active");
            }
        });
    };

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            switchTab(btn.dataset.tab);
        });
    });

    switchLinks.forEach(link => {
        link.addEventListener("click", () => {
            switchTab(link.dataset.switch);
        });
    });

    // ----------------------
    // 2. 3D Card Tilt Effect
    // ----------------------
    const card = document.getElementById("login-card");
    
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // x position within the element
        const y = e.clientY - rect.top; // y position within the element
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Calculate rotation degrees (max 10 degrees)
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        card.style.transition = "none";
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        card.style.transition = "transform 0.5s ease-out";
    });

    // ----------------------
    // 3. Canvas Particles & Orbs
    // ----------------------
    const canvas = document.getElementById("particle-canvas");
    const ctx = canvas.getContext("2d");

    let width, height;

    const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    };
    
    window.addEventListener("resize", resize);
    resize();

    // Particle Colors
    const colors = ["#f97316", "#a855f7", "#ec4899", "#14b8a6"];

    // Particles Configuration
    const PARTICLE_COUNT = 160;
    const particles = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.5 + 0.5,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            phase: Math.random() * Math.PI * 2,
            phaseSpeed: Math.random() * 0.02 + 0.01
        });
    }

    // Three large radial glow orbs using relative to screen anchors
    const orbs = [
        {
            anchorX: 0.2, // 20% of width
            anchorY: 0.3, // 30% of height
            radius: 300,
            color: [249, 115, 22],   // #f97316
            phase: 0,
            speed: 0.002
        },
        {
            anchorX: 0.8,
            anchorY: 0.7,
            radius: 400,
            color: [168, 85, 247],   // #a855f7
            phase: 2,
            speed: 0.0015
        },
        {
            anchorX: 0.5,
            anchorY: 0.5,
            radius: 350,
            color: [20, 184, 166],   // #14b8a6
            phase: 4,
            speed: 0.0018
        }
    ];

    let time = 0;

    const animate = () => {
        ctx.clearRect(0, 0, width, height);
        
        ctx.globalCompositeOperation = "screen";

        // Draw Orbs
        time += 1;
        orbs.forEach(orb => {
            const baseX = width * orb.anchorX;
            const baseY = height * orb.anchorY;

            const x = baseX + Math.sin(time * orb.speed + orb.phase) * 100;
            const y = baseY + Math.cos(time * orb.speed + orb.phase) * 50;

            const gradient = ctx.createRadialGradient(x, y, 0, x, y, orb.radius);
            gradient.addColorStop(0, `rgba(${orb.color[0]}, ${orb.color[1]}, ${orb.color[2]}, 0.15)`);
            gradient.addColorStop(1, `rgba(${orb.color[0]}, ${orb.color[1]}, ${orb.color[2]}, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, orb.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.globalCompositeOperation = "source-over";

        // Draw Particles
        particles.forEach(p => {
            // Update pos
            p.x += p.vx;
            p.y += p.vy;

            // Bounce edges
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            // Update twinkling phase
            p.phase += p.phaseSpeed;
            const opacity = (Math.sin(p.phase) + 1) / 2 * 0.8 + 0.2; // Opacity between 0.2 and 1.0

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = opacity;
            ctx.fill();
        });

        ctx.globalAlpha = 1.0;

        requestAnimationFrame(animate);
    };

    animate();
});
