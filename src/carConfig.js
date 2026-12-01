// =====================================================================
// carConfig.js
// All the numbers about the Lexus model live here, so they are easy to
// find and change. These come from the optimize script's measurements.
// =====================================================================

// Where the optimized model lives (inside the "public" folder)
export const MODEL_PATH = '/models/lexus-lx-600.glb';

// The model is about twice real size. Multiplying by this makes 1 unit = 1 metre (roughly).
export const CAR_SCALE = 0.512;

// The middle of the car in the MODEL's own units (used to centre the car on the floor)
export const CAR_CENTRE = { x: 0.058, z: -1.1605 };

// Tire radius in the MODEL's own units (used to work out how fast wheels spin)
export const TIRE_RADIUS_MODEL = 0.825;

// The 4 wheel centres in the MODEL's own units: [x, y, z]
// "posX" / "negX" = the two sides of the car. Front of the car = +Z.
export const WHEEL_CENTRES = {
  front_posX: [1.76, 0.81, 1.83],
  rear_posX: [1.76, 0.81, -3.71],
  front_negX: [-1.64, 0.81, 1.83],
  rear_negX: [-1.64, 0.81, -3.71],
};

// The wheel we show up close (the cleanest of the four)
export const HERO_WHEEL = 'front_posX';

// Turn a point in MODEL units into a point in the 3D WORLD (metres, car centred)
export function modelToWorld(p) {
  return [(p[0] - CAR_CENTRE.x) * CAR_SCALE, p[1] * CAR_SCALE, (p[2] - CAR_CENTRE.z) * CAR_SCALE];
}

// Where the hero wheel is in the world (we point the camera at it)
const heroWheel = modelToWorld(WHEEL_CENTRES[HERO_WHEEL]);

// For the hero shot we aim the camera a little to the LEFT of the wheel,
// so the wheel lands on the right side of the screen and the text has room on the left.
// Make these numbers bigger to push the wheel further right.
const HERO_SHIFT = [-0.35, 0, 0.42];

// How far to move the whole hero picture DOWN on the screen (so the car sits nearer the bottom).
// Bigger number = car sits lower. Set to 0 to put it back where it was.
// (The camera and the point it looks at both go up by this much, so nothing tilts.)
const HERO_LIFT = 0.22;

// FLEET VIEW SETTINGS (the side-on view in the Fleet chapter)
// FLEET_DISTANCE = how far the camera stands from the vehicle, in metres.
//   Smaller number = the vehicle looks bigger and closer. (It was 8.6. The Hilux is longer than the Lexus, so going much below 7.5 pushes its tail off the right edge.)
// FLEET_TARGET_Z = how far toward the vehicle's FRONT the camera aims, which pushes the vehicle
//   to the right so the text on the left has room. Closer camera = needs a smaller number here,
//   otherwise the vehicle would slide off the right edge. (It was 1.7.)
const FLEET_DISTANCE = 7.7;
const FLEET_TARGET_Z = 1.35;

// Camera "shots": where the camera stands and what it looks at
export const SHOTS = {
  front: { position: [0, 0.8, 6.2], target: [0, 0.75, 0] },
  threeQuarter: { position: [4.2, 1.5, 5.2], target: [0, 0.7, 0.3] },
  rim: {
    position: [heroWheel[0] + 1.8, heroWheel[1] + 0.12, heroWheel[2] + 1.3],
    target: [heroWheel[0] + 0.15, heroWheel[1], heroWheel[2]],
  },
  side: { position: [6.5, 1.0, 0], target: [0, 0.7, 0] },
  // The Fleet chapter: a side-on view. The camera looks toward the FRONT of the car
  // (target z is positive), which pushes the car to the right half of the screen.
  // Make the target z bigger to push the car further right.
  fleet: { position: [FLEET_DISTANCE, 1.0, 0.3], target: [0, 0.75, FLEET_TARGET_Z] },

  // The Experience chapter: a low front three-quarter view, so the headlights face the camera.
  // The target is aimed a little to the LEFT of the car, which pushes the car to the right
  // half of the screen (the text sits on the left).
  experience: { position: [3.6, 0.6, 5.4], target: [-1.1, 0.8, 0.8] },

  // The About chapter: a calm, wide view from behind and to the left, so we see the tail lights
  // and the road ahead. The target is aimed a little to the left of the car,
  // which pushes the car to the right half of the screen.
  about: { position: [-5.2, 1.3, -6.2], target: [0.96, 0.8, -0.87] },

  // The Booking chapter: the vehicle waits quietly behind the frosted form, seen front three-quarter.
  // The target is aimed a little to the RIGHT of the car, which keeps it on the left of the screen.
  booking: { position: [4.8, 0.9, 7.0], target: [0.66, 0.75, -0.46] },
  // The final hero shot: same angle as "rim", but the wheel sits on the right of the screen
  hero: {
    position: [heroWheel[0] + 1.8, heroWheel[1] + 0.12 + HERO_LIFT, heroWheel[2] + 1.3],
    target: [
      heroWheel[0] + 0.15 + HERO_SHIFT[0],
      heroWheel[1] + HERO_SHIFT[1] + HERO_LIFT,
      heroWheel[2] + HERO_SHIFT[2],
    ],
  },
};
