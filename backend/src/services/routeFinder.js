// ===================================================================
// Route search engine (Chapter 2.4: Graph Theory and Shortest-Path Search)
//
// The jeepney network is modeled as a graph:
//   - NODES  = boarding points (including transfer points)
//   - EDGES  = consecutive stops of a jeepney route, labeled with the route code
//   - WEIGHT = straight-line distance in km between the two stops
//
// We run Dijkstra's algorithm on (node, current route) STATES, and add a
// TRANSFER PENALTY every time the route code changes. This makes the search
// favor trips with fewer transfers, which is how commuters judge a convenient
// jeepney trip (Synapse Social, 2026).
//
// Assumption for this version: a jeepney travels its stops in both directions.
// Fare and travel time are out of scope (Project Charter scope statement).
// ===================================================================
import { query } from '../config/db.js';

const TRANSFER_PENALTY_KM = 3; // one transfer "costs" the same as riding 3 more km
const MAX_OPTIONS = 3;

/** Great-circle distance between two lat/lng points, in kilometers. */
export function haversineKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Reads active routes and their ordered stops, and builds the graph. */
export async function loadNetwork() {
  const points = await query(
    'SELECT id, name, landmark_hint, street, latitude, longitude, is_transfer_point FROM boarding_points',
  );
  const routes = await query(
    "SELECT id, code, name, vehicle_type FROM jeepney_routes WHERE is_active = TRUE",
  );
  const stops = await query(
    `SELECT rs.route_id, rs.boarding_point_id, rs.stop_order
       FROM route_stops rs JOIN jeepney_routes r ON r.id = rs.route_id
      WHERE r.is_active = TRUE
      ORDER BY rs.route_id, rs.stop_order`,
  );

  const pointById = new Map(points.map((p) => [p.id, p]));
  const routeById = new Map(routes.map((r) => [r.id, r]));
  const adjacency = new Map(); // pointId -> [{ to, routeId, km }]

  const addEdge = (from, to, routeId, km) => {
    if (!adjacency.has(from)) adjacency.set(from, []);
    adjacency.get(from).push({ to, routeId, km });
  };

  for (let i = 1; i < stops.length; i += 1) {
    const prev = stops[i - 1];
    const cur = stops[i];
    if (prev.route_id !== cur.route_id) continue;
    const km = haversineKm(pointById.get(prev.boarding_point_id), pointById.get(cur.boarding_point_id));
    addEdge(prev.boarding_point_id, cur.boarding_point_id, cur.route_id, km);
    addEdge(cur.boarding_point_id, prev.boarding_point_id, cur.route_id, km);
  }

  return { pointById, routeById, adjacency };
}

/**
 * Dijkstra over states "standing at point P, riding route R".
 * Returns the list of edges taken, or null if the destination can't be reached.
 */
function shortestPath(network, originId, destinationId, excludedRouteIds = new Set()) {
  const key = (pointId, routeId) => `${pointId}|${routeId ?? '-'}`;
  const dist = new Map([[key(originId, null), 0]]);
  const prev = new Map();
  const queue = [{ pointId: originId, routeId: null, cost: 0 }];
  const done = new Set();

  while (queue.length) {
    // Take the cheapest state (simple linear scan: the city network is small).
    let best = 0;
    for (let i = 1; i < queue.length; i += 1) if (queue[i].cost < queue[best].cost) best = i;
    const current = queue.splice(best, 1)[0];
    const currentKey = key(current.pointId, current.routeId);
    if (done.has(currentKey)) continue;
    done.add(currentKey);

    if (current.pointId === destinationId) {
      const edges = [];
      let k = currentKey;
      while (prev.has(k)) {
        const step = prev.get(k);
        edges.unshift(step.edge);
        k = step.fromKey;
      }
      return edges;
    }

    for (const edge of network.adjacency.get(current.pointId) || []) {
      if (excludedRouteIds.has(edge.routeId)) continue;
      const transfer = current.routeId !== null && current.routeId !== edge.routeId;
      const cost = current.cost + edge.km + (transfer ? TRANSFER_PENALTY_KM : 0);
      const nextKey = key(edge.to, edge.routeId);
      if (cost < (dist.get(nextKey) ?? Infinity)) {
        dist.set(nextKey, cost);
        prev.set(nextKey, { fromKey: currentKey, edge: { from: current.pointId, ...edge } });
        queue.push({ pointId: edge.to, routeId: edge.routeId, cost });
      }
    }
  }
  return null;
}

