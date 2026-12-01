// =====================================================================
// Experience.jsx
// The 3D stage: studio lights, a dark reflective floor, the car,
// and the camera moves (done with GSAP).
//
// New in this version:
//   - every category can have its own 3D vehicle (see vehicleModels.js)
//   - when the stage vehicle changes, the old one drives out and the new one drives in
//   - the other vehicles load quietly in the background after the intro
// =====================================================================

import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import Vehicle from './Vehicle';
import { SHOTS } from './carConfig';
import { MODEL_KEYS } from './vehicleModels';

// How far (in metres) a vehicle drives to leave or enter the screen
const DRIVE_DISTANCE = 16;

// Small helper: glide the camera and its look-at point to a shot.
// "position" is where in the timeline it starts (leave empty = after the previous step)
function moveCamera(timeline, camera, look, shot, duration, position) {
  timeline.to(
    camera.position,
    { x: shot.position[0], y: shot.position[1], z: shot.position[2], duration, ease: 'power2.inOut' },
    position
  );
  // '<' = start at the same moment as the camera move above
  timeline.to(
    look,
    { x: shot.target[0], y: shot.target[1], z: shot.target[2], duration, ease: 'power2.inOut' },
    '<'
  );
}

export default function Experience({
  command,
  parked,
  stageModel, //   which vehicle should be on stage ("car" or "truck")
  cruising, //     true in the Experience chapter: the vehicle "drives" in place
  wanted, //       the category the visitor is looking at (so we load its model right away)
  onReveal,
  onIntroDone,
  onIntroStart,
  onModelReady,
}) {
  // One ref per vehicle, so we can drive each of them
  const vehicleRefs = useRef(Object.fromEntries(MODEL_KEYS.map((key) => [key, { current: null }])));
  const carRef = vehicleRefs.current.car; // the Lexus (the intro uses it)

  // Which vehicle is on stage right now
  const currentStage = useRef('car');

  // The animation that swaps one vehicle for another
  const swapTimeline = useRef(null);

  // Has the Lexus finished loading and appeared in the scene?
  // IMPORTANT: each vehicle sits in its own <Suspense>, so this scene mounts BEFORE the Lexus
  // has downloaded. The intro must wait for this flag, otherwise it looks for the car, finds
  // nothing, gives up, and the loading screen stays on forever.
  const [carReady, setCarReady] = useState(false);
  const handleVehicleReady = useCallback(
    (key) => {
      if (key === 'car') setCarReady(true);
      onModelReady(key);
    },
    [onModelReady]
  );

  // After the intro, wait a moment and then start loading the other vehicles quietly
  const [preload, setPreload] = useState(false);
  useEffect(() => {
    if (!parked) return;
    const timer = setTimeout(() => setPreload(true), 1500);
    return () => clearTimeout(timer);
  }, [parked]);
  const { camera, size } = useThree(); // the camera (so we can move it) and the canvas size

  // ---------- Fit the picture to the shape of the screen ----------
  // The designs were made for a wide (landscape) screen. On a tall, narrow screen the same camera
  // would cut the vehicle off at the sides. So when the screen is narrower than 16:10 we widen the
  // camera's view, which keeps the same amount of scene across the screen. On tall screens the text
  // sits at the top, so we also slide the whole picture down a little, so the vehicle sits under it.
  useEffect(() => {
    const aspect = size.width / size.height;
    const BASE_FOV = 35; //       the design's field of view (up and down), in degrees
    const DESIGN_ASPECT = 1.6; // the screen shape it was designed for
    const MAX_FOV = 85; //        never look wider than this (it starts to look stretched)

    // Short, narrow LANDSCAPE screens also pull the view back a little: the text takes a bigger share of
    // the screen there, and the vehicle must not sit behind it (about 1.46x wider at 568px, none from 800px)
    const widen = aspect >= 1.2 ? 1 + Math.min(0.5, Math.max(0, (800 - size.width) / 800) * 1.6) : 1;

    let fov = BASE_FOV;
    if (aspect < DESIGN_ASPECT) {
      const halfWidth = Math.tan((BASE_FOV * Math.PI) / 360) * DESIGN_ASPECT * widen; // half the view's width
      fov = Math.min(MAX_FOV, (2 * Math.atan(halfWidth / aspect) * 180) / Math.PI);
    } else if (widen > 1) {
      fov = Math.min(MAX_FOV, (2 * Math.atan(Math.tan((BASE_FOV * Math.PI) / 360) * widen) * 180) / Math.PI);
    }
    camera.fov = fov;

    if (aspect < 1.2) {
      camera.setViewOffset(size.width, size.height, 0, -size.height * 0.2, size.width, size.height);
    } else {
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
  }, [camera, size]);

  // The point the camera looks at. We animate this point to "aim" the camera.
  const lookTarget = useRef(new THREE.Vector3(...SHOTS.front.target));

  // Keep a reference to the running animation so we can stop it
  const timeline = useRef(null);

  // Every frame: point the camera at the look target
  useFrame(() => {
    camera.lookAt(lookTarget.current);
  });

  // FIX FOR THE FLASH ON LOAD:
  // useLayoutEffect runs BEFORE the browser draws the first frame.
  // So the car is moved far away and the camera is set up before anyone can see it,
  // instead of showing the car in the middle for a split second.
  useLayoutEffect(() => {
    if (carRef.current) carRef.current.position.set(0, 0, -22);
    camera.position.set(...SHOTS.front.position);
    lookTarget.current.set(...SHOTS.front.target);
  }, [camera, carReady, carRef]);

  // Every time the page sends a new command, run the matching animation
  useEffect(() => {
    const car = carRef.current;
    if (!car || !carReady) return; // wait until the Lexus is really there

    const look = lookTarget.current;

    // Stop any animation that is still running
    if (timeline.current) timeline.current.kill();

    const tl = gsap.timeline();

    if (command.name === 'intro') {
      // ---------- INTRO ----------
      // Start: car far away behind the scene, camera on the front shot
      car.position.set(0, 0, -22);
      camera.position.set(...SHOTS.front.position);
      look.set(...SHOTS.front.target);

      // Tell the page the intro is starting (it hides the loading screen now)
      onIntroStart();

      // 1. The car drives in and slows to a stop
      tl.to(car.position, { z: 0, duration: 3.2, ease: 'power3.out' });

      // 2. While it slows, the camera swings to the three-quarter view
      moveCamera(tl, camera, look, SHOTS.threeQuarter, 2.2, '-=1.2');

      // 3. The camera pushes in to the alloy rim (the final hero shot)
      tl.add('push', '+=0.1');
      moveCamera(tl, camera, look, SHOTS.hero, 2.2, 'push');

      // 4. Half way through the push, tell the page to start the text decode
      tl.call(onReveal, null, 'push+=0.5');

      // 5. At the very end, tell the page the car is parked
      tl.call(onIntroDone);
    } else {
      // ---------- Any other shot (debug buttons): glide the camera there ----------
      const shot = SHOTS[command.name];
      if (!shot) return;

      if (currentStage.current === 'car') car.position.set(0, 0, 0);
      moveCamera(tl, camera, look, shot, 1.8);

      // In the Experience chapter the camera keeps drifting slowly from side to side
      // (it repeats forever, until the next command stops this animation)
      if (command.name === 'experience') {
        tl.to(camera.position, { x: '+=0.9', duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      }
      // ...and in the About chapter it drifts more gently
      if (command.name === 'about') {
        tl.to(camera.position, { x: '+=0.5', duration: 10, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      }
    }

    timeline.current = tl;

    // Clean up when the command changes
    return () => {
      tl.kill();
    };
  }, [command, camera, carReady, carRef, onReveal, onIntroDone, onIntroStart]);

  // ---------- Swap the vehicle on stage ----------
  // The old vehicle drives out (forward), the new one drives in from behind.
  useEffect(() => {
    if (!parked) return; // never during the intro
    const from = currentStage.current;
    const to = stageModel;
    if (from === to) return;

    const fromGroup = vehicleRefs.current[from]?.current;
    const toGroup = vehicleRefs.current[to]?.current;
    if (!fromGroup || !toGroup) return; // the new model is not loaded yet

    currentStage.current = to;
    if (swapTimeline.current) swapTimeline.current.kill();

    // Put the new vehicle behind the scene and show it
    toGroup.position.set(0, 0, -DRIVE_DISTANCE);
    toGroup.visible = true;

    const tl = gsap.timeline({
      onComplete: () => {
        fromGroup.visible = false;
      },
    });
    // The old vehicle speeds away...
    tl.to(fromGroup.position, { z: DRIVE_DISTANCE, duration: 1.7, ease: 'power2.in' }, 0);
    // ...and the new one arrives and slows to a stop
    tl.to(toGroup.position, { z: 0, duration: 2.4, ease: 'power3.out' }, 0.5);
    swapTimeline.current = tl;
  }, [stageModel, parked]);

  return (
    <>
      {/* No background colour here: the canvas is transparent so the SVG road-wave shows through.
          The fog fades the car in from the dark while it drives toward us. */}
      <fog attach="fog" args={['#0B0E12', 12, 32]} />

      {/* Studio lighting made from glowing panels (no image files needed) */}
      <Environment resolution={512}>
        {/* big soft light above */}
        <Lightformer form="rect" intensity={4} position={[0, 6, -2]} rotation-x={Math.PI / 2} scale={[14, 4, 1]} />
        {/* long strips on each side (they make the paint gleam along the body) */}
        <Lightformer form="rect" intensity={2.5} position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[10, 1.5, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[6, 2, 0]} rotation-y={-Math.PI / 2} scale={[10, 1.5, 1]} />
        {/* NEW: tall strips behind the car, angled in. They draw a bright line along the edges. */}
        <Lightformer form="rect" intensity={5} position={[-5, 2.5, -6]} rotation-y={0.69} scale={[1.2, 6, 1]} />
        <Lightformer form="rect" intensity={5} position={[5, 2.5, -6]} rotation-y={-0.69} scale={[1.2, 6, 1]} />
        {/* a warm Champagne ring behind the car */}
        <Lightformer form="ring" color="#C5A779" intensity={3} position={[0, 1.5, -9]} scale={6} />
      </Environment>

      {/* A soft shadow under the car (the road itself is the SVG behind) */}
      <ContactShadows position={[0, 0.005, 0]} opacity={0.85} scale={14} blur={2.4} far={3} resolution={1024} color="#000000" />

      {/* The vehicles. The Lexus is always loaded. The others load in the background
          (or right away if the visitor asks for them). Each one has its own Suspense,
          so a slow download never freezes the rest of the scene. */}
      {MODEL_KEYS.map((key) => {
        const isCar = key === 'car';
        if (!isCar && !preload && wanted !== key) return null;
        return (
          <Suspense key={key} fallback={null}>
            <Vehicle
              modelKey={key}
              groupRef={vehicleRefs.current[key]}
              // Wheels turn slowly when parked, and quickly when "driving in place"
              idleSpin={parked && stageModel === key ? (cruising ? 18 : 0.5) : 0}
              startVisible={isCar}
              onReady={handleVehicleReady}
            />
          </Suspense>
        );
      })}
    </>
  );
}
