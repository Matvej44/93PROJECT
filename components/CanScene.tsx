"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Flavor } from "./flavors";

const outline = [
  [0.01, -1.49],
  [0.44, -1.49],
  [0.5, -1.54],
  [0.54, -1.54],
  [0.565, -1.51],
  [0.585, -1.46],
  [0.632, -1.37],
  [0.65, -1.29],
  [0.65, 1.24],
  [0.645, 1.29],
  [0.624, 1.34],
  [0.581, 1.4],
  [0.56, 1.44],
  [0.555, 1.48],
  [0.565, 1.5],
].map(([x, y]) => new THREE.Vector2(x, y));

function Ring({
  radius,
  width,
  y,
}: {
  radius: number;
  width: number;
  y: number;
}) {
  return (
    <mesh position-y={y} rotation-x={Math.PI / 2}>
      <torusGeometry args={[radius, width, 12, 96]} />
      <meshStandardMaterial color="#d7d6e2" metalness={0.96} roughness={0.23} />
    </mesh>
  );
}

function tabShape() {
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, 0.114, 0.224, 0, Math.PI * 2, false, 0);
  for (const [y, width, height] of [
    [0.08, 0.067, 0.087],
    [-0.085, 0.065, 0.048],
  ]) {
    const hole = new THREE.Path();
    hole.absellipse(0, y, width, height, 0, Math.PI * 2, true, 0);
    shape.holes.push(hole);
  }
  return shape;
}

function Condensation() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    let seed = 87;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 350; i++) {
      const angle = random() * Math.PI * 2;
      const radius = 0.005 + 0.018 * random() ** 3;
      transform.position.set(
        0.65 * Math.sin(angle),
        random() * 2.49 - 1.25,
        0.65 * Math.cos(angle),
      );
      transform.rotation.y = angle;
      transform.scale.set(radius, radius * (1 + random() * 0.6), radius * 0.66);
      transform.updateMatrix();
      ref.current!.setMatrixAt(i, transform.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 350]}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshPhysicalMaterial
        color="#c2bdcf"
        metalness={0.32}
        roughness={0.1}
        transparent
        opacity={0.58}
        clearcoat={1}
      />
    </instancedMesh>
  );
}

const lidProfile = [
  [0.563, 1.49],
  [0.544, 1.5],
  [0.531, 1.49],
  [0.515, 1.45],
  [0.496, 1.44],
  [0.477, 1.444],
  [0.459, 1.464],
  [0.435, 1.472],
  [0.39, 1.466],
  [0.01, 1.466],
].map(([x, y]) => new THREE.Vector2(x, y));

function Lid() {
  const alloy = useTexture("/art/alloy.webp");
  const tab = useMemo(tabShape, []);
  const opening = useMemo(() => {
    const path = new THREE.Shape();
    path.moveTo(-0.08, 0.06);
    path.bezierCurveTo(-0.25, 0.13, -0.23, 0.34, -0.045, 0.35);
    path.bezierCurveTo(0.19, 0.38, 0.26, 0.21, 0.17, 0.11);
    path.bezierCurveTo(0.11, 0.044, 0.035, 0.035, -0.08, 0.06);
    return path;
  }, []);
  return (
    <>
      <mesh>
        <latheGeometry args={[lidProfile, 96]} />
        <meshStandardMaterial
          color="#91919b"
          metalness={0.95}
          roughness={0.32}
        />
      </mesh>
      <group position-y={1.468} rotation-x={-Math.PI / 2}>
        <mesh>
          <circleGeometry args={[0.428, 96]} />
          <meshStandardMaterial
            map={alloy}
            color="#a9a9b4"
            metalness={0.95}
            roughness={0.35}
            bumpMap={alloy}
            bumpScale={0.006}
          />
        </mesh>
        <mesh rotation-z={Math.PI} position-z={0.001}>
          <extrudeGeometry
            args={[
              opening,
              {
                depth: 0.003,
                bevelEnabled: true,
                bevelSize: 0.006,
                bevelThickness: 0.003,
              },
            ]}
          />
          <meshStandardMaterial
            color="#80808b"
            metalness={0.95}
            roughness={0.39}
          />
        </mesh>
        <mesh position={[0, 0.071, 0.009]}>
          <extrudeGeometry
            args={[
              tab,
              {
                depth: 0.018,
                bevelThickness: 0.009,
                bevelSize: 0.009,
                bevelSegments: 3,
              },
            ]}
          />
          <meshStandardMaterial
            color="#b9b9c6"
            metalness={0.98}
            roughness={0.26}
          />
        </mesh>
        <mesh position={[0, 0.068, 0.038]} scale={[1, 1, 0.36]}>
          <sphereGeometry args={[0.037, 24, 10]} />
          <meshStandardMaterial
            color="#9b9ba3"
            metalness={0.96}
            roughness={0.34}
          />
        </mesh>
      </group>
    </>
  );
}