const pointSummary = (p) => ({
  id: p.id,
  name: p.name,
  landmarkHint: p.landmark_hint,
  street: p.street,
  latitude: p.latitude,
  longitude: p.longitude,
});

/** Groups consecutive edges on the same route into "legs" (one jeepney ride each). */
function edgesToOption(network, edges) {
  const legs = [];
  for (const edge of edges) {
    const last = legs[legs.length - 1];
    if (last && last.routeId === edge.routeId) {
      last.stopIds.push(edge.to);
      last.distanceKm += edge.km;
    } else {
      legs.push({ routeId: edge.routeId, stopIds: [edge.from, edge.to], distanceKm: edge.km });
    }
  }

  const formattedLegs = legs.map((leg) => {
    const route = network.routeById.get(leg.routeId);
    const stops = leg.stopIds.map((id) => pointSummary(network.pointById.get(id)));
    return {
      routeId: route.id,
      code: route.code,
      routeName: route.name,
      vehicleType: route.vehicle_type,
      board: stops[0],
      alight: stops[stops.length - 1],
      stops,
      distanceKm: Number(leg.distanceKm.toFixed(2)),
    };
  });

  return {
    routeCodes: formattedLegs.map((l) => l.code).join(' → '),
    transfers: formattedLegs.length - 1,
    totalDistanceKm: Number(formattedLegs.reduce((sum, l) => sum + l.distanceKm, 0).toFixed(2)),
    legs: formattedLegs,
    steps: buildSteps(formattedLegs),
  };
}

/** Step-by-step navigation guidance (FDD: Navigation Guidance Management). */
export function buildSteps(legs) {
  const where = (p) => (p.landmarkHint ? `${p.name} (${p.landmarkHint})` : p.name);
  const steps = [];
  legs.forEach((leg, i) => {
    if (i === 0) steps.push({ type: 'board', text: `Go to ${where(leg.board)} and wait for jeepney ${leg.code}.` });
    else steps.push({ type: 'transfer', text: `Transfer here. Ride jeepney ${leg.code} (${leg.routeName}).` });
    if (i === 0) steps.push({ type: 'ride', text: `Ride ${leg.code} (${leg.routeName}) for ${leg.stops.length - 1} stop(s).` });
    else steps.push({ type: 'ride', text: `Stay on ${leg.code} for ${leg.stops.length - 1} stop(s).` });
    steps.push({
      type: i === legs.length - 1 ? 'arrive' : 'alight',
      text: i === legs.length - 1
        ? `Get off at ${where(leg.alight)}. You have arrived.`
        : `Get off at ${where(leg.alight)}.`,
    });
  });
  return steps;
}

/**
 * Main entry point. Returns up to MAX_OPTIONS route options, best first.
 * Alternatives are found by re-running the search without one of the routes
 * used in the best option.
 */
export async function findRoutes(originId, destinationId) {
  const network = await loadNetwork();
  const first = shortestPath(network, originId, destinationId);
  if (!first) return [];

  const options = [edgesToOption(network, first)];
  const seen = new Set([options[0].routeCodes]);

  for (const leg of options[0].legs) {
    if (options.length >= MAX_OPTIONS) break;
    const alt = shortestPath(network, originId, destinationId, new Set([leg.routeId]));
    if (!alt) continue;
    const option = edgesToOption(network, alt);
    if (!seen.has(option.routeCodes)) {
      seen.add(option.routeCodes);
      options.push(option);
    }
  }

  return options.sort((a, b) => a.transfers - b.transfers || a.totalDistanceKm - b.totalDistanceKm);
}
