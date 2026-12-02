"use client";

import { useEffect, useRef } from "react";

import Image from "next/image";

import type * as Three from "three";

import { gsap } from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

function mountSculpture(element: HTMLDivElement, THREE: typeof Three) {
  let renderer: Three.WebGLRenderer;

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    element.dataset.fallback = "true";
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  element.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  camera.position.set(0, 1.3, 9.5);

  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 2.2));

  const key = new THREE.DirectionalLight(0xffffff, 3.1);

  key.position.set(-3, 5, 7);

  scene.add(key);

  const fill = new THREE.DirectionalLight(0xf6f5f0, 1.5);

  fill.position.set(4, -2, -4);

  scene.add(fill);

  const sculpture = new THREE.Group();

  scene.add(sculpture);

  const cobalt = new THREE.MeshStandardMaterial({
    color: 0x295be8,

    metalness: 0.22,

    roughness: 0.4,
  });

  const navy = new THREE.MeshStandardMaterial({
    color: 0x101f34,

    metalness: 0.08,

    roughness: 0.52,
  });

  const paper = new THREE.MeshStandardMaterial({
    color: 0xf6f5f0,

    metalness: 0,

    roughness: 0.88,

    side: THREE.DoubleSide,
  });

  const pale = new THREE.MeshStandardMaterial({
    color: 0xebe9e1,

    metalness: 0,

    roughness: 0.75,
  });

  const lightLine = new THREE.MeshStandardMaterial({
    color: 0x66717e,

    roughness: 0.8,
  });

  for (let index = 0; index < 3; index++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.68 + index * 0.33, 0.034, 16, 96),

      cobalt,
    );

    ring.position.set(-1.28, 0.1, -0.25 - index * 0.16);

    ring.rotation.set(0.18, -0.24, 0.12);

    sculpture.add(ring);
  }

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.29, 32, 24), navy);

  core.position.set(-1.28, 0.1, 0.35);

  sculpture.add(core);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.42, 16),

    pale,
  );

  stem.position.set(-1.28, -0.36, 0.65);

  sculpture.add(stem);

  const stemBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.045, 0.045),

    pale,
  );

  stemBase.position.set(-1.28, -0.58, 0.65);

  sculpture.add(stemBase);

  const paperGroup = new THREE.Group();

  paperGroup.position.set(1.15, 0.03, 0);

  sculpture.add(paperGroup);

  for (let index = 2; index >= 0; index--) {
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 2.25, 0.055),

      index === 0 ? paper : pale,
    );

    sheet.position.set(index * -0.12, index * 0.065, index * -0.16);

    sheet.rotation.z = index * -0.075 + 0.03;

    paperGroup.add(sheet);
  }

  for (let index = 0; index < 5; index++) {
    const width = index === 4 ? 0.8 : index === 2 ? 1.05 : 1.25;

    const line = new THREE.Mesh(
      new THREE.BoxGeometry(width, index === 0 ? 0.075 : 0.035, 0.012),

      index === 0 ? cobalt : lightLine,
    );

    line.position.set(-0.15 + (1.25 - width) / -2, 0.65 - index * 0.3, 0.06);

    paperGroup.add(line);
  }

  const tick1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.035, 0.025),

    cobalt,
  );

  tick1.position.set(0.34, -0.68, 0.08);

  tick1.rotation.z = -0.7;

  paperGroup.add(tick1);

  const tick2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.035, 0.025),

    cobalt,
  );

  tick2.position.set(0.53, -0.58, 0.08);

  tick2.rotation.z = 0.7;

  paperGroup.add(tick2);

  const resize = () => {
    const width = element.clientWidth,
      height = element.clientHeight;

    if (!width || !height || renderer.getContext().isContextLost()) return;

    renderer.setSize(width, height);

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.render(scene, camera);

    element.dataset.webgl = "ready";
  };

  const observer = new ResizeObserver(resize);

  observer.observe(element);

  resize();

  gsap.registerPlugin(ScrollTrigger);

  const motion = gsap.matchMedia();

  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const track = element.closest(".hero-track");

    if (!track) return;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
      },

      onUpdate: () => renderer.render(scene, camera),
    });

    timeline.to(
      sculpture.rotation,
      { y: Math.PI * 2, ease: "none", duration: 1 },
      0,
    );

    timeline.to(camera.position, { z: 8, ease: "none", duration: 1 }, 0);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;

      const bounds = element.getBoundingClientRect();

      sculpture.rotation.x =
        ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.12;

      sculpture.rotation.z =
        ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.08;

      renderer.render(scene, camera);
    };

    element.addEventListener("pointermove", onMove);

    return () => element.removeEventListener("pointermove", onMove);
  });

  const updateAnimation = () => renderer.render(scene, camera);

  const showFallback = (event: Event) => {
    event.preventDefault();
    delete element.dataset.webgl;

    updateAnimation();
  };

  const restoreView = () => {
    resize();

    updateAnimation();
  };

  renderer.domElement.addEventListener("webglcontextlost", showFallback);

  renderer.domElement.addEventListener("webglcontextrestored", restoreView);

  document.addEventListener("visibilitychange", updateAnimation);

  return () => {
    motion.revert();

    document.removeEventListener("visibilitychange", updateAnimation);

    renderer.domElement.removeEventListener("webglcontextlost", showFallback);

    renderer.domElement.removeEventListener(
      "webglcontextrestored",

      restoreView,
    );

    observer.disconnect();

    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });

    [cobalt, navy, paper, pale, lightLine].forEach((material) =>
      material.dispose(),
    );

    renderer.dispose();

    renderer.domElement.remove();

    delete element.dataset.webgl;
  };
}

export default function MeetingSculpture() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;

    if (!element) return;

    let cancelled = false;

    let unmount: (() => void) | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();

        void import("three")

          .then((three) => {
            if (!cancelled) unmount = mountSculpture(element, three);
          })

          .catch(() => {
            element.dataset.fallback = "true";
          });
      },

      { rootMargin: "200px" },
    );

    observer.observe(element);

    return () => {
      cancelled = true;

      observer.disconnect();

      unmount?.();
    };
  }, []);

  return (
    <div
      className="sculpture-canvas"

      ref={host}

      role="img"

      aria-label="3D sculpture of audio rings becoming organized notes"
    >
      <span className="model-loading" role="status">
        Loading 3D · scroll to explore
      </span>

      <Image
        src="/art/conversation-to-notes.png"

        alt=""

        fill

        sizes="(max-width: 950px) 100vw, 55vw"

        className="sculpture-fallback"

        unoptimized
      />
    </div>
  );
}
