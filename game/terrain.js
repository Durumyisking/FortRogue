class Terrain {
  constructor(width, height, floor, step) {
    this.width = width;
    this.step = step;
    this.columns = Math.ceil(width / step);
    this.rows = Math.ceil(height / step);
    this.floor = Math.round(floor / step);
    this.cells = new Uint8Array(this.columns * this.rows);
    this.cells.fill(1, this.floor * this.columns);
    this.revision = 0;
  }

  cell(column, row) {
    return column >= 0 && column < this.columns && row >= 0 && row < this.rows
      ? this.cells[row * this.columns + column] : 0;
  }

  solid(x, y) {
    return Boolean(this.cell(Math.floor(x / this.step), Math.floor(y / this.step)));
  }

  columnAt(x) {
    return Math.max(0, Math.min(this.columns - 1, Math.floor(x / this.step)));
  }

  surface(x, nearY) {
    const column = this.columnAt(x);
    let closest = this.floor * this.step;
    for (let row = 0; row <= this.floor; row++) {
      if (!this.cell(column, row) || this.cell(column, row - 1)) continue;
      const y = row * this.step;
      if (nearY === undefined) return y;
      if (Math.abs(y - nearY) < Math.abs(closest - nearY)) closest = y;
    }
    return closest;
  }

  support(x, y) {
    const column = this.columnAt(x);
    let row = Math.max(0, Math.min(this.floor, Math.ceil(y / this.step) - 1));
    if (this.cell(column, row)) {
      while (this.cell(column, row - 1)) row--;
    } else {
      while (!this.cell(column, row)) row++;
    }
    return row * this.step;
  }

  fillGround(heightAt) {
    for (let column = 0; column < this.columns; column++) {
      const x = Math.min(this.width, (column + .5) * this.step);
      const top = Math.max(0, Math.round(heightAt(x) / this.step));
      for (let row = top; row < this.floor; row++) this.cells[row * this.columns + column] = 1;
    }
  }

  addPolygon(points) {
    const xs = points.map(([x]) => x);
    const left = this.columnAt(Math.min(...xs));
    const right = this.columnAt(Math.max(...xs));
    for (let column = left; column <= right; column++) {
      const x = (column + .5) * this.step;
      const crossings = [];
      for (let i = 0; i < points.length; i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[(i + 1) % points.length];
        if ((ax <= x && x < bx) || (bx <= x && x < ax)) {
          crossings.push(ay + (by - ay) * (x - ax) / (bx - ax));
        }
      }
      crossings.sort((a, b) => a - b);
      for (let i = 0; i < crossings.length; i += 2) {
        this.fillColumn(column, crossings[i], crossings[i + 1], 1);
      }
    }
  }

  fillColumn(column, startY, endY, value) {
    const top = Math.max(0, Math.ceil(startY / this.step - .5));
    const bottom = Math.min(this.floor, Math.ceil(endY / this.step - .5));
    let changed = false;
    for (let row = top; row < bottom; row++) {
      const index = row * this.columns + column;
      if (this.cells[index] === value) continue;
      this.cells[index] = value;
      changed = true;
    }
    return changed;
  }

  stamp(x, y, radius, add) {
    const left = this.columnAt(x - radius);
    const right = this.columnAt(x + radius);
    let changed = false;
    for (let column = left; column <= right; column++) {
      const dx = (column + .5) * this.step - x;
      if (Math.abs(dx) >= radius) continue;
      const reach = Math.sqrt(radius * radius - dx * dx);
      changed = this.fillColumn(column, y - reach, y + reach, Number(add)) || changed;
    }
    if (changed) this.revision++;
    return changed;
  }

  trace(fromX, fromY, toX, toY, enterSolid = true) {
    const { step } = this;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const sx = Math.sign(dx);
    const sy = Math.sign(dy);
    let column = Math.floor(fromX / step);
    let row = Math.floor(fromY / step);
    let nextX = sx ? ((column + Number(sx > 0)) * step - fromX) / dx : Infinity;
    let nextY = sy ? ((row + Number(sy > 0)) * step - fromY) / dy : Infinity;
    let t = 0;
    let nx = -sx;
    let ny = -sy;
    // Visit every crossed cell in travel order, even when both endpoints are in air.
    while (t <= 1) {
      if (Boolean(this.cell(column, row)) === enterSolid) {
        const x = t > 0 && nx ? (column + Number(nx > 0)) * step : fromX + t * dx;
        const y = t > 0 && ny ? (row + Number(ny > 0)) * step : fromY + t * dy;
        return enterSolid ? { x, y, t, faceX: nx, faceY: ny, ...this.normal(x, y, nx, ny) } : { x, y, t };
      }
      if (nextX < nextY) {
        t = nextX;
        column += sx;
        nextX = ((column + Number(sx > 0)) * step - fromX) / dx;
        nx = -sx;
        ny = 0;
      } else {
        t = nextY;
        if (!sy) break;
        row += sy;
        nextY = ((row + Number(sy > 0)) * step - fromY) / dy;
        nx = 0;
        ny = -sy;
      }
    }
    return null;
  }

  normal(x, y, nx, ny) {
    let gx = 0;
    let gy = 0;
    const step = this.step;
    for (let offset = -2 * step; offset <= 2 * step; offset += step) {
      gx += this.solid(x - 2 * step, y + offset) - this.solid(x + 2 * step, y + offset);
      gy += this.solid(x + offset, y - 2 * step) - this.solid(x + offset, y + 2 * step);
    }
    const magnitude = Math.hypot(gx, gy);
    if (magnitude && gx * nx + gy * ny > 0) return { nx: gx / magnitude, ny: gy / magnitude };
    const fallback = Math.hypot(nx, ny) || 1;
    return { nx: nx / fallback, ny: ny / fallback };
  }

  serialize() {
    const spans = [];
    for (let column = 0; column < this.columns; column++) {
      const edges = [];
      let solid = 0;
      for (let row = 0; row <= this.floor; row++) {
        const next = row < this.floor ? this.cell(column, row) : 0;
        if (next !== solid) edges.push(row);
        solid = next;
      }
      spans.push(edges);
    }
    return { spans };
  }

  restore({ spans }) {
    for (let column = 0; column < this.columns; column++) {
      const edges = spans[column];
      for (let i = 0; i < edges.length; i += 2) {
        this.fillColumn(column, edges[i] * this.step, edges[i + 1] * this.step, 1);
      }
    }
  }
}

