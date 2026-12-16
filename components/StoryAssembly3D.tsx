"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface StoryAssembly3DProps {
  mode: "scattered" | "assembled";
  className?: string;
}

function createCoolStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090d14);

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
    addPanel(16, 10, 0xf1f5f9, [0, 8, 2], [Math.PI / 2, 0, 0]),
    addPanel(6, 14, 0x79b8d0, [-8, 2, 3], [0, Math.PI / 2, 0]),
    addPanel(8, 12, 0x1e3a4c, [8, -1, 3], [0, -Math.PI / 2, 0]),
    addPanel(14, 14, 0x111822, [0, -8, 1], [-Math.PI / 2, 0, 0]),
  ];

  const target = pmrem.fromScene(envScene, 0.03);
  disposers.forEach((d) => d());
  pmrem.dispose();
  return target.texture;
}

export function StoryAssembly3D({
  mode,
  className = "",
}: StoryAssembly3DProps) {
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
    renderer.toneMappingExposure = 1.24;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envMap = createCoolStudioEnv(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.1, 8.8);

    const disposables: Array<{ dispose: () => void }> = [];

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd5dee6),
      metalness: 0.95,
      roughness: 0.15,
      clearcoat: 0.45,
      envMapIntensity: 1.8,
    });
    const slateBlueMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x284d63),
      metalness: 0.9,
      roughness: 0.2,
      clearcoat: 0.5,
      envMapIntensity: 1.7,
    });
    const graphiteMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x232d38),
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.5,
    });
    const amberAccentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd9901e),
      metalness: 0.85,
      roughness: 0.22,
      envMapIntensity: 1.6,
    });
    disposables.push(chromeMat, slateBlueMat, graphiteMat, amberAccentMat);

    const root = new THREE.Group();
    scene.add(root);

    // Precision parts: Bearing ring, Gear, Coupling cylinder, Hex Bolt, Washer, Spring, Sensor probe
    const bearingGeo = new THREE.TorusGeometry(0.75, 0.2, 32, 96);
    const washerGeo = new THREE.TorusGeometry(0.42, 0.08, 24, 64);
    const couplingGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.9, 48);
    const hexBoltGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.7, 6);
    const sensorGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.95, 32);
    const sphereGeo = new THREE.SphereGeometry(0.11, 24, 24);

    // Helical spring
    const springPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const a = t * Math.PI * 2 * 5;
      springPts.push(
        new THREE.Vector3(Math.cos(a) * 0.22, (t - 0.5) * 0.9, Math.sin(a) * 0.22)
      );
    }
    const springCurve = new THREE.CatmullRomCurve3(springPts);
    const springGeo = new THREE.TubeGeometry(springCurve, 120, 0.045, 16, false);

    // Spur gear
    const teeth = 16;
    const gearShape = new THREE.Shape();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const b = i * step;
      if (i === 0) gearShape.moveTo(Math.cos(b) * 0.56, Math.sin(b) * 0.56);
      else gearShape.lineTo(Math.cos(b) * 0.56, Math.sin(b) * 0.56);
      gearShape.lineTo(Math.cos(b + step * 0.22) * 0.72, Math.sin(b + step * 0.22) * 0.72);
      gearShape.lineTo(Math.cos(b + step * 0.48) * 0.72, Math.sin(b + step * 0.48) * 0.72);
      gearShape.lineTo(Math.cos(b + step * 0.7) * 0.56, Math.sin(b + step * 0.7) * 0.56);
    }
    gearShape.closePath();
    const bore = new THREE.Path();
    bore.absarc(0, 0, 0.2, 0, Math.PI * 2, true);
    gearShape.holes.push(bore);
    const gearGeo = new THREE.ExtrudeGeometry(gearShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    gearGeo.center();

    disposables.push(
      bearingGeo,
      washerGeo,
      couplingGeo,
      hexBoltGeo,
      sensorGeo,
      sphereGeo,
      springGeo,
      gearGeo
    );

    const bearing = new THREE.Mesh(bearingGeo, chromeMat);
    const gear = new THREE.Mesh(gearGeo, slateBlueMat);
    const coupling = new THREE.Mesh(couplingGeo, graphiteMat);
    const bolt = new THREE.Mesh(hexBoltGeo, chromeMat);
    const washer = new THREE.Mesh(washerGeo, amberAccentMat);
    const spring = new THREE.Mesh(springGeo, chromeMat);
    const sensor = new THREE.Mesh(sensorGeo, slateBlueMat);

    const items = [bearing, gear, coupling, bolt, washer, spring, sensor];
    items.forEach((m) => root.add(m));

    if (mode === "scattered") {
      bearing.position.set(-1.7, 0.85, 0.2);
      bearing.rotation.set(0.4, 0.5, 0.2);

      gear.position.set(1.6, 0.9, -0.3);
      gear.rotation.set(-0.3, -0.4, 0.3);

      coupling.position.set(-1.3, -1.0, -0.4);
      coupling.rotation.set(0.8, 0.2, 0.5);

      bolt.position.set(0.2, -1.1, 0.5);
      bolt.rotation.set(0.5, 0.3, -0.6);

      washer.position.set(1.4, -0.8, 0.3);
      washer.rotation.set(-0.6, 0.4, 0.1);

      spring.position.set(-0.2, 1.15, -0.2);
      spring.rotation.set(0.4, 0.1, -0.7);

      sensor.position.set(0.4, 0.05, 0.6);
      sensor.rotation.set(0.2, 0.6, 0.9);
    } else {
      // Structured central mechanical assembly
      bearing.position.set(0, 0, 0.2);
      bearing.rotation.set(-0.2, 0.25, 0);

      gear.position.set(1.25, 0.45, -0.15);
      gear.rotation.set(-0.2, 0.25, 0);

      coupling.position.set(-1.25, -0.35, -0.1);
      coupling.rotation.set(0.3, 0.2, Math.PI / 2);

      bolt.position.set(-0.95, 0.9, 0.3);
      bolt.rotation.set(0.25, 0.1, -0.35);

      washer.position.set(0, 0, 0.55);
      washer.rotation.set(-0.2, 0.25, 0);

      spring.position.set(1.15, -0.75, 0.2);
      spring.rotation.set(0.2, 0.2, -0.3);

      sensor.position.set(0.1, 1.15, -0.25);
      sensor.rotation.set(0.15, 0.1, 0);
    }

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0x1c2530, 1.3));
    const key = new THREE.DirectionalLight(0xeaf4fa, 2.3);
    key.position.set(-5, 6, 7);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x79b8d0, 1.9);
    rim.position.set(6, -2, 5);
    scene.add(rim);

    const updateSize = () => {
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    let total = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!prefersReducedMotion && isVisible) {
        total += dt;
        if (mode === "scattered") {
          root.rotation.y = Math.sin(total * 0.25) * 0.15;
          bearing.rotation.z += dt * 0.25;
          gear.rotation.z -= dt * 0.2;
          spring.position.y = 1.15 + Math.sin(total * 0.8) * 0.06;
          bolt.rotation.y += dt * 0.28;
        } else {
          root.rotation.y = Math.sin(total * 0.3) * 0.12;
          bearing.rotation.z += dt * 0.35;
          gear.rotation.z -= dt * 0.35;
          washer.rotation.z += dt * 0.4;
          spring.rotation.y += dt * 0.25;
        }
      }
      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    renderFrame();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      disposables.forEach((d) => d.dispose());
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
