const ACT_WIDTH = 7;
const ACT_FLOORS = 15;
const FIXED_ROOMS = { 1: "battle", 9: "treasure", 15: "rest" };
const ROOM_WEIGHTS = { battle: 53, elite: 8, event: 22, shop: 5, rest: 12 };
const NO_REPEAT = new Set(["elite", "shop", "rest"]);

function generateActMap(random = Math.random) {
  const pick = values => values[Math.floor(random() * values.length)];
  const columns = Array.from({ length: ACT_WIDTH }, (_, column) => column);

  // A rare combination of parents can make every room type invalid in a row.
  // Resample instead of showing a route that breaks the placement rules.
  while (true) {
    const floors = Array.from({ length: ACT_FLOORS }, (_, row) => columns.map(column => ({
      floor: row + 1, column, parents: [], next: [], type: FIXED_ROOMS[row + 1]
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
    if (!rows.every(row => row[0].type || assignRoomTypes(row, random))) continue;

    const boss = { floor: ACT_FLOORS + 1, column: (ACT_WIDTH - 1) / 2, type: "boss", next: [] };
    for (const node of rows.at(-1)) node.next.push(boss);
    return [...rows, [boss]];
  }
}

function assignRoomTypes(row, random, index = 0) {
  const node = row[index];
  if (!node) return row[0].floor !== 2 || row.every(room =>
    room.parents.every(parent => parent.next.some(destination => destination.type === "battle")));

  const choices = Object.entries(ROOM_WEIGHTS).filter(([type]) => {
    if (node.floor < 6 && (type === "elite" || type === "rest")) return false;
    if (node.floor === 14 && type === "rest") return false;
    return node.parents.every(parent =>
      !(NO_REPEAT.has(type) && parent.type === type) &&
      parent.next.every(sibling => sibling.type !== type));
  }).map(([type, weight]) => ({ type, order: -Math.log1p(-random()) / weight }));

  for (const { type } of choices.sort((a, b) => a.order - b.order)) {
    node.type = type;
    if (assignRoomTypes(row, random, index + 1)) return true;
    node.type = undefined;
  }
  return false;
}