function terrainOutline(terrain) {
  const { columns, rows, step } = terrain;
  const stride = columns + 1;
  const edges = new Uint8Array(stride * (rows + 1));
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    if (!terrain.cell(column, row)) continue;
    const vertex = row * stride + column;
    if (!terrain.cell(column, row - 1)) edges[vertex] |= 1;
    if (!terrain.cell(column + 1, row)) edges[vertex + 1] |= 2;
    if (!terrain.cell(column, row + 1)) edges[vertex + stride + 1] |= 4;
    if (!terrain.cell(column - 1, row)) edges[vertex + stride] |= 8;
  }
  const path = new Path2D();
  const rim = new Path2D();
  const deltas = [1, stride, -1, -stride];
  const x = vertex => vertex % stride * step;
  const y = vertex => Math.floor(vertex / stride) * step;
  for (let start = 0; start < edges.length; start++) while (edges[start]) {
    let direction = Math.log2(edges[start] & -edges[start]);
    let vertex = start;
    const points = [];
    do {
      edges[vertex] &= ~(1 << direction);
      const next = vertex + deltas[direction];
      points.push([(x(vertex) + x(next)) / 2, (y(vertex) + y(next)) / 2]);
      vertex = next;
      if (vertex === start) break;
      // Keep to the same boundary when two soil cells touch at a corner.
      const turns = [(direction + 1) % 4, direction, (direction + 3) % 4, (direction + 2) % 4];
      direction = turns.find(candidate => edges[vertex] & (1 << candidate));
    } while (vertex !== start);
    appendRoundedOutline(path, rim, points, columns * step, rows * step);
  }
  return { path, rim };
}

function appendRoundedOutline(path, rim, points, width, height) {
  const length = points.length;
  // Round grid steps for display while keeping collision on the original cells.
  const smoothed = length < 12 ? points : points.map(([x, y], i) => {
    const before = points[(i + length - 2) % length];
    const after = points[(i + 2) % length];
    return [(before[0] + 2 * x + after[0]) / 4, (before[1] + 2 * y + after[1]) / 4];
  });
  path.moveTo(...smoothed[0]);
  rim.moveTo(...smoothed[0]);
  let [lastX, lastY] = smoothed[0];
  for (let i = 1; i <= length; i++) {
    const [x, y] = smoothed[i % length];
    const [ax, ay] = smoothed[i - 1];
    const [bx, by] = smoothed[(i + 1) % length];
    if (i < length && (x - ax) * (by - y) === (y - ay) * (bx - x)) continue;
    path.lineTo(x, y);
    // The fill closes at the map bounds. Only exposed soil should glow.
    if ((x === lastX && (x === 0 || x === width)) || (y === lastY && (y === 0 || y === height))) rim.moveTo(x, y);
    else rim.lineTo(x, y);
    lastX = x;
    lastY = y;
  }
  path.closePath();
}