function Can({ flavor }: { flavor: Flavor }) {
  const label = useTexture("/art/" + flavor.id + "-label.webp");
  const renderer = useThree((state) => state.gl);
  useLayoutEffect(() => {
    label.colorSpace = THREE.SRGBColorSpace;
    label.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    label.needsUpdate = true;
  }, [label, renderer]);
  return (
    <group>
      <mesh>
        <latheGeometry args={[outline, 96]} />
        <meshStandardMaterial
          color="#292830"
          roughness={0.27}
          metalness={0.93}
        />
      </mesh>
      <mesh position-y={-0.025}>
        <cylinderGeometry args={[0.651, 0.651, 2.54, 96, 1, true, Math.PI]} />
        <meshPhysicalMaterial
          map={label}
          roughness={0.38}
          metalness={0.38}
          clearcoat={0.5}
          clearcoatRoughness={0.28}
        />
      </mesh>
      <Condensation />
      <Ring radius={0.53} width={0.021} y={-1.53} />
      <Ring radius={0.565} width={0.034} y={1.502} />
      <Lid />
    </group>
  );
}

type SceneProps = {
  flavor: Flavor;
  rotation: number;
  pitch: number;
  visible: boolean;
  reduced: boolean;
  scroll: React.RefObject<number>;
  onReady: () => void;
};

function Rig({
  flavor,
  rotation,
  pitch,
  scroll,
  reduced,
  onReady,
}: SceneProps) {
  const group = useRef<THREE.Group>(null);
  const first = useRef(true);
  useFrame(({ clock }, dt) => {
    const rig = group.current!;
    const t = reduced ? 0 : clock.elapsedTime;
    const tilt = reduced ? 0 : scroll.current;
    rig.position.y = Math.sin(t * 0.78) * 0.034 + tilt * 0.1;
    rig.rotation.x = 0.13 + pitch + 0.08 * tilt;
    rig.rotation.z = -0.245 + Math.sin(t * 0.5) * 0.012 + 0.08 * tilt;
    rig.rotation.y = reduced
      ? rotation
      : THREE.MathUtils.damp(
          rig.rotation.y,
          rotation + 0.07 * Math.sin(t * 0.56) + tilt * 0.48,
          9,
          Math.min(dt, 0.09),
        );
    if (first.current) {
      first.current = false;
      onReady();
    }
  });
  return (
    <group ref={group}>
      <Can flavor={flavor} />
    </group>
  );
}

export default function CanScene(props: SceneProps) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.6]}
      camera={{ position: [0, 0.2, 6.8], fov: 31 }}
      frameloop={props.visible && !props.reduced ? "always" : "demand"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      fallback={null}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[-3, 5, 4]} intensity={2.2} />
      <directionalLight
        position={[3, 1, -2]}
        color={props.flavor.color}
        intensity={3}
      />
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer
            intensity={2}
            color="white"
            position={[0, 4, 1]}
            rotation-x={Math.PI / 2}
            scale={[8, 5, 1]}
          />
          <Lightformer
            intensity={4}
            color="#eef2ff"
            position={[-4, 1, 2]}
            rotation-y={Math.PI / 2}
            scale={[1.4, 8, 1]}
          />
          <Lightformer
            intensity={4}
            color="#c6bcff"
            position={[4, 0, 0]}
            rotation-y={-Math.PI / 2}
            scale={[1.2, 8, 1]}
          />
          <Lightformer intensity={1.1} position={[0, 0, 5]} scale={[3, 6, 1]} />
        </Environment>
        <Rig {...props} />
      </Suspense>
    </Canvas>
  );
}
