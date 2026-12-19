(function (rootScope) {
  'use strict';

  const STA = rootScope.STA;
  const {
    TAU, clamp, lerp, smooth01, shade, seedRandom, rand, pick,
    MAT_SURFACE, MAT_WATER, MAT_EMISSIVE, MAT_WINDOW_LIT, MAT_WINDOW_DARK,
    MAT_VEHICLE_LIGHT, MAT_LAMP_BULB, MAT_CLOUD,
    FOOT_TO_M, BLOCK_STEP, GRID_COLS, GRID_ROWS, TRACK_COL_START, TRACK_START_X,
    WORLD_END_X, WORLD_END_Z, WORLD_PAD, WATER_Y, COAST_WALL_OUT,
    SAND_TOP_Y, SAND_END_OUT, SAND_END_Y, SHALLOW_OCEAN_MARGIN, DEEP_OCEAN_HALF_SPAN,
    WATER_LINE_OUT, SEAWALL_PARAPET_TOP_Y, OCEAN_LIMIT_OUT,
    ISLET_SAND_TOP_Y, ISLET_GRASS_TOP_Y, ISLETS,
    TRACK_CENTER_X, TRACK_CENTER_Z, TRACK_OUTER_HALF_X, TRACK_INNER_HALF_X,
    TRACK_MID_RADIUS, TRACK_STRAIGHT_HALF_Z, TRACK_CURB_WIDTH, TRACK_SKIRT_WIDTH,
    TRACK_NORTH_ELEVATION, TRACK_SOUTH_BANK_ANGLE, FLAT_CITY_MAX_X,
    SUN_DIR, PALETTE, WORLD_SEED, COLA_SHACK_X, COLA_SHACK_Z,
  } = STA;

  function sandHeightAt(outDist) {
    return SAND_TOP_Y + (SAND_END_Y - SAND_TOP_Y) * (outDist - COAST_WALL_OUT) / (SAND_END_OUT - COAST_WALL_OUT);
  }

  function isletHeightAt(posX, posZ) {
    for (let isletIndex = 0; isletIndex < ISLETS.length; isletIndex++) {
      const islet = ISLETS[isletIndex];
      const deltaX = Math.abs(posX - islet[0]);
      const deltaZ = Math.abs(posZ - islet[1]);
      if (deltaX <= islet[2] * 0.31 && deltaZ <= islet[3] * 0.31) return ISLET_GRASS_TOP_Y;
      if (deltaX <= islet[2] * 0.5 && deltaZ <= islet[3] * 0.5) return ISLET_SAND_TOP_Y;
    }
    return null;
  }

  function coastDistanceOut(posX, posZ) {
    const outX = Math.max(0, -WORLD_PAD - posX, posX - (WORLD_END_X + WORLD_PAD));
    const outZ = Math.max(0, -WORLD_PAD - posZ, posZ - (WORLD_END_Z + WORLD_PAD));
    if (outX === 0) return outZ;
    if (outZ === 0) return outX;
    return Math.hypot(outX, outZ);
  }

  function trackHeightAt(posX, posZ) {
    const roadOuter = TRACK_OUTER_HALF_X + TRACK_CURB_WIDTH;
    const maxReach = roadOuter + TRACK_SKIRT_WIDTH;
    const deltaX = posX - TRACK_CENTER_X;
    if (Math.abs(deltaX) >= maxReach) return 0;
    const clampedZ = clamp(posZ, TRACK_CENTER_Z - TRACK_STRAIGHT_HALF_Z, TRACK_CENTER_Z + TRACK_STRAIGHT_HALF_Z);
    const deltaZ = posZ - clampedZ;
    const radius = Math.hypot(deltaX, deltaZ);
    if (radius >= maxReach) return 0;
    const northProgress = smooth01((TRACK_CENTER_Z + 40 - posZ) / (TRACK_STRAIGHT_HALF_Z + 40));
    const northElev = northProgress * TRACK_NORTH_ELEVATION;
    const bankProgress = smooth01((posZ - (TRACK_CENTER_Z + TRACK_STRAIGHT_HALF_Z * 0.25)) / (TRACK_STRAIGHT_HALF_Z * 0.75));
    const radialPos = clamp(radius - TRACK_INNER_HALF_X, 0, roadOuter - TRACK_INNER_HALF_X);
    const bankHeight = bankProgress * radialPos * Math.tan(TRACK_SOUTH_BANK_ANGLE);
    const outerFactor = radius <= roadOuter ? 1 : 1 - smooth01((radius - roadOuter) / TRACK_SKIRT_WIDTH);
    return (northElev + bankHeight) * outerFactor;
  }

  function groundHeightAt(posX, posZ) {
    if (posX >= -WORLD_PAD && posX <= WORLD_END_X + WORLD_PAD && posZ >= -WORLD_PAD && posZ <= WORLD_END_Z + WORLD_PAD) {
      if (posX <= FLAT_CITY_MAX_X) return 0;
      return trackHeightAt(posX, posZ);
    }
    const outDist = coastDistanceOut(posX, posZ);
    if (outDist <= COAST_WALL_OUT) return SEAWALL_PARAPET_TOP_Y;
    if (outDist > SAND_END_OUT) {
      const isletY = isletHeightAt(posX, posZ);
      if (isletY !== null) return isletY;
    }
    return sandHeightAt(outDist);
  }

  function isFlatCityArea(posX, posZ, margin) {
    return posX >= -WORLD_PAD + margin
      && posX <= FLAT_CITY_MAX_X - margin
      && posZ >= -WORLD_PAD + margin
      && posZ <= WORLD_END_Z + WORLD_PAD - margin;
  }

  // Static & dynamic mesh builder: 7 floats per vertex (posX, posY, posZ, red, green, blue, materialId).
  const STATIC_FLOATS_PER_VERTEX = 7;

  function createMeshBuilder(initialFloats) {
    return {
      data: new Float32Array(initialFloats),
      len: 0,
      reset() {
        this.len = 0;
      },
      ensure(extraFloats) {
        const needed = this.len + extraFloats;
        if (needed <= this.data.length) return;
        let nextSize = this.data.length;
        while (nextSize < needed) nextSize *= 2;
        const grown = new Float32Array(nextSize);
        grown.set(this.data.subarray(0, this.len));
        this.data = grown;
      },
      view() {
        return this.data.subarray(0, this.len);
      },
      vertexCount() {
        return this.len / STATIC_FLOATS_PER_VERTEX;
      },
    };
  }

  // Float32Array writes convert undefined to NaN without throwing; validate materialId
  // at startup so omitted material arguments fail immediately.
  function assertMaterialId(materialId, label) {
    if (!Number.isInteger(materialId) || materialId < MAT_SURFACE || materialId > MAT_CLOUD) {
      throw new RangeError('Invalid materialId in ' + label + ': ' + String(materialId));
    }
  }

  function assertStaticMeshMaterials(mesh, label) {
    const data = mesh.data;
    const totalFloats = mesh.len;
    for (let offset = 6; offset < totalFloats; offset += STATIC_FLOATS_PER_VERTEX) {
      assertMaterialId(data[offset], label);
    }
  }

  function pushTri(mesh, x0, y0, z0, x1, y1, z1, x2, y2, z2, red, green, blue, materialId) {
    mesh.ensure(21);
    const buf = mesh.data;
    let offset = mesh.len;
    buf[offset++] = x0; buf[offset++] = y0; buf[offset++] = z0; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    buf[offset++] = x1; buf[offset++] = y1; buf[offset++] = z1; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    buf[offset++] = x2; buf[offset++] = y2; buf[offset++] = z2; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    mesh.len = offset;
  }

  function pushGradTri(mesh, x0, y0, z0, r0, g0, b0, x1, y1, z1, r1, g1, b1, x2, y2, z2, r2, g2, b2, materialId) {
    mesh.ensure(21);
    const buf = mesh.data;
    let offset = mesh.len;
    buf[offset++] = x0; buf[offset++] = y0; buf[offset++] = z0; buf[offset++] = r0; buf[offset++] = g0; buf[offset++] = b0; buf[offset++] = materialId;
    buf[offset++] = x1; buf[offset++] = y1; buf[offset++] = z1; buf[offset++] = r1; buf[offset++] = g1; buf[offset++] = b1; buf[offset++] = materialId;
    buf[offset++] = x2; buf[offset++] = y2; buf[offset++] = z2; buf[offset++] = r2; buf[offset++] = g2; buf[offset++] = b2; buf[offset++] = materialId;
    mesh.len = offset;
  }

  function pushQuad(mesh, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, red, green, blue, materialId) {
    mesh.ensure(42);
    const buf = mesh.data;
    let offset = mesh.len;
    buf[offset++] = x0; buf[offset++] = y0; buf[offset++] = z0; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    buf[offset++] = x1; buf[offset++] = y1; buf[offset++] = z1; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    buf[offset++] = x2; buf[offset++] = y2; buf[offset++] = z2; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    buf[offset++] = x0; buf[offset++] = y0; buf[offset++] = z0; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    buf[offset++] = x2; buf[offset++] = y2; buf[offset++] = z2; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    buf[offset++] = x3; buf[offset++] = y3; buf[offset++] = z3; buf[offset++] = red; buf[offset++] = green; buf[offset++] = blue; buf[offset++] = materialId;
    mesh.len = offset;
  }

  // Box corners 0-3 form the back (negZ) face and corners 4-7 form the front (posZ) face.
  const BOX_FACES = [
    [3, 7, 6, 2], // top (posY)
    [0, 1, 5, 4], // bottom (negY)
    [0, 4, 7, 3], // left (negX)
    [1, 2, 6, 5], // right (posX)
    [0, 3, 2, 1], // back (negZ)
    [4, 5, 6, 7], // front (posZ)
  ];
  const FACE_SHADE = [1.05, 0.52, 0.68, 0.87, 0.76, 0.95];
  const boxX = new Float32Array(8);
  const boxY = new Float32Array(8);
  const boxZ = new Float32Array(8);

  function setTaperBoxCorners(posX, posY, posZ, widthBack, widthFront, heightBack, heightFront, depth, yawAngle) {
    const halfWB = widthBack * 0.5;
    const halfWF = widthFront * 0.5;
    const halfD = depth * 0.5;
    const sinA = yawAngle ? Math.sin(yawAngle) : 0;
    const cosA = yawAngle ? Math.cos(yawAngle) : 1;
    const cxb = cosA * halfWB, sxb = sinA * halfWB;
    const cxf = cosA * halfWF, sxf = sinA * halfWF;
    const cz = cosA * halfD, sz = sinA * halfD;

    boxX[0] = posX - cxb - sz; boxZ[0] = posZ + sxb - cz;
    boxX[1] = posX + cxb - sz; boxZ[1] = posZ - sxb - cz;
    boxX[2] = boxX[1];         boxZ[2] = boxZ[1];
    boxX[3] = boxX[0];         boxZ[3] = boxZ[0];
    boxX[4] = posX - cxf + sz; boxZ[4] = posZ + sxf + cz;
    boxX[5] = posX + cxf + sz; boxZ[5] = posZ - sxf + cz;
    boxX[6] = boxX[5];         boxZ[6] = boxZ[5];
    boxX[7] = boxX[4];         boxZ[7] = boxZ[4];

    const topBack = posY + heightBack;
    const topFront = posY + heightFront;
    boxY[0] = posY; boxY[1] = posY; boxY[2] = topBack;  boxY[3] = topBack;
    boxY[4] = posY; boxY[5] = posY; boxY[6] = topFront; boxY[7] = topFront;
  }

  function emitTaperBox(mesh, posX, posY, posZ, widthBack, widthFront, heightBack, heightFront, depth, color, yawAngle, includeBottom, materialId) {
    setTaperBoxCorners(posX, posY, posZ, widthBack, widthFront, heightBack, heightFront, depth, yawAngle);
    const baseR = color[0], baseG = color[1], baseB = color[2];
    for (let faceIndex = 0; faceIndex < 6; faceIndex++) {
      if (!includeBottom && faceIndex === 1) continue;
      const corners = BOX_FACES[faceIndex];
      const shadeFactor = FACE_SHADE[faceIndex];
      const red = baseR * shadeFactor > 1 ? 1 : baseR * shadeFactor;
      const green = baseG * shadeFactor > 1 ? 1 : baseG * shadeFactor;
      const blue = baseB * shadeFactor > 1 ? 1 : baseB * shadeFactor;
      const c0 = corners[0], c1 = corners[1], c2 = corners[2], c3 = corners[3];
      pushQuad(
        mesh,
        boxX[c0], boxY[c0], boxZ[c0],
        boxX[c1], boxY[c1], boxZ[c1],
        boxX[c2], boxY[c2], boxZ[c2],
        boxX[c3], boxY[c3], boxZ[c3],
        red, green, blue, materialId,
      );
    }
  }

  function addBox(mesh, posX, posY, posZ, width, height, depth, color, yawAngle, includeBottom, materialId) {
    emitTaperBox(mesh, posX, posY, posZ, width, width, height, height, depth, color, yawAngle, includeBottom, materialId);
  }

  function addPlane(mesh, posX, posZ, width, depth, color, posY, yawAngle, materialId) {
    const halfW = width * 0.5;
    const halfD = depth * 0.5;
    const sinA = yawAngle ? Math.sin(yawAngle) : 0;
    const cosA = yawAngle ? Math.cos(yawAngle) : 1;
    const cx = cosA * halfW;
    const sx = sinA * halfW;
    const cz = cosA * halfD;
    const sz = sinA * halfD;
    pushQuad(
      mesh,
      posX - cx - sz, posY, posZ + sx - cz,
      posX - cx + sz, posY, posZ + sx + cz,
      posX + cx + sz, posY, posZ - sx + cz,
      posX + cx - sz, posY, posZ - sx - cz,
      color[0], color[1], color[2], materialId,
    );
  }

  function addWindowZ(mesh, posX, posY, posZ, width, height, normalSign, color, materialId) {
    const halfW = width * 0.5;
    const shadeFactor = normalSign > 0 ? 0.95 : 0.76;
    const red = color[0] * shadeFactor;
    const green = color[1] * shadeFactor;
    const blue = color[2] * shadeFactor;
    if (normalSign > 0) {
      pushQuad(mesh, posX - halfW, posY, posZ, posX + halfW, posY, posZ, posX + halfW, posY + height, posZ, posX - halfW, posY + height, posZ, red, green, blue, materialId);
    } else {
      pushQuad(mesh, posX + halfW, posY, posZ, posX - halfW, posY, posZ, posX - halfW, posY + height, posZ, posX + halfW, posY + height, posZ, red, green, blue, materialId);
    }
  }

  function addWindowX(mesh, posX, posY, posZ, depth, height, normalSign, color, materialId) {
    const halfD = depth * 0.5;
    const shadeFactor = normalSign > 0 ? 0.87 : 0.68;
    const red = color[0] * shadeFactor;
    const green = color[1] * shadeFactor;
    const blue = color[2] * shadeFactor;
    if (normalSign > 0) {
      pushQuad(mesh, posX, posY, posZ + halfD, posX, posY, posZ - halfD, posX, posY + height, posZ - halfD, posX, posY + height, posZ + halfD, red, green, blue, materialId);
    } else {
      pushQuad(mesh, posX, posY, posZ - halfD, posX, posY, posZ + halfD, posX, posY + height, posZ + halfD, posX, posY + height, posZ - halfD, red, green, blue, materialId);
    }
  }

  // Axis-aligned static collider spatial grid.
  const COLLIDER_CELL = 8;
  const COLLIDER_PAD = 1.5;
  const CAMERA_CLEARANCE = 0.45;
  const CAMERA_ROOF_CLEARANCE = 0.85;
  const NO_COLLIDERS = [];
  const colliders = [];
  const colliderGrid = { minX: 0, minZ: 0, cols: 0, rows: 0, cells: [] };
  const lampSpots = [];
  const clouds = [];

  function buildColliderGrid() {
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
    for (let index = 0; index < colliders.length; index++) {
      const box = colliders[index];
      minX = Math.min(minX, box.posX - COLLIDER_PAD);
      minZ = Math.min(minZ, box.posZ - COLLIDER_PAD);
      maxX = Math.max(maxX, box.posX + box.width + COLLIDER_PAD);
      maxZ = Math.max(maxZ, box.posZ + box.depth + COLLIDER_PAD);
    }
    const cols = Math.ceil((maxX - minX) / COLLIDER_CELL) + 1;
    const rows = Math.ceil((maxZ - minZ) / COLLIDER_CELL) + 1;
    const cells = Array.from({ length: cols * rows }, () => []);
    for (let index = 0; index < colliders.length; index++) {
      const box = colliders[index];
      const col0 = Math.floor((box.posX - COLLIDER_PAD - minX) / COLLIDER_CELL);
      const col1 = Math.floor((box.posX + box.width + COLLIDER_PAD - minX) / COLLIDER_CELL);
      const row0 = Math.floor((box.posZ - COLLIDER_PAD - minZ) / COLLIDER_CELL);
      const row1 = Math.floor((box.posZ + box.depth + COLLIDER_PAD - minZ) / COLLIDER_CELL);
      for (let row = row0; row <= row1; row++) {
        for (let col = col0; col <= col1; col++) {
          cells[row * cols + col].push(box);
        }
      }
    }
    Object.assign(colliderGrid, { minX, minZ, cols, rows, cells });
  }

  function collidersAt(posX, posZ) {
    const col = Math.floor((posX - colliderGrid.minX) / COLLIDER_CELL);
    const row = Math.floor((posZ - colliderGrid.minZ) / COLLIDER_CELL);
    if (col < 0 || row < 0 || col >= colliderGrid.cols || row >= colliderGrid.rows) return NO_COLLIDERS;
    return colliderGrid.cells[row * colliderGrid.cols + col];
  }

  // Each collision box has two heights: height is the camera's roof limit, and topY is the world height of the top of the solid shape, which a car clears.
  // An obstacle whose top is at or below bottomY does not block.
  function isBuildingSolid(posX, posZ, radius, bottomY) {
    if (radius > COLLIDER_PAD) {
      throw new Error(`isBuildingSolid: radius ${radius} exceeds COLLIDER_PAD ${COLLIDER_PAD}`);
    }
    const cell = collidersAt(posX, posZ);
    for (let index = 0; index < cell.length; index++) {
      const box = cell[index];
      if (bottomY < box.topY && overlapsBox(box, posX, posZ, radius)) return true;
    }
    return false;
  }

  function overlapsBox(box, posX, posZ, radius) {
    return posX > box.posX - radius && posX < box.posX + box.width + radius &&
      posZ > box.posZ - radius && posZ < box.posZ + box.depth + radius;
  }

  // The top of the highest obstacle under a car's footprint that the car's bottom is at or above, or -Infinity when there is none.
  function supportTopAt(posX, posZ, radius, bottomY) {
    let supportTopY = -Infinity;
    const cell = collidersAt(posX, posZ);
    for (let index = 0; index < cell.length; index++) {
      const box = cell[index];
      if (box.topY <= bottomY && box.topY > supportTopY && overlapsBox(box, posX, posZ, radius)) supportTopY = box.topY;
    }
    return supportTopY;
  }

  // The surface that a car's lift is measured from: the ground, or the top of an obstacle that the car rests on or flies above.
  function carFloorY(car) {
    return Math.max(groundHeightAt(car.posX, car.posZ), car.supportTopY);
  }

  // Negative inside the island: the distance in from the island's edge, which is the inner face of the seawall parapet.
  function signedCoastDistance(posX, posZ) {
    const outX = Math.max(-WORLD_PAD - posX, posX - (WORLD_END_X + WORLD_PAD));
    const outZ = Math.max(-WORLD_PAD - posZ, posZ - (WORLD_END_Z + WORLD_PAD));
    return outX > 0 || outZ > 0 ? coastDistanceOut(posX, posZ) : Math.max(outX, outZ);
  }

  // A person climbs over the seawall parapet; a car crosses it only when the car's bottom is above the parapet's top.
  function isCarSolid(posX, posZ, radius, bottomY) {
    if (isPastOceanLimit(posX, posZ, radius)) return true;
    if (bottomY < SEAWALL_PARAPET_TOP_Y) {
      const coastDistance = signedCoastDistance(posX, posZ);
      if (coastDistance > -radius && coastDistance < COAST_WALL_OUT + radius) return true;
    }
    return isBuildingSolid(posX, posZ, radius, bottomY);
  }

  function isPastOceanLimit(posX, posZ, radius) {
    return coastDistanceOut(posX, posZ) > OCEAN_LIMIT_OUT - radius;
  }

  // A person, a police car's probe, and a line of sight are tested at ground level, below the top of every obstacle.
  function isSolid(posX, posZ, radius) {
    if (isPastOceanLimit(posX, posZ, radius)) return true;
    return isBuildingSolid(posX, posZ, radius, -Infinity);
  }

  function isCameraBlocked(posX, posY, posZ) {
    const cell = collidersAt(posX, posZ);
    for (let index = 0; index < cell.length; index++) {
      const box = cell[index];
      if (box.blocksCamera && posY < box.height + CAMERA_ROOF_CLEARANCE &&
          posX > box.posX - CAMERA_CLEARANCE && posX < box.posX + box.width + CAMERA_CLEARANCE &&
          posZ > box.posZ - CAMERA_CLEARANCE && posZ < box.posZ + box.depth + CAMERA_CLEARANCE) {
        return true;
      }
    }
    return false;
  }

  // Dynamic point grid for moving entities (cars, pedestrians, lamps).
  function createPointGrid(cellSize, minX, minZ, maxX, maxZ) {
    const cols = Math.ceil((maxX - minX) / cellSize);
    const rows = Math.ceil((maxZ - minZ) / cellSize);
    const invCell = 1 / cellSize;
    const maxCol = cols - 1;
    const maxRow = rows - 1;
    const cells = Array.from({ length: cols * rows }, () => []);
    const usedIndices = [];

    return {
      clear() {
        for (let idx = 0; idx < usedIndices.length; idx++) {
          cells[usedIndices[idx]].length = 0;
        }
        usedIndices.length = 0;
      },
      insert(item) {
        let col = Math.floor((item.posX - minX) * invCell);
        if (col < 0) col = 0; else if (col > maxCol) col = maxCol;
        let row = Math.floor((item.posZ - minZ) * invCell);
        if (row < 0) row = 0; else if (row > maxRow) row = maxRow;
        const cellIndex = row * cols + col;
        const bucket = cells[cellIndex];
        if (bucket.length === 0) usedIndices.push(cellIndex);
        bucket.push(item);
      },
      query(x0, z0, x1, z1, outList) {
        outList.length = 0;
        let col0 = Math.floor((x0 - minX) * invCell);
        if (col0 < 0) col0 = 0; else if (col0 > maxCol) col0 = maxCol;
        let col1 = Math.floor((x1 - minX) * invCell);
        if (col1 < 0) col1 = 0; else if (col1 > maxCol) col1 = maxCol;
        let row0 = Math.floor((z0 - minZ) * invCell);
        if (row0 < 0) row0 = 0; else if (row0 > maxRow) row0 = maxRow;
        let row1 = Math.floor((z1 - minZ) * invCell);
        if (row1 < 0) row1 = 0; else if (row1 > maxRow) row1 = maxRow;
        for (let row = row0; row <= row1; row++) {
          const rowBase = row * cols;
          for (let col = col0; col <= col1; col++) {
            const bucket = cells[rowBase + col];
            for (let itemIdx = 0; itemIdx < bucket.length; itemIdx++) {
              outList.push(bucket[itemIdx]);
            }
          }
        }
        return outList;
      },
    };
  }

  function addTree(mesh, posX, posY, posZ, scale) {
    colliders.push({
      posX: posX - 0.25 * scale,
      posZ: posZ - 0.25 * scale,
      width: 0.5 * scale,
      depth: 0.5 * scale,
      height: 0,
      topY: posY + 2.5 * scale,
      blocksCamera: false,
    });
    addBox(mesh, posX, posY, posZ, 0.5 * scale, 2.5 * scale, 0.5 * scale, PALETTE.trunk, 0, false, MAT_SURFACE);
    addBox(mesh, posX, posY + 1.57 * scale, posZ, 2.9 * scale, 3.0 * scale, 2.9 * scale, PALETTE.leafDark, rand(), true, MAT_SURFACE);
    addBox(mesh, posX, posY + 3.02 * scale, posZ, 2.1 * scale, 1.8 * scale, 2.1 * scale, PALETTE.leafLight, rand(), true, MAT_SURFACE);
  }

  function trackSlopeShade(x0, y0, z0, x1, y1, z1, x2, y2, z2) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const vx = x2 - x0, vy = y2 - y0, vz = z2 - z0;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return 1;
    const dot = (nx * SUN_DIR[0] + ny * SUN_DIR[1] + nz * SUN_DIR[2]) / len;
    return clamp(1 + (dot - SUN_DIR[1]) * 0.65, 0.65, 1.25);
  }

  function addTrackQuad(mesh, x0, z0, x1, z1, x2, z2, x3, z3, yOffset, color) {
    const y0 = trackHeightAt(x0, z0) + yOffset;
    const y1 = trackHeightAt(x1, z1) + yOffset;
    const y2 = trackHeightAt(x2, z2) + yOffset;
    const y3 = trackHeightAt(x3, z3) + yOffset;
    const shadeVal = trackSlopeShade(x0, y0, z0, x1, y1, z1, x2, y2, z2);
    pushQuad(
      mesh,
      x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3,
      Math.min(1, color[0] * shadeVal), Math.min(1, color[1] * shadeVal), Math.min(1, color[2] * shadeVal),
      MAT_SURFACE,
    );
  }

  function addTrackTri(mesh, x0, z0, x1, z1, x2, z2, yOffset, color) {
    const y0 = trackHeightAt(x0, z0) + yOffset;
    const y1 = trackHeightAt(x1, z1) + yOffset;
    const y2 = trackHeightAt(x2, z2) + yOffset;
    const shadeVal = trackSlopeShade(x0, y0, z0, x1, y1, z1, x2, y2, z2);
    pushTri(
      mesh,
      x0, y0, z0, x1, y1, z1, x2, y2, z2,
      Math.min(1, color[0] * shadeVal), Math.min(1, color[1] * shadeVal), Math.min(1, color[2] * shadeVal),
      MAT_SURFACE,
    );
  }

  function addTrackRect(mesh, xLo, xHi, zLo, zHi, yOffset, color) {
    addTrackQuad(mesh, xLo, zLo, xLo, zHi, xHi, zHi, xHi, zLo, yOffset, color);
  }

  // Track base surfaces go into decalMesh (over ground-level island asphalt via polygonOffset),
  // and track curbs/dashes/checkers go into topDecalMesh (over track asphalt via polygonOffset).
  function buildPracticeTrack(decalMesh, topDecalMesh) {
    const cx = TRACK_CENTER_X;
    const cz = TRACK_CENTER_Z;
    const outerHalfX = TRACK_OUTER_HALF_X;
    const innerHalfX = TRACK_INNER_HALF_X;
    const straightHalfZ = TRACK_STRAIGHT_HALF_Z;
    const curbWidth = TRACK_CURB_WIDTH;
    const midRadius = TRACK_MID_RADIUS;
    const roadOuter = outerHalfX + curbWidth;
    const skirtOuter = roadOuter + TRACK_SKIRT_WIDTH;
    const curveSteps = 16;
    const straightSegs = 24;
    const segLen = (straightHalfZ * 2) / straightSegs;

    const pushArcRing = (targetMesh, endZ, startAngle, steps, rInner, rOuter, yOff, colorA, colorB) => {
      for (let step = 0; step < steps; step++) {
        const ringColor = colorB && (step % 2 === 1) ? colorB : colorA;
        if (!colorB && step % 2 === 1) continue;
        const angle0 = startAngle + (step / steps) * Math.PI;
        const angle1 = startAngle + ((step + 1) / steps) * Math.PI;
        addTrackQuad(
          targetMesh,
          cx + Math.cos(angle0) * rOuter, endZ + Math.sin(angle0) * rOuter,
          cx + Math.cos(angle0) * rInner, endZ + Math.sin(angle0) * rInner,
          cx + Math.cos(angle1) * rInner, endZ + Math.sin(angle1) * rInner,
          cx + Math.cos(angle1) * rOuter, endZ + Math.sin(angle1) * rOuter,
          yOff, ringColor,
        );
      }
    };

    for (let segIdx = 0; segIdx < straightSegs; segIdx++) {
      const z0 = cz - straightHalfZ + segIdx * segLen;
      const z1 = z0 + segLen;
      addTrackRect(decalMesh, cx - innerHalfX, cx, z0, z1, 0.03, PALETTE.grass);
      addTrackRect(decalMesh, cx, cx + innerHalfX, z0, z1, 0.03, PALETTE.grass);
    }
    const midInfieldR = innerHalfX * 0.5;
    for (const [endZ, startAngle] of [[cz + straightHalfZ, 0], [cz - straightHalfZ, Math.PI]]) {
      for (let step = 0; step < curveSteps; step++) {
        const angle0 = startAngle + (step / curveSteps) * Math.PI;
        const angle1 = startAngle + ((step + 1) / curveSteps) * Math.PI;
        addTrackTri(
          decalMesh,
          cx, endZ,
          cx + Math.cos(angle1) * midInfieldR, endZ + Math.sin(angle1) * midInfieldR,
          cx + Math.cos(angle0) * midInfieldR, endZ + Math.sin(angle0) * midInfieldR,
          0.03, PALETTE.grass,
        );
      }
      pushArcRing(decalMesh, endZ, startAngle, curveSteps, midInfieldR, innerHalfX, 0.03, PALETTE.grass, PALETTE.grass);
    }

    for (let segIdx = 0; segIdx < straightSegs; segIdx++) {
      const z0 = cz - straightHalfZ + segIdx * segLen;
      const z1 = z0 + segLen;
      for (const sideSign of [-1, 1]) {
        const innerX = sideSign < 0 ? cx - midRadius : cx + innerHalfX;
        const midX = sideSign < 0 ? cx - innerHalfX : cx + midRadius;
        const outerInnerX = sideSign < 0 ? cx - outerHalfX : cx + midRadius;
        const outerEdgeX = sideSign < 0 ? cx - midRadius : cx + outerHalfX;
        addTrackRect(decalMesh, Math.min(innerX, midX), Math.max(innerX, midX), z0, z1, 0.03, PALETTE.asphalt);
        addTrackRect(decalMesh, Math.min(outerInnerX, outerEdgeX), Math.max(outerInnerX, outerEdgeX), z0, z1, 0.03, PALETTE.asphalt);

        const skirtMid = (roadOuter + skirtOuter) * 0.5;
        if (sideSign < 0) {
          addTrackRect(decalMesh, cx - skirtMid, cx - roadOuter, z0, z1, 0.02, PALETTE.grass);
          addTrackRect(decalMesh, cx - skirtOuter, cx - skirtMid, z0, z1, 0.02, PALETTE.grass);
        } else {
          addTrackRect(decalMesh, cx + roadOuter, cx + skirtMid, z0, z1, 0.02, PALETTE.grass);
          addTrackRect(decalMesh, cx + skirtMid, cx + skirtOuter, z0, z1, 0.02, PALETTE.grass);
        }
      }

      const curbColor = segIdx % 2 === 0 ? PALETTE.sirenRedOn : PALETTE.white;
      for (const [xLo, xHi] of [
        [cx - innerHalfX, cx - innerHalfX + curbWidth],
        [cx + innerHalfX - curbWidth, cx + innerHalfX],
        [cx - roadOuter, cx - outerHalfX],
        [cx + outerHalfX, cx + roadOuter],
      ]) {
        addTrackRect(topDecalMesh, xLo, xHi, z0, z1, 0.06, curbColor);
      }
    }

    const skirtMidR = (roadOuter + skirtOuter) * 0.5;
    for (const [endZ, startAngle] of [[cz + straightHalfZ, 0], [cz - straightHalfZ, Math.PI]]) {
      pushArcRing(decalMesh, endZ, startAngle, curveSteps, innerHalfX, midRadius, 0.03, PALETTE.asphalt, PALETTE.asphalt);
      pushArcRing(decalMesh, endZ, startAngle, curveSteps, midRadius, outerHalfX, 0.03, PALETTE.asphalt, PALETTE.asphalt);
      pushArcRing(decalMesh, endZ, startAngle, curveSteps, roadOuter, skirtMidR, 0.02, PALETTE.grass, PALETTE.grass);
      pushArcRing(decalMesh, endZ, startAngle, curveSteps, skirtMidR, skirtOuter, 0.02, PALETTE.grass, PALETTE.grass);
      pushArcRing(topDecalMesh, endZ, startAngle, curveSteps, innerHalfX - curbWidth, innerHalfX, 0.06, PALETTE.sirenRedOn, PALETTE.white);
      pushArcRing(topDecalMesh, endZ, startAngle, curveSteps, outerHalfX, roadOuter, 0.06, PALETTE.sirenRedOn, PALETTE.white);
      pushArcRing(topDecalMesh, endZ, startAngle, curveSteps, midRadius - 0.15, midRadius + 0.15, 0.05, PALETTE.white, null);
    }

    for (let posZ = cz - straightHalfZ + 6; posZ <= cz + straightHalfZ - 6; posZ += 12) {
      addTrackRect(topDecalMesh, cx - midRadius - 0.15, cx - midRadius + 0.15, posZ - 2.5, posZ + 2.5, 0.05, PALETTE.white);
      addTrackRect(topDecalMesh, cx + midRadius - 0.15, cx + midRadius + 0.15, posZ - 2.5, posZ + 2.5, 0.05, PALETTE.white);
    }

    const stripStart = cx - outerHalfX + curbWidth;
    const stripEnd = cx - innerHalfX - curbWidth;
    const checkCols = 12;
    const checkSize = (stripEnd - stripStart) / checkCols;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < checkCols; col++) {
        const sqColor = (row + col) % 2 === 0 ? PALETTE.white : PALETTE.dark;
        const xLo = stripStart + col * checkSize;
        const zLo = cz + (row - 1) * checkSize;
        addTrackRect(topDecalMesh, xLo, xLo + checkSize, zLo, zLo + checkSize, 0.06, sqColor);
      }
    }
  }

  function buildColaShack(baseMesh) {
    const posX = COLA_SHACK_X;
    const posZ = COLA_SHACK_Z;
    const floorY = sandHeightAt(5.2) - 0.45;
    const deckTopY = floorY + 0.55;
    const shackW = 7.4;
    const shackD = 4.6;
    const wallH = 3.2;
    const woodColor = shade(PALETTE.trunk, 1.18);
    const darkWood = shade(PALETTE.trunk, 0.85);

    addBox(baseMesh, posX, floorY, posZ, shackW + 1.4, 0.55, shackD + 1.8, darkWood, 0, false, MAT_SURFACE);
    addBox(baseMesh, posX, deckTopY, posZ + 1.0, shackW, wallH, 2.6, woodColor, 0, false, MAT_SURFACE);
    // Warm lit booth interior panel explicitly tagged MAT_EMISSIVE (slightly proud of back wall).
    addBox(baseMesh, posX, deckTopY + 0.1, posZ - 0.36, 4.36, wallH - 0.2, 0.08, PALETTE.lit, 0, false, MAT_EMISSIVE);
    addBox(baseMesh, posX - 2.95, deckTopY, posZ - 1.31, 1.48, wallH, 1.98, woodColor, 0, false, MAT_SURFACE);
    addBox(baseMesh, posX + 2.95, deckTopY, posZ - 1.31, 1.48, wallH, 1.98, woodColor, 0, false, MAT_SURFACE);
    addBox(baseMesh, posX, deckTopY, posZ - 2.02, 4.4, 0.96, 0.55, woodColor, 0, false, MAT_SURFACE);
    addBox(baseMesh, posX, deckTopY + 0.96, posZ - 2.10, 4.8, 0.16, 0.76, PALETTE.white, 0, true, MAT_SURFACE);
    addBox(baseMesh, posX, deckTopY + 2.65, posZ - 2.02, 4.4, 0.55, 0.55, woodColor, 0, true, MAT_SURFACE);

    addBox(baseMesh, posX, deckTopY + wallH, posZ, shackW + 1.8, 0.34, shackD + 2.2, PALETTE.colaRed, 0, true, MAT_SURFACE);
    addBox(baseMesh, posX, deckTopY + wallH + 0.34, posZ, shackW + 0.4, 1.15, 0.45, PALETTE.colaRed, 0, false, MAT_SURFACE);
    // Stepped depths prevent Z-fighting where the three wave boxes overlap horizontally.
    addBox(baseMesh, posX - 1.6, deckTopY + wallH + 0.80, posZ, 2.2, 0.20, 0.52, PALETTE.white, 0, true, MAT_SURFACE);
    addBox(baseMesh, posX + 0.2, deckTopY + wallH + 0.93, posZ, 2.0, 0.20, 0.56, PALETTE.white, 0, true, MAT_SURFACE);
    addBox(baseMesh, posX + 1.8, deckTopY + wallH + 0.80, posZ, 2.0, 0.20, 0.52, PALETTE.white, 0, true, MAT_SURFACE);

    const coolerX = posX - shackW / 2 - 1.05;
    addBox(baseMesh, coolerX, floorY + 0.45, posZ, 1.1, 1.85, 0.9, PALETTE.colaRed, 0, false, MAT_SURFACE);
    addBox(baseMesh, coolerX, floorY + 1.25, posZ, 1.16, 0.28, 0.96, PALETTE.white, 0, true, MAT_SURFACE);
    addBox(baseMesh, coolerX, floorY + 1.68, posZ, 0.85, 0.42, 0.96, PALETTE.lit, 0, true, MAT_EMISSIVE);

    const umbX = posX + shackW / 2 + 1.6;
    const umbZ = posZ - 0.8;
    addBox(baseMesh, umbX, floorY + 0.35, umbZ, 0.14, 2.7, 0.14, PALETTE.white, 0, false, MAT_SURFACE);
    addBox(baseMesh, umbX, floorY + 2.95, umbZ, 2.8, 0.22, 2.8, PALETTE.colaRed, 0, true, MAT_SURFACE);
    addBox(baseMesh, umbX, floorY + 3.17, umbZ, 1.5, 0.16, 1.5, PALETTE.white, 0, false, MAT_SURFACE);

    colliders.push({
      posX: posX - shackW / 2 - 1.6,
      posZ: posZ - shackD / 2 - 0.4,
      width: shackW + 2.2,
      depth: shackD + 0.8,
      height: wallH + 2.2,
      topY: deckTopY + wallH + 1.13,
      blocksCamera: true,
    });
  }

  // The downtown landmark stands in one corner lot of this city block, in place of the ordinary building there.
  // The block is the downtown block east of the park block at column 2, row 3, and the west lot faces that park
  // across the road, as the real tower faces its plaza.
  const SALVO_COL = 3;
  const SALVO_ROW = 3;
  const SALVO_OFFSET_X = -11.5;
  const SALVO_OFFSET_Z = -11.5;
  // The giant concrete hand rises from the south beach, this far east and this far out from the seawall.
  const BEACH_HAND_X = BLOCK_STEP * 2.5;
  const BEACH_HAND_OUT = 10;

  // A landmark's window lights follow a fixed pattern so the landmark leaves the city's random sequence untouched.
  function isLandmarkWindowLit(index) {
    return (Math.imul(index + 1, 2654435761 | 0) >>> 0) % 100 < 24;
  }

  function addLandmarkCollider(centerX, centerZ, width, depth, topY) {
    colliders.push({
      posX: centerX - width / 2,
      posZ: centerZ - depth / 2,
      width,
      depth,
      height: topY,
      topY,
      blocksCamera: true,
    });
  }

  // A regular octagon prism, width across its flat faces: a middle slab plus a tapered wedge on its north and south sides.
  function addOctagon(mesh, posX, posY, posZ, width, height, color, materialId) {
    const sideLen = width * (Math.SQRT2 - 1);
    const wedgeDepth = (width - sideLen) / 2;
    const wedgeOffset = sideLen / 2 + wedgeDepth / 2;
    addBox(mesh, posX, posY, posZ, width, height, sideLen, color, 0, false, materialId);
    emitTaperBox(mesh, posX, posY, posZ + wedgeOffset, width, sideLen, height, height, wedgeDepth, color, 0, false, materialId);
    emitTaperBox(mesh, posX, posY, posZ - wedgeOffset, width, sideLen, height, height, wedgeDepth, color, Math.PI, false, materialId);
  }

  // Window columns are centered on each face and kept at least edgeMargin from its corners.
  function addFacadeWindows(mesh, centerX, centerZ, width, depth, yFrom, yTo, rowStep, colStep, winW, winH, edgeMargin, windowIndex) {
    let index = windowIndex;
    const colsU = Math.max(1, Math.floor((width - 2 * edgeMargin) / colStep + 1e-6) + 1);
    const colsV = Math.max(1, Math.floor((depth - 2 * edgeMargin) / colStep + 1e-6) + 1);
    for (let winY = yFrom; winY + winH <= yTo; winY += rowStep) {
      for (let colIdx = 0; colIdx < colsU; colIdx++) {
        const winU = (colIdx - (colsU - 1) / 2) * colStep;
        for (const sideSign of [-1, 1]) {
          const isLit = isLandmarkWindowLit(index++);
          addWindowZ(mesh, centerX + winU, winY, centerZ + sideSign * (depth / 2 + 0.06), winW, winH, sideSign,
            isLit ? PALETTE.lit : PALETTE.glass, isLit ? MAT_WINDOW_LIT : MAT_WINDOW_DARK);
        }
      }
      for (let colIdx = 0; colIdx < colsV; colIdx++) {
        const winV = (colIdx - (colsV - 1) / 2) * colStep;
        for (const sideSign of [-1, 1]) {
          const isLit = isLandmarkWindowLit(index++);
          addWindowX(mesh, centerX + sideSign * (width / 2 + 0.06), winY, centerZ + winV, winW, winH, sideSign,
            isLit ? PALETTE.lit : PALETTE.glass, isLit ? MAT_WINDOW_LIT : MAT_WINDOW_DARK);
        }
      }
    }
    return index;
  }

  // A cream stone palace tower in the style of early 20th-century Rio de la Plata eclectic architecture:
  // an arcaded podium, a broad body with corner bay turrets, a set-back upper body, and an octagonal tower
  // under a stepped dome and a lit lantern, far taller than the rest of downtown.
  function buildPalacioSalvo(baseMesh, decalMesh, posX, posZ) {
    const stone = PALETTE.salvoStone;
    const trim = PALETTE.salvoTrim;
    const dome = PALETTE.salvoDome;
    const groundY = 0.18;
    let windowIndex = 0;

    // Podium with a ground-floor arcade.
    const podiumW = 21;
    const podiumTopY = groundY + 10;
    addPlane(decalMesh, posX + 1.7, posZ + 1.8, podiumW + 2.3, podiumW + 2.3, shade(PALETTE.sidewalk, 0.77), 0.205, 0, MAT_SURFACE);
    addBox(baseMesh, posX, groundY, posZ, podiumW, podiumTopY - groundY, podiumW, stone, 0, false, MAT_SURFACE);
    addBox(baseMesh, posX, podiumTopY, posZ, podiumW + 0.7, 0.45, podiumW + 0.7, trim, 0, true, MAT_SURFACE);
    addBox(baseMesh, posX, groundY + 4.2, posZ, podiumW + 0.3, 0.35, podiumW + 0.3, trim, 0, true, MAT_SURFACE);
    windowIndex = addFacadeWindows(decalMesh, posX, posZ, podiumW, podiumW, groundY + 0.4, groundY + 3.9, 4, 3.2, 2.2, 3.3, 2.0, windowIndex);
    windowIndex = addFacadeWindows(decalMesh, posX, posZ, podiumW, podiumW, groundY + 5.2, podiumTopY - 0.6, 2.4, 2.4, 1.3, 1.4, 1.6, windowIndex);

    // Main body with four corner bay turrets that rise past its cornice.
    const bodyW = 17;
    const bodyBaseY = podiumTopY + 0.45;
    const bodyTopY = bodyBaseY + 24;
    addBox(baseMesh, posX, bodyBaseY, posZ, bodyW, bodyTopY - bodyBaseY, bodyW, stone, 0, false, MAT_SURFACE);
    addBox(baseMesh, posX, bodyTopY, posZ, bodyW + 0.6, 0.4, bodyW + 0.6, trim, 0, true, MAT_SURFACE);
    for (let bandY = bodyBaseY + 7.2; bandY < bodyTopY - 2; bandY += 7.2) {
      addBox(baseMesh, posX, bandY, posZ, bodyW + 0.2, 0.22, bodyW + 0.2, trim, 0, true, MAT_SURFACE);
    }
    windowIndex = addFacadeWindows(decalMesh, posX, posZ, bodyW, bodyW, bodyBaseY + 0.9, bodyTopY - 0.6, 2.4, 2.25, 1.2, 1.35, 3.6, windowIndex);
    const turretW = 3.2;
    const turretTopY = bodyTopY + 3.2;
    const turretOff = bodyW / 2 - turretW / 2 + 0.45;
    for (const signX of [-1, 1]) {
      for (const signZ of [-1, 1]) {
        const turretX = posX + signX * turretOff;
        const turretZ = posZ + signZ * turretOff;
        addOctagon(baseMesh, turretX, bodyBaseY, turretZ, turretW, turretTopY - bodyBaseY, stone, MAT_SURFACE);
        addOctagon(baseMesh, turretX, turretTopY, turretZ, turretW + 0.4, 0.35, trim, MAT_SURFACE);
        addOctagon(baseMesh, turretX, turretTopY + 0.35, turretZ, turretW * 0.7, 0.9, dome, MAT_SURFACE);
        addOctagon(baseMesh, turretX, turretTopY + 1.25, turretZ, turretW * 0.35, 0.8, dome, MAT_SURFACE);
      }
    }

    // Set-back upper body.
    const upperW = 12;
    const upperBaseY = bodyTopY + 0.4;
    const upperTopY = upperBaseY + 10;
    addBox(baseMesh, posX, upperBaseY, posZ, upperW, upperTopY - upperBaseY, upperW, stone, 0, false, MAT_SURFACE);
    addBox(baseMesh, posX, upperTopY, posZ, upperW + 0.6, 0.4, upperW + 0.6, trim, 0, true, MAT_SURFACE);
    windowIndex = addFacadeWindows(decalMesh, posX, posZ, upperW, upperW, upperBaseY + 0.8, upperTopY - 0.5, 2.4, 2.2, 1.1, 1.35, 1.7, windowIndex);

    // Octagonal tower, stepped dome, and lit lantern with a spire.
    const towerW = 8;
    const towerBaseY = upperTopY + 0.4;
    const towerTopY = towerBaseY + 9;
    addOctagon(baseMesh, posX, towerBaseY, posZ, towerW, towerTopY - towerBaseY, stone, MAT_SURFACE);
    windowIndex = addFacadeWindows(decalMesh, posX, posZ, towerW, towerW, towerBaseY + 1.0, towerTopY - 0.8, 2.6, 1.0, 0.8, 1.6, 4.0, windowIndex);
    addOctagon(baseMesh, posX, towerTopY, posZ, towerW + 0.7, 0.5, trim, MAT_SURFACE);
    const belvedereW = 6;
    const belvedereTopY = towerTopY + 0.5 + 4;
    addOctagon(baseMesh, posX, towerTopY + 0.5, posZ, belvedereW, belvedereTopY - towerTopY - 0.5, stone, MAT_SURFACE);
    addFacadeWindows(decalMesh, posX, posZ, belvedereW, belvedereW, towerTopY + 1.4, belvedereTopY - 0.6, 3, 1.0, 0.7, 2.0, 3.0, windowIndex);
    let domeY = belvedereTopY;
    for (const [stepW, stepH] of [[6.6, 0.45], [5.4, 1.3], [4.3, 1.2], [3.1, 1.0], [2.0, 0.8]]) {
      addOctagon(baseMesh, posX, domeY, posZ, stepW, stepH, stepW > 6 ? trim : dome, MAT_SURFACE);
      domeY += stepH;
    }
    addOctagon(baseMesh, posX, domeY, posZ, 1.3, 1.8, PALETTE.beacon, MAT_EMISSIVE);
    addOctagon(baseMesh, posX, domeY + 1.8, posZ, 1.6, 0.3, trim, MAT_SURFACE);
    const spireY = domeY + 2.1;
    addBox(baseMesh, posX, spireY, posZ, 0.32, 4.5, 0.32, dome, 0, false, MAT_SURFACE);

    addLandmarkCollider(posX, posZ, podiumW, podiumW, podiumTopY + 0.45);
    addLandmarkCollider(posX, posZ, bodyW + 0.9, bodyW + 0.9, turretTopY + 2.05);
    addLandmarkCollider(posX, posZ, upperW, upperW, upperTopY + 0.4);
    addLandmarkCollider(posX, posZ, towerW, towerW, spireY + 4.5);
  }

  // A giant concrete hand whose five fingertips rise out of the beach sand, as if a swimmer were buried beneath it.
  function buildBeachHand(baseMesh) {
    const concrete = PALETTE.handConcrete;
    const nail = shade(concrete, 1.08);
    // [along the beach, out toward the sea, height above the sand, width]
    const fingers = [
      [-4.2, 2.0, 3.2, 1.35],
      [-2.1, -0.4, 5.2, 1.15],
      [0.0, -1.0, 6.0, 1.2],
      [2.1, -0.5, 5.4, 1.12],
      [3.9, 1.1, 3.9, 0.95],
    ];
    const handZ = -WORLD_PAD - BEACH_HAND_OUT;
    for (const [alongU, outV, fingerH, fingerW] of fingers) {
      const outDist = BEACH_HAND_OUT + outV;
      const baseX = BEACH_HAND_X + alongU;
      const baseZ = handZ - outV;
      const sandY = sandHeightAt(outDist);
      // Each finger leans out from the hand's center a little more at every joint.
      const leanLen = Math.hypot(alongU, outV) || 1;
      const dirX = alongU / leanLen;
      const dirZ = -outV / leanLen;
      const lean = 0.16;
      const totalH = fingerH + 0.5;
      let segY = sandY - 0.5;
      let segX = baseX;
      let segZ = baseZ;
      let segW = fingerW;
      [0.4, 0.32, 0.22].forEach((share, segIdx) => {
        const segH = totalH * share;
        segX = baseX + dirX * lean * segIdx;
        segZ = baseZ + dirZ * lean * segIdx;
        segW = fingerW * (1 - segIdx * 0.06);
        addOctagon(baseMesh, segX, segY, segZ, segW, segH, concrete, MAT_SURFACE);
        // A slightly wider knuckle ring marks each joint.
        if (segIdx > 0) addOctagon(baseMesh, segX, segY - 0.14, segZ, segW * 1.07, 0.28, concrete, MAT_SURFACE);
        segY += segH;
      });
      // A rounded fingertip, and a nail on the side facing away from the palm.
      addOctagon(baseMesh, segX, segY, segZ, segW * 0.82, 0.22, concrete, MAT_SURFACE);
      addOctagon(baseMesh, segX, segY + 0.22, segZ, segW * 0.5, 0.12, concrete, MAT_SURFACE);
      const nailOff = segW / 2 + 0.03;
      addBox(baseMesh, segX + dirX * nailOff, segY - 0.75, segZ + dirZ * nailOff, segW * 0.5, 0.7, 0.08, nail, Math.atan2(dirX, dirZ), false, MAT_SURFACE);
      segY += 0.34;
      colliders.push({
        posX: baseX - fingerW / 2 - 0.25,
        posZ: baseZ - fingerW / 2 - 0.25,
        width: fingerW + 0.5,
        depth: fingerW + 0.5,
        height: 0,
        topY: segY,
        blocksCamera: false,
      });
    }
  }

  function buildClouds(nextRand) {
    clouds.length = 0;
    for (let cloudIdx = 0; cloudIdx < 38; cloudIdx++) {
      const puffs = [];
      const puffCount = 2 + Math.floor(nextRand() * 3);
      for (let puffIdx = 0; puffIdx < puffCount; puffIdx++) {
        const dx = (puffIdx - (puffCount - 1) / 2) * (12 + nextRand() * 8);
        const randDy = (nextRand() - 0.5) * 3.5;
        puffs.push({
          dx,
          // Monotonic puff vertical step plus distinct cloud altitude bands prevent coplanar puff Z-fighting.
          dy: randDy * 0.2 + puffIdx * 0.85,
          dz: (nextRand() - 0.5) * 12,
          width: 18 + nextRand() * 20,
          height: 4.5 + nextRand() * 4.5,
          depth: 14 + nextRand() * 16,
        });
      }
      const posX = nextRand() * 1200 - 340;
      const rawY = 86 + nextRand() * 42;
      const posZ = nextRand() * 1200 - 340;
      const speed = 2.2 + nextRand() * 3.4;
      clouds.push({
        posX,
        posY: 84 + cloudIdx * 1.35 + (rawY - 86) * 0.02,
        posZ,
        speed,
        puffs,
      });
    }
  }

  const SEA_FLOOR_MIN_RING_WIDTH = 20;

  function buildIslandMeshes() {
    seedRandom(WORLD_SEED);
    colliders.length = 0;
    lampSpots.length = 0;
    const baseMesh = createMeshBuilder(65536);
    const decalMesh = createMeshBuilder(131072);
    const topDecalMesh = createMeshBuilder(16384);

    const halfX = WORLD_END_X / 2;
    const halfZ = WORLD_END_Z / 2;
    const spanX = WORLD_END_X + 2 * WORLD_PAD;
    const spanZ = WORLD_END_Z + 2 * WORLD_PAD;

    // Non-overlapping deep ocean framing the shallow reef at the exact WATER_Y level.
    const shallowHalfW = spanX * 0.5 + SHALLOW_OCEAN_MARGIN;
    const shallowHalfD = spanZ * 0.5 + SHALLOW_OCEAN_MARGIN;
    const sMinX = halfX - shallowHalfW;
    const sMaxX = halfX + shallowHalfW;
    const sMinZ = halfZ - shallowHalfD;
    const sMaxZ = halfZ + shallowHalfD;
    const dMinX = halfX - DEEP_OCEAN_HALF_SPAN;
    const dMaxX = halfX + DEEP_OCEAN_HALF_SPAN;
    const dMinZ = halfZ - DEEP_OCEAN_HALF_SPAN;
    const dMaxZ = halfZ + DEEP_OCEAN_HALF_SPAN;

    addPlane(baseMesh, halfX, (dMinZ + sMinZ) * 0.5, dMaxX - dMinX, sMinZ - dMinZ, PALETTE.oceanDeep, WATER_Y, 0, MAT_WATER);
    addPlane(baseMesh, halfX, (sMaxZ + dMaxZ) * 0.5, dMaxX - dMinX, dMaxZ - sMaxZ, PALETTE.oceanDeep, WATER_Y, 0, MAT_WATER);
    addPlane(baseMesh, (dMinX + sMinX) * 0.5, halfZ, sMinX - dMinX, sMaxZ - sMinZ, PALETTE.oceanDeep, WATER_Y, 0, MAT_WATER);
    addPlane(baseMesh, (sMaxX + dMaxX) * 0.5, halfZ, dMaxX - sMaxX, sMaxZ - sMinZ, PALETTE.oceanDeep, WATER_Y, 0, MAT_WATER);
    addPlane(baseMesh, halfX, halfZ, spanX + SHALLOW_OCEAN_MARGIN * 2, spanZ + SHALLOW_OCEAN_MARGIN * 2, PALETTE.oceanShallow, WATER_Y, 0, MAT_WATER);

    const lowX = -WORLD_PAD;
    const lowZ = -WORLD_PAD;
    const highX = WORLD_END_X + WORLD_PAD;
    const highZ = WORLD_END_Z + WORLD_PAD;
    // End rendered beach sand right at the waterline (under shore foam) so no submerged sand fights opaque water.
    const sandRenderEndOut = WATER_LINE_OUT + 0.25;
    const sandBase = sandHeightAt(sandRenderEndOut) - 0.35;
    {
      const yFrom = sandHeightAt(COAST_WALL_OUT) - sandBase;
      const yTo = sandHeightAt(sandRenderEndOut) - sandBase;
      const slopeDepth = sandRenderEndOut - COAST_WALL_OUT;
      const middle = (COAST_WALL_OUT + sandRenderEndOut) / 2;
      const lengthX = spanX + 2 * COAST_WALL_OUT;
      const lengthZ = spanZ + 2 * COAST_WALL_OUT;
      for (const [wedgeX, wedgeZ, wedgeLen, wedgeAngle] of [
        [halfX, lowZ - middle, lengthX, Math.PI],
        [halfX, highZ + middle, lengthX, 0],
        [lowX - middle, halfZ, lengthZ, -Math.PI / 2],
        [highX + middle, halfZ, lengthZ, Math.PI / 2],
      ]) {
        emitTaperBox(baseMesh, wedgeX, sandBase, wedgeZ, wedgeLen, wedgeLen, yFrom, yTo, slopeDepth, PALETTE.sand, wedgeAngle, false, MAT_SURFACE);
      }
    }

    const upTri = (ax, ay, az, bx, by, bz, cx, cy, cz, color) => {
      const facesUp = (bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0;
      if (facesUp) pushTri(baseMesh, ax, ay, az, bx, by, bz, cx, cy, cz, color[0], color[1], color[2], MAT_SURFACE);
      else pushTri(baseMesh, ax, ay, az, cx, cy, cz, bx, by, bz, color[0], color[1], color[2], MAT_SURFACE);
    };
    const fanSteps = 8;
    const fanSand = PALETTE.sand.map(channel => Math.min(1, channel * FACE_SHADE[0]));
    const fanRadius = sandRenderEndOut - COAST_WALL_OUT;
    const yWall = sandHeightAt(COAST_WALL_OUT);
    const ySea = sandHeightAt(COAST_WALL_OUT + fanRadius);
    for (const [cornerX, cornerZ, startAngle] of [
      [lowX - COAST_WALL_OUT, lowZ - COAST_WALL_OUT, Math.PI],
      [highX + COAST_WALL_OUT, lowZ - COAST_WALL_OUT, -Math.PI / 2],
      [highX + COAST_WALL_OUT, highZ + COAST_WALL_OUT, 0],
      [lowX - COAST_WALL_OUT, highZ + COAST_WALL_OUT, Math.PI / 2],
    ]) {
      for (let step = 0; step < fanSteps; step++) {
        const angle0 = startAngle + (step / fanSteps) * Math.PI / 2;
        const angle1 = startAngle + ((step + 1) / fanSteps) * Math.PI / 2;
        upTri(
          cornerX, yWall, cornerZ,
          cornerX + fanRadius * Math.cos(angle0), ySea, cornerZ + fanRadius * Math.sin(angle0),
          cornerX + fanRadius * Math.cos(angle1), ySea, cornerZ + fanRadius * Math.sin(angle1),
          fanSand,
        );
      }
    }

    // The sea floor continues the beach slope under the water out to the ocean limit, so a person walking under the water has a floor to see.
    // Rings grow wider with distance; each ring is four sides and four corner fans, so no triangle spans the whole ocean.
    {
      let ringInner = sandRenderEndOut;
      while (ringInner < OCEAN_LIMIT_OUT) {
        const ringOuter = Math.min(OCEAN_LIMIT_OUT, ringInner + Math.max(SEA_FLOOR_MIN_RING_WIDTH, ringInner * 0.25));
        const innerY = sandHeightAt(ringInner);
        const outerY = sandHeightAt(ringOuter);
        const sides = [
          [lowX, lowZ, highX, lowZ, 0, -1],
          [highX, highZ, lowX, highZ, 0, 1],
          [lowX, highZ, lowX, lowZ, -1, 0],
          [highX, lowZ, highX, highZ, 1, 0],
        ];
        for (const [startX, startZ, endX, endZ, normX, normZ] of sides) {
          const in0X = startX + normX * ringInner, in0Z = startZ + normZ * ringInner;
          const in1X = endX + normX * ringInner, in1Z = endZ + normZ * ringInner;
          const out0X = startX + normX * ringOuter, out0Z = startZ + normZ * ringOuter;
          const out1X = endX + normX * ringOuter, out1Z = endZ + normZ * ringOuter;
          upTri(in0X, innerY, in0Z, in1X, innerY, in1Z, out1X, outerY, out1Z, PALETTE.sand);
          upTri(in0X, innerY, in0Z, out1X, outerY, out1Z, out0X, outerY, out0Z, PALETTE.sand);
        }
        for (const [cornerX, cornerZ, startAngle] of [
          [lowX, lowZ, Math.PI],
          [highX, lowZ, -Math.PI / 2],
          [highX, highZ, 0],
          [lowX, highZ, Math.PI / 2],
        ]) {
          for (let step = 0; step < fanSteps; step++) {
            const angle0 = startAngle + (step / fanSteps) * Math.PI / 2;
            const angle1 = startAngle + ((step + 1) / fanSteps) * Math.PI / 2;
            const cos0 = Math.cos(angle0), sin0 = Math.sin(angle0);
            const cos1 = Math.cos(angle1), sin1 = Math.sin(angle1);
            upTri(cornerX + ringInner * cos0, innerY, cornerZ + ringInner * sin0, cornerX + ringInner * cos1, innerY, cornerZ + ringInner * sin1, cornerX + ringOuter * cos1, outerY, cornerZ + ringOuter * sin1, fanSand);
            upTri(cornerX + ringInner * cos0, innerY, cornerZ + ringInner * sin0, cornerX + ringOuter * cos1, outerY, cornerZ + ringOuter * sin1, cornerX + ringOuter * cos0, outerY, cornerZ + ringOuter * sin0, fanSand);
          }
        }
        ringInner = ringOuter;
      }
    }

    const wallBox = (x0, z0, x1, z1, posY, height) =>
      addBox(baseMesh, (x0 + x1) / 2, posY, (z0 + z1) / 2, x1 - x0, height, z1 - z0, PALETTE.seawall, 0, false, MAT_SURFACE);
    const wallOut = COAST_WALL_OUT;
    for (const [posY, height] of [[sandBase, -0.12 - sandBase], [-0.12, 0.84]]) {
      wallBox(lowX - wallOut, lowZ - wallOut, highX + wallOut, lowZ, posY, height);
      wallBox(lowX - wallOut, highZ, highX + wallOut, highZ + wallOut, posY, height);
      wallBox(lowX - wallOut, lowZ, lowX, highZ, posY, height);
      wallBox(highX, lowZ, highX + wallOut, highZ, posY, height);
    }

    // Subdivide island asphalt into a 10x5 grid so float32 barycentric depth interpolation
    // matches local road decals instead of spanning one 786-meter by 406-meter triangle pair.
    const tileW = spanX / GRID_COLS;
    const tileD = spanZ / GRID_ROWS;
    for (let rowIdx = 0; rowIdx < GRID_ROWS; rowIdx++) {
      for (let colIdx = 0; colIdx < GRID_COLS; colIdx++) {
        addPlane(
          baseMesh,
          lowX + (colIdx + 0.5) * tileW,
          lowZ + (rowIdx + 0.5) * tileD,
          tileW,
          tileD,
          PALETTE.asphalt,
          0,
          0,
          MAT_SURFACE,
        );
      }
    }

    for (let treeIdx = 0; treeIdx < 36; treeIdx++) {
      const side = treeIdx % 4;
      const alongSpan = side < 2 ? spanZ : spanX;
      const along = rand() * (alongSpan + 16) - WORLD_PAD - 8;
      const outDist = 4 + rand() * 9;
      const treeX = side === 0 ? -WORLD_PAD - outDist : side === 1 ? WORLD_END_X + WORLD_PAD + outDist : along;
      const treeZ = side === 2 ? -WORLD_PAD - outDist : side === 3 ? WORLD_END_Z + WORLD_PAD + outDist : along;
      addTree(baseMesh, treeX, sandHeightAt(outDist), treeZ, 0.9 + rand() * 0.45);
    }

    for (const [isletX, isletZ, isletW, isletD] of ISLETS) {
      addPlane(decalMesh, isletX, isletZ, isletW + 28, isletD + 28, PALETTE.oceanShallow, WATER_Y, 0, MAT_WATER);
      addBox(baseMesh, isletX, WATER_Y - 0.2, isletZ, isletW, 1.35, isletD, PALETTE.sand, 0, false, MAT_SURFACE);
      addBox(baseMesh, isletX, WATER_Y + 1.0, isletZ, isletW * 0.62, 1.1, isletD * 0.62, PALETTE.grass, 0, false, MAT_SURFACE);
      for (let treeIdx = 0; treeIdx < 4; treeIdx++) {
        addTree(baseMesh, isletX + (rand() - 0.5) * isletW * 0.45, WATER_Y + 2.05, isletZ + (rand() - 0.5) * isletD * 0.45, 1.1);
      }
    }

    for (let colIdx = 0; colIdx <= GRID_COLS; colIdx++) {
      if (colIdx > TRACK_COL_START && colIdx < GRID_COLS) continue;
      for (let rowIdx = 0; rowIdx < GRID_ROWS; rowIdx++) {
        const road = colIdx * BLOCK_STEP;
        const seg = rowIdx * BLOCK_STEP;
        for (let dashOff = 15; dashOff < 66; dashOff += 8) {
          addPlane(decalMesh, road, seg + dashOff, 0.17, 3.8, PALETTE.yellow, 0.035, 0, MAT_SURFACE);
        }
        for (let stripeOff = -5; stripeOff <= 5; stripeOff += 2) {
          for (const crossZ of [seg + 8.8, seg + BLOCK_STEP - 8.8]) {
            addPlane(decalMesh, road + stripeOff, crossZ, 0.87, 2.5, PALETTE.sidewalk, 0.045, 0, MAT_SURFACE);
          }
        }
      }
    }

    for (let rowIdx = 0; rowIdx <= GRID_ROWS; rowIdx++) {
      for (let colIdx = 0; colIdx < GRID_COLS; colIdx++) {
        if (rowIdx > 0 && rowIdx < GRID_ROWS && colIdx >= TRACK_COL_START) continue;
        const road = rowIdx * BLOCK_STEP;
        const seg = colIdx * BLOCK_STEP;
        for (let dashOff = 15; dashOff < 66; dashOff += 8) {
          addPlane(decalMesh, seg + dashOff, road, 3.8, 0.17, PALETTE.yellow, 0.035, 0, MAT_SURFACE);
        }
        for (let stripeOff = -5; stripeOff <= 5; stripeOff += 2) {
          for (const crossX of [seg + 8.8, seg + BLOCK_STEP - 8.8]) {
            addPlane(decalMesh, crossX, road + stripeOff, 2.5, 0.87, PALETTE.sidewalk, 0.045, 0, MAT_SURFACE);
          }
        }
      }
    }

    const blockWidth = BLOCK_STEP - 2 * WORLD_PAD;
    const narrowAlleyHalfWidth = 3 * FOOT_TO_M;
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        if (col >= TRACK_COL_START) continue;
        const centerX = col * BLOCK_STEP + BLOCK_STEP / 2;
        const centerZ = row * BLOCK_STEP + BLOCK_STEP / 2;
        const isPark = (col * 3 + row * 2) % 8 === 4;

        addBox(baseMesh, centerX, 0, centerZ, blockWidth, 0.18, blockWidth, PALETTE.sidewalk, 0, false, MAT_SURFACE);

        if (isPark) {
          addPlane(decalMesh, centerX, centerZ, 43, 43, PALETTE.grass, 0.21, 0, MAT_SURFACE);
          addPlane(topDecalMesh, centerX, centerZ, 2.4, 45, PALETTE.sidewalk, 0.235, 0, MAT_SURFACE);
          addPlane(topDecalMesh, centerX, centerZ, 45, 2.4, PALETTE.sidewalk, 0.235, 0, MAT_SURFACE);
          for (let treeIdx = 0; treeIdx < 12; treeIdx++) {
            const treeX = centerX + (rand() - 0.5) * 41;
            const treeZ = centerZ + (rand() - 0.5) * 41;
            if (Math.abs(treeX - centerX) < 2 || Math.abs(treeZ - centerZ) < 2) continue;
            addTree(baseMesh, treeX, 0.18, treeZ, 1);
          }
        } else {
          const isDowntown = Math.abs(col - (GRID_COLS - 1) / 2) < 1.6 && Math.abs(row - (GRID_ROWS - 1) / 2) < 1.6;
          const narrowAlley = (col + 3 * row) % 4 === 0;
          for (const offsetX of [-11.5, 11.5]) {
            for (const offsetZ of [-11.5, 11.5]) {
              const isSalvoLot = col === SALVO_COL && row === SALVO_ROW && offsetX === SALVO_OFFSET_X && offsetZ === SALVO_OFFSET_Z;
              if (rand() < 0.12) {
                if (isSalvoLot) buildPalacioSalvo(baseMesh, decalMesh, centerX + offsetX, centerZ + offsetZ);
                continue;
              }
              const bldgW = 14 + rand() * 6;
              const bldgX = centerX + (narrowAlley ? Math.sign(offsetX) * (bldgW / 2 + narrowAlleyHalfWidth) : offsetX);
              const bldgD = 14 + rand() * 6;
              const bldgZ = centerZ + (narrowAlley ? Math.sign(offsetZ) * (bldgD / 2 + narrowAlleyHalfWidth) : offsetZ);
              const bldgH = 5 + rand() * 10 + (isDowntown ? rand() * 18 : rand() * 5);
              const wallColor = pick(PALETTE.buildings);

              if (isSalvoLot) {
                // Draw the random numbers the replaced building's windows would have used, so every later building, tree, and car stays where it was.
                for (let winY = 1.45; winY < bldgH - 1; winY += 2.35) {
                  for (let winU = -bldgW / 2 + 1.7; winU < bldgW / 2 - 1; winU += 2.7) { rand(); rand(); }
                  for (let winV = -bldgD / 2 + 1.7; winV < bldgD / 2 - 1; winV += 2.7) { rand(); rand(); }
                }
                buildPalacioSalvo(baseMesh, decalMesh, centerX + offsetX, centerZ + offsetZ);
                continue;
              }

              colliders.push({
                posX: bldgX - bldgW / 2,
                posZ: bldgZ - bldgD / 2,
                width: bldgW,
                depth: bldgD,
                height: bldgH,
                topY: bldgH + 0.49,
                blocksCamera: true,
              });
              addPlane(decalMesh, bldgX + 1.7, bldgZ + 1.8, bldgW + 2.3, bldgD + 2.3, shade(PALETTE.sidewalk, 0.77), 0.205, 0, MAT_SURFACE);
              addBox(baseMesh, bldgX, 0.18, bldgZ, bldgW, bldgH + 0.03, bldgD, wallColor, 0, false, MAT_SURFACE);
              addBox(baseMesh, bldgX, bldgH + 0.21, bldgZ, bldgW + 0.35, 0.28, bldgD + 0.35, shade(wallColor, 1.14), 0, true, MAT_SURFACE);
              addBox(baseMesh, bldgX + bldgW * 0.2, bldgH + 0.49, bldgZ - bldgD * 0.16, 2.7, 1.05, 2.9, shade(wallColor, 0.78), 0, false, MAT_SURFACE);

              for (let winY = 1.45; winY < bldgH - 1; winY += 2.35) {
                for (let winU = -bldgW / 2 + 1.7; winU < bldgW / 2 - 1; winU += 2.7) {
                  for (const sideSign of [-1, 1]) {
                    const isLit = rand() < 0.24;
                    addWindowZ(
                      decalMesh,
                      bldgX + winU, winY, bldgZ + sideSign * (bldgD / 2 + 0.06),
                      1.4, 1.03, sideSign,
                      isLit ? PALETTE.lit : PALETTE.glass,
                      isLit ? MAT_WINDOW_LIT : MAT_WINDOW_DARK,
                    );
                  }
                }
                for (let winV = -bldgD / 2 + 1.7; winV < bldgD / 2 - 1; winV += 2.7) {
                  for (const sideSign of [-1, 1]) {
                    const isLit = rand() < 0.24;
                    addWindowX(
                      decalMesh,
                      bldgX + sideSign * (bldgW / 2 + 0.06), winY, bldgZ + winV,
                      1.4, 1.03, sideSign,
                      isLit ? PALETTE.lit : PALETTE.glass,
                      isLit ? MAT_WINDOW_LIT : MAT_WINDOW_DARK,
                    );
                  }
                }
              }
            }
          }
        }

        for (const [signX, signZ] of [[-1, -1], [1, 1]]) {
          lampSpots.push({ posX: centerX + signX * 23, posZ: centerZ + signZ * 23, sideSign: signX });
        }
      }
    }

    buildPracticeTrack(decalMesh, topDecalMesh);
    buildColaShack(baseMesh);
    buildBeachHand(baseMesh);
    buildClouds(rand);
    buildColliderGrid();
    assertStaticMeshMaterials(baseMesh, 'baseMesh');
    assertStaticMeshMaterials(decalMesh, 'decalMesh');
    assertStaticMeshMaterials(topDecalMesh, 'topDecalMesh');
    return { baseMesh, decalMesh, topDecalMesh };
  }

  // Precomputed shoreline perimeter stations for zero-allocation dynamic shore foam.
  const SHORE_FOAM_SEGMENTS = 28;
  const SHORE_CORNER_SEGMENTS = 8;

  const SHORE_STATIONS = (function buildShoreStations() {
    const stations = [];
    const x0 = -WORLD_PAD;
    const x1 = WORLD_END_X + WORLD_PAD;
    const z0 = -WORLD_PAD;
    const z1 = WORLD_END_Z + WORLD_PAD;
    const rBase = WATER_LINE_OUT;
    let along = 0;

    const addStation = (baseX, baseZ, normX, normZ, stepLen, isCorner) => {
      along += stepLen;
      stations.push({ baseX, baseZ, normX, normZ, along, isCorner });
    };
    const addStraight = (ax, az, bx, bz, normX, normZ) => {
      const segLen = Math.hypot(bx - ax, bz - az) / SHORE_FOAM_SEGMENTS;
      for (let segIdx = 0; segIdx < SHORE_FOAM_SEGMENTS; segIdx++) {
        const frac = segIdx / SHORE_FOAM_SEGMENTS;
        addStation(lerp(ax, bx, frac), lerp(az, bz, frac), normX, normZ, segIdx === 0 ? 0 : segLen, false);
      }
    };
    const addCorner = (cx, cz, startAngle, endAngle) => {
      const arcStep = ((endAngle - startAngle) * rBase) / SHORE_CORNER_SEGMENTS;
      for (let segIdx = 0; segIdx < SHORE_CORNER_SEGMENTS; segIdx++) {
        const ang = lerp(startAngle, endAngle, segIdx / SHORE_CORNER_SEGMENTS);
        addStation(cx, cz, Math.cos(ang), Math.sin(ang), arcStep, true);
      }
    };

    addStraight(x0, z0, x1, z0, 0, -1);
    addCorner(x1, z0, -Math.PI / 2, 0);
    addStraight(x1, z0, x1, z1, 1, 0);
    addCorner(x1, z1, 0, Math.PI / 2);
    addStraight(x1, z1, x0, z1, 0, 1);
    addCorner(x0, z1, Math.PI / 2, Math.PI);
    addStraight(x0, z1, x0, z0, -1, 0);
    addCorner(x0, z0, Math.PI, 1.5 * Math.PI);
    return stations;
  }());

  // Instanced 3D model templates: 10 floats per vertex (posX, posY, posZ, red, green, blue, faceShade, slot, swing, materialId).
  const TEMPLATE_FLOATS = 10;
  const SLOT_BODY = 1;
  const SLOT_SIREN_RED = 2;
  const SLOT_SKIN = 2;
  const SLOT_SIREN_BLUE = 3;

  const CAR_SHADOW = shade(PALETTE.asphalt, 0.62);
  const PED_SHADOW = shade(PALETTE.asphalt, 0.76);
  const NO_RGB = [0, 0, 0];

  function pushTemplateVertex(floats, lx, ly, lz, color, faceShade, swing, materialId) {
    assertMaterialId(materialId, 'pushTemplateVertex');
    const slot = Array.isArray(color) ? 0 : color;
    const rgb = slot === 0 ? color : NO_RGB;
    floats.push(lx, ly, lz, rgb[0], rgb[1], rgb[2], faceShade, slot, swing, materialId);
  }

  function tplTaperBox(floats, lx, ly, lz, wBack, wFront, hBack, hFront, depth, color, yawAngle, swing, materialId) {
    setTaperBoxCorners(lx, ly, lz, wBack, wFront, hBack, hFront, depth, yawAngle);
    for (let faceIdx = 0; faceIdx < 6; faceIdx++) {
      const [c0, c1, c2, c3] = BOX_FACES[faceIdx];
      for (const corner of [c0, c1, c2, c0, c2, c3]) {
        pushTemplateVertex(floats, boxX[corner], boxY[corner], boxZ[corner], color, FACE_SHADE[faceIdx], swing, materialId);
      }
    }
  }

  function tplBox(floats, lx, ly, lz, width, height, depth, color, yawAngle, swing, materialId) {
    tplTaperBox(floats, lx, ly, lz, width, width, height, height, depth, color, yawAngle, swing, materialId);
  }

  function tplPlane(floats, width, depth, ly, color, materialId) {
    const halfW = width * 0.5;
    const halfD = depth * 0.5;
    const corners = [[-halfW, -halfD], [-halfW, halfD], [halfW, halfD], [halfW, -halfD]];
    for (const cornerIdx of [0, 1, 2, 0, 2, 3]) {
      pushTemplateVertex(floats, corners[cornerIdx][0], ly, corners[cornerIdx][1], color, 1, 0, materialId);
    }
  }

  // Each car shadow is its own template, so that the renderer can leave it out while the car is in the air.
  function makeCarShadowBuilder(width, depth) {
    return function buildCarShadow(floats) {
      tplPlane(floats, width, depth, 0.07, CAR_SHADOW, MAT_SURFACE);
    };
  }

  function buildSedan(floats) {
    const part = (lx, ly, lz, width, height, depth, color, matId) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, 0, matId);
    part(0, 0.43,  0,    2.08, 0.69, 4.48, SLOT_BODY, MAT_SURFACE);
    part(0, 1.11, -0.40, 1.74, 0.55, 2.02, PALETTE.glass, MAT_SURFACE);
    part(0, 1.64, -0.50, 1.65, 0.09, 1.32, SLOT_BODY, MAT_SURFACE);
    part(0, 0.41, -2.26, 2.03, 0.23, 0.14, PALETTE.dark, MAT_SURFACE);
    part(0, 0.41,  2.26, 2.03, 0.23, 0.14, PALETTE.dark, MAT_SURFACE);
    part(0, 0.66,  2.28, 0.86, 0.28, 0.10, PALETTE.dark, MAT_SURFACE);
    part(0, 0.72, -2.28, 0.44, 0.18, 0.09, PALETTE.white, MAT_SURFACE);
    for (const wheelX of [-0.85, 0.85]) {
      part(wheelX, 0.15, -1.42, 0.59, 0.64, 0.82, PALETTE.dark, MAT_SURFACE);
      part(wheelX, 0.15,  1.35, 0.59, 0.64, 0.82, PALETTE.dark, MAT_SURFACE);
    }
    for (const lampX of [-0.74, 0.74]) {
      part(lampX, 0.73,  2.29, 0.44, 0.22, 0.10, PALETTE.sunCore, MAT_VEHICLE_LIGHT);
      part(lampX, 0.78, -2.29, 0.54, 0.20, 0.10, PALETTE.sirenRedOn, MAT_VEHICLE_LIGHT);
    }
  }

  function buildPolice(floats) {
    buildSedan(floats);
    const part = (lx, ly, lz, width, height, depth, color, matId) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, 0, matId);
    for (const sideSign of [-1, 1]) {
      part(sideSign * 1.06, 0.56, -0.35, 0.04, 0.44, 1.58, PALETTE.dark, MAT_SURFACE);
      part(sideSign * 1.095, 0.66, -0.35, 0.03, 0.19, 0.28, PALETTE.white, MAT_SURFACE);
    }
    part(0,     1.73, -0.50, 1.35, 0.11, 0.26, PALETTE.dark, MAT_SURFACE);
    part(-0.42, 1.84, -0.50, 0.43, 0.16, 0.24, SLOT_SIREN_RED, MAT_EMISSIVE);
    part( 0.42, 1.84, -0.50, 0.43, 0.16, 0.24, SLOT_SIREN_BLUE, MAT_EMISSIVE);
  }

  function buildSlick(floats) {
    const part = (lx, ly, lz, width, height, depth, color, matId) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, 0, matId);
    const taper = (lx, ly, lz, wb, wf, hb, hf, depth, color) =>
      tplTaperBox(floats, lx, ly, lz, wb, wf, hb, hf, depth, color, 0, 0, MAT_SURFACE);

    taper(0, 0.34,  1.65, 2.04, 1.56, 0.62, 0.26, 1.32, SLOT_BODY);
    taper(0, 0.34,  0.00, 2.12, 2.04, 0.72, 0.62, 2.00, SLOT_BODY);
    taper(0, 0.34, -1.62, 1.98, 2.12, 0.78, 0.72, 1.26, SLOT_BODY);

    taper(0, 0.94,  0.54, 1.62, 1.70, 0.56, 0.04, 0.96, PALETTE.glass);
    taper(0, 0.98, -0.34, 1.54, 1.62, 0.52, 0.54, 0.84, PALETTE.glass);
    taper(0, 1.50, -0.34, 1.48, 1.56, 0.09, 0.09, 0.88, SLOT_BODY);
    taper(0, 1.00, -1.24, 1.56, 1.54, 0.12, 0.50, 0.98, PALETTE.glass);

    part(0, 0.28,  2.30, 1.64, 0.09, 0.24, PALETTE.dark, MAT_SURFACE);
    part(0, 0.32, -2.28, 1.88, 0.24, 0.16, PALETTE.dark, MAT_SURFACE);
    part(0, 0.88, -2.29, 1.84, 0.16, 0.10, PALETTE.sirenRedOn, MAT_VEHICLE_LIGHT);

    part(-0.66, 1.08, -2.02, 0.10, 0.34, 0.22, PALETTE.dark, MAT_SURFACE);
    part( 0.66, 1.08, -2.02, 0.10, 0.34, 0.22, PALETTE.dark, MAT_SURFACE);
    part( 0.00, 1.40, -2.08, 1.98, 0.08, 0.36, PALETTE.dark, MAT_SURFACE);

    for (const wheelX of [-0.88, 0.88]) {
      part(wheelX, 0.15, -1.42, 0.56, 0.66, 0.84, PALETTE.dark, MAT_SURFACE);
      part(wheelX, 0.15,  1.38, 0.54, 0.62, 0.80, PALETTE.dark, MAT_SURFACE);
    }
    for (const lampX of [-0.5, 0.5]) {
      part(lampX, 0.38, 2.34, 0.44, 0.20, 0.10, PALETTE.sunCore, MAT_VEHICLE_LIGHT);
    }
  }

  function buildWreck(floats) {
    const part = (lx, ly, lz, width, height, depth, color) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, 0, MAT_SURFACE);
    part(0, 0.32, -0.56, 2.09, 0.64, 3.32, SLOT_BODY);
    part(0.12, 0.31, 1.25, 1.76, 0.34, 0.94, SLOT_BODY);
    part(0.09, 0.67, 1.31, 1.21, 0.32, 0.66, PALETTE.dark);
    tplTaperBox(floats, -0.36, 0.7, 1.02, 1.23, 0.91, 0.10, 0.64, 1.20, SLOT_BODY, 0.24, 0, MAT_SURFACE);
    part(-0.06, 0.96, -0.46, 1.73, 0.43, 1.93, PALETTE.dark);
    tplBox(floats, -0.10, 1.39, -0.48, 1.65, 0.12, 1.29, SLOT_BODY, -0.13, 0, MAT_SURFACE);
    part(0.48, 0.22, 1.83, 1.06, 0.15, 0.20, PALETTE.dark);
    for (const wheelX of [-0.86, 0.86]) {
      part(wheelX, 0.13, -1.42, 0.58, 0.62, 0.80, PALETTE.dark);
      part(wheelX, 0.12, wheelX < 0 ? 0.97 : 1.36, 0.57, 0.53, 0.78, PALETTE.dark);
    }
  }

  function humanPartFn(floats) {
    return (lx, ly, lz, width, height, depth, color, swing) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, swing, MAT_SURFACE);
  }

  function buildGentHead(part) {
    part( 0,    1.36,  0,     0.35, 0.34, 0.33, SLOT_SKIN, 0);
    part( 0,    1.68, -0.02,  0.38, 0.10, 0.35, PALETTE.dark, 0);
    for (const eyeX of [-0.085, 0.085]) {
      part(eyeX, 1.47, 0.175, 0.10, 0.09, 0.03, PALETTE.white, 0);
      part(eyeX, 1.48, 0.195, 0.05, 0.06, 0.03, PALETTE.dark, 0);
    }
  }

  function buildHumanGent(floats) {
    const part = humanPartFn(floats);
    part(-0.14, 0.13,  0,     0.24, 0.63, 0.26, PALETTE.dark, 1);
    part( 0.14, 0.13,  0,     0.24, 0.63, 0.26, PALETTE.dark, -1);
    part( 0,    0.74,  0,     0.56, 0.62, 0.39, SLOT_BODY, 0);
    part(-0.35, 0.72,  0,     0.14, 0.49, 0.18, SLOT_BODY, -1);
    part( 0.35, 0.72,  0,     0.14, 0.49, 0.18, SLOT_BODY, 1);
    part(-0.35, 0.59,  0,     0.13, 0.13, 0.16, SLOT_SKIN, -1);
    part( 0.35, 0.59,  0,     0.13, 0.13, 0.16, SLOT_SKIN, 1);
    buildGentHead(part);
  }

  // Windsurf rider: board shorts in the shirt color (SLOT_BODY) with bare legs, torso, and arms.
  // The waistband and bare torso stack without overlap so no faces are coplanar.
  function buildHumanGentSwim(floats) {
    const part = humanPartFn(floats);
    part(-0.14, 0.13,  0,     0.22, 0.38, 0.24, SLOT_SKIN, 1);
    part( 0.14, 0.13,  0,     0.22, 0.38, 0.24, SLOT_SKIN, -1);
    part(-0.14, 0.51,  0,     0.25, 0.25, 0.27, SLOT_BODY, 1);
    part( 0.14, 0.51,  0,     0.25, 0.25, 0.27, SLOT_BODY, -1);
    part( 0,    0.70,  0,     0.56, 0.14, 0.39, SLOT_BODY, 0);
    part( 0,    0.84,  0,     0.52, 0.52, 0.36, SLOT_SKIN, 0);
    part(-0.35, 0.59,  0,     0.14, 0.62, 0.18, SLOT_SKIN, -1);
    part( 0.35, 0.59,  0,     0.14, 0.62, 0.18, SLOT_SKIN, 1);
    buildGentHead(part);
  }

  function buildDameHead(part) {
    // Non-overlapping head, hair, and crown cap eliminate coplanar head Z-fighting.
    part( 0,    1.34,  0,     0.34, 0.30, 0.32, SLOT_SKIN, 0);
    part( 0,    1.64, -0.02,  0.38, 0.10, 0.36, PALETTE.dark, 0);
    part( 0,    1.18, -0.19,  0.38, 0.46, 0.06, PALETTE.dark, 0);
    part(-0.195, 1.28, -0.01, 0.05, 0.36, 0.24, PALETTE.dark, 0);
    part( 0.195, 1.28, -0.01, 0.05, 0.36, 0.24, PALETTE.dark, 0);
    for (const eyeX of [-0.08, 0.08]) {
      part(eyeX, 1.45, 0.17, 0.10, 0.09, 0.03, PALETTE.white, 0);
      part(eyeX, 1.46, 0.19, 0.05, 0.06, 0.03, PALETTE.dark, 0);
    }
  }

  function buildHumanDame(floats) {
    const part = humanPartFn(floats);
    part(-0.12, 0.08,  0.02,  0.18, 0.12, 0.24, PALETTE.dark, 1);
    part( 0.12, 0.08,  0.02,  0.18, 0.12, 0.24, PALETTE.dark, -1);
    part(-0.12, 0.20,  0,     0.16, 0.36, 0.18, SLOT_SKIN, 1);
    part( 0.12, 0.20,  0,     0.16, 0.36, 0.18, SLOT_SKIN, -1);
    part( 0,    0.46,  0,     0.56, 0.22, 0.42, SLOT_BODY, 0);
    part( 0,    0.68,  0,     0.48, 0.18, 0.36, SLOT_BODY, 0);
    part( 0,    0.86,  0,     0.48, 0.48, 0.34, SLOT_BODY, 0);
    part(-0.31, 0.94,  0,     0.12, 0.36, 0.16, SLOT_BODY, -1);
    part( 0.31, 0.94,  0,     0.12, 0.36, 0.16, SLOT_BODY, 1);
    part(-0.31, 0.64,  0,     0.11, 0.30, 0.15, SLOT_SKIN, -1);
    part( 0.31, 0.64,  0,     0.11, 0.30, 0.15, SLOT_SKIN, 1);
    buildDameHead(part);
  }

  // Windsurf rider: one-piece swimsuit in the shirt color (SLOT_BODY) with bare feet, legs, arms, and shoulders.
  function buildHumanDameSwim(floats) {
    const part = humanPartFn(floats);
    part(-0.12, 0.08,  0.02,  0.18, 0.12, 0.24, SLOT_SKIN, 1);
    part( 0.12, 0.08,  0.02,  0.18, 0.12, 0.24, SLOT_SKIN, -1);
    part(-0.12, 0.20,  0,     0.16, 0.42, 0.18, SLOT_SKIN, 1);
    part( 0.12, 0.20,  0,     0.16, 0.42, 0.18, SLOT_SKIN, -1);
    part( 0,    0.58,  0,     0.46, 0.68, 0.34, SLOT_BODY, 0);
    part( 0,    1.26,  0,     0.42, 0.08, 0.30, SLOT_SKIN, 0);
    part(-0.31, 0.64,  0,     0.12, 0.66, 0.16, SLOT_SKIN, -1);
    part( 0.31, 0.64,  0,     0.12, 0.66, 0.16, SLOT_SKIN, 1);
    buildDameHead(part);
  }

  function buildHumanShadow(floats) {
    tplPlane(floats, 0.72, 0.56, 0, PED_SHADOW, MAT_SURFACE);
  }

  function makeLampBuilder(sideSign) {
    return function buildLamp(floats) {
      tplBox(floats, 0, 0, 0, 0.14, 4, 0.14, PALETTE.dark, 0, 0, MAT_SURFACE);
      tplBox(floats, 0, 4, 0, 1.6, 0.14, 0.24, PALETTE.glass, 0, 0, MAT_SURFACE);
      tplBox(floats, sideSign * 0.48, 3.89, 0, 0.51, 0.10, 0.26, SLOT_BODY, 0, 0, MAT_LAMP_BULB);
    };
  }

  function buildCube(floats) {
    tplBox(floats, 0, 0, 0, 1, 1, 1, SLOT_BODY, 0, 0, MAT_SURFACE);
  }

  function buildCloudCube(floats) {
    tplBox(floats, 0, 0, 0, 1, 1, 1, SLOT_BODY, 0, 0, MAT_CLOUD);
  }

  const DISC_SEGMENTS = 24;
  function buildDisc(floats) {
    for (let seg = 0; seg < DISC_SEGMENTS; seg++) {
      const angle0 = (seg / DISC_SEGMENTS) * TAU;
      const angle1 = ((seg + 1) / DISC_SEGMENTS) * TAU;
      const x0 = Math.cos(angle0) * 0.5;
      const y0 = Math.sin(angle0) * 0.5;
      const x1 = Math.cos(angle1) * 0.5;
      const y1 = Math.sin(angle1) * 0.5;
      pushTemplateVertex(floats, 0, 0, 0, SLOT_BODY, 1, 0, MAT_EMISSIVE);
      pushTemplateVertex(floats, x1, y1, 0, SLOT_BODY, 1, 0, MAT_EMISSIVE);
      pushTemplateVertex(floats, x0, y0, 0, SLOT_BODY, 1, 0, MAT_EMISSIVE);
    }
  }

  // Unit horizontal radial glow disc (radius 1.0, center shade=1, rim shade=0) for instanced lamp & siren pools.
  const GLOW_DISC_SEGMENTS = 12;
  function buildGlowDisc(floats) {
    for (let seg = 0; seg < GLOW_DISC_SEGMENTS; seg++) {
      const angle0 = (seg / GLOW_DISC_SEGMENTS) * TAU;
      const angle1 = ((seg + 1) / GLOW_DISC_SEGMENTS) * TAU;
      const x0 = Math.cos(angle0);
      const z0 = Math.sin(angle0);
      const x1 = Math.cos(angle1);
      const z1 = Math.sin(angle1);
      pushTemplateVertex(floats, 0, 0, 0, SLOT_BODY, 1, 0, MAT_EMISSIVE);
      pushTemplateVertex(floats, x1, 0, z1, SLOT_BODY, 0, 0, MAT_EMISSIVE);
      pushTemplateVertex(floats, x0, 0, z0, SLOT_BODY, 0, 0, MAT_EMISSIVE);
    }
  }

  // Unit billboard halo disc (radius 1.0 facing -Z, center shade=1, rim shade=0) for the night moon halo.
  function buildHaloDisc(floats) {
    for (let seg = 0; seg < DISC_SEGMENTS; seg++) {
      const angle0 = (seg / DISC_SEGMENTS) * TAU;
      const angle1 = ((seg + 1) / DISC_SEGMENTS) * TAU;
      const x0 = Math.cos(angle0);
      const y0 = Math.sin(angle0);
      const x1 = Math.cos(angle1);
      const y1 = Math.sin(angle1);
      pushTemplateVertex(floats, 0, 0, 0, SLOT_BODY, 1, 0, MAT_EMISSIVE);
      pushTemplateVertex(floats, x1, y1, 0, SLOT_BODY, 0, 0, MAT_EMISSIVE);
      pushTemplateVertex(floats, x0, y0, 0, SLOT_BODY, 0, 0, MAT_EMISSIVE);
    }
  }

  function buildWindsurfBoard(floats) {
    const part = (localX, localY, localZ, width, height, depth, color) =>
      tplBox(floats, localX, localY, localZ, width, height, depth, color, 0, 0, MAT_SURFACE);
    part(0, 0.02, -1.37, 0.84, 0.11, 0.04, PALETTE.dark);
    tplTaperBox(floats, 0, 0.0, -0.85, 0.88, 0.96, 0.14, 0.15, 1.00, SLOT_BODY, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, 0.0, 0.20, 0.96, 0.68, 0.15, 0.13, 1.10, SLOT_BODY, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, 0.0, 1.30, 0.68, 0.22, 0.13, 0.09, 1.10, SLOT_BODY, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, 0.02, 2.10, 0.22, 0.05, 0.07, 0.05, 0.50, PALETTE.colaRed, 0, 0, MAT_SURFACE);
    part(0, 0.15, -0.68, 0.74, 0.025, 1.20, PALETTE.white);
    part(-0.22, 0.175, -0.45, 0.18, 0.035, 0.10, PALETTE.dark);
    part(0.22, 0.175, -0.45, 0.18, 0.035, 0.10, PALETTE.dark);
    part(0, 0.175, -1.05, 0.24, 0.035, 0.10, PALETTE.dark);
    part(0, 0.145, 0.45, 0.10, 0.02, 0.60, PALETTE.dark);
  }

  function buildWindsurfSail(floats) {
    const part = (localX, localY, localZ, width, height, depth, color) =>
      tplBox(floats, localX, localY, localZ, width, height, depth, color, 0, 0, MAT_SURFACE);
    part(0, 0.0, 0.0, 0.08, 3.30, 0.08, PALETTE.dark);
    part(0, 1.32, -0.62, 0.18, 0.06, 1.38, PALETTE.dark);
    part(0, 0.42, -0.60, 0.05, 0.65, 1.24, SLOT_BODY);
    part(0, 1.07, -0.52, 0.05, 0.62, 1.06, PALETTE.white);
    part(0, 1.69, -0.42, 0.05, 0.62, 0.84, SLOT_BODY);
    part(0, 2.31, -0.30, 0.05, 0.52, 0.58, SLOT_SKIN);
    part(0, 2.83, -0.16, 0.05, 0.40, 0.30, SLOT_BODY);
  }

  function buildWindsock(floats) {
    tplTaperBox(floats, 0, -0.09, 0.18, 0.20, 0.16, 0.20, 0.16, 0.34, PALETTE.colaRed, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, -0.07, 0.52, 0.16, 0.12, 0.16, 0.12, 0.32, PALETTE.white, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, -0.05, 0.84, 0.12, 0.07, 0.12, 0.07, 0.30, PALETTE.colaRed, 0, 0, MAT_SURFACE);
  }

  function buildParamotor(floats) {
    const part = (lx, ly, lz, width, height, depth, color) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, 0, MAT_SURFACE);
    part(0, 0.55, -0.05, 0.72, 0.14, 0.65, PALETTE.dark);
    part(0, 0.75, -0.46, 0.42, 0.62, 0.30, PALETTE.seawall);
    part(0, 1.88, -0.66, 1.38, 0.08, 0.10, PALETTE.dark);
    part(0, 0.52, -0.66, 1.38, 0.08, 0.10, PALETTE.dark);
    part(-0.68, 0.60, -0.66, 0.08, 1.28, 0.10, PALETTE.dark);
    part( 0.68, 0.60, -0.66, 0.08, 1.28, 0.10, PALETTE.dark);
    part(0, 1.15, -0.73, 1.12, 0.12, 0.06, PALETTE.yellow);
    // Riser width kept above subpixel flicker threshold at medium range.
    const riserColor = shade(PALETTE.seawall, 0.55);
    part(-0.55, 1.55, -0.10, 0.09, 3.35, 0.09, riserColor);
    part( 0.55, 1.55, -0.10, 0.09, 3.35, 0.09, riserColor);
    part(-1.85, 2.35, -0.10, 0.09, 2.30, 0.09, riserColor);
    part( 1.85, 2.35, -0.10, 0.09, 2.30, 0.09, riserColor);
    part(0, 4.95, 0.0, 2.8, 0.34, 2.35, SLOT_BODY);
    part(-2.46, 4.65, -0.10, 2.1, 0.30, 2.05, SLOT_SKIN);
    part( 2.46, 4.65, -0.10, 2.1, 0.30, 2.05, SLOT_SKIN);
  }

  function buildDog(floats) {
    const part = (lx, ly, lz, width, height, depth, color, swing) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, swing, MAT_SURFACE);
    part(-0.14, 0.0,  0.24, 0.11, 0.26, 0.11, SLOT_BODY, 1);
    part( 0.14, 0.0,  0.24, 0.11, 0.26, 0.11, SLOT_BODY, -1);
    part(-0.14, 0.0, -0.24, 0.11, 0.26, 0.11, SLOT_BODY, -1);
    part( 0.14, 0.0, -0.24, 0.11, 0.26, 0.11, SLOT_BODY, 1);
    part(0, 0.26,  0.0,  0.34, 0.28, 0.72, SLOT_BODY, 0);
    part(0, 0.44, -0.41, 0.09, 0.26, 0.09, SLOT_BODY, 1);
    part(0, 0.44,  0.38, 0.30, 0.26, 0.26, SLOT_BODY, 0);
    part(0, 0.44,  0.59, 0.18, 0.14, 0.16, SLOT_BODY, 0);
    part(0, 0.50,  0.69, 0.08, 0.06, 0.04, PALETTE.dark, 0);
    part(-0.185, 0.42, 0.36, 0.07, 0.20, 0.14, SLOT_SKIN, 0);
    part( 0.185, 0.42, 0.36, 0.07, 0.20, 0.14, SLOT_SKIN, 0);
    for (const eyeX of [-0.07, 0.07]) {
      part(eyeX, 0.56, 0.525, 0.07, 0.06, 0.03, PALETTE.white, 0);
      part(eyeX, 0.57, 0.545, 0.04, 0.04, 0.03, PALETTE.dark, 0);
    }
  }

  function buildDolphin(floats) {
    const part = (lx, ly, lz, width, height, depth, color) =>
      tplBox(floats, lx, ly, lz, width, height, depth, color, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, -0.05, 0.30, 0.56, 0.34, 0.50, 0.32, 0.94, SLOT_BODY, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, -0.05, -0.59, 0.24, 0.56, 0.22, 0.50, 0.84, SLOT_BODY, 0, 0, MAT_SURFACE);
    part(0, -0.20, 0.15, 0.44, 0.15, 0.92, SLOT_SKIN);
    tplTaperBox(floats, 0, -0.10, 0.98, 0.24, 0.10, 0.22, 0.10, 0.42, SLOT_BODY, 0, 0, MAT_SURFACE);
    tplTaperBox(floats, 0, 0.40, -0.08, 0.10, 0.08, 0.34, 0.12, 0.36, SLOT_BODY, 0, 0, MAT_SURFACE);
    part(-0.42, -0.12, 0.18, 0.40, 0.07, 0.26, SLOT_BODY);
    part( 0.42, -0.12, 0.18, 0.40, 0.07, 0.26, SLOT_BODY);
    tplTaperBox(floats, 0, -0.02, -1.18, 0.78, 0.22, 0.08, 0.12, 0.36, SLOT_BODY, 0, 0, MAT_SURFACE);
  }

  const TEMPLATE_BUILDERS = {
    sedan: buildSedan,
    police: buildPolice,
    slick: buildSlick,
    wreck: buildWreck,
    sedanShadow: makeCarShadowBuilder(2.52, 4.97),
    slickShadow: makeCarShadowBuilder(2.52, 5.05),
    wreckShadow: makeCarShadowBuilder(2.55, 4.55),
    humanGent: buildHumanGent,
    humanDame: buildHumanDame,
    humanGentSwim: buildHumanGentSwim,
    humanDameSwim: buildHumanDameSwim,
    humanShadow: buildHumanShadow,
    lampEast: makeLampBuilder(1),
    lampWest: makeLampBuilder(-1),
    windsurfBoard: buildWindsurfBoard,
    windsurfSail: buildWindsurfSail,
    windsock: buildWindsock,
    paramotor: buildParamotor,
    dog: buildDog,
    dolphin: buildDolphin,
    cube: buildCube,
    cloudCube: buildCloudCube,
    disc: buildDisc,
    glowDisc: buildGlowDisc,
    haloDisc: buildHaloDisc,
  };

  function buildTemplates() {
    const floats = [];
    const ranges = {};
    for (const [name, buildFn] of Object.entries(TEMPLATE_BUILDERS)) {
      const first = floats.length / TEMPLATE_FLOATS;
      buildFn(floats);
      ranges[name] = { first, count: floats.length / TEMPLATE_FLOATS - first };
    }
    return { vertices: new Float32Array(floats), ranges };
  }

  Object.assign(STA, {
    STATIC_FLOATS_PER_VERTEX,
    TEMPLATE_FLOATS,
    SHORE_STATIONS,
    sandHeightAt,
    isletHeightAt,
    coastDistanceOut,
    trackHeightAt,
    groundHeightAt,
    isFlatCityArea,
    createMeshBuilder,
    pushTri,
    pushGradTri,
    pushQuad,
    colliders,
    lampSpots,
    clouds,
    isBuildingSolid,
    isSolid,
    isCarSolid,
    supportTopAt,
    carFloorY,
    isCameraBlocked,
    createPointGrid,
    assertMaterialId,
    assertStaticMeshMaterials,
    buildClouds,
    buildIslandMeshes,
    buildTemplates,
  });
}(window));
