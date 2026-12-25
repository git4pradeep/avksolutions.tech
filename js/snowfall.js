/*
 * Snowfall effect: draws gently falling snowflakes on a full-screen canvas
 * that sits above the page content but never blocks clicks or scrolling.
 * Disabled automatically for visitors who prefer reduced motion.
 */
(function () {
    'use strict';

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    var canvas = document.createElement('canvas');
    canvas.id = 'snowfall-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = [
        'position:fixed', 'top:0', 'left:0', 'width:100%', 'height:100%',
        'pointer-events:none', 'z-index:9999'
    ].join(';');
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var flakes = [];
    var FLAKES_PER_10K_PX = 3;      // density relative to screen area
    var MAX_FLAKES = 150;
    var lastTime = 0;
    var wind = 0;
    var windTarget = 0;

    function randomBetween(min, max) {
        return min + Math.random() * (max - min);
    }

    function createFlake(initial) {
        return {
            x: randomBetween(0, width),
            y: initial ? randomBetween(-height, height) : randomBetween(-40, -5),
            radius: randomBetween(1.2, 3.8),
            speed: randomBetween(25, 70),          // px per second
            drift: randomBetween(0.3, 1.0),        // sway amplitude multiplier
            swayOffset: randomBetween(0, Math.PI * 2),
            swaySpeed: randomBetween(0.4, 1.1),
            opacity: randomBetween(0.45, 0.95)
        };
    }

    function targetCount() {
        return Math.min(Math.round((width * height / 10000) * FLAKES_PER_10K_PX), MAX_FLAKES);
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var count = targetCount();
        while (flakes.length < count) {
            flakes.push(createFlake(true));
        }
        flakes.length = count;
    }

    function update(dt, time) {
        // Slowly change the wind so the snow drifts in gusts.
        if (Math.random() < 0.002) {
            windTarget = randomBetween(-25, 25);
        }
        wind += (windTarget - wind) * Math.min(1, dt * 0.5);

        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.y += f.speed * dt;
            f.x += (wind * 0.6 + Math.sin(time * f.swaySpeed + f.swayOffset) * 18 * f.drift) * dt;

            if (f.y - f.radius > height) {
                flakes[i] = createFlake(false);
            } else if (f.x < -10) {
                f.x = width + 10;
            } else if (f.x > width + 10) {
                f.x = -10;
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            ctx.beginPath();
            ctx.globalAlpha = f.opacity;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
            ctx.shadowBlur = f.radius * 2;
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }

    function frame(now) {
        var time = now / 1000;
        var dt = lastTime ? Math.min(time - lastTime, 0.05) : 0;
        lastTime = time;
        update(dt, time);
        draw();
        window.requestAnimationFrame(frame);
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });

    resize();
    window.requestAnimationFrame(frame);
})();
