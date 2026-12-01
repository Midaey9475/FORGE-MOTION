// =====================================================================
// fleet.js
// What the hero shows for each category. It is built from vehicles.js,
// so the hero always matches the real fleet data. (Edit vehicles.js, not this file.)
// =====================================================================

import { DIVISIONS, getVehicle, formatNaira } from './vehicles';

// The three tabs in the category selector
export const CATEGORIES = [
  { id: 'car', label: 'Car' },
  { id: 'truck', label: 'Truck' },
  { id: 'bus', label: 'Coastal Bus' },
];

// For each category: the division name, the featured vehicle, and its first three specs + rate
export const FLEET = Object.fromEntries(
  DIVISIONS.map((division) => {
    const vehicle = getVehicle(division.featured);
    return [
      division.id,
      {
        division: division.label,
        name: vehicle.name,
        blurb: division.heroBlurb,
        specs: [
          ...vehicle.specs.slice(0, 3),
          { label: 'From / day', value: formatNaira(vehicle.pricePerDay) },
        ],
      },
    ];
  })
);
