"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Application } from "@splinetool/runtime";

const sceneUrl = "https://prod.spline.design/6jZYY2w7VXYzFgr4/scene.splinecode";

export default function MeetingSculpture() {
  const host = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = host.current;
    const canvas = surface.current;
    if (!element || !canvas) return;

    let scene: Application | undefined;
    let cancelled = false;
    let loaded = false;
    let visible = false;
    let frame = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateScrollPose() {
      frame = 0;
      if (!element || reducedMotion.matches) return;
      const bounds = element.getBoundingClientRect();
      const travel = window.innerHeight + bounds.height;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / travel));
      element.style.setProperty("--sculpture-scroll", String(progress));
    }

    function onScroll() {
      if (visible && !frame) frame = requestAnimationFrame(updateScrollPose);
    }

    function resize() {
      if (!element || !loaded || !scene) return;
      const { clientWidth, clientHeight } = element;
      if (clientWidth && clientHeight) scene.setSize(clientWidth, clientHeight);
    }

    function updatePlayback() {
      if (!loaded || !scene) return;
      if (element) element.dataset.motion = visible && !document.hidden ? "running" : "paused";
      if (visible && !document.hidden) {
        if (scene.isStopped) scene.play();
      } else if (!scene.isStopped) {
        scene.stop();
      }
    }

    function showFallback() {
      if (element) delete element.dataset.webgl;
    }

    function restoreView() {
      if (!loaded || !element) return;
      resize();
      element.dataset.webgl = "ready";
      updatePlayback();
    }

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(element);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
      if (visible) onScroll();
    });
    visibilityObserver.observe(element);

    const loadObserver = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        loadObserver.disconnect();
        try {
          const { Application } = await import("@splinetool/runtime");
          if (cancelled) return;
          scene = new Application(canvas, { renderer: "webgl" });
          await scene.load(sceneUrl);
          if (cancelled) return;
          scene.setZoom(1.24);
          loaded = true;
          restoreView();
        } catch {
          if (cancelled) return;
          scene?.dispose();
          scene = undefined;
          showFallback();
        }
      },
      { rootMargin: "200px" },
    );
    loadObserver.observe(element);

    canvas.addEventListener("webglcontextlost", showFallback);
    canvas.addEventListener("webglcontextrestored", restoreView);
    document.addEventListener("visibilitychange", updatePlayback);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelled = true;
      loadObserver.disconnect();
      visibilityObserver.disconnect();
      sizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", showFallback);
      canvas.removeEventListener("webglcontextrestored", restoreView);
      document.removeEventListener("visibilitychange", updatePlayback);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      showFallback();
      scene?.dispose();
    };
  }, []);

  return (
    <div
      className="sculpture-canvas"
      ref={host}
      role="img"
      aria-label="3D sculpture of audio rings becoming organized notes"
    >
      <Image
        src="/art/conversation-to-notes.png"
        alt=""
        fill
        sizes="(max-width: 950px) 100vw, 55vw"
        className="sculpture-fallback"
      />
      <canvas ref={surface} aria-hidden="true" />
    </div>
  );
}
