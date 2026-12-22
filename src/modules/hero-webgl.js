/**
 * Lazy-loaded Three.js brushed-titanium corporate card hero stage.
 * Safeguards:
 * - Skips WebGL under prefers-reduced-motion or low-memory devices (< 2 GB).
 * - Dynamically imports `three` only when the container enters the viewport.
 * - Pauses requestAnimationFrame when off-screen or tab is hidden.
 * - Disposes GPU resources cleanly on pagehide.
 */

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isLowMemoryDevice() {
  if (typeof navigator === 'undefined') return false;
  return typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 2;
}

function createCardFaceTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 644;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Brushed dark titanium gradient base
  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, '#364152');
  bg.addColorStop(0.45, '#1f2937');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal brushed-metal lines
  for (let y = 0; y < canvas.height; y += 3) {
    const alpha = (y % 9 === 0 ? 0.035 : 0.015);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(0, y, canvas.width, 1);
  }

  // Border hairline
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  // Brand mark
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 58px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('KOVA', 80, 126);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText('TREASURY', 770, 118);

  // Metallic EMV chip
  const chipGrad = ctx.createLinearGradient(80, 230, 212, 326);
  chipGrad.addColorStop(0, '#e2e8f0');
  chipGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = chipGrad;
  ctx.fillRect(80, 230, 132, 96);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.strokeRect(80, 230, 132, 96);
  ctx.beginPath();
  ctx.moveTo(124, 230);
  ctx.lineTo(124, 326);
  ctx.moveTo(168, 230);
  ctx.lineTo(168, 326);
  ctx.moveTo(80, 278);
  ctx.lineTo(212, 278);
  ctx.stroke();

  // Masked PAN
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 38px "JetBrains Mono", monospace';
  ctx.fillText('4532  ••••  ••••  8841', 80, 472);

  // Footer labels
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText('TITANIUM COMMERCIAL', 80, 558);

  ctx.fillStyle = '#6ee7b7';
  ctx.fillText('ACTIVE', 822, 558);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function initHeroWebGL({ root = document } = {}) {
  if (typeof window === 'undefined') return null;

  const stage = root.querySelector('[data-kova-webgl="hero"]');
  if (!stage) return null;

  const canvas = stage.querySelector('canvas');
  const statusEl = stage.querySelector('[data-kova-webgl-status]');
  if (!canvas) return null;

  if (prefersReducedMotion()) {
    if (statusEl) statusEl.textContent = 'Reduced motion';
    return null;
  }

  if (isLowMemoryDevice()) {
    if (statusEl) statusEl.textContent = 'Lite fallback';
    return null;
  }

  let started = false;
  let disposed = false;
  let cleanupFn = null;

  async function bootScene() {
    if (started || disposed) return;
    started = true;

    try {
      const THREE = await import('three');
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'default',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 100);
      camera.position.set(0, 0, 5.2);

      const width = 3.2;
      const height = 2.02;
      const depth = 0.055;

      const geometry = new THREE.BoxGeometry(width, height, depth);
      const faceTexture = createCardFaceTexture(THREE);

      const edgeMaterial = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.9,
        roughness: 0.28,
      });

      const faceMaterial = new THREE.MeshStandardMaterial({
        map: faceTexture || undefined,
        color: faceTexture ? 0xffffff : 0x1e293b,
        metalness: 0.65,
        roughness: 0.34,
      });

      const backMaterial = new THREE.MeshStandardMaterial({
        color: 0x111827,
        metalness: 0.72,
        roughness: 0.42,
      });

      const card = new THREE.Mesh(geometry, [
        edgeMaterial,
        edgeMaterial,
        edgeMaterial,
        edgeMaterial,
        faceMaterial,
        backMaterial,
      ]);
      scene.add(card);

      // Subtle rim & studio key lights
      const ambient = new THREE.AmbientLight(0xdbeafe, 0.65);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
      keyLight.position.set(3.5, 2.6, 4.5);
      scene.add(keyLight);

      const accentLight = new THREE.PointLight(0x1b4dff, 4.5, 14);
      accentLight.position.set(-2.8, -1.6, 3.2);
      scene.add(accentLight);

      const yieldRim = new THREE.PointLight(0x0e7c66, 3.2, 12);
      yieldRim.position.set(2.8, -1.2, 2.8);
      scene.add(yieldRim);

      function resize() {
        const rect = stage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        renderer.setSize(rect.width, rect.height, false);
        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
      }

      resize();

      let targetX = -0.1;
      let targetY = 0.22;
      let currentX = targetX;
      let currentY = targetY;
      let isVisible = true;
      let isTabActive = !document.hidden;
      let rafId = null;

      function onPointerMove(event) {
        const rect = stage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        targetY = nx * 0.65;
        targetX = -ny * 0.42;
      }

      function onPointerLeave() {
        targetX = -0.08;
        targetY = 0.18;
      }

      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('pointerleave', onPointerLeave);
      window.addEventListener('resize', resize);

      const startTime = performance.now();

      function renderFrame(now) {
        rafId = null;
        if (disposed || !isVisible || !isTabActive) return;

        const elapsed = (now - startTime) * 0.001;
        currentX += (targetX - currentX) * 0.075;
        currentY += (targetY - currentY) * 0.075;

        card.rotation.x = currentX + Math.sin(elapsed * 0.9) * 0.035;
        card.rotation.y = currentY + Math.cos(elapsed * 0.7) * 0.045;
        card.position.y = Math.sin(elapsed * 1.1) * 0.045;

        accentLight.position.x = -2.4 + Math.sin(elapsed * 0.8) * 1.2;

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(renderFrame);
      }

      function scheduleFrame() {
        if (!disposed && isVisible && isTabActive && rafId === null) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      }

      // First render before cross-fading over SVG fallback
      renderer.render(scene, camera);
      stage.classList.add('is-webgl-ready');
      if (statusEl) statusEl.textContent = '3D WebGL active';
      scheduleFrame();

      const pauseObserver = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          if (isVisible) {
            scheduleFrame();
          } else if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        },
        { threshold: 0.05 }
      );
      pauseObserver.observe(stage);

      function onVisibilityChange() {
        isTabActive = !document.hidden;
        if (isTabActive) {
          scheduleFrame();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      document.addEventListener('visibilitychange', onVisibilityChange);

      cleanupFn = () => {
        disposed = true;
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        pauseObserver.disconnect();
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerleave', onPointerLeave);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        geometry.dispose();
        edgeMaterial.dispose();
        faceMaterial.dispose();
        backMaterial.dispose();
        if (faceTexture) faceTexture.dispose();
        renderer.dispose();
      };

      window.addEventListener('pagehide', cleanupFn, { once: true });
    } catch {
      // Keep SVG fallback gracefully if WebGL context cannot be created.
      if (statusEl) statusEl.textContent = 'Vector fallback';
    }
  }

  if (typeof IntersectionObserver === 'function') {
    const bootObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          bootObserver.disconnect();
          bootScene();
        }
      },
      { rootMargin: '120px' }
    );
    bootObserver.observe(stage);
  } else {
    bootScene();
  }

  return {
    destroy: () => {
      if (cleanupFn) cleanupFn();
    },
  };
}
