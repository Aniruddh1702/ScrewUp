"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface HeroGear3DProps {
  className?: string;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0e13);

  const addPanel = (
    w: number,
    h: number,
    color: number,
    pos: [number, number, number],
    rot: [number, number, number]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
    return () => {
      geo.dispose();
      mat.dispose();
    };
  };

  const disposers = [
    addPanel(16, 10, 0xf8fafc, [0, 8, 2], [Math.PI / 2, 0, 0]),
    addPanel(6, 14, 0x93c5fd, [-8, 2, 3], [0, Math.PI / 2, 0]),
    addPanel(8, 12, 0x1e293b, [8, -1, 3], [0, -Math.PI / 2, 0]),
    addPanel(16, 2.5, 0xe0f2fe, [0, 4, -8], [0, 0, 0]),
    addPanel(14, 14, 0x11151c, [0, -8, 1], [-Math.PI / 2, 0, 0]),
  ];

  const renderTarget = pmrem.fromScene(envScene, 0.03);
  disposers.forEach((d) => d());
  pmrem.dispose();

  return renderTarget.texture;
}

export function HeroGear3D({ className = "" }: HeroGear3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.05, 8.6);

    const disposables: Array<{ dispose: () => void }> = [];

    // Polished metallic silver + gunmetal hub materials
    const polishedSteelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd2dae2),
      metalness: 0.96,
      roughness: 0.15,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.9,
    });

    const gunmetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x2a323d),
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.5,
    });

    const chromeBoltMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xeef2f6),
      metalness: 0.98,
      roughness: 0.1,
      envMapIntensity: 2.0,
    });

    disposables.push(polishedSteelMat, gunmetalMat, chromeBoltMat);

    const gearGroup = new THREE.Group();
    gearGroup.rotation.x = -0.26;
    gearGroup.rotation.y = -0.32;
    scene.add(gearGroup);

    // 1. Main 22-Tooth Precision Spur Gear with Central Bore & Lightening Holes
    const teeth = 22;
    const outerR = 2.35;
    const rootR = 2.02;
    const boreR = 0.62;
    const step = (Math.PI * 2) / teeth;

    const gearShape = new THREE.Shape();
    for (let i = 0; i < teeth; i++) {
      const base = i * step;
      const a0 = base;
      const a1 = base + step * 0.16;
      const a2 = base + step * 0.3;
      const a3 = base + step * 0.52;
      const a4 = base + step * 0.66;

      if (i === 0) {
        gearShape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      } else {
        gearShape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      }
      gearShape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
      gearShape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      gearShape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      gearShape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
    }
    gearShape.closePath();

    // Central circular bore
    const borePath = new THREE.Path();
    borePath.absarc(0, 0, boreR, 0, Math.PI * 2, true);
    gearShape.holes.push(borePath);

    // 6 machined circular lightening holes in the web
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(a) * 1.38, Math.sin(a) * 1.38, 0.27, 0, Math.PI * 2, true);
      gearShape.holes.push(hole);
    }

    const gearGeo = new THREE.ExtrudeGeometry(gearShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 5,
      curveSegments: 32,
    });
    gearGeo.center();
    disposables.push(gearGeo);
    gearGroup.add(new THREE.Mesh(gearGeo, polishedSteelMat));

    // 2. Machined Outer Chamfer Rim & Inner Hub Collar (front & back)
    const outerRimGeo = new THREE.TorusGeometry(1.88, 0.065, 32, 128);
    const hubRingGeo = new THREE.TorusGeometry(0.76, 0.09, 32, 96);
    const boreSleeveGeo = new THREE.CylinderGeometry(
      boreR + 0.03,
      boreR + 0.03,
      0.56,
      64,
      1,
      true
    );
    boreSleeveGeo.rotateX(Math.PI / 2);

    disposables.push(outerRimGeo, hubRingGeo, boreSleeveGeo);

    const frontRim = new THREE.Mesh(outerRimGeo, gunmetalMat);
    frontRim.position.z = 0.22;
    gearGroup.add(frontRim);

    const backRim = new THREE.Mesh(outerRimGeo, gunmetalMat);
    backRim.position.z = -0.22;
    gearGroup.add(backRim);

    const frontHub = new THREE.Mesh(hubRingGeo, gunmetalMat);
    frontHub.position.z = 0.24;
    gearGroup.add(frontHub);

    const backHub = new THREE.Mesh(hubRingGeo, gunmetalMat);
    backHub.position.z = -0.24;
    gearGroup.add(backHub);

    const boreSleeve = new THREE.Mesh(boreSleeveGeo, gunmetalMat);
    gearGroup.add(boreSleeve);

    // 3. 6 Precision Socket-Head Bolts around the hub
    const boltGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.08, 6);
    boltGeo.rotateX(Math.PI / 2);
    disposables.push(boltGeo);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const bolt = new THREE.Mesh(boltGeo, chromeBoltMat);
      bolt.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.24);
      gearGroup.add(bolt);
    }

    // Studio Lighting (cool blue highlights + subtle lime edge bounce)
    scene.add(new THREE.AmbientLight(0x1e2530, 1.3));

    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 2.6);
    keyLight.position.set(-5, 6, 7);
    scene.add(keyLight);

    const coolBlueRim = new THREE.DirectionalLight(0x60a5fa, 1.9);
    coolBlueRim.position.set(6, -2, 5);
    scene.add(coolBlueRim);

    const subtleLimeRim = new THREE.PointLight(0xc7f34a, 0.65, 16);
    subtleLimeRim.position.set(-4, -4, 4);
    scene.add(subtleLimeRim);

    const updateSize = () => {
      const width = container.clientWidth || 480;
      const height = container.clientHeight || 480;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      const ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      pointerX = nx * 0.12;
      pointerY = ny * 0.08;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);

      if (!prefersReducedMotion && isVisible) {
        // Smooth continuous rotation around central axis
        gearGroup.rotation.z = (gearGroup.rotation.z + dt * 0.28) % (Math.PI * 2);
        gearGroup.rotation.y += (-0.32 + pointerX - gearGroup.rotation.y) * Math.min(1, dt * 4);
        gearGroup.rotation.x += (-0.26 + pointerY - gearGroup.rotation.x) * Math.min(1, dt * 4);
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
