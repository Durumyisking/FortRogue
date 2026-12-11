const ACT_WIDTH = 7;
const ACT_FLOORS = 9;
const ELITE_FLOORS = [4, 7];
const SHOP_ROOMS = 3;
const OPTIONAL_REST_ROOMS = 2;

function generateActMap(random = Math.random) {
  const pick = values => values[Math.floor(random() * values.length)];
  const columns = Array.from({ length: ACT_WIDTH }, (_, column) => column);

  const floors = Array.from({ length: ACT_FLOORS }, (_, row) => columns.map(column => ({
    floor: row + 1, column, parents: [], next: [], type: "battle"
  })));
  const first = pick(floors[0]);
  for (let path = 0; path < 6; path++) {
    let node = path === 0 ? first : pick(path === 1 ? floors[0].filter(start => start !== first) : floors[0]);
    for (let row = 1; row < ACT_FLOORS; row++) {
      const next = pick(floors[row].filter(candidate =>
        Math.abs(node.column - candidate.column) <= 1 &&
        floors[row - 1].every(other => other.next.every(target =>
          (node.column - other.column) * (candidate.column - target.column) >= 0))));
      if (!node.next.includes(next)) {
        node.next.push(next);
        next.parents.push(node);
      }
      node = next;
    }
  }
  const rows = floors.map(row => row.filter(node => node.next.length || node.parents.length));
  for (const floor of ELITE_FLOORS) pick(rows[floor - 1]).type = "elite";
  for (const node of rows.at(-1)) node.type = "rest";

  function placeRooms(type, count, points) {
    for (let placed = 0; placed < count; placed++) {
      const candidates = points.filter(node => node.type === "battle" &&
        !node.next.some(child => child.type === type) &&
        !node.parents.some(parent => parent.type === type || parent.next.some(sibling => sibling.type === type)));
      if (!candidates.length) break;
      pick(candidates).type = type;
    }
  }

  // Keep early floors and the top three rows clear of optional rest sites.
  placeRooms("rest", OPTIONAL_REST_ROOMS, rows.slice(5, -3).flat());
  placeRooms("shop", SHOP_ROOMS, rows.slice(1, -1).flat());
  const boss = { floor: ACT_FLOORS + 1, column: (ACT_WIDTH - 1) / 2, type: "boss", next: [] };
  for (const node of rows.at(-1)) node.next.push(boss);
  return [...rows, [boss]];
}
