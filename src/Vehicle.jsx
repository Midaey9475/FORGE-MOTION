// =====================================================================
// Vehicle.jsx
// Loads ONE 3D vehicle (Lexus, Hilux, ...), centres it, turns it to face
// the right way, spins its wheels when it moves, and repaints it if needed.
// Which vehicle it loads is decided by "modelKey" (see vehicleModels.js).
// =====================================================================

import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MODELS } from './vehicleModels';

export default function Vehicle({ modelKey, groupRef, idleSpin = 0, startVisible = true, onReady }) {
  // The settings for this vehicle
  const config = MODELS[modelKey];

  // Load the model (drei decodes the compressed file for us)
  const { scene } = useGLTF(config.path);

  // Remember where the vehicle was last frame, so we know how far it moved
  const lastZ = useRef(0);

  // ---- Build one "pivot" per wheel (done only once per model) ----
  // A pivot is an empty group placed at the wheel centre.
  // We put the wheel parts inside it, so rotating the pivot spins the wheel.
  const pivots = useMemo(() => {
    // If we already did this for this model, reuse it
    if (scene.userData.pivots) return scene.userData.pivots;

    // 1. Find every wheel part (the optimize script named them WHEEL_...)
    const wheelParts = [];
    scene.traverse((obj) => {
      if (obj.name.startsWith('WHEEL_')) wheelParts.push(obj);
    });

    // Name looks like WHEEL_front_posX_3_disc -> the wheel key is "front_posX"
    const keyOf = (part) => part.name.split('_').slice(1, 3).join('_');

    // 2. Create a pivot for each wheel
    const pivotByKey = {};
    for (const part of wheelParts) {
      const key = keyOf(part);
      if (!pivotByKey[key] && config.wheels[key]) {
        const pivot = new THREE.Group();
        pivot.name = 'PIVOT_' + key;
        pivot.position.set(...config.wheels[key]);
        scene.add(pivot);
        pivotByKey[key] = pivot;
      }
    }

    // 3. Move each part into its pivot (attach keeps its position in the world)
    scene.updateMatrixWorld(true);
    for (const part of wheelParts) {
      const pivot = pivotByKey[keyOf(part)];
      if (pivot) pivot.attach(part);
    }

    scene.userData.pivots = Object.values(pivotByKey);
    console.log(config.name + ': wheel pivots created:', scene.userData.pivots.length);
    return scene.userData.pivots;
  }, [scene, config]);

  // ---- Lights that glow, and the repaint ----
  useEffect(() => {
    // One new paint material, shared by every part that uses the old paint
    let paintMaterial = null;
    if (config.paint) {
      paintMaterial = new THREE.MeshPhysicalMaterial({
        color: config.paint.color,
        metalness: config.paint.metalness,
        roughness: config.paint.roughness,
        clearcoat: config.paint.clearcoat,
        clearcoatRoughness: config.paint.clearcoatRoughness,
        side: THREE.DoubleSide,
      });
    }

    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const name = obj.material.name;

      // Glow
      if (config.glow && config.glow[name]) obj.material.emissiveIntensity = config.glow[name];

      // Repaint
      if (paintMaterial && config.paint.materials.includes(name)) obj.material = paintMaterial;
    });
  }, [scene, config]);

  // ---- Tell the page this vehicle has finished loading ----
  useEffect(() => {
    if (onReady) onReady(modelKey);
  }, [modelKey, onReady]);

  // ---- Spin the wheels every frame ----
  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    // How far did the vehicle move since last frame?
    const moved = group.position.z - lastZ.current;
    lastZ.current = group.position.z;

    // A rolling wheel turns by (distance / radius). Ignore huge jumps (like a reset).
    // "direction" is -1 for models that were turned half a turn (their wheels must roll the other way).
    const direction = Math.cos(config.rotationY);
    let angle = 0;
    if (Math.abs(moved) < 1) angle = (direction * moved) / (config.tireRadius * config.scale);

    // Optional slow spin even when parked.
    // It must use "direction" too, otherwise a vehicle that was turned half a turn (the Hilux)
    // would spin its wheels backwards while parked.
    angle += direction * idleSpin * delta;

    for (const pivot of pivots) pivot.rotation.x += angle;
  });

  // Where to put the model so its middle sits at the centre of the floor.
  // (Scale first, then turn, then move: the same order three.js uses.)
  const offset = useMemo(() => {
    const v = new THREE.Vector3(config.centre.x, 0, config.centre.z).multiplyScalar(config.scale);
    v.applyAxisAngle(new THREE.Vector3(0, 1, 0), config.rotationY);
    return [-v.x, 0, -v.z];
  }, [config]);

  return (
    // Outer group = what the page moves when the vehicle "drives".
    // Vehicles that are not on stage yet start hidden and far away.
    <group ref={groupRef} visible={startVisible} position={[0, 0, startVisible ? 0 : -30]}>
      {/* Inner group = scales, turns and centres the model */}
      <group scale={config.scale} rotation={[0, config.rotationY, 0]} position={offset}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

// Start downloading the Lexus as early as possible (the others load later, in the background)
useGLTF.preload(MODELS.car.path);
