"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface IndustrialPartsShowcase3DProps {
  className?: string;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090d12);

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
    addPanel(16, 2.5, 0xe2eff7, [0, 4, -8], [0, 0, 0]),
    addPanel(14, 14, 0x111822, [0, -8, 1], [-Math.PI / 2, 0, 0]),
  ];

  const renderTarget = pmrem.fromScene(envScene, 0.03);
  disposers.forEach((d) => d());
  pmrem.dispose();

  return renderTarget.texture;
}

function buildBallBearing(
  disposables: Array<{ dispose: () => void }>,
  emeraldMat: THREE.Material,
  chromeMat: THREE.Material,
  darkSteelMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  const outerProfile = [
    new THREE.Vector2(0.76, -0.22),
    new THREE.Vector2(0.98, -0.22),
    new THREE.Vector2(1.02, -0.18),
    new THREE.Vector2(1.02, 0.18),
    new THREE.Vector2(0.98, 0.22),
    new THREE.Vector2(0.76, 0.22),
    new THREE.Vector2(0.74, 0.16),
    new THREE.Vector2(0.84, 0.09),
    new THREE.Vector2(0.84, -0.09),
    new THREE.Vector2(0.74, -0.16),
    new THREE.Vector2(0.76, -0.22),
  ];
  const outerGeo = new THREE.LatheGeometry(outerProfile, 96);
  outerGeo.rotateX(Math.PI / 2);
  outerGeo.computeVertexNormals();
  disposables.push(outerGeo);
  group.add(new THREE.Mesh(outerGeo, chromeMat));

  const innerProfile = [
    new THREE.Vector2(0.36, -0.22),
    new THREE.Vector2(0.56, -0.22),
    new THREE.Vector2(0.58, -0.16),
    new THREE.Vector2(0.5, -0.08),
    new THREE.Vector2(0.5, 0.08),
    new THREE.Vector2(0.58, 0.16),
    new THREE.Vector2(0.56, 0.22),
    new THREE.Vector2(0.36, 0.22),
    new THREE.Vector2(0.34, 0.18),
    new THREE.Vector2(0.34, -0.18),
    new THREE.Vector2(0.36, -0.22),
  ];
  const innerGeo = new THREE.LatheGeometry(innerProfile, 96);
  innerGeo.rotateX(Math.PI / 2);
  innerGeo.computeVertexNormals();
  disposables.push(innerGeo);
  group.add(new THREE.Mesh(innerGeo, emeraldMat));

  const cageGeo = new THREE.TorusGeometry(0.67, 0.045, 24, 96);
  disposables.push(cageGeo);
  group.add(new THREE.Mesh(cageGeo, darkSteelMat));

  const ballGeo = new THREE.SphereGeometry(0.125, 32, 32);
  disposables.push(ballGeo);
  const ballCount = 10;
  for (let i = 0; i < ballCount; i++) {
    const a = (i / ballCount) * Math.PI * 2;
    const ball = new THREE.Mesh(ballGeo, chromeMat);
    ball.position.set(Math.cos(a) * 0.67, Math.sin(a) * 0.67, 0);
    group.add(ball);
  }

  return group;
}

function buildGear(
  teeth: number,
  outerR: number,
  rootR: number,
  boreR: number,
  thickness: number,
  disposables: Array<{ dispose: () => void }>,
  bodyMat: THREE.Material,
  hubMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const base = i * step;
    const a0 = base;
    const a1 = base + step * 0.18;
    const a2 = base + step * 0.3;
    const a3 = base + step * 0.52;
    const a4 = base + step * 0.64;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    } else {
      shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    }
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const gearGeo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 24,
  });
  gearGeo.center();
  disposables.push(gearGeo);
  group.add(new THREE.Mesh(gearGeo, bodyMat));

  const rimGeo = new THREE.TorusGeometry(boreR + 0.09, 0.045, 24, 64);
  disposables.push(rimGeo);
  const rimFront = new THREE.Mesh(rimGeo, hubMat);
  rimFront.position.z = thickness * 0.5 + 0.02;
  group.add(rimFront);

  const rimBack = new THREE.Mesh(rimGeo, hubMat);
  rimBack.position.z = -(thickness * 0.5 + 0.02);
  group.add(rimBack);

  return group;
}

