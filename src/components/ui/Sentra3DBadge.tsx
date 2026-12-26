import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const THEME_ACCENTS: Record<string, number> = {
  cyber: 0x38bdf8,
  crimson: 0xfb7185,
  emerald: 0x2dd4bf,
  hyper: 0xc084fc,
};

function readThemeHex(): number {
  const t = document.documentElement.getAttribute('data-theme') || 'cyber';
  return THEME_ACCENTS[t] ?? THEME_ACCENTS.cyber;
}

/**
 * Compact, GPU-smooth Three.js spinning 3D holographic emblem displayed beside the SENTRA wordmark.
 * Automatically re-colors live when the user switches themes.
 */
export function Sentra3DBadge({ size = 50 }: { size?: number }) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.set(0, 0, 3.6);

    let accentHex = readThemeHex();

    // Inner glowing octahedron core (diamond crystal)
    const coreGeo = new THREE.OctahedronGeometry(0.72, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.75,
      metalness: 0.6,
      roughness: 0.2,
      transparent: true,
      opacity: 0.72,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    // Outer neon wireframe icosahedron cage
    const cageGeo = new THREE.IcosahedronGeometry(1.08, 0);
    const cageMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
    });
    const cage = new THREE.LineSegments(new THREE.EdgesGeometry(cageGeo), cageMat);
    scene.add(cage);

    // Gyroscopic orbital ring
    const ringGeo = new THREE.TorusGeometry(1.36, 0.045, 8, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.9,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.36;
    scene.add(ring);

    const light = new THREE.DirectionalLight(0xffffff, 2.2);
    light.position.set(3, 4, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    const observer = new MutationObserver(() => {
      accentHex = readThemeHex();
      coreMat.color.setHex(accentHex);
      coreMat.emissive.setHex(accentHex);
      ringMat.color.setHex(accentHex);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      core.rotation.y = t * 1.1;
      core.rotation.x = Math.sin(t * 0.9) * 0.35;
      cage.rotation.y = -t * 0.55;
      cage.rotation.z = t * 0.35;
      ring.rotation.z = t * 0.85;
      ring.rotation.y = Math.sin(t * 0.6) * 0.4;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.dispose();
      coreGeo.dispose();
      cageGeo.dispose();
      ringGeo.dispose();
      coreMat.dispose();
      cageMat.dispose();
      ringMat.dispose();
    };
  }, [size]);

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className="shrink-0 flex items-center justify-center drop-shadow-[0_0_14px_rgba(56,189,248,0.55)]"
      aria-hidden="true"
    />
  );
}
