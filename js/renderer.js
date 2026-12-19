(function (rootScope) {
  'use strict';

  const STA = rootScope.STA;
  const {
    TAU, clamp, lerp, angleDiff, smooth01, hexToRgb, createRng,
    MAT_SURFACE, MAT_EMISSIVE,
    FOOT_TO_M, WORLD_END_X, WORLD_END_Z,
    WATER_Y, WATER_LINE_OUT, CAMERA_MIN_WATER_CLEARANCE,
    CAMERA_MODE_CHASE, CAMERA_MODE_AERIAL, CAMERA_MODE_POV, CAMERA_MODE_DOWN,
    SKY_COLOR, NIGHT_SKY_COLOR, SUN_DIR, MOON_DIR, PALETTE, SKIN_COLORS, STAR_SEED,
    FAMILY_CAR_ENGINE, CAR_AIRBORNE_MIN_LIFT, CLOUD_WRAP, CLOUD_FADE_MARGIN,
    STATIC_FLOATS_PER_VERTEX, TEMPLATE_FLOATS, SHORE_STATIONS,
    sandHeightAt, groundHeightAt, carFloorY, isFlatCityArea,
    createMeshBuilder, pushTri, pushGradTri, pushQuad,
    clouds, isCameraBlocked, buildTemplates,
    CELEBRATION_ORBIT_SPEED, CELEBRATION_CAMERA_DISTANCE, CELEBRATION_CAMERA_LIFT,
    DEMO_ROADSIDE_FROM, DEMO_CHASE_ORBIT, WINDSURF_TOP_SPEED, COLA_VENDOR_POS,
    game, playerLook, getActiveRide, getActor, getMissionTarget,
    demoRoadsideEye, getTrackSpectators,
  } = STA;

  const CULL_FALLBACK_DIST = 360;
  const CLOUD_FALLBACK_DIST = 760;

  const perf = {
    fps: 60,
    displayFps: 60,
    load: 0,
    displayLoad: 0,
    frames: 0,
    sampleTime: 0,
    sampleWork: 0,
    cullDist: Infinity,
    cloudDist: CLOUD_FALLBACK_DIST,
    dprCap: 1.5,

    tick(rawDt, workSeconds) {
      if (rawDt <= 0 || rawDt > 1) return;
      this.frames++;
      this.sampleTime += rawDt;
      this.sampleWork += Math.max(0, workSeconds);
      if (this.sampleTime < 0.4) return;

      const measuredFps = this.frames / this.sampleTime;
      const measuredLoad = (this.sampleWork / this.sampleTime) * 100;
      this.fps = lerp(this.fps, measuredFps, 0.5);
      this.displayFps = Math.round(this.fps);
      this.load = lerp(this.load, measuredLoad, 0.5);
      this.displayLoad = clamp(Math.round(this.load), 0, 100);
      this.frames = 0;
      this.sampleTime = 0;
      this.sampleWork = 0;

      if (game.paused || document.hidden) return;
      if (this.fps < 30) {
        this.cullDist = Number.isFinite(this.cullDist) ? Math.max(70, this.cullDist - 22) : CULL_FALLBACK_DIST;
        if (this.cullDist <= 115) {
          this.dprCap = Math.max(0.75, +(this.dprCap - 0.15).toFixed(2));
        }
      } else if (this.fps > 38) {
        if (Number.isFinite(this.cullDist)) {
          this.cullDist += 16;
          if (this.cullDist >= CULL_FALLBACK_DIST) this.cullDist = Infinity;
        }
        if (this.cullDist >= 220) {
          this.dprCap = Math.min(1.75, +(this.dprCap + 0.1).toFixed(2));
        }
      }
    },
  };

  const viewState = { camAngle: 0 };

  const PASS_STATIC = 0;
  const PASS_INSTANCED = 1;
  const PASS_SKY = 2;
  const PASS_GLOW = 3;

  // Fragment shader switches on explicit per-vertex material IDs (vMat) instead of
  // RGB color thresholds. Guessing daytime windows from redChannel < 0.28 caused
  // west-facing walls of #69768c buildings ((105/255)*0.68 = 0.28 exact) to strobe between
  // wall color and slate-blue window glass on Chrome Headless (D3D11 ANGLE on NVIDIA
  // GeForce GTX 980M, Windows 10 x64, 2026-12-06; see
  // docs/evidence/flashing-and-performance/results.txt).
  // Below the water surface everything fades into murk: clear up to UNDERWATER_CLEAR_DISTANCE, murk only at UNDERWATER_VISIBILITY.
  // The murk also hides the empty space beyond the sea floor mesh.
  const UNDERWATER_CLEAR_DISTANCE = 2;
  const UNDERWATER_VISIBILITY = 30;
  const UNDERWATER_DAY_COLOR = [0.08, 0.36, 0.42];
  const UNDERWATER_NIGHT_COLOR = [0.01, 0.04, 0.07];
  const glslVec3 = rgb => `vec3(${rgb.map(channel => channel.toFixed(3)).join(', ')})`;

  const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform float uFogScale;
uniform vec3 uSkyColor;
uniform float uNight;
uniform float uTime;
uniform vec3 uMoonDir;
uniform float uPass;
uniform vec3 uEye;
in vec3 vColor;
in vec3 vRel;
in vec3 vWorldPos;
in float vMat;
in float vLightsOn;
out vec4 outColor;
vec4 shadeScene(float fragDist) {
  float fog = smoothstep(240.0, 1050.0, fragDist) * uFogScale * 0.75;
  if (uPass > 2.5) {
    return vec4(vColor * (1.0 - fog), 1.0);
  }

  int matId = int(vMat + 0.5);
  vec3 color = vColor;
  vec3 fogColor = uSkyColor;

  if (uNight > 0.5 && uPass < 1.5) {
    vec3 viewDir = vRel / max(fragDist, 0.001);
    vec2 viewXZ = normalize(vec2(viewDir.x, viewDir.z) + vec2(0.0001));
    vec2 moonXZ = normalize(vec2(uMoonDir.x, uMoonDir.z));
    float moonHorizonAlign = max(dot(viewXZ, moonXZ), 0.0);
    fogColor = uSkyColor + vec3(0.05, 0.075, 0.13) * pow(moonHorizonAlign, 4.0);

    if (matId == 1) {
      vec3 nightWater = color * vec3(0.11, 0.17, 0.28);
      float detailFade = smoothstep(380.0, 55.0, fragDist);
      float waveA = sin(vWorldPos.x * 0.20 + vWorldPos.z * 0.16 + uTime * 1.35);
      float waveB = sin(vWorldPos.x * 0.47 - vWorldPos.z * 0.37 - uTime * 2.05) * (0.4 + 0.6 * detailFade);
      float waveC = sin(vWorldPos.x * 1.05 + vWorldPos.z * 0.83 + uTime * 3.10) * detailFade;
      float rippleX = waveA * 0.032 + waveB * 0.022 + waveC * 0.012;
      float rippleZ = waveA * 0.028 - waveB * 0.024 + waveC * 0.014;
      vec3 waterNormal = normalize(vec3(rippleX, 1.0, rippleZ));
      vec3 reflDir = reflect(viewDir, waterNormal);
      float specAlign = max(dot(reflDir, uMoonDir), 0.0);
      float shimmerBand = 0.55 + 0.45 * sin(vWorldPos.x * 0.38 - vWorldPos.z * 0.52 + uTime * 2.6 + waveA * 1.4);
      float coreGlint = pow(specAlign, 180.0) * (1.25 + 0.45 * waveC);
      float pathGlow = pow(specAlign, 28.0) * 0.58 * shimmerBand;
      float broadSheen = pow(moonHorizonAlign, 6.0) * (0.08 + 0.04 * waveA);
      vec3 moonReflColor = vec3(0.90, 0.94, 1.0) * coreGlint
        + vec3(0.58, 0.70, 0.92) * pathGlow
        + vec3(0.20, 0.30, 0.50) * broadSheen;
      float waterFog = fog * 0.72;
      color = mix(nightWater, fogColor, waterFog) + moonReflColor * (1.0 - waterFog * 0.55);
      return vec4(min(color, vec3(1.0)), 1.0);
    }

    bool isEmissive = matId == 2
      || matId == 3
      || (matId == 5 && vLightsOn > 0.5)
      || (matId == 6 && vLightsOn > 0.5);
    if (isEmissive) {
      color = min(color * 1.15, vec3(1.0));
    } else {
      color = color * vec3(0.24, 0.30, 0.44);
    }
  } else if (uPass < 0.5) {
    if (matId == 3) {
      color = vec3(0.812, 0.831, 0.863) * (0.80 + 0.22 * color.r);
    } else if (matId == 4) {
      color = vec3(0.333, 0.384, 0.471) * (0.76 + 0.70 * color.b);
    }
  }

  return vec4(mix(color, fogColor, fog), 1.0);
}

void main() {
  float fragDist = length(vRel);
  vec4 sceneColor = shadeScene(fragDist);
  if (uEye.y >= ${WATER_Y.toFixed(3)}) {
    outColor = sceneColor;
    return;
  }
  float murk = smoothstep(${UNDERWATER_CLEAR_DISTANCE.toFixed(1)}, ${UNDERWATER_VISIBILITY.toFixed(1)}, fragDist);
  vec3 murkColor = uNight > 0.5 ? ${glslVec3(UNDERWATER_NIGHT_COLOR)} : ${glslVec3(UNDERWATER_DAY_COLOR)};
  // The glow pass adds light, so murk dims it instead of mixing a color into it.
  outColor = uPass > 2.5
    ? vec4(sceneColor.rgb * (1.0 - murk), 1.0)
    : vec4(mix(sceneColor.rgb, murkColor, murk), 1.0);
}`;

  const STATIC_VERTEX_SHADER = `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aColor;
layout(location = 2) in float aMat;
uniform mat4 uVP;
uniform vec3 uEye;
out vec3 vColor;
out vec3 vRel;
out vec3 vWorldPos;
out float vMat;
out float vLightsOn;
void main() {
  gl_Position = uVP * vec4(aPos, 1.0);
  vColor = aColor;
  vRel = aPos - uEye;
  vWorldPos = aPos;
  vMat = aMat;
  vLightsOn = 1.0;
}`;

  // Cloud vertices (matId == 7) shade each face with FACE_SHADE and then mix
  // toward uSkyColor by wrap fade, preventing dark 0.52*uSkyColor undersides
  // from popping at the cloud wrap boundary.
  const INSTANCED_VERTEX_SHADER = `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aColor;
layout(location = 2) in vec3 aMeta;
layout(location = 3) in vec3 iPos;
layout(location = 4) in vec4 iRot;
layout(location = 5) in vec3 iScale;
layout(location = 6) in vec3 iColor1;
layout(location = 7) in vec3 iColor2;
layout(location = 8) in vec3 iColor3;
layout(location = 9) in vec2 iMeta;
uniform mat4 uVP;
uniform vec3 uEye;
uniform vec3 uSkyColor;
out vec3 vColor;
out vec3 vRel;
out vec3 vWorldPos;
out float vMat;
out float vLightsOn;
vec3 yawTurn(vec3 localPt, float yawAngle) {
  float sinYaw = sin(yawAngle);
  float cosYaw = cos(yawAngle);
  return vec3(localPt.x * cosYaw + localPt.z * sinYaw, localPt.y, -localPt.x * sinYaw + localPt.z * cosYaw);
}
void main() {
  vec3 worldPt = aPos * iScale;
  worldPt.z += aMeta.y * iMeta.x;
  worldPt = yawTurn(worldPt, iRot.w);
  float cosRoll = cos(iRot.z);
  float sinRoll = sin(iRot.z);
  worldPt = vec3(worldPt.x * cosRoll - worldPt.y * sinRoll, worldPt.y * cosRoll + worldPt.x * sinRoll, worldPt.z);
  float cosPitch = cos(iRot.y);
  float sinPitch = sin(iRot.y);
  worldPt = vec3(worldPt.x, worldPt.y * cosPitch + worldPt.z * sinPitch, worldPt.z * cosPitch - worldPt.y * sinPitch);
  worldPt = yawTurn(worldPt, iRot.x) + iPos;

  int slot = int(aMeta.x + 0.5);
  int matId = int(aMeta.z + 0.5);
  vec3 baseColor = slot == 1 ? iColor1 : slot == 2 ? iColor2 : slot == 3 ? iColor3 : aColor.rgb;
  vec3 shadedColor = min(baseColor * aColor.a, vec3(1.0));
  vColor = matId == 7 ? mix(uSkyColor, shadedColor, iMeta.x) : shadedColor;
  vRel = worldPt - uEye;
  vWorldPos = worldPt;
  vMat = aMeta.z;
  vLightsOn = iMeta.y;
  gl_Position = uVP * vec4(worldPt, 1.0);
}`;

  const STATIC_VERTEX_BYTES = STATIC_FLOATS_PER_VERTEX * 4;
  const TEMPLATE_VERTEX_BYTES = TEMPLATE_FLOATS * 4;
  // Per instance: pos (3), rot (4), scale (3), color1 (3), color2 (3), color3 (3), meta [swingOrFade, lightsOn] (2).
  const INSTANCE_FLOATS = 21;
  const INSTANCE_BYTES = INSTANCE_FLOATS * 4;
  const INSTANCE_ATTRIBUTES = [
    [3, 3, 0],
    [4, 4, 3],
    [5, 3, 7],
    [6, 3, 10],
    [7, 3, 13],
    [8, 3, 16],
    [9, 2, 19],
  ];

  let gl = null;
  let renderCanvasEl = null;
  const surface = { width: 0, height: 0 };

  const staticDraw = {
    program: null,
    uVP: null,
    uEye: null,
    uFogScale: null,
    uSkyColor: null,
    uNight: null,
    uTime: null,
    uMoonDir: null,
    uPass: null,
    baseVao: null,
    baseVerts: 0,
    decalVao: null,
    decalVerts: 0,
    topDecalVao: null,
    topDecalVerts: 0,
    fxVao: null,
    fxGpuBuf: null,
    glowVao: null,
    glowGpuBuf: null,
  };

  const instancedDraw = {
    program: null,
    uVP: null,
    uEye: null,
    uFogScale: null,
    uSkyColor: null,
    uNight: null,
    uTime: null,
    uMoonDir: null,
    uPass: null,
    vao: null,
    instanceGpuBuf: null,
  };

  let sceneLists = null;
  let solidSceneLists = null;
  let shadowList = null;
  let skyCubeList = null;
  let cloudList = null;
  let moonList = null;
  let glowDiscList = null;
  let haloDiscList = null;
  let allLists = null;

  let uploadData = new Float32Array(INSTANCE_FLOATS * 1536);
  const fxMesh = createMeshBuilder(8192);
  const glowMesh = createMeshBuilder(8192);

  function compileShader(shaderType, sourceText) {
    const shader = gl.createShader(shaderType);
    gl.shaderSource(shader, sourceText);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  function linkProgram(vertexSource, target) {
    const program = gl.createProgram();
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    target.program = program;
    target.uVP = gl.getUniformLocation(program, 'uVP');
    target.uEye = gl.getUniformLocation(program, 'uEye');
    target.uFogScale = gl.getUniformLocation(program, 'uFogScale');
    target.uSkyColor = gl.getUniformLocation(program, 'uSkyColor');
    target.uNight = gl.getUniformLocation(program, 'uNight');
    target.uTime = gl.getUniformLocation(program, 'uTime');
    target.uMoonDir = gl.getUniformLocation(program, 'uMoonDir');
    target.uPass = gl.getUniformLocation(program, 'uPass');
  }

  function createStaticVao(buffer) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STATIC_VERTEX_BYTES, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, STATIC_VERTEX_BYTES, 12);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, STATIC_VERTEX_BYTES, 24);
    gl.bindVertexArray(null);
    return vao;
  }

  function createStaticGpuMesh(meshBuilder) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, meshBuilder.view(), gl.STATIC_DRAW);
    return {
      vao: createStaticVao(buffer),
      verts: meshBuilder.vertexCount(),
    };
  }

  function createDynamicGpuBuffer(initialFloats) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, initialFloats * 4, gl.DYNAMIC_DRAW);
    return { buffer, capacityFloats: initialFloats };
  }

  function uploadDynamicFloats(gpuBuf, floatView) {
    if (floatView.length === 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gpuBuf.buffer);
    if (floatView.length > gpuBuf.capacityFloats) {
      let nextCap = Math.max(1024, gpuBuf.capacityFloats);
      while (nextCap < floatView.length) nextCap *= 2;
      gpuBuf.capacityFloats = nextCap;
      gl.bufferData(gl.ARRAY_BUFFER, nextCap * 4, gl.DYNAMIC_DRAW);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, floatView);
  }

  function createInstanceList(range, initialCapacity) {
    return {
      range,
      data: new Float32Array(INSTANCE_FLOATS * initialCapacity),
      count: 0,
      first: 0,
    };
  }

  const NO_COLOR = [0, 0, 0];

  function pushInstance(list, posX, posY, posZ, yaw, pitch, roll, preYaw, scaleX, scaleY, scaleZ, col1, col2, col3, swingOrFade, lightsOn) {
    const needed = (list.count + 1) * INSTANCE_FLOATS;
    if (needed > list.data.length) {
      const grown = new Float32Array(list.data.length * 2);
      grown.set(list.data);
      list.data = grown;
    }
    const buf = list.data;
    let offset = list.count * INSTANCE_FLOATS;
    buf[offset++] = posX; buf[offset++] = posY; buf[offset++] = posZ;
    buf[offset++] = yaw; buf[offset++] = pitch; buf[offset++] = roll; buf[offset++] = preYaw;
    buf[offset++] = scaleX; buf[offset++] = scaleY; buf[offset++] = scaleZ;
    buf[offset++] = col1[0]; buf[offset++] = col1[1]; buf[offset++] = col1[2];
    buf[offset++] = col2[0]; buf[offset++] = col2[1]; buf[offset++] = col2[2];
    buf[offset++] = col3[0]; buf[offset++] = col3[1]; buf[offset++] = col3[2];
    buf[offset++] = swingOrFade;
    buf[offset] = lightsOn;
    list.count++;
  }

  function initRenderer(canvasEl, islandMeshes) {
    renderCanvasEl = canvasEl;
    gl = canvasEl.getContext('webgl2', { alpha: false, antialias: true });
    if (!gl) {
      throw new Error('WebGL 2 is unavailable. Enable browser hardware acceleration or try another browser.');
    }
    linkProgram(STATIC_VERTEX_SHADER, staticDraw);
    linkProgram(INSTANCED_VERTEX_SHADER, instancedDraw);

    const baseGpu = createStaticGpuMesh(islandMeshes.baseMesh);
    const decalGpu = createStaticGpuMesh(islandMeshes.decalMesh);
    const topDecalGpu = createStaticGpuMesh(islandMeshes.topDecalMesh);
    staticDraw.baseVao = baseGpu.vao;
    staticDraw.baseVerts = baseGpu.verts;
    staticDraw.decalVao = decalGpu.vao;
    staticDraw.decalVerts = decalGpu.verts;
    staticDraw.topDecalVao = topDecalGpu.vao;
    staticDraw.topDecalVerts = topDecalGpu.verts;

    staticDraw.fxGpuBuf = createDynamicGpuBuffer(8192);
    staticDraw.fxVao = createStaticVao(staticDraw.fxGpuBuf.buffer);
    staticDraw.glowGpuBuf = createDynamicGpuBuffer(8192);
    staticDraw.glowVao = createStaticVao(staticDraw.glowGpuBuf.buffer);

    const templates = buildTemplates();
    const templateBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, templateBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, templates.vertices, gl.STATIC_DRAW);

    instancedDraw.vao = gl.createVertexArray();
    gl.bindVertexArray(instancedDraw.vao);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, TEMPLATE_VERTEX_BYTES, 0);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, TEMPLATE_VERTEX_BYTES, 12);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, TEMPLATE_VERTEX_BYTES, 28);

    instancedDraw.instanceGpuBuf = createDynamicGpuBuffer(uploadData.length);
    gl.bindBuffer(gl.ARRAY_BUFFER, instancedDraw.instanceGpuBuf.buffer);
    for (const [location] of INSTANCE_ATTRIBUTES) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribDivisor(location, 1);
    }
    gl.bindVertexArray(null);

    const ranges = templates.ranges;
    sceneLists = {
      sedan: createInstanceList(ranges.sedan, 96),
      police: createInstanceList(ranges.police, 16),
      slick: createInstanceList(ranges.slick, 16),
      wreck: createInstanceList(ranges.wreck, 16),
      sedanShadow: createInstanceList(ranges.sedanShadow, 112),
      slickShadow: createInstanceList(ranges.slickShadow, 16),
      wreckShadow: createInstanceList(ranges.wreckShadow, 16),
      humanGent: createInstanceList(ranges.humanGent, 96),
      humanDame: createInstanceList(ranges.humanDame, 96),
      humanGentSwim: createInstanceList(ranges.humanGentSwim, 4),
      humanDameSwim: createInstanceList(ranges.humanDameSwim, 4),
      lampEast: createInstanceList(ranges.lampEast, 64),
      lampWest: createInstanceList(ranges.lampWest, 64),
      windsurfBoard: createInstanceList(ranges.windsurfBoard, 4),
      windsurfSail: createInstanceList(ranges.windsurfSail, 4),
      windsock: createInstanceList(ranges.windsock, 4),
      paramotor: createInstanceList(ranges.paramotor, 4),
      dog: createInstanceList(ranges.dog, 16),
      dolphin: createInstanceList(ranges.dolphin, 16),
    };
    shadowList = createInstanceList(ranges.humanShadow, 192);
    skyCubeList = createInstanceList(ranges.cube, 256);
    cloudList = createInstanceList(ranges.cloudCube, 160);
    moonList = createInstanceList(ranges.disc, 8);
    glowDiscList = createInstanceList(ranges.glowDisc, 128);
    haloDiscList = createInstanceList(ranges.haloDisc, 4);

    solidSceneLists = Object.values(sceneLists);
    allLists = [
      shadowList,
      ...solidSceneLists,
      skyCubeList,
      cloudList,
      moonList,
      glowDiscList,
      haloDiscList,
    ];

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    const initialSky = game.night ? NIGHT_SKY_COLOR : SKY_COLOR;
    gl.clearColor(initialSky[0], initialSky[1], initialSky[2], 1);
  }

  // Unlit siren bars on parked/alternating police cars dim at night to match non-emissive surfaces.
  const SIREN_RED_NIGHT_OFF = [
    PALETTE.sirenRedOff[0] * 0.24 / 1.15,
    PALETTE.sirenRedOff[1] * 0.30 / 1.15,
    PALETTE.sirenRedOff[2] * 0.44 / 1.15,
  ];
  const SIREN_BLUE_NIGHT_OFF = [
    PALETTE.sirenBlueOff[0] * 0.24 / 1.15,
    PALETTE.sirenBlueOff[1] * 0.30 / 1.15,
    PALETTE.sirenBlueOff[2] * 0.44 / 1.15,
  ];

  function hasHeadlightsOn(car) {
    if (car.kind === 'wreck' || car.kind === 'parked') return false;
    if (car.kind === 'cop') return car === game.car || game.cops.includes(car);
    return true;
  }

  function pushCar(car) {
    let groundY = 0;
    let pitch = 0;
    let roll = 0;
    if (!isFlatCityArea(car.posX, car.posZ, 3)) {
      const sinYaw = Math.sin(car.yaw);
      const cosYaw = Math.cos(car.yaw);
      groundY = groundHeightAt(car.posX, car.posZ);
      const hFwd = groundHeightAt(car.posX + sinYaw * 1.8, car.posZ + cosYaw * 1.8);
      const hBack = groundHeightAt(car.posX - sinYaw * 1.8, car.posZ - cosYaw * 1.8);
      const hRight = groundHeightAt(car.posX + cosYaw * 1.0, car.posZ - sinYaw * 1.0);
      const hLeft = groundHeightAt(car.posX - cosYaw * 1.0, car.posZ + sinYaw * 1.0);
      pitch = Math.atan2(hFwd - hBack, 3.6);
      roll = Math.atan2(hRight - hLeft, 2.0);
    }
    if (car.lift > 0) {
      groundY = carFloorY(car) + car.lift;
      pitch = car.bodyPitch;
      roll = car.bodyRoll;
    } else if (car.supportTopY > -Infinity) {
      groundY = carFloorY(car);
      pitch = 0;
      roll = 0;
    }

    let targetList = sceneLists.sedan;
    let shadowTargetList = sceneLists.sedanShadow;
    let sirenRed = NO_COLOR;
    let sirenBlue = NO_COLOR;
    if (car.kind === 'wreck') {
      targetList = sceneLists.wreck;
      shadowTargetList = sceneLists.wreckShadow;
    } else if (car.slick) {
      targetList = sceneLists.slick;
      shadowTargetList = sceneLists.slickShadow;
    } else if (car.police) {
      targetList = sceneLists.police;
      const active = car === game.car || game.cops.includes(car);
      const flash = Math.floor(game.time * 9) % 2 === 1;
      const offRed = game.night ? SIREN_RED_NIGHT_OFF : PALETTE.sirenRedOff;
      const offBlue = game.night ? SIREN_BLUE_NIGHT_OFF : PALETTE.sirenBlueOff;
      sirenRed = active && flash ? PALETTE.sirenRedOn : offRed;
      sirenBlue = active && !flash ? PALETTE.sirenBlueOn : offBlue;
    }
    const lightsOn = hasHeadlightsOn(car) ? 1 : 0;
    pushInstance(targetList, car.posX, groundY, car.posZ, car.yaw, pitch, roll, 0, 1, 1, 1, car.color, sirenRed, sirenBlue, 0, lightsOn);
    if (car.lift <= CAR_AIRBORNE_MIN_LIFT) {
      pushInstance(shadowTargetList, car.posX, groundY, car.posZ, car.yaw, pitch, roll, 0, 1, 1, 1, NO_COLOR, NO_COLOR, NO_COLOR, 0, 0);
    }
  }

  function pushColaVendor() {
    pushInstance(shadowList, COLA_VENDOR_POS.posX, COLA_VENDOR_POS.posY + 0.04, COLA_VENDOR_POS.posZ, COLA_VENDOR_POS.yaw, 0, 0, 0, 1, 1, 1, NO_COLOR, NO_COLOR, NO_COLOR, 0, 0);
    pushInstance(sceneLists.humanDame, COLA_VENDOR_POS.posX, COLA_VENDOR_POS.posY, COLA_VENDOR_POS.posZ, COLA_VENDOR_POS.yaw, 0, 0, 0, 1, 1, 1, PALETTE.colaRed, PALETTE.skinMilk, NO_COLOR, 0, 0);
  }

  function pushSpectator(spec) {
    const humanList = spec.gender === 'dame' ? sceneLists.humanDame : sceneLists.humanGent;
    const skinColor = SKIN_COLORS[spec.skin];
    const shadowY = spec.posY === 0 ? 0.245 : spec.posY + 0.05;
    const lift = spec.air ? Math.max(0, spec.air.relY) : 0;
    const swing = spec.air ? 0.26 : 0;
    pushInstance(shadowList, spec.posX, shadowY, spec.posZ, spec.yaw, 0, 0, 0, 1, 1, 1, NO_COLOR, NO_COLOR, NO_COLOR, 0, 0);
    pushInstance(humanList, spec.posX, spec.posY + lift, spec.posZ, spec.yaw, 0, 0, 0, 1, 1, 1, spec.color, skinColor, NO_COLOR, swing, 0);
  }

  function pushHuman(person, shirtColor, gender, skin) {
    const yaw = person.yaw || 0;
    const groundY = person === game.player ? groundHeightAt(person.posX, person.posZ) : 0;
    const lift = person.air ? Math.max(0, person.air.relY) : 0;
    const swing = person.air ? 0.26 : person.moving ? Math.sin(person.stride) * 0.22 : 0;
    const shadowY = groundY === 0 ? 0.245 : groundY + 0.05;
    const humanList = gender === 'dame' ? sceneLists.humanDame : sceneLists.humanGent;
    const skinColor = SKIN_COLORS[skin];
    pushInstance(shadowList, person.posX, shadowY, person.posZ, yaw, 0, 0, 0, 1, 1, 1, NO_COLOR, NO_COLOR, NO_COLOR, 0, 0);
    pushInstance(humanList, person.posX, groundY + lift, person.posZ, yaw, 0, 0, 0, 1, 1, 1, shirtColor, skinColor, NO_COLOR, swing, 0);
  }

  function pushLamp(lamp) {
    const targetList = lamp.sideSign > 0 ? sceneLists.lampEast : sceneLists.lampWest;
    const bulbColor = lamp.knocked ? PALETTE.glass : PALETTE.lit;
    const lightsOn = lamp.knocked ? 0 : 1;
    pushInstance(targetList, lamp.posX, 0.18, lamp.posZ, lamp.fallAngle, -lamp.tilt, 0, -lamp.fallAngle, 1, 1, 1, bulbColor, NO_COLOR, NO_COLOR, 0, lightsOn);
  }

  function appendBeaconMesh(mesh, target) {
    const radius = 4.4 + 0.22 * Math.sin(game.time * 4);
    const inner = radius - 0.23;
    const baseR = PALETTE.beacon[0];
    const baseG = PALETTE.beacon[1];
    const baseB = PALETTE.beacon[2];
    const ringGroundY = groundHeightAt(target.posX, target.posZ);
    const ringY = ringGroundY + 0.06;

    for (let segIdx = 0; segIdx < 20; segIdx++) {
      const ang0 = (segIdx * TAU) / 20;
      const ang1 = ((segIdx + 1) * TAU) / 20;
      const ca = Math.cos(ang0), sa = Math.sin(ang0);
      const cb = Math.cos(ang1), sb = Math.sin(ang1);
      pushQuad(
        mesh,
        target.posX + ca * radius, ringY, target.posZ + sa * radius,
        target.posX + ca * inner,  ringY, target.posZ + sa * inner,
        target.posX + cb * inner,  ringY, target.posZ + sb * inner,
        target.posX + cb * radius, ringY, target.posZ + sb * radius,
        baseR, baseG, baseB, MAT_EMISSIVE,
      );
    }

    const baseY = ringGroundY + 3.6 + Math.sin(game.time * 3) * 0.42;
    const midY = baseY + 1.13;
    const topY = baseY + 2.4;
    const spin = game.time * 1.45;

    for (let facetIdx = 0; facetIdx < 4; facetIdx++) {
      const ang0 = spin + (facetIdx * TAU) / 4;
      const ang1 = spin + ((facetIdx + 1) * TAU) / 4;
      const ux = target.posX + Math.cos(ang0) * 1.2;
      const uz = target.posZ + Math.sin(ang0) * 1.2;
      const wx = target.posX + Math.cos(ang1) * 1.2;
      const wz = target.posZ + Math.sin(ang1) * 1.2;
      const shadeFactor = 0.72 + facetIdx * 0.12;
      const red = baseR * shadeFactor;
      const green = baseG * shadeFactor;
      const blue = baseB * shadeFactor;
      pushTri(mesh, ux, midY, uz, target.posX, topY, target.posZ, wx, midY, wz, red, green, blue, MAT_EMISSIVE);
      pushTri(mesh, ux, midY, uz, wx, midY, wz, target.posX, baseY, target.posZ, red, green, blue, MAT_EMISSIVE);
    }
  }

  // Reusable typed scratch buffers for zero-allocation shore foam generation.
  const FOAM_STATION_COUNT = SHORE_STATIONS.length;
  const foamSeaX = new Float32Array(FOAM_STATION_COUNT);
  const foamSeaZ = new Float32Array(FOAM_STATION_COUNT);
  const foamLandX = new Float32Array(FOAM_STATION_COUNT);
  const foamLandZ = new Float32Array(FOAM_STATION_COUNT);
  const foamLandY = new Float32Array(FOAM_STATION_COUNT);

  function appendShoreFoam(mesh) {
    const rBase = WATER_LINE_OUT;
    const ySea = WATER_Y + 0.08;
    const foamR = PALETTE.foam[0];
    const foamG = PALETTE.foam[1];
    const foamB = PALETTE.foam[2];
    const time = game.time;

    for (let idx = 0; idx < FOAM_STATION_COUNT; idx++) {
      const stn = SHORE_STATIONS[idx];
      const along = stn.along;
      const waveA = Math.sin(along * 0.045 + time * 1.45);
      const waveB = Math.sin(along * 0.11 - time * 2.15 + 1.1);
      const waveC = Math.sin(along * 0.23 + time * 0.85 - 0.7);
      const seaOut = 0.35 + Math.max(0, waveA * 0.6 + waveB * 0.3) * 1.1;
      const landIn = Math.max(0.35, 1.9 + waveA * 1.15 + waveB * 0.55 + waveC * 0.30);
      const seaR = rBase + seaOut;
      const landR = Math.max(0, rBase - landIn);
      foamSeaX[idx] = stn.baseX + stn.normX * seaR;
      foamSeaZ[idx] = stn.baseZ + stn.normZ * seaR;
      foamLandX[idx] = stn.baseX + stn.normX * landR;
      foamLandZ[idx] = stn.baseZ + stn.normZ * landR;
      foamLandY[idx] = Math.max(ySea, sandHeightAt(landR) + 0.06);
    }

    for (let idx = 0; idx < FOAM_STATION_COUNT; idx++) {
      const nextIdx = idx + 1 === FOAM_STATION_COUNT ? 0 : idx + 1;
      pushQuad(
        mesh,
        foamSeaX[idx], ySea, foamSeaZ[idx],
        foamLandX[idx], foamLandY[idx], foamLandZ[idx],
        foamLandX[nextIdx], foamLandY[nextIdx], foamLandZ[nextIdx],
        foamSeaX[nextIdx], ySea, foamSeaZ[nextIdx],
        foamR, foamG, foamB, MAT_SURFACE,
      );
    }
  }

  function appendWindsurfWake(mesh, board) {
    const speed = Math.abs(board.speed);
    if (speed < 0.2) return;
    const dir = board.speed >= 0 ? 1 : -1;
    const sinYaw = Math.sin(board.yaw);
    const cosYaw = Math.cos(board.yaw);
    const rightX = cosYaw;
    const rightZ = -sinYaw;
    const trailX = -sinYaw * dir;
    const trailZ = -cosYaw * dir;
    const wakeLen = Math.min(speed * 1.1, 14);
    const startDist = dir > 0 ? 1.40 : 2.35;
    const startX = board.posX + trailX * startDist;
    const startZ = board.posZ + trailZ * startDist;
    const endX = startX + trailX * wakeLen;
    const endZ = startZ + trailZ * wakeLen;
    const widthScale = clamp(speed / 6, 0.25, 1);
    const wakeY = WATER_Y + 0.07;
    const foam = PALETTE.foam;
    for (const side of [-1, 1]) {
      const inner0 = side * 0.18 * widthScale;
      const outer0 = side * 0.52 * widthScale;
      const inner1 = side * (0.35 * widthScale + wakeLen * 0.15);
      const outer1 = side * (0.78 * widthScale + wakeLen * 0.23);
      const x0 = startX + rightX * inner0, z0 = startZ + rightZ * inner0;
      const x1 = startX + rightX * outer0, z1 = startZ + rightZ * outer0;
      const x2 = endX + rightX * outer1, z2 = endZ + rightZ * outer1;
      const x3 = endX + rightX * inner1, z3 = endZ + rightZ * inner1;
      if (side * dir > 0) {
        pushQuad(mesh, x0, wakeY, z0, x1, wakeY, z1, x2, wakeY, z2, x3, wakeY, z3, foam[0], foam[1], foam[2], MAT_SURFACE);
      } else {
        pushQuad(mesh, x1, wakeY, z1, x0, wakeY, z0, x3, wakeY, z3, x2, wakeY, z2, foam[0], foam[1], foam[2], MAT_SURFACE);
      }
    }
  }

  // Sky, stars, shooting stars, moon, sun, clouds, and night additive glow.
  const SUN_DISTANCE = 620;
  const SUN_ANGLE = Math.atan2(SUN_DIR[0], SUN_DIR[2]);
  const MOON_DISTANCE = 620;
  const MOON_ANGLE = Math.atan2(MOON_DIR[0], MOON_DIR[2]);
  const MOON_PITCH = Math.asin(MOON_DIR[1]);
  const MOON_HALO_RADIUS = 72;
  const MOON_HALO_COLOR = [0.24, 0.31, 0.48];
  const MOON_DISC_SIZE = 44;
  const MOON_MARE_PATCHES = [
    { right: -7.5, up: 6.0, size: 15 },
    { right: 5.5, up: 7.5, size: 10 },
    { right: 7.0, up: -3.5, size: 12 },
    { right: -4.0, up: -7.0, size: 9 },
  ];
  const STAR_DISTANCE = 680;
  const STAR_COUNT = 160;
  const STAR_MOON_EXCLUSION_DOT = 0.985;
  const NIGHT_SKY_FOG_SCALE = 0.05;

  function buildNightStars(seedValue) {
    const starList = [];
    const starRng = createRng(seedValue);
    let attempts = 0;
    while (starList.length < STAR_COUNT && attempts < STAR_COUNT * 4) {
      attempts++;
      const azimuth = starRng() * TAU;
      const elevation = 0.03 + starRng() * 0.85;
      const cosElev = Math.cos(elevation);
      const dirX = Math.sin(azimuth) * cosElev;
      const dirY = Math.sin(elevation);
      const dirZ = Math.cos(azimuth) * cosElev;
      const moonDot = dirX * MOON_DIR[0] + dirY * MOON_DIR[1] + dirZ * MOON_DIR[2];
      if (moonDot > STAR_MOON_EXCLUSION_DOT) continue;
      starList.push({
        dirX,
        dirY,
        dirZ,
        size: 1.5 + starRng() * 1.4,
        color: starRng() < 0.4 ? PALETTE.starWarm : PALETTE.starCool,
      });
    }
    return starList;
  }

  let builtStarSeed = STAR_SEED;
  let nightStars = buildNightStars(builtStarSeed);

  const SHOOTING_STAR_SLOTS = [
    { period: 6.2, offset: 0.8, duration: 0.95 },
    { period: 7.7, offset: 3.1, duration: 0.85 },
    { period: 9.1, offset: 5.4, duration: 1.05 },
  ];
  const SHOOTING_STAR_TRAIL_STEPS = 6;
  const scratchStarColor = [0, 0, 1];

  function hashUnit(seedValue) {
    let hash = (Math.imul(seedValue, 1664525) + 1013904223) >>> 0;
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 2246822519) >>> 0;
    return (hash >>> 0) / 4294967296;
  }

  function pushShootingStars(eye) {
    const time = game.time;
    for (let slotIdx = 0; slotIdx < SHOOTING_STAR_SLOTS.length; slotIdx++) {
      const slot = SHOOTING_STAR_SLOTS[slotIdx];
      const shifted = time + slot.offset;
      const cycle = Math.floor(shifted / slot.period);
      const localTime = shifted - cycle * slot.period;
      if (localTime > slot.duration) continue;
      const prog = localTime / slot.duration;
      const env = Math.sin(prog * Math.PI);
      const baseSeed = (cycle * 31 + slotIdx * 997 + 17 + game.shootingStarSeed) >>> 0;
      const az0 = hashUnit(baseSeed) * TAU;
      const el0 = 0.20 + hashUnit(baseSeed + 1) * 0.30;
      const sweepSign = hashUnit(baseSeed + 2) < 0.5 ? -1 : 1;
      const dAz = sweepSign * (0.34 + hashUnit(baseSeed + 3) * 0.24);
      const dEl = -(0.14 + hashUnit(baseSeed + 4) * 0.14);
      for (let step = 0; step < SHOOTING_STAR_TRAIL_STEPS; step++) {
        const trailFrac = step / SHOOTING_STAR_TRAIL_STEPS;
        const sampleProg = prog - trailFrac * 0.16;
        if (sampleProg < 0) continue;
        const az = az0 + dAz * sampleProg;
        const el = el0 + dEl * sampleProg;
        const cosEl = Math.cos(el);
        const dirX = Math.sin(az) * cosEl;
        const dirY = Math.sin(el);
        const dirZ = Math.cos(az) * cosEl;
        const fade = (1 - trailFrac * 0.82) * env;
        const size = (1.1 + 1.5 * (1 - trailFrac)) * (0.45 + 0.55 * env);
        scratchStarColor[0] = clamp(0.70 + 0.30 * fade, 0, 1);
        scratchStarColor[1] = clamp(0.84 + 0.16 * fade, 0, 1);
        scratchStarColor[2] = 1.0;
        pushInstance(
          skyCubeList,
          eye[0] + dirX * STAR_DISTANCE,
          eye[1] + dirY * STAR_DISTANCE,
          eye[2] + dirZ * STAR_DISTANCE,
          0, 0, 0, 0, size, size, size,
          scratchStarColor, NO_COLOR, NO_COLOR, 0, 1,
        );
      }
    }
  }

  function pushSky(eye, inView) {
    if (game.camMode !== CAMERA_MODE_AERIAL) {
      if (game.night) {
        const moonX = eye[0] + MOON_DIR[0] * MOON_DISTANCE;
        const moonY = eye[1] + MOON_DIR[1] * MOON_DISTANCE;
        const moonZ = eye[2] + MOON_DIR[2] * MOON_DISTANCE;
        pushInstance(
          moonList,
          moonX, moonY, moonZ,
          MOON_ANGLE, MOON_PITCH, 0, 0, MOON_DISC_SIZE, MOON_DISC_SIZE, 1,
          PALETTE.moonCore, NO_COLOR, NO_COLOR, 0, 1,
        );
        const rightX = Math.cos(MOON_ANGLE);
        const rightZ = -Math.sin(MOON_ANGLE);
        for (let patchIdx = 0; patchIdx < MOON_MARE_PATCHES.length; patchIdx++) {
          const patch = MOON_MARE_PATCHES[patchIdx];
          pushInstance(
            moonList,
            moonX - MOON_DIR[0] * 1.5 + rightX * patch.right,
            moonY - MOON_DIR[1] * 1.5 + patch.up,
            moonZ - MOON_DIR[2] * 1.5 + rightZ * patch.right,
            MOON_ANGLE, MOON_PITCH, 0, 0, patch.size, patch.size, 1,
            PALETTE.moonMare, NO_COLOR, NO_COLOR, 0, 1,
          );
        }
        if (game.starSeed !== builtStarSeed) {
          builtStarSeed = game.starSeed;
          nightStars = buildNightStars(builtStarSeed);
        }
        for (let starIdx = 0; starIdx < nightStars.length; starIdx++) {
          const star = nightStars[starIdx];
          pushInstance(
            skyCubeList,
            eye[0] + star.dirX * STAR_DISTANCE,
            eye[1] + star.dirY * STAR_DISTANCE,
            eye[2] + star.dirZ * STAR_DISTANCE,
            0, 0, 0, 0, star.size, star.size, star.size,
            star.color, NO_COLOR, NO_COLOR, 0, 1,
          );
        }
        pushShootingStars(eye);
      } else {
        const sunX = eye[0] + SUN_DIR[0] * SUN_DISTANCE;
        const sunY = eye[1] + SUN_DIR[1] * SUN_DISTANCE;
        const sunZ = eye[2] + SUN_DIR[2] * SUN_DISTANCE;
        pushInstance(skyCubeList, sunX, sunY - 26, sunZ, SUN_ANGLE, 0, 0, 0, 52, 52, 52, PALETTE.sunHalo, NO_COLOR, NO_COLOR, 0, 1);
        pushInstance(skyCubeList, sunX - SUN_DIR[0] * 14, sunY - 18, sunZ - SUN_DIR[2] * 14, SUN_ANGLE, 0, 0, 0, 36, 36, 36, PALETTE.sunCore, NO_COLOR, NO_COLOR, 0, 1);
      }
    }

    if (!game.night) {
      for (let cloudIdx = 0; cloudIdx < clouds.length; cloudIdx++) {
        const cloud = clouds[cloudIdx];
        if (!inView(cloud, perf.cloudDist, 55)) continue;
        const edgeDist = Math.min(
          cloud.posX + CLOUD_WRAP,
          WORLD_END_X + CLOUD_WRAP - cloud.posX,
          cloud.posZ + CLOUD_WRAP,
          WORLD_END_Z + CLOUD_WRAP - cloud.posZ,
        );
        const fade = smooth01(edgeDist / CLOUD_FADE_MARGIN);
        if (fade <= 0.01) continue;
        const puffs = cloud.puffs;
        for (let puffIdx = 0; puffIdx < puffs.length; puffIdx++) {
          const puff = puffs[puffIdx];
          pushInstance(
            cloudList,
            cloud.posX + puff.dx,
            cloud.posY + puff.dy,
            cloud.posZ + puff.dz,
            0, 0, 0, 0,
            puff.width, puff.height, puff.depth,
            PALETTE.cloud, NO_COLOR, NO_COLOR,
            fade, 1,
          );
        }
      }
    }
  }

  function pushCelebrationParticles() {
    const celebration = game.celebration;
    if (!celebration) return;
    const particles = celebration.particles;
    for (let idx = 0; idx < particles.length; idx++) {
      const particle = particles[idx];
      const lifeScale = particle.kind === 'spark'
        ? Math.max(0.05, 1 - particle.age / particle.life)
        : 1;
      pushInstance(
        skyCubeList,
        particle.posX, particle.posY, particle.posZ,
        particle.yaw, particle.pitch, particle.roll, 0,
        particle.scaleX * lifeScale,
        particle.scaleY * lifeScale,
        particle.scaleZ * lifeScale,
        particle.color, NO_COLOR, NO_COLOR, 0, 1,
      );
    }
  }

  const LAMP_GLOW_RADIUS = 5.6;
  const LAMP_GLOW_COLOR = [0.22, 0.17, 0.085];
  const HEADLIGHT_PLAYER_LEN = 22;
  const HEADLIGHT_TRAFFIC_LEN = 14;
  const HEADLIGHT_PLAYER_COLOR = [0.24, 0.22, 0.15];
  const HEADLIGHT_TRAFFIC_COLOR = [0.13, 0.12, 0.08];
  const SIREN_GLOW_RADIUS = 6.8;
  const SIREN_RED_GLOW = [0.25, 0.04, 0.09];
  const SIREN_BLUE_GLOW = [0.04, 0.11, 0.27];
  const HEADLIGHT_CLEARANCE = 0.10;
  const SIREN_GLOW_CLEARANCE = 0.12;
  const CITY_LAMP_GLOW_Y = 0.25;
  const CITY_HEADLIGHT_Y = 0.26;
  const CITY_SIREN_GLOW_Y = 0.27;
  const HEADLIGHT_BEAM_STEPS = 4;

  const carPlaneScratch = {
    sinYaw: 0,
    cosYaw: 0,
    groundY: 0,
    slopeFwd: 0,
    slopeRight: 0,
    pitch: 0,
    roll: 0,
    flatCity: true,
  };

  function computeCarFloorPlane(car) {
    const sinYaw = Math.sin(car.yaw);
    const cosYaw = Math.cos(car.yaw);
    carPlaneScratch.sinYaw = sinYaw;
    carPlaneScratch.cosYaw = cosYaw;
    if (isFlatCityArea(car.posX, car.posZ, 26)) {
      carPlaneScratch.groundY = 0;
      carPlaneScratch.slopeFwd = 0;
      carPlaneScratch.slopeRight = 0;
      carPlaneScratch.pitch = 0;
      carPlaneScratch.roll = 0;
      carPlaneScratch.flatCity = true;
      return carPlaneScratch;
    }
    const groundY = groundHeightAt(car.posX, car.posZ);
    const hFwd = groundHeightAt(car.posX + sinYaw * 1.8, car.posZ + cosYaw * 1.8);
    const hBack = groundHeightAt(car.posX - sinYaw * 1.8, car.posZ - cosYaw * 1.8);
    const hRight = groundHeightAt(car.posX + cosYaw * 1.0, car.posZ - sinYaw * 1.0);
    const hLeft = groundHeightAt(car.posX - cosYaw * 1.0, car.posZ + sinYaw * 1.0);
    carPlaneScratch.groundY = groundY;
    carPlaneScratch.slopeFwd = (hFwd - hBack) / 3.6;
    carPlaneScratch.slopeRight = (hRight - hLeft) / 2.0;
    carPlaneScratch.pitch = Math.atan2(hFwd - hBack, 3.6);
    carPlaneScratch.roll = Math.atan2(hRight - hLeft, 2.0);
    carPlaneScratch.flatCity = false;
    return carPlaneScratch;
  }

  function appendHeadlightCone(mesh, car, plane) {
    const isPlayerCar = car === game.car;
    const frontDist = 2.35;
    const beamLen = isPlayerCar ? HEADLIGHT_PLAYER_LEN : HEADLIGHT_TRAFFIC_LEN;
    const nearHalf = 0.85;
    const farHalf = isPlayerCar ? 4.6 : 3.2;
    const color = isPlayerCar ? HEADLIGHT_PLAYER_COLOR : HEADLIGHT_TRAFFIC_COLOR;
    const baseY = plane.groundY === 0 ? CITY_HEADLIGHT_Y : plane.groundY + HEADLIGHT_CLEARANCE;

    for (let step = 0; step < HEADLIGHT_BEAM_STEPS; step++) {
      const t0 = step / HEADLIGHT_BEAM_STEPS;
      const t1 = (step + 1) / HEADLIGHT_BEAM_STEPS;
      const fwd0 = frontDist + beamLen * t0;
      const fwd1 = frontDist + beamLen * t1;
      const half0 = lerp(nearHalf, farHalf, t0);
      const half1 = lerp(nearHalf, farHalf, t1);
      const fade0 = 1 - t0;
      const fade1 = 1 - t1;
      const r0 = color[0] * fade0, g0 = color[1] * fade0, b0 = color[2] * fade0;
      const r1 = color[0] * fade1, g1 = color[1] * fade1, b1 = color[2] * fade1;

      const nlX = car.posX + plane.sinYaw * fwd0 - plane.cosYaw * half0;
      const nlZ = car.posZ + plane.cosYaw * fwd0 + plane.sinYaw * half0;
      const nrX = car.posX + plane.sinYaw * fwd0 + plane.cosYaw * half0;
      const nrZ = car.posZ + plane.cosYaw * fwd0 - plane.sinYaw * half0;
      const flX = car.posX + plane.sinYaw * fwd1 - plane.cosYaw * half1;
      const flZ = car.posZ + plane.cosYaw * fwd1 + plane.sinYaw * half1;
      const frX = car.posX + plane.sinYaw * fwd1 + plane.cosYaw * half1;
      const frZ = car.posZ + plane.cosYaw * fwd1 - plane.sinYaw * half1;

      let nlY = CITY_HEADLIGHT_Y;
      let nrY = CITY_HEADLIGHT_Y;
      let flY = CITY_HEADLIGHT_Y;
      let frY = CITY_HEADLIGHT_Y;
      if (!plane.flatCity) {
        const sampleY = (worldX, worldZ, fwd, right) => {
          const planeY = baseY + fwd * plane.slopeFwd + right * plane.slopeRight;
          const gY = groundHeightAt(worldX, worldZ);
          const surfY = gY === 0 ? CITY_HEADLIGHT_Y : gY + HEADLIGHT_CLEARANCE;
          return Math.max(planeY, surfY);
        };
        nlY = sampleY(nlX, nlZ, fwd0, -half0);
        nrY = sampleY(nrX, nrZ, fwd0, half0);
        flY = sampleY(flX, flZ, fwd1, -half1);
        frY = sampleY(frX, frZ, fwd1, half1);
      }

      pushGradTri(mesh, nlX, nlY, nlZ, r0, g0, b0, flX, flY, flZ, r1, g1, b1, frX, frY, frZ, r1, g1, b1, MAT_EMISSIVE);
      pushGradTri(mesh, nlX, nlY, nlZ, r0, g0, b0, frX, frY, frZ, r1, g1, b1, nrX, nrY, nrZ, r0, g0, b0, MAT_EMISSIVE);
    }
  }

  function populateNightGlow(mesh, eye, inView) {
    pushInstance(
      haloDiscList,
      eye[0] + MOON_DIR[0] * (MOON_DISTANCE + 4),
      eye[1] + MOON_DIR[1] * (MOON_DISTANCE + 4),
      eye[2] + MOON_DIR[2] * (MOON_DISTANCE + 4),
      MOON_ANGLE, MOON_PITCH, 0, 0,
      MOON_HALO_RADIUS, MOON_HALO_RADIUS, 1,
      MOON_HALO_COLOR, NO_COLOR, NO_COLOR, 0, 1,
    );

    // Lamp & police siren ground pools use GPU-instanced glowDisc (zero per-frame trig loops).
    for (let lampIdx = 0; lampIdx < game.lamps.length; lampIdx++) {
      const lamp = game.lamps[lampIdx];
      if (lamp.knocked || !inView(lamp, perf.cullDist, 8)) continue;
      const poolX = lamp.posX + lamp.sideSign * 0.48;
      const poolZ = lamp.posZ;
      const poolGroundY = isFlatCityArea(poolX, poolZ, 2) ? 0 : groundHeightAt(poolX, poolZ);
      const poolY = poolGroundY === 0 ? CITY_LAMP_GLOW_Y : poolGroundY + 0.08;
      pushInstance(
        glowDiscList,
        poolX, poolY, poolZ,
        0, 0, 0, 0,
        LAMP_GLOW_RADIUS, 1, LAMP_GLOW_RADIUS,
        LAMP_GLOW_COLOR, NO_COLOR, NO_COLOR, 0, 1,
      );
    }

    const sirenFlash = Math.floor(game.time * 9) % 2 === 1;
    for (let carIdx = 0; carIdx < game.cars.length; carIdx++) {
      const car = game.cars[carIdx];
      if (!hasHeadlightsOn(car)) continue;
      // The headlight cone and the siren glow are pools of light on the ground at the car's wheels, where a car in the air or on an obstacle is not.
      if (car.lift > 0 || car.supportTopY > -Infinity) continue;
      const drawDistance = perf.cullDist + (car.kind === 'cop' ? 80 : 0);
      if (car !== game.car && !inView(car, drawDistance, 14)) continue;
      const plane = computeCarFloorPlane(car);
      appendHeadlightCone(mesh, car, plane);
      if (car.police && (car === game.car || game.cops.includes(car))) {
        const centerY = plane.groundY === 0 ? CITY_SIREN_GLOW_Y : plane.groundY + SIREN_GLOW_CLEARANCE;
        pushInstance(
          glowDiscList,
          car.posX, centerY, car.posZ,
          car.yaw, plane.pitch, plane.roll, 0,
          SIREN_GLOW_RADIUS, 1, SIREN_GLOW_RADIUS,
          sirenFlash ? SIREN_RED_GLOW : SIREN_BLUE_GLOW, NO_COLOR, NO_COLOR, 0, 1,
        );
      }
    }
  }

  // Dolphins, dogs, paramotor, and windsurf instance emitters.
  const DOLPHIN_BODY_COLOR = hexToRgb('648099');
  const DOLPHIN_BELLY_COLOR = hexToRgb('c8dce8');
  const DOLPHIN_POD_SIZES = [3, 2, 3, 2, 3, 2];
  const DOLPHIN_PERIMETER = 2 * (WORLD_END_X + WORLD_END_Z);
  const DOLPHIN_POD_SPACING = DOLPHIN_PERIMETER / DOLPHIN_POD_SIZES.length;
  const DOLPHIN_CRUISE_SPEED = 3.5;
  const DOLPHIN_POD_PERIOD = 60;
  const DOLPHIN_JUMP_DURATION = 1.35;
  const DOLPHIN_JUMP_GAP = 0.45;
  const DOLPHIN_OFFSHORE = 28;
  const DOLPHIN_MEMBER_OFFSETS = [
    { along: 0.0, side: 0.0, delay: 0.0 },
    { along: -2.2, side: 2.0, delay: 0.32 },
    { along: -4.2, side: -1.9, delay: 0.64 },
  ];
  const dolphinPoseScratch = { posX: 0, posZ: 0, yaw: 0 };

  function setDolphinPerimeterPose(distAlong, sideOffset, outPose) {
    const wrapped = ((distAlong % DOLPHIN_PERIMETER) + DOLPHIN_PERIMETER) % DOLPHIN_PERIMETER;
    const off = STA.WORLD_PAD + WATER_LINE_OUT + DOLPHIN_OFFSHORE + sideOffset;
    if (wrapped < WORLD_END_X) {
      outPose.posX = wrapped;
      outPose.posZ = -off;
      outPose.yaw = Math.PI / 2;
    } else if (wrapped < WORLD_END_X + WORLD_END_Z) {
      outPose.posX = WORLD_END_X + off;
      outPose.posZ = wrapped - WORLD_END_X;
      outPose.yaw = 0;
    } else if (wrapped < 2 * WORLD_END_X + WORLD_END_Z) {
      outPose.posX = WORLD_END_X - (wrapped - WORLD_END_X - WORLD_END_Z);
      outPose.posZ = WORLD_END_Z + off;
      outPose.yaw = -Math.PI / 2;
    } else {
      outPose.posX = -off;
      outPose.posZ = WORLD_END_Z - (wrapped - 2 * WORLD_END_X - WORLD_END_Z);
      outPose.yaw = Math.PI;
    }
    return outPose;
  }

  function pushDolphins(inView) {
    if (game.night) return;
    const time = game.time;
    for (let podIdx = 0; podIdx < DOLPHIN_POD_SIZES.length; podIdx++) {
      const podCount = DOLPHIN_POD_SIZES[podIdx];
      const phaseOffset = hashUnit(podIdx * 137 + 29) * DOLPHIN_POD_PERIOD;
      const shifted = time + phaseOffset;
      const cycle = Math.floor(shifted / DOLPHIN_POD_PERIOD);
      const localTime = shifted - cycle * DOLPHIN_POD_PERIOD;
      const jumpCount = hashUnit(cycle * 89 + podIdx * 433 + 11) < 0.5 ? 1 : 2;
      const stride = DOLPHIN_JUMP_DURATION + DOLPHIN_JUMP_GAP;
      const maxBoutTime = jumpCount * stride + DOLPHIN_MEMBER_OFFSETS[podCount - 1].delay;
      if (localTime > maxBoutTime) continue;

      const podAlong = podIdx * DOLPHIN_POD_SPACING + time * DOLPHIN_CRUISE_SPEED;
      setDolphinPerimeterPose(podAlong, 0, dolphinPoseScratch);
      if (!inView(dolphinPoseScratch, perf.cullDist, 8)) continue;

      for (let memberIdx = 0; memberIdx < podCount; memberIdx++) {
        const member = DOLPHIN_MEMBER_OFFSETS[memberIdx];
        const memberTime = localTime - member.delay;
        if (memberTime < 0) continue;
        const jumpIdx = Math.floor(memberTime / stride);
        if (jumpIdx >= jumpCount) continue;
        const jumpTime = memberTime - jumpIdx * stride;
        if (jumpTime > DOLPHIN_JUMP_DURATION) continue;
        const prog = jumpTime / DOLPHIN_JUMP_DURATION;
        setDolphinPerimeterPose(podAlong + member.along, member.side, dolphinPoseScratch);
        const posY = WATER_Y - 0.45 + Math.sin(prog * Math.PI) * 2.25;
        const velY = (Math.PI / DOLPHIN_JUMP_DURATION) * Math.cos(prog * Math.PI) * 2.25;
        const pitch = clamp(Math.atan2(velY, DOLPHIN_CRUISE_SPEED * 1.6), -0.85, 0.85);
        pushInstance(
          sceneLists.dolphin,
          dolphinPoseScratch.posX, posY, dolphinPoseScratch.posZ,
          dolphinPoseScratch.yaw, pitch, 0, 0, 1, 1, 1,
          DOLPHIN_BODY_COLOR, DOLPHIN_BELLY_COLOR, NO_COLOR, 0, 0,
        );
      }
    }
  }

  function pushDog(pup) {
    const swing = Math.sin(pup.stride) * 0.14;
    pushInstance(shadowList, pup.posX, 0.245, pup.posZ, pup.yaw, 0, 0, 0, 0.75, 1, 1.15, NO_COLOR, NO_COLOR, NO_COLOR, 0, 0);
    pushInstance(sceneLists.dog, pup.posX, 0.18, pup.posZ, pup.yaw, 0, 0, 0, 1, 1, 1, pup.bodyColor, pup.earColor, NO_COLOR, swing, 0);
  }

  function pushParamotor(craft, showRider) {
    const hover = craft.riding ? Math.sin(game.time * 2.2) * 0.08 : 0;
    const craftY = craft.posY + hover;
    pushInstance(sceneLists.paramotor, craft.posX, craftY, craft.posZ, craft.yaw, craft.pitch, craft.roll, 0, 1, 1, 1, craft.color, craft.accentColor, NO_COLOR, 0, 0);
    if (craft.riding && showRider) {
      const humanList = playerLook.gender === 'dame' ? sceneLists.humanDame : sceneLists.humanGent;
      const skinColor = SKIN_COLORS[playerLook.skin];
      pushInstance(humanList, craft.posX, craftY + 0.10, craft.posZ, craft.yaw, craft.pitch * 0.5, craft.roll * 0.7, 0, 1, 1, 1, PALETTE.mint, skinColor, NO_COLOR, 0, 0);
    }
  }

  function pushWindsurf(board, showRider) {
    const bob = Math.sin(game.time * 2.6) * 0.05;
    const speedRatio = clamp(board.speed / WINDSURF_TOP_SPEED, -0.25, 1);
    const pitch = -speedRatio * 0.08;
    const boardY = WATER_Y + 0.04 + bob;
    const sinYaw = Math.sin(board.yaw);
    const cosYaw = Math.cos(board.yaw);
    pushInstance(sceneLists.windsurfBoard, board.posX, boardY, board.posZ, board.yaw, pitch, board.roll, 0, 1, 1, 1, board.color, NO_COLOR, NO_COLOR, 0, 0);

    const mastX = board.posX + sinYaw * 0.45;
    const mastZ = board.posZ + cosYaw * 0.45;
    const mastBaseY = boardY + 0.16;
    const sailYaw = board.yaw + board.sailTrim;
    const mastPitch = -board.mastTilt;
    pushInstance(sceneLists.windsurfSail, mastX, mastBaseY, mastZ, sailYaw, mastPitch, board.roll, 0, 1, 1, 1, board.sailColor, PALETTE.sunHalo, NO_COLOR, 0, 0);

    const mastLen = 3.30;
    const rolledX = -mastLen * Math.sin(board.roll);
    const rolledY = mastLen * Math.cos(board.roll);
    const pitchedY = rolledY * Math.cos(mastPitch);
    const pitchedZ = -rolledY * Math.sin(mastPitch);
    const sinSail = Math.sin(sailYaw);
    const cosSail = Math.cos(sailYaw);
    const tipX = mastX + rolledX * cosSail + pitchedZ * sinSail;
    const tipY = mastBaseY + pitchedY;
    const tipZ = mastZ - rolledX * sinSail + pitchedZ * cosSail;
    const windBlowAngle = game.windFromAngle + Math.PI + Math.sin(game.time * 7.5) * 0.08;
    pushInstance(sceneLists.windsock, tipX, tipY, tipZ, windBlowAngle, Math.sin(game.time * 9.0) * 0.06, 0, 0, 1, 1, 1, NO_COLOR, NO_COLOR, NO_COLOR, 0, 0);

    if (board.riding && showRider) {
      const riderX = board.posX - sinYaw * 0.55;
      const riderZ = board.posZ - cosYaw * 0.55;
      const humanList = playerLook.gender === 'dame' ? sceneLists.humanDameSwim : sceneLists.humanGentSwim;
      const skinColor = SKIN_COLORS[playerLook.skin];
      pushInstance(humanList, riderX, boardY + 0.175, riderZ, board.yaw, 0, board.roll * 0.7, 0, 1, 1, 1, PALETTE.mint, skinColor, NO_COLOR, 0, 0);
    }
  }

  // Camera projection, rearview PIP, and unified scene pass drawer.
  const mainVpMatrix = new Float32Array(16);
  const rearVpMatrix = new Float32Array(16);
  const eyeUniform = new Float32Array(3);

  const BASE_HALF_FOV_Y = 0.54;
  const MAX_PORTRAIT_HALF_FOV_Y = 0.66;
  const MIN_PORTRAIT_ASPECT_FOR_FOV = 0.5;
  const SATELLITE_HEIGHT_PER_SPEED = (600 * FOOT_TO_M) / FAMILY_CAR_ENGINE.topSpeed;
  const SATELLITE_MIN_HEIGHT = 80 * FOOT_TO_M;
  const SATELLITE_FOG_SCALE = 0.35;
  // The down camera looks from the paraglider pilot's eyes at the ground below. It aims DOWN_LOOK_DIST
  // below the eye and DOWN_LOOK_FORWARD ahead of it; that slight forward tilt keeps the heading at the
  // top of the screen, which a view straight down cannot define.
  const DOWN_LOOK_DIST = 10;
  const DOWN_LOOK_FORWARD = 2.0;
  const SKY_FOG_SCALE = 0.12;
  const CHASE_FAR_DISTANCE = 2000;
  const REARVIEW_BACK_OFFSET = 2.35;
  const REARVIEW_HEIGHT = 1.9;
  const REARVIEW_ROOF_FALLBACK_HEIGHT = 2.2;
  const REARVIEW_TARGET_HEIGHT = 1.35;
  const REARVIEW_LOOK_DIST = 24;
  const REARVIEW_HALF_FOV_Y = 0.42;
  const REARVIEW_SIDE_SLOPE_PAD = 1.25;
  const REARVIEW_MAX_CULL_DIST = 220;
  // POV eye heights are above the actor's ground or water level, measured from the templates in world.js:
  // the human eye boxes sit 1.45 to 1.48 m above the feet, and the sedan's glass cabin spans 1.11 to 1.66 m.
  const CAMERA_MIN_FLOOR_CLEARANCE = 0.4;
  const POV_EYE_HEIGHT_FOOT = 1.5;
  const POV_EYE_HEIGHT_CAR = 1.58;
  const POV_EYE_HEIGHT_WINDSURF = 1.74;
  const POV_EYE_HEIGHT_PARAMOTOR = 1.62;
  // Forward offsets along the actor's heading. The car eye sits at the front of the glass cabin (which ends at 0.61 m),
  // ahead of the roof (which ends at 0.16 m), because an eye farther back showed the roof across the top of the screen
  // and the hood across the bottom 45% (Playwright Chromium, 2026-12-11).
  const POV_EYE_FORWARD_FOOT = 0.18;
  const POV_EYE_FORWARD_CAR = 0.5;
  const POV_EYE_FORWARD_WINDSURF = -0.4;
  const POV_EYE_FORWARD_PARAMOTOR = 0.18;
  const POV_LOOK_DIST = 20;
  const POV_LOOK_DOWN = 0.6;
  // The eye sits inside the car cabin, so the near plane must clear the windshield and roof but not the hood.
  const POV_NEAR_CLIP = 0.15;

  function cameraHalfFovY(aspect) {
    if (aspect >= 1) return BASE_HALF_FOV_Y;
    return Math.min(MAX_PORTRAIT_HALF_FOV_Y, Math.atan(Math.tan(BASE_HALF_FOV_Y) / Math.max(aspect, MIN_PORTRAIT_ASPECT_FOR_FOV)));
  }

  function computeCameraNear(isAerial, cameraPull, eyeY) {
    if (isAerial && cameraPull >= 1) {
      return eyeY > 40 ? Math.min(3.5, 1.4 + (eyeY - 40) * 0.05) : 1.4;
    }
    return clamp(cameraPull * 1.15, 0.42, 1.1);
  }

  function writeViewProjMatrix(outMatrix, eye, targetX, targetY, targetZ, aspect, nearClip, farClip, halfFovY, mirrorX) {
    let zx = eye[0] - targetX;
    let zy = eye[1] - targetY;
    let zz = eye[2] - targetZ;
    const zLen = Math.hypot(zx, zy, zz) || 1;
    zx /= zLen; zy /= zLen; zz /= zLen;

    let xx = zz;
    const xy = 0;
    let xz = -zx;
    const xLen = Math.hypot(xx, xz) || 1;
    xx /= xLen; xz /= xLen;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    const ex = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    const ey = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    const ez = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);

    const focal = 1 / Math.tan(halfFovY);
    const focalX = (mirrorX ? -1 : 1) * (focal / aspect);
    const depthA = (farClip + nearClip) / (nearClip - farClip);
    const depthB = (2 * farClip * nearClip) / (nearClip - farClip);

    outMatrix[0]  = xx * focalX; outMatrix[1]  = yx * focal; outMatrix[2]  = depthA * zx;          outMatrix[3]  = -zx;
    outMatrix[4]  = xy * focalX; outMatrix[5]  = yy * focal; outMatrix[6]  = depthA * zy;          outMatrix[7]  = -zy;
    outMatrix[8]  = xz * focalX; outMatrix[9]  = yz * focal; outMatrix[10] = depthA * zz;          outMatrix[11] = -zz;
    outMatrix[12] = ex * focalX; outMatrix[13] = ey * focal; outMatrix[14] = depthA * ez + depthB; outMatrix[15] = -ez;
    return outMatrix;
  }

  function isRearviewActive() {
    return Boolean(game.car) && !game.demo && game.camMode !== CAMERA_MODE_AERIAL && !game.wasted && !game.celebration;
  }

  function setUniforms(target, vpMatrix, fogScale, passId) {
    const skyColor = game.night ? NIGHT_SKY_COLOR : SKY_COLOR;
    gl.useProgram(target.program);
    gl.uniformMatrix4fv(target.uVP, false, vpMatrix);
    gl.uniform3fv(target.uEye, eyeUniform);
    gl.uniform1f(target.uFogScale, fogScale);
    gl.uniform3f(target.uSkyColor, skyColor[0], skyColor[1], skyColor[2]);
    gl.uniform1f(target.uNight, game.night ? 1.0 : 0.0);
    gl.uniform1f(target.uTime, game.time);
    gl.uniform3f(target.uMoonDir, MOON_DIR[0], MOON_DIR[1], MOON_DIR[2]);
    gl.uniform1f(target.uPass, passId);
  }

  function drawList(list) {
    if (list.count === 0) return;
    const baseBytes = list.first * INSTANCE_BYTES;
    for (const [location, size, offset] of INSTANCE_ATTRIBUTES) {
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, INSTANCE_BYTES, baseBytes + offset * 4);
    }
    gl.drawArraysInstanced(gl.TRIANGLES, list.range.first, list.range.count, list.count);
  }

  function drawScenePass(vpMatrix, sceneFog, showSkyDiscs, fxVerts, glowVerts) {
    // The water surface faces up, so an eye below it sees its back face, which culling would drop.
    const eyeUnderwater = eyeUniform[1] < WATER_Y;
    if (eyeUnderwater) gl.disable(gl.CULL_FACE);
    setUniforms(staticDraw, vpMatrix, sceneFog, PASS_STATIC);
    gl.bindVertexArray(staticDraw.baseVao);
    gl.drawArrays(gl.TRIANGLES, 0, staticDraw.baseVerts);

    // Hardware depth bias separates layered ground/wall decals across the full 2,000-meter
    // draw distance without coplanar 24-bit depth quantization flicker (Chrome Headless
    // D3D11 ANGLE on NVIDIA GeForce GTX 980M, Windows 10 x64, 2026-12-06; see
    // docs/evidence/flashing-and-performance/results.txt).
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(-2.0, -12.0);
    gl.bindVertexArray(staticDraw.decalVao);
    gl.drawArrays(gl.TRIANGLES, 0, staticDraw.decalVerts);

    gl.polygonOffset(-4.0, -24.0);
    gl.bindVertexArray(staticDraw.topDecalVao);
    gl.drawArrays(gl.TRIANGLES, 0, staticDraw.topDecalVerts);

    if (fxVerts > 0) {
      gl.polygonOffset(-6.0, -36.0);
      gl.bindVertexArray(staticDraw.fxVao);
      gl.drawArrays(gl.TRIANGLES, 0, fxVerts);
    }

    setUniforms(instancedDraw, vpMatrix, sceneFog, PASS_INSTANCED);
    gl.bindVertexArray(instancedDraw.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, instancedDraw.instanceGpuBuf.buffer);

    gl.polygonOffset(-6.0, -36.0);
    drawList(shadowList);
    gl.disable(gl.POLYGON_OFFSET_FILL);

    for (let idx = 0; idx < solidSceneLists.length; idx++) {
      drawList(solidSceneLists[idx]);
    }

    gl.uniform1f(instancedDraw.uPass, PASS_SKY);
    gl.uniform1f(instancedDraw.uFogScale, game.night ? NIGHT_SKY_FOG_SCALE : SKY_FOG_SCALE);
    drawList(skyCubeList);
    drawList(cloudList);
    if (showSkyDiscs) {
      gl.uniform1f(instancedDraw.uFogScale, 0.0);
      drawList(moonList);
    }
    gl.bindVertexArray(null);

    if (game.night && (glowDiscList.count > 0 || (showSkyDiscs && haloDiscList.count > 0) || glowVerts > 0)) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);

      setUniforms(instancedDraw, vpMatrix, 0.0, PASS_GLOW);
      gl.bindVertexArray(instancedDraw.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, instancedDraw.instanceGpuBuf.buffer);
      if (showSkyDiscs) {
        drawList(haloDiscList);
      }
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-8.0, -48.0);
      drawList(glowDiscList);
      gl.bindVertexArray(null);

      if (glowVerts > 0) {
        setUniforms(staticDraw, vpMatrix, 0.0, PASS_GLOW);
        gl.bindVertexArray(staticDraw.glowVao);
        gl.drawArrays(gl.TRIANGLES, 0, glowVerts);
        gl.bindVertexArray(null);
      }

      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    if (eyeUnderwater) gl.enable(gl.CULL_FACE);
  }

  const rearEyeScratch = [0, 0, 0];

  function renderFrame(deltaSeconds) {
    const layout = STA.layout;
    const dpr = Math.min(rootScope.devicePixelRatio || 1, perf.dprCap);
    const drawW = Math.max(1, Math.round(layout.canvasWidth * dpr));
    const drawH = Math.max(1, Math.round(layout.canvasHeight * dpr));
    if (drawW !== surface.width || drawH !== surface.height) {
      renderCanvasEl.width = surface.width = drawW;
      renderCanvasEl.height = surface.height = drawH;
      gl.viewport(0, 0, drawW, drawH);
    }

    const actor = getActor();
    const target = getMissionTarget();
    const activeRide = getActiveRide();
    const ridingWindsurf = Boolean(activeRide && activeRide.rideType === 'windsurf');
    const ridingParamotor = Boolean(activeRide && activeRide.rideType === 'paramotor');

    if (activeRide) {
      game.camYaw += angleDiff(game.camYaw, activeRide.yaw) * Math.min(1, deltaSeconds * 5);
    } else if (!(game.player.air && !game.player.air.jump)) {
      game.camYaw = game.player.yaw;
    }

    if (game.demo) {
      if (game.camMode === CAMERA_MODE_CHASE && game.time < DEMO_ROADSIDE_FROM) {
        game.camOrbit = DEMO_CHASE_ORBIT;
      }
    } else if (!game.camDragging && !game.paused) {
      game.camOrbit *= Math.exp(-deltaSeconds * (game.car ? 1.75 : 7));
    }

    const roadside = demoRoadsideEye();
    const celebrating = Boolean(game.celebration);
    const playerAirY = (!activeRide && game.player.air) ? Math.max(0, game.player.air.relY) : 0;
    const groundY = ridingWindsurf ? WATER_Y
      : ridingParamotor ? game.paramotor.posY
      : game.car ? carFloorY(game.car) + game.car.lift
      : groundHeightAt(actor.posX, actor.posZ) + playerAirY;
    const focusY = groundY + (game.car ? 1.15 : ridingWindsurf ? 1.55 : ridingParamotor ? 2.6 : 1.38);
    const aerial = game.camMode === CAMERA_MODE_AERIAL;
    const povActive = game.camMode === CAMERA_MODE_POV && !celebrating && !roadside;
    const downView = game.camMode === CAMERA_MODE_DOWN && ridingParamotor && !celebrating && !roadside;
    // POV and down views both put the eye at the actor's head.
    const eyeAtHead = povActive || downView;

    const camAngle = celebrating
      ? game.celebration.baseYaw + game.celebration.elapsed * CELEBRATION_ORBIT_SPEED
      : roadside ? Math.atan2(actor.posX - roadside.posX, actor.posZ - roadside.posZ)
      : eyeAtHead && activeRide ? activeRide.yaw + game.camOrbit
      : game.camYaw + game.camOrbit;
    viewState.camAngle = camAngle;

    const satelliteHeight = Math.max(SATELLITE_MIN_HEIGHT, game.car ? Math.abs(game.car.speed) * SATELLITE_HEIGHT_PER_SPEED : 0);
    const camDist = celebrating ? CELEBRATION_CAMERA_DISTANCE
      : roadside ? Math.hypot(actor.posX - roadside.posX, actor.posZ - roadside.posZ)
      : aerial ? satelliteHeight
      : game.car ? 10.4 : ridingWindsurf ? 9.0 : ridingParamotor ? 13.5 : 5.7;
    const camLift = celebrating ? CELEBRATION_CAMERA_LIFT
      : roadside ? roadside.posY - focusY
      : aerial ? satelliteHeight
      : game.car ? 4.1 : ridingWindsurf ? 3.5 : ridingParamotor ? 4.8 : 2.85;
    const sinCam = Math.sin(camAngle);
    const cosCam = Math.cos(camAngle);

    let pull = 1;
    for (let stepFrac = 0.12; stepFrac <= 1.001 && !roadside && !eyeAtHead; stepFrac += 0.08) {
      if (isCameraBlocked(actor.posX - sinCam * camDist * stepFrac, focusY + camLift * stepFrac, actor.posZ - cosCam * camDist * stepFrac)) {
        pull = Math.max(0.1, stepFrac - 0.1);
        break;
      }
    }

    let desiredX = actor.posX - sinCam * camDist * pull;
    let desiredZ = actor.posZ - cosCam * camDist * pull;
    // The water surface hides what is under it, so the camera goes under the water with an actor whose focus is under it,
    // and otherwise stays above the water.
    const actorUnderwater = focusY < WATER_Y && !ridingWindsurf && !ridingParamotor && !aerial && !celebrating && !roadside;
    let desiredY = actorUnderwater
      ? clamp(focusY + camLift * pull, groundHeightAt(desiredX, desiredZ) + CAMERA_MIN_FLOOR_CLEARANCE, WATER_Y - CAMERA_MIN_WATER_CLEARANCE)
      : Math.max(WATER_Y + CAMERA_MIN_WATER_CLEARANCE, focusY + camLift * pull);
    if (eyeAtHead) {
      const headingYaw = activeRide ? activeRide.yaw : game.player.yaw;
      const eyeForward = game.car ? POV_EYE_FORWARD_CAR
        : ridingWindsurf ? POV_EYE_FORWARD_WINDSURF
        : ridingParamotor ? POV_EYE_FORWARD_PARAMOTOR
        : POV_EYE_FORWARD_FOOT;
      const eyeHeight = game.car ? POV_EYE_HEIGHT_CAR
        : ridingWindsurf ? POV_EYE_HEIGHT_WINDSURF
        : ridingParamotor ? POV_EYE_HEIGHT_PARAMOTOR
        : POV_EYE_HEIGHT_FOOT;
      desiredX = actor.posX + Math.sin(headingYaw) * eyeForward;
      desiredY = groundY + eyeHeight;
      desiredZ = actor.posZ + Math.cos(headingYaw) * eyeForward;
    }
    const snappedFromCut = !game.camEye;
    // The POV eye follows the actor's head every frame, because any lag would show the inside of the actor's model.
    if (snappedFromCut || pull < 1 || roadside || eyeAtHead) {
      if (!game.camEye) game.camEye = [desiredX, desiredY, desiredZ];
      else {
        game.camEye[0] = desiredX;
        game.camEye[1] = desiredY;
        game.camEye[2] = desiredZ;
      }
      if (snappedFromCut) game.camCut = true;
    } else {
      const blend = Math.min(1, deltaSeconds * (game.car ? 13 : 16));
      game.camEye[0] = lerp(game.camEye[0], desiredX, blend);
      game.camEye[1] = lerp(game.camEye[1], desiredY, blend);
      game.camEye[2] = lerp(game.camEye[2], desiredZ, blend);
    }

    const aspect = drawW / drawH;
    const halfFovY = cameraHalfFovY(aspect);
    const lookAhead = celebrating || aerial || roadside ? 0 : game.car ? 3 : 1.25;
    const farDistance = aerial
      ? Math.max(CHASE_FAR_DISTANCE, game.camEye[1] / Math.sin(Math.PI / 4 - halfFovY) * 1.1)
      : ridingParamotor
        ? Math.max(CHASE_FAR_DISTANCE, game.camEye[1] * 4)
        : CHASE_FAR_DISTANCE;
    const mainNear = eyeAtHead ? POV_NEAR_CLIP : computeCameraNear(aerial, pull, game.camEye[1]);
    const lookTargetX = downView ? game.camEye[0] + sinCam * DOWN_LOOK_FORWARD
      : povActive ? game.camEye[0] + sinCam * POV_LOOK_DIST : actor.posX + sinCam * lookAhead;
    const lookTargetY = downView ? game.camEye[1] - DOWN_LOOK_DIST
      : povActive ? game.camEye[1] - POV_LOOK_DOWN : focusY + 0.24;
    const lookTargetZ = downView ? game.camEye[2] + cosCam * DOWN_LOOK_FORWARD
      : povActive ? game.camEye[2] + cosCam * POV_LOOK_DIST : actor.posZ + cosCam * lookAhead;
    writeViewProjMatrix(
      mainVpMatrix,
      game.camEye,
      lookTargetX,
      lookTargetY,
      lookTargetZ,
      aspect,
      mainNear,
      farDistance,
      halfFovY,
      false,
    );

    const rearviewActive = isRearviewActive() && layout.pipWidth > 0 && layout.pipHeight > 0;
    let rearSin = 0;
    let rearCos = 0;
    let rearMaxSideSlope = 0;
    let rearTargetX = 0;
    let rearTargetY = 0;
    let rearTargetZ = 0;
    if (rearviewActive) {
      const carSin = Math.sin(game.car.yaw);
      const carCos = Math.cos(game.car.yaw);
      rearSin = -carSin;
      rearCos = -carCos;
      const backEyeX = game.car.posX + rearSin * REARVIEW_BACK_OFFSET;
      const backEyeY = Math.max(WATER_Y + CAMERA_MIN_WATER_CLEARANCE, groundY + REARVIEW_HEIGHT);
      const backEyeZ = game.car.posZ + rearCos * REARVIEW_BACK_OFFSET;
      if (isCameraBlocked(backEyeX, backEyeY, backEyeZ)) {
        rearEyeScratch[0] = game.car.posX;
        rearEyeScratch[1] = Math.max(WATER_Y + CAMERA_MIN_WATER_CLEARANCE, groundY + REARVIEW_ROOF_FALLBACK_HEIGHT);
        rearEyeScratch[2] = game.car.posZ;
      } else {
        rearEyeScratch[0] = backEyeX;
        rearEyeScratch[1] = backEyeY;
        rearEyeScratch[2] = backEyeZ;
      }
      rearTargetX = rearEyeScratch[0] + rearSin * REARVIEW_LOOK_DIST;
      rearTargetY = groundY + REARVIEW_TARGET_HEIGHT;
      rearTargetZ = rearEyeScratch[2] + rearCos * REARVIEW_LOOK_DIST;
      rearMaxSideSlope = Math.tan(REARVIEW_HALF_FOV_Y) * (layout.pipWidth / layout.pipHeight) * REARVIEW_SIDE_SLOPE_PAD;
    }

    const maxSideSlope = Math.tan(halfFovY) * aspect * (aerial ? 1.9 : 1.25);
    const extraDist = aerial ? camDist : 0;
    const eye = game.camEye;
    // Looking down, the down camera sees a patch of ground around the point below it, including behind
    // its heading, so it keeps whatever lies within that patch's corner radius, with a margin for tall
    // objects that lean into view from outside it.
    const downReach = (eye[1] - WATER_Y) * Math.tan(halfFovY) * Math.hypot(1, aspect) * 1.2;
    const inMainView = (obj, maxDist, pad) => {
      const deltaX = obj.posX - eye[0];
      const deltaZ = obj.posZ - eye[2];
      if (downView) return Math.hypot(deltaX, deltaZ) <= Math.min(maxDist, downReach) + pad;
      const fwd = deltaX * sinCam + deltaZ * cosCam;
      if (fwd < -pad || fwd > maxDist + extraDist) return false;
      const side = Math.abs(deltaX * cosCam - deltaZ * sinCam);
      return side <= Math.max(pad, fwd * maxSideSlope + pad);
    };
    const inRearView = (obj, maxDist, pad) => {
      const rearLimit = Math.min(maxDist, REARVIEW_MAX_CULL_DIST);
      const deltaX = obj.posX - rearEyeScratch[0];
      const deltaZ = obj.posZ - rearEyeScratch[2];
      const fwd = deltaX * rearSin + deltaZ * rearCos;
      if (fwd < -pad || fwd > rearLimit) return false;
      const side = Math.abs(deltaX * rearCos - deltaZ * rearSin);
      return side <= Math.max(pad, fwd * rearMaxSideSlope + pad);
    };
    const inView = rearviewActive
      ? (obj, maxDist, pad) => inMainView(obj, maxDist, pad) || inRearView(obj, maxDist, pad)
      : inMainView;

    fxMesh.reset();
    glowMesh.reset();
    for (let idx = 0; idx < allLists.length; idx++) {
      allLists[idx].count = 0;
    }

    appendShoreFoam(fxMesh);
    if (game.windsurf) appendWindsurfWake(fxMesh, game.windsurf);
    if (!celebrating) appendBeaconMesh(fxMesh, target);
    if (game.night) populateNightGlow(glowMesh, eye, inView);

    for (let idx = 0; idx < game.peds.length; idx++) {
      const ped = game.peds[idx];
      if (inView(ped, perf.cullDist, 10)) pushHuman(ped, ped.color, ped.gender, ped.skin);
    }
    for (let idx = 0; idx < game.dogs.length; idx++) {
      const pup = game.dogs[idx];
      if (inView(pup, perf.cullDist, 6)) pushDog(pup);
    }
    pushDolphins(inView);

    const crowd = getTrackSpectators();
    for (let idx = 0; idx < crowd.length; idx++) {
      const spec = crowd[idx];
      if (inView(spec, perf.cullDist, 6)) pushSpectator(spec);
    }
    for (let idx = 0; idx < game.cars.length; idx++) {
      const car = game.cars[idx];
      const drawDistance = perf.cullDist + (car.kind === 'cop' ? 80 : 0);
      if (car === game.car || inView(car, drawDistance, 12)) pushCar(car);
    }
    for (let idx = 0; idx < game.lamps.length; idx++) {
      const lamp = game.lamps[idx];
      if (inView(lamp, perf.cullDist, 6)) pushLamp(lamp);
    }
    if (inView(COLA_VENDOR_POS, perf.cullDist, 6)) pushColaVendor();
    if (game.windsurf && (game.windsurf.riding || inView(game.windsurf, perf.cullDist, 8))) {
      pushWindsurf(game.windsurf, !eyeAtHead);
    }
    // The down view looks through the craft's own seat and frame, which would fill the lower half of the screen.
    if (game.paramotor && !downView && (game.paramotor.riding || inView(game.paramotor, perf.cullDist + 100, 12))) {
      pushParamotor(game.paramotor, !eyeAtHead);
    }
    if (!activeRide && !eyeAtHead) {
      pushHuman(game.player, PALETTE.mint, playerLook.gender, playerLook.skin);
    }
    pushSky(eye, inView);
    if (celebrating) pushCelebrationParticles();

    let totalInstances = 0;
    for (let idx = 0; idx < allLists.length; idx++) {
      totalInstances += allLists[idx].count;
    }
    if (uploadData.length < totalInstances * INSTANCE_FLOATS) {
      uploadData = new Float32Array(Math.max(uploadData.length * 2, totalInstances * INSTANCE_FLOATS));
    }
    let instOffset = 0;
    for (let idx = 0; idx < allLists.length; idx++) {
      const list = allLists[idx];
      if (list.count > 0) {
        uploadData.set(list.data.subarray(0, list.count * INSTANCE_FLOATS), instOffset * INSTANCE_FLOATS);
      }
      list.first = instOffset;
      instOffset += list.count;
    }

    const fxVerts = fxMesh.vertexCount();
    const glowVerts = glowMesh.vertexCount();
    uploadDynamicFloats(staticDraw.fxGpuBuf, fxMesh.view());
    uploadDynamicFloats(instancedDraw.instanceGpuBuf, uploadData.subarray(0, totalInstances * INSTANCE_FLOATS));
    if (game.night && glowVerts > 0) {
      uploadDynamicFloats(staticDraw.glowGpuBuf, glowMesh.view());
    }

    // Below the water surface, the background past the sea floor and the surface is murk, not sky.
    const activeSky = eye[1] < WATER_Y ? (game.night ? UNDERWATER_NIGHT_COLOR : UNDERWATER_DAY_COLOR)
      : game.night ? NIGHT_SKY_COLOR : SKY_COLOR;
    gl.clearColor(activeSky[0], activeSky[1], activeSky[2], 1);
    eyeUniform[0] = eye[0];
    eyeUniform[1] = eye[1];
    eyeUniform[2] = eye[2];
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const sceneFog = aerial ? SATELLITE_FOG_SCALE : 1.0;
    drawScenePass(mainVpMatrix, sceneFog, !aerial, fxVerts, glowVerts);

    if (rearviewActive) {
      const pipX = Math.max(0, Math.round((layout.pipLeft - layout.canvasLeft) * dpr));
      const pipW = Math.min(drawW - pipX, Math.max(1, Math.round(layout.pipWidth * dpr)));
      const pipH = Math.max(1, Math.round(layout.pipHeight * dpr));
      const pipBottom = Math.round((layout.pipTop + layout.pipHeight - layout.canvasTop) * dpr);
      const pipY = Math.max(0, drawH - pipBottom);
      const clampedPipH = Math.min(drawH - pipY, pipH);
      if (pipW > 0 && clampedPipH > 0) {
        writeViewProjMatrix(
          rearVpMatrix,
          rearEyeScratch,
          rearTargetX, rearTargetY, rearTargetZ,
          pipW / clampedPipH,
          0.6,
          CHASE_FAR_DISTANCE,
          REARVIEW_HALF_FOV_Y,
          true,
        );
        eyeUniform[0] = rearEyeScratch[0];
        eyeUniform[1] = rearEyeScratch[1];
        eyeUniform[2] = rearEyeScratch[2];
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(pipX, pipY, pipW, clampedPipH);
        gl.viewport(pipX, pipY, pipW, clampedPipH);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.frontFace(gl.CW);

        drawScenePass(rearVpMatrix, 1.0, true, fxVerts, glowVerts);

        gl.frontFace(gl.CCW);
        gl.disable(gl.SCISSOR_TEST);
        gl.viewport(0, 0, drawW, drawH);
      }
    }
  }

  Object.assign(STA, {
    perf,
    viewState,
    isRearviewActive,
    initRenderer,
    renderFrame,
  });
}(window));