function buildSprocketWithChain(
  disposables: Array<{ dispose: () => void }>,
  chromeMat: THREE.Material,
  emeraldMat: THREE.Material,
  darkSteelMat: THREE.Material
): { group: THREE.Group; sprocketWheel: THREE.Group } {
  const group = new THREE.Group();
  const sprocketWheel = new THREE.Group();
  group.add(sprocketWheel);

  const teeth = 14;
  const outerR = 0.66;
  const rootR = 0.51;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const base = i * step;
    const a0 = base;
    const a1 = base + step * 0.25;
    const a2 = base + step * 0.45;
    const a3 = base + step * 0.65;
    if (i === 0) {
      shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    } else {
      shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    }
    shape.quadraticCurveTo(
      Math.cos(a1) * (rootR * 0.92),
      Math.sin(a1) * (rootR * 0.92),
      Math.cos(a2) * outerR,
      Math.sin(a2) * outerR
    );
    shape.quadraticCurveTo(
      Math.cos(a3) * (rootR * 0.92),
      Math.sin(a3) * (rootR * 0.92),
      Math.cos(base + step) * rootR,
      Math.sin(base + step) * rootR
    );
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, 0.16, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.065, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.center();
  disposables.push(geo);
  sprocketWheel.add(new THREE.Mesh(geo, chromeMat));

  const ringGeo = new THREE.TorusGeometry(0.19, 0.028, 20, 48);
  disposables.push(ringGeo);
  const collar = new THREE.Mesh(ringGeo, emeraldMat);
  collar.position.z = 0.06;
  sprocketWheel.add(collar);

  // Roller chain arc wrapping the lower-right perimeter of the sprocket
  const linkGeo = new THREE.BoxGeometry(0.24, 0.1, 0.03);
  const pinGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.22, 16);
  pinGeo.rotateX(Math.PI / 2);
  disposables.push(linkGeo, pinGeo);

  const chainRadius = 0.62;
  const linkCount = 8;
  for (let i = 0; i < linkCount; i++) {
    const angle = -Math.PI * 0.65 + i * 0.36;
    const pin = new THREE.Mesh(pinGeo, chromeMat);
    pin.position.set(
      Math.cos(angle) * chainRadius,
      Math.sin(angle) * chainRadius,
      0
    );
    group.add(pin);

    if (i < linkCount - 1) {
      const midAngle = angle + 0.18;
      const frontPlate = new THREE.Mesh(linkGeo, darkSteelMat);
      frontPlate.position.set(
        Math.cos(midAngle) * chainRadius,
        Math.sin(midAngle) * chainRadius,
        0.095
      );
      frontPlate.rotation.z = midAngle + Math.PI / 2;
      group.add(frontPlate);

      const backPlate = new THREE.Mesh(linkGeo, darkSteelMat);
      backPlate.position.set(
        Math.cos(midAngle) * chainRadius,
        Math.sin(midAngle) * chainRadius,
        -0.095
      );
      backPlate.rotation.z = midAngle + Math.PI / 2;
      group.add(backPlate);
    }
  }

  return { group, sprocketWheel };
}

function buildPulley(
  disposables: Array<{ dispose: () => void }>,
  emeraldMat: THREE.Material,
  chromeMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  const profile = [
    new THREE.Vector2(0.18, -0.26),
    new THREE.Vector2(0.72, -0.26),
    new THREE.Vector2(0.76, -0.22),
    new THREE.Vector2(0.76, -0.15),
    new THREE.Vector2(0.61, -0.08),
    new THREE.Vector2(0.76, -0.02),
    new THREE.Vector2(0.76, 0.02),
    new THREE.Vector2(0.61, 0.08),
    new THREE.Vector2(0.76, 0.15),
    new THREE.Vector2(0.76, 0.22),
    new THREE.Vector2(0.72, 0.26),
    new THREE.Vector2(0.18, 0.26),
    new THREE.Vector2(0.18, -0.26),
  ];

  const pulleyGeo = new THREE.LatheGeometry(profile, 96);
  pulleyGeo.rotateX(Math.PI / 2);
  pulleyGeo.computeVertexNormals();
  disposables.push(pulleyGeo);
  group.add(new THREE.Mesh(pulleyGeo, emeraldMat));

  const hubGeo = new THREE.TorusGeometry(0.24, 0.04, 24, 64);
  disposables.push(hubGeo);
  const hubFront = new THREE.Mesh(hubGeo, chromeMat);
  hubFront.position.z = 0.26;
  group.add(hubFront);

  return group;
}

