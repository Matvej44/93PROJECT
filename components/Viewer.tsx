"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Flavor } from "./flavors";

const CanScene = dynamic(() => import("./CanScene"), { ssr: false });

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

let webglAvailable: boolean | undefined;

function supportsWebGL() {
  if (webglAvailable === undefined) {
    const canvas = document.createElement("canvas");
    const context =
      typeof WebGL2RenderingContext !== "undefined" &&
      canvas.getContext("webgl2");
    webglAvailable = Boolean(context);
    if (context) context.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webglAvailable;
}

export function Viewer({
  flavor,
  scroll,
  active = true,
  inspect = false,
}: {
  flavor: Flavor;
  scroll: React.RefObject<number>;
  active?: boolean;
  inspect?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    angle: number;
    pitch: number;
  } | null>(null);
  const [pitch, setPitch] = useState(0);
  const [angle, setAngle] = useState(0);
  const [supported, setSupported] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const failed = useCallback(() => setBroken(true), []);
  const loaded = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => setReduced(motion.matches);
    changed();
    motion.addEventListener("change", changed);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(el);
    const lost = (event: Event) => {
      event.preventDefault();
      failed();
    };
    el.addEventListener("webglcontextlost", lost, true);
    setSupported(supportsWebGL());
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", changed);
      el.removeEventListener("webglcontextlost", lost, true);
    };
  }, [failed]);

  const interactive = active && ready && !broken;
  return (
    <div
      className={
        "viewer" +
        (inspect ? " inspect-viewer" : "") +
        (interactive ? " live" : "")
      }
      ref={root}
      role={interactive ? "slider" : "img"}
      tabIndex={interactive ? 0 : undefined}
      aria-label={
        interactive
          ? "Rotate " + flavor.name + " can"
          : flavor.name + " energy drink can"
      }
      aria-valuemin={interactive ? -180 : undefined}
      aria-valuemax={interactive ? 180 : undefined}
      aria-valuenow={
        interactive
          ? Math.round(
              (Math.atan2(Math.sin(angle), Math.cos(angle)) * 180) / Math.PI,
            )
          : undefined
      }
      onKeyDown={(e) => {
        if (
          !interactive ||
          !["ArrowLeft", "ArrowRight", "Home"].includes(e.key)
        )
          return;
        e.preventDefault();
        setAngle((value) =>
          e.key === "Home"
            ? 0
            : value + (e.key === "ArrowRight" ? 0.28 : -0.28),
        );
      }}
      onPointerDown={(e) => {
        if (!interactive || e.button !== 0) return;
        drag.current = { x: e.clientX, y: e.clientY, angle, pitch };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        setAngle(drag.current.angle + (e.clientX - drag.current.x) * 0.015);
        if (inspect)
          setPitch(
            Math.max(
              -1.35,
              Math.min(
                1.35,
                drag.current.pitch + (e.clientY - drag.current.y) * 0.012,
              ),
            ),
          );
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      <img
        className="can-poster"
        src={"/art/" + flavor.id + "-can.webp"}
        alt=""
        draggable={false}
      />
      {supported && active && !broken && (
        <SceneBoundary onError={failed}>
          <CanScene
            flavor={flavor}
            rotation={angle}
            pitch={pitch}
            reduced={reduced}
            scroll={scroll}
            visible={visible}
            onReady={loaded}
          />
        </SceneBoundary>
      )}
    </div>
  );
}
