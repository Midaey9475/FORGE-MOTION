// =====================================================================
// vehicleModels.js
// One entry for every vehicle that has a full 3D model.
// The keys ("car", "truck") match the category tabs (Car / Truck / Coastal Bus).
//
// To add another 3D vehicle later (the Coaster), add a new entry here.
// =====================================================================

import { CAR_SCALE, CAR_CENTRE, TIRE_RADIUS_MODEL, WHEEL_CENTRES } from './carConfig';

export const MODELS = {
  // ---------- Lexus LX 600 (Luxury Mobility) ----------
  car: {
    name: 'Lexus LX 600',
    path: '/models/lexus-lx-600.glb',
    scale: CAR_SCALE, //          the model is about twice real size, so we shrink it
    centre: CAR_CENTRE, //        the middle of the car, in the model's own units
    rotationY: 0, //              the model already faces the right way (+Z)
    tireRadius: TIRE_RADIUS_MODEL, // in the model's own units
    wheels: WHEEL_CENTRES, //     where each wheel centre is, in the model's own units
    // Parts that glow: material name -> glow strength
    glow: { LED_light: 4, red_light: 3 },
  },

  // ---------- Toyota Hilux (Commercial Mobility) ----------
  truck: {
    name: 'Toyota Hilux',
    path: '/models/toyota-hilux.glb',
    scale: 1, //                  this model is already in metres
    centre: { x: 0, z: 0.235 }, // the middle of the truck, in the model's own units
    rotationY: Math.PI, //        the model faces -Z, so we turn it half a turn to face +Z
    tireRadius: 0.3825, //        in the model's own units (metres)
    wheels: {
      front_posX: [0.788, 0.381, -1.441],
      rear_posX: [0.788, 0.381, 1.643],
      front_negX: [-0.789, 0.381, -1.441],
      rear_negX: [-0.789, 0.381, 1.643],
    },
    // The original paint is dark red. We repaint it in the FORGE MOTION Graphite colour.
    paint: {
      materials: ['primary'], //  the name(s) of the paint material(s) in the model
      color: '#252d35', //        Graphite
      metalness: 0.75,
      roughness: 0.3,
      clearcoat: 1, //            the glossy top layer
      clearcoatRoughness: 0.08,
    },
  },
};

// The list of categories that have a 3D model
export const MODEL_KEYS = Object.keys(MODELS);