function buildHexBoltAndNut(
  disposables: Array<{ dispose: () => void }>,
  chromeMat: THREE.Material,
  emeraldMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  const headGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.22, 6);
  disposables.push(headGeo);
  const head = new THREE.Mesh(headGeo, chromeMat);
  head.position.y = 0.56;
  group.add(head);

  const flangeGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.05, 48);
  disposables.push(flangeGeo);
  const flange = new THREE.Mesh(flangeGeo, emeraldMat);
  flange.position.y = 0.43;
  group.add(flange);

  const shankGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.05, 48);
  disposables.push(shankGeo);
  const shank = new THREE.Mesh(shankGeo, chromeMat);
  shank.position.y = -0.08;
  group.add(shank);

  const threadGeo = new THREE.TorusGeometry(0.185, 0.018, 12, 36);
  disposables.push(threadGeo);
  for (let i = 0; i < 9; i++) {
    const ring = new THREE.Mesh(threadGeo, chromeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.5 + i * 0.075;
    group.add(ring);
  }

  const nutGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 6);
  disposables.push(nutGeo);
  const nut = new THREE.Mesh(nutGeo, emeraldMat);
  nut.position.y = -0.22;
  nut.rotation.y = Math.PI / 6;
  group.add(nut);

  return group;
}

function buildCompressionSpring(
  disposables: Array<{ dispose: () => void }>,
  mintChromeMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  const points: THREE.Vector3[] = [];
  const turns = 5.5;
  const height = 1.1;
  const radius = 0.28;
  const samples = 140;

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * Math.PI * 2 * turns;
    const y = (t - 0.5) * height;
    points.push(
      new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    );
  }

  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 180, 0.058, 20, false);
  tubeGeo.computeVertexNormals();
  disposables.push(tubeGeo);

  const springMesh = new THREE.Mesh(tubeGeo, mintChromeMat);
  group.add(springMesh);

  return group;
}

