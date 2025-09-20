// Mock soldier and drone locations
let drones = [
  { id: "drone-1", lat: 28.7041, lng: 77.1025, status: "active" },
  { id: "drone-2", lat: 28.5355, lng: 77.3910, status: "active" }
];

let soldiers = [
  { id: "soldier-1", lat: 28.4595, lng: 77.0266, status: "healthy" },
  { id: "soldier-2", lat: 28.4089, lng: 77.3178, status: "healthy" }
];

export function getCurrentLocations() {
  return { drones, soldiers };
}

// Randomly update positions to simulate movement
export function updateLocations() {
  drones = drones.map(d => ({
    ...d,
    lat: d.lat + (Math.random() - 0.5) * 0.01,
    lng: d.lng + (Math.random() - 0.5) * 0.01
  }));

  soldiers = soldiers.map(s => ({
    ...s,
    lat: s.lat + (Math.random() - 0.5) * 0.005,
    lng: s.lng + (Math.random() - 0.5) * 0.005
  }));

  return { drones, soldiers };
}