export function IndustrialPartsShowcase3D({
  className = "",
}: IndustrialPartsShowcase3DProps) {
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
    renderer.toneMappingExposure = 1.28;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.02, 9.2);

    const disposables: Array<{ dispose: () => void }> = [];

    const emeraldMetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x284d63),
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.75,
    });

    const brushedChromeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd5dee6),
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.45,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.85,
    });

    const darkEmeraldSteelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x232d38),
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.4,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.5,
    });

    const mintChromeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x79b8d0),
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 0.5,
      envMapIntensity: 1.7,
    });

    disposables.push(
      emeraldMetalMat,
      brushedChromeMat,
      darkEmeraldSteelMat,
      mintChromeMat
    );

    const cluster = new THREE.Group();
    cluster.scale.setScalar(1.18);
    scene.add(cluster);

    // 1. Primary Hero Object: Industrial Ball Bearing (~40% larger)
    const bearing = buildBallBearing(
      disposables,
      emeraldMetalMat,
      brushedChromeMat,
      darkEmeraldSteelMat
    );
    bearing.position.set(-1.05, 0.42, 0.35);
    bearing.rotation.set(-0.26, 0.32, 0);
    bearing.scale.setScalar(1.36);
    cluster.add(bearing);

    // 2. Second Prominent Object: Industrial Spur Gear (~40% larger)
    const gear = buildGear(
      18,
      0.92,
      0.74,
      0.24,
      0.18,
      disposables,
      darkEmeraldSteelMat,
      mintChromeMat
    );
    gear.position.set(1.32, 0.6, -0.15);
    gear.rotation.set(-0.22, -0.28, 0);
    gear.scale.setScalar(1.14);
    cluster.add(gear);

    // 3. Metallic Pulley (proportionally scaled)
    const pulley = buildPulley(disposables, emeraldMetalMat, brushedChromeMat);
    pulley.position.set(-1.58, -1.2, -0.15);
    pulley.rotation.set(0.32, 0.42, -0.1);
    pulley.scale.setScalar(0.86);
    cluster.add(pulley);

    // 4. Sprocket with Chain (proportionally scaled)
    const { group: sprocketGroup, sprocketWheel } = buildSprocketWithChain(
      disposables,
      brushedChromeMat,
      emeraldMetalMat,
      darkEmeraldSteelMat
    );
    sprocketGroup.position.set(1.52, -1.16, 0.15);
    sprocketGroup.rotation.set(-0.2, -0.25, 0);
    sprocketGroup.scale.setScalar(0.76);
    cluster.add(sprocketGroup);

    // 5. Mechanical Compression Spring (~30% larger)
    const spring = buildCompressionSpring(disposables, mintChromeMat);
    spring.position.set(0.22, 1.54, -0.35);
    spring.rotation.set(0.22, 0.15, -0.45);
    spring.scale.setScalar(0.7);
    cluster.add(spring);

    // 6. Hex Bolt & Nut (proportionally scaled)
    const boltAndNut = buildHexBoltAndNut(
      disposables,
      brushedChromeMat,
      emeraldMetalMat
    );
    boltAndNut.position.set(0.02, -1.04, 0.65);
    boltAndNut.rotation.set(0.24, 0.18, -0.42);
    boltAndNut.scale.setScalar(0.64);
    cluster.add(boltAndNut);

    // Studio Lighting (cool steel-blue & neutral chrome)
    const ambient = new THREE.AmbientLight(0x1c2530, 1.25);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xeaf4fa, 2.4);
    keyLight.position.set(-5, 6, 7);
    scene.add(keyLight);

    const mintRimLight = new THREE.DirectionalLight(0x79b8d0, 2.0);
    mintRimLight.position.set(6, -2, 5);
    scene.add(mintRimLight);

    const topSpot = new THREE.PointLight(0x91c8dc, 1.4, 18);
    topSpot.position.set(0, 4.5, 4);
    scene.add(topSpot);

    const updateSize = () => {
      const width = container.clientWidth || 480;
      const height = container.clientHeight || 400;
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

    // Subtle mouse-parallax target (respects prefers-reduced-motion)
    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      const ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      pointerX = nx * 0.14;
      pointerY = ny * 0.1;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let rafId = 0;
    let totalTime = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);

      if (!prefersReducedMotion && isVisible) {
        totalTime += dt;

        // Smooth mouse-parallax lerp on master cluster
        cluster.rotation.y += (pointerX - cluster.rotation.y) * Math.min(1, dt * 4);
        cluster.rotation.x += (pointerY - cluster.rotation.x) * Math.min(1, dt * 4);

        // 1. Bearing: smooth continuous rotation + subtle float
        bearing.rotation.z = (bearing.rotation.z + dt * 0.38) % (Math.PI * 2);
        bearing.position.y = 0.42 + Math.sin(totalTime * 0.85) * 0.045;

        // 2. Spur Gear: slow mechanical rotation + subtle independent float
        gear.rotation.z = (gear.rotation.z - dt * 0.28) % (Math.PI * 2);
        gear.position.y = 0.6 + Math.sin(totalTime * 0.7 + 1.0) * 0.04;

        // 3. Pulley: continuous spinning
        pulley.rotation.z = (pulley.rotation.z + dt * 0.44) % (Math.PI * 2);

        // 4. Sprocket wheel: smooth rotation inside stationary chain arc
        sprocketWheel.rotation.z =
          (sprocketWheel.rotation.z + dt * 0.34) % (Math.PI * 2);

        // 5. Spring: subtle floating and gentle movement
        spring.position.y = 1.54 + Math.sin(totalTime * 1.05 + 0.4) * 0.055;
        spring.rotation.y = (spring.rotation.y + dt * 0.22) % (Math.PI * 2);

        // 6. Bolt & Nut: slow 3D rotation
        boltAndNut.rotation.y =
          (boltAndNut.rotation.y + dt * 0.32) % (Math.PI * 2);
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
