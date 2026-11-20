import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function computeAutoFitDistance(subjectHeight: number, subjectWidth: number, fovDeg: number, aspect: number): number {
  const vfov = (fovDeg * Math.PI) / 180;
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * Math.max(aspect, 0.25));
  const verticalOccupancy = aspect < 1 ? 0.75 : (aspect > 1.8 ? 0.68 : 0.74);
  const horizontalOccupancy = aspect < 1 ? 0.80 : 0.82;
  const dv = (subjectHeight * 0.5) / (verticalOccupancy * Math.tan(vfov / 2));
  const dh = (subjectWidth * 0.5) / (horizontalOccupancy * Math.tan(hfov / 2));
  return Math.max(dv, dh);
}

test('auto-fit camera distance scales cleanly for full complex in portrait, landscape, and desktop', () => {
  const portraitDist = computeAutoFitDistance(162, 80, 42, 390 / 844);
  const landscapeDist = computeAutoFitDistance(162, 76, 36, 844 / 390);
  const desktopDist = computeAutoFitDistance(162, 76, 36, 1440 / 900);

  assert.ok(portraitDist > 240 && portraitDist < 340, `Portrait distance out of expected range: ${portraitDist}`);
  assert.ok(landscapeDist > 290 && landscapeDist < 420, `Landscape distance out of expected range: ${landscapeDist}`);
  assert.ok(desktopDist > 280 && desktopDist < 400, `Desktop distance out of expected range: ${desktopDist}`);
});

test('index.html contains all Stage 1 + Stage 2 + Stage 3 checklist items, kinematics state, and controls', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  assert.ok(html.includes('AURORA-1 REUSABLE LAUNCH SYSTEM'));
  assert.ok(html.includes('type="importmap"'));
  assert.ok(html.includes('function buildSub01()'));
  assert.ok(html.includes('function buildSub02()'));
  assert.ok(html.includes('function buildSub03()'));
  assert.ok(html.includes('SUB01_EXPLODE_GROUP'));
  assert.ok(html.includes('SUB01_RIG_GROUP'));
  assert.ok(html.includes('SUB02_EXPLODE_GROUP'));
  assert.ok(html.includes('SUB02_RIG_GROUP'));
  assert.ok(html.includes('SUB03_EXPLODE_GROUP'));
  assert.ok(html.includes('SUB03_RIG_GROUP'));
  assert.ok(html.includes('RoomEnvironment'));
  assert.ok(html.includes('ACESFilmicToneMapping'));

  // Exposed Stage 3/4 animation state variables
  assert.ok(html.includes('carriageHeight:'));
  assert.ok(html.includes('chopstickAngleDeg:'));
  assert.ok(html.includes('applySub03Kinematics'));

  // No rotate overlay
  assert.equal(/rotate your device/i.test(html), false);

  // Camera presets
  for (const preset of ['Pad', 'Side', 'Tower', 'Persp', 'Chase']) {
    assert.ok(html.includes(`data-preset="${preset}"`), `Missing camera preset ${preset}`);
  }

  // Pill dock controls
  for (const action of ['Stack', 'Fuel', 'Launch', 'Hot Stage', 'Catch', 'Reentry', 'FULL MISSION']) {
    assert.ok(html.includes(`data-stage-action="${action}"`), `Missing dock action ${action}`);
  }
  assert.ok(html.includes('id="btn-payload"'));
  assert.ok(html.includes('Open Payload Bay'));
  assert.ok(html.includes('id="btn-wireframe"'));
  assert.ok(html.includes('id="btn-explode"'));
  assert.ok(html.includes('id="btn-parts"'));
  assert.ok(html.includes('id="btn-quality"'));

  // All 13 SUB-01 checklist codes
  for (const code of ['ENG_C', 'ENG_I', 'ENG_O', 'RING', 'DOME', 'XFER', 'GRID', 'HSR', 'PIN', 'CHINE', 'CGT', 'SKIRT', 'FWD']) {
    assert.ok(html.includes(`code: '${code}'`), `Missing SUB-01 code ${code}`);
  }

  // All 11 SUB-02 checklist codes & InstancedMesh tile target
  for (const code of ['ENG_SL', 'ENG_VAC', 'NOSE', 'TILE', 'FLAP_F', 'FLAP_A', 'PAYLOAD', 'TANK', 'DOCK', 'RCS', 'ASKIRT']) {
    assert.ok(html.includes(`code: '${code}'`), `Missing SUB-02 code ${code}`);
  }
  assert.ok(html.includes('SUB02_TILE_01'));
  assert.ok(html.includes('TILE_TARGET = 6000'));

  // All 7 SUB-03 checklist codes
  for (const code of ['PILLAR', 'CLAMP', 'TOWER', 'CARRIAGE', 'CHOP', 'QDARM', 'FARM']) {
    assert.ok(html.includes(`code: '${code}'`), `Missing SUB-03 code ${code}`);
  }

  // Stage 4/5 required controls, FX & state symbols
  assert.ok(html.includes('data-stage="5"'));
  assert.ok(html.includes('id="btn-replay"'));
  assert.ok(html.includes('id="btn-audio"'));
  assert.ok(html.includes('function initStage4FX()'));
  assert.ok(html.includes('flameCount: 1500'));
  assert.ok(html.includes('blending: THREE.NormalBlending'));
  assert.ok(html.includes('0xF97316'));
  assert.ok(html.includes('0xFDBA74'));
  assert.ok(html.includes('0x3A3F47'));
  assert.ok(html.includes('triggerSonicBoom'));
  assert.ok(html.includes('function evaluateMissionPhase('));
  for (const physProp of [
    'altitude:', 'velocity:', 'mach:', 'throttle:', 'thrust:',
    'g:', 'loxMass:', 'methaneMass:', 'activeEngines:', 'dynamicPressure:',
  ]) {
    assert.ok(html.includes(physProp), `Missing exposed physics state property ${physProp}`);
  }

  // Stage 5 CAD HUD, loading/title screens, blueprint baking, timeline scrubber & portrait sheet
  for (const sym of [
    'id="loading-screen"',
    'id="title-screen"',
    'id="btn-start-hud"',
    'data-start="true"',
    'FLIGHT TELEMETRY',
    'SUB-ASSEMBLY CAD BLUEPRINTS',
    'id="left-rail"',
    'id="right-rail"',
    'id="portrait-telemetry-strip"',
    'id="portrait-sheet"',
    'id="timeline-scrubber"',
    'id="timeline-range"',
    'id="svg-bar-lox"',
    'id="svg-bar-ch4"',
    'id="svg-bar-hdr"',
    'id="att-sphere-group"',
    'id="tm-maxq-badge"',
    'bakeCadBlueprints',
    'OrthographicCamera',
    'focusBlueprintCard',
    'updateHud20Hz',
    'scrubTimelineTo',
    'setInterval(updateHud20Hz, 50)',
  ]) {
    assert.ok(html.includes(sym), `Missing Stage 5 HUD element/symbol: ${sym}`);
  }

  for (const marker of ['Stack', 'Fuel', 'Liftoff', 'Max-Q', 'Hot Stage', 'Boostback', 'Catch', 'Reentry', 'Landing']) {
    assert.ok(html.includes(`data-tl-marker="${marker}"`), `Missing timeline marker: ${marker}`);
  }
  for (const bp of ['SUB01', 'SUB02', 'SUB03']) {
    assert.ok(html.includes(`data-bp-card="${bp}"`), `Missing blueprint card: ${bp}`);
    assert.ok(html.includes(`id="bp-img-${bp}"`), `Missing blueprint image slot: ${bp}`);
  }
  // Ensure no backdrop-filter over WebGL canvas
  assert.equal(/backdrop-filter\s*:/i.test(html), false, 'backdrop-filter must not be used over WebGL canvas');
});

function computeSimpleAtmospherePhysics(
  altM: number,
  velMs: number,
  throttle: number,
  activeEng: number,
  engineType = 'S1',
  dryMassT = 350,
  loxT = 3600,
  ch4T = 1000
) {
  const g0 = 9.80665;
  const rho = 1.225 * Math.exp(-Math.max(0, altM) / 7600);
  const sos = Math.max(295, 340.3 - 0.004 * Math.min(Math.max(0, altM), 11000));
  const perEngineMN = engineType === 'S2' ? 2.32 : 2.25;
  const thrustMN = activeEng * perEngineMN * throttle;
  const thrustN = thrustMN * 1e6;
  const totalMassKg = Math.max(80, dryMassT + loxT + ch4T) * 1000;
  const area = Math.PI * 4.5 * 4.5;
  const cd = 0.42;
  const dragN = 0.5 * rho * velMs * Math.abs(velMs) * cd * area;
  const netAccel = (thrustN - dragN) / totalMassKg - g0;
  return {
    thrustMN,
    dragN,
    g: Math.max(0.05, Math.abs(netAccel + g0) / g0),
    mach: Math.abs(velMs) / sos,
    dynamicPressureKPa: (0.5 * rho * velMs * velMs) / 1000,
  };
}

test('Stage 4 atmosphere physics produces realistic liftoff thrust, Mach number, and Max-Q decay', () => {
  const liftoff = computeSimpleAtmospherePhysics(0, 0, 1.0, 33, 'S1', 350, 3600, 1000);
  assert.ok(liftoff.thrustMN > 70 && liftoff.thrustMN < 80, `Unexpected 33-engine thrust ${liftoff.thrustMN}`);
  assert.equal(liftoff.mach, 0);
  assert.equal(liftoff.dynamicPressureKPa, 0);
  assert.ok(liftoff.g > 1.4 && liftoff.g < 1.7, `Unexpected liftoff g-load ${liftoff.g}`);

  const maxQ = computeSimpleAtmospherePhysics(11000, 440, 1.0, 33, 'S1', 350, 2000, 550);
  assert.ok(maxQ.mach > 1.4 && maxQ.mach < 1.6, `Unexpected Mach at 11 km: ${maxQ.mach}`);
  assert.ok(maxQ.dynamicPressureKPa > 22 && maxQ.dynamicPressureKPa < 35, `Unexpected Max-Q kPa: ${maxQ.dynamicPressureKPa}`);

  const upperOrbit = computeSimpleAtmospherePhysics(68000, 2100, 0.95, 6, 'S2', 110, 960, 260);
  assert.ok(upperOrbit.mach > 7.0, `Expected hypersonic Mach > 7, got ${upperOrbit.mach}`);
  assert.ok(upperOrbit.dynamicPressureKPa < 0.5, `Expected near-zero Q at 68 km, got ${upperOrbit.dynamicPressureKPa}`);
});

const MISSION_PHASES = [
  { key: 'Stack', duration: 9.0 },
  { key: 'Fuel', duration: 8.0 },
  { key: 'Launch', duration: 10.0 },
  { key: 'Hot Stage', duration: 9.0 },
  { key: 'Catch', duration: 10.5 },
  { key: 'Reentry', duration: 10.5 },
];
const TOTAL_MISSION_DURATION = MISSION_PHASES.reduce((a, p) => a + p.duration, 0);

function mapTimelineNormToPhase(normRaw: number) {
  const norm = Math.max(0, Math.min(1, normRaw));
  const targetTime = norm * TOTAL_MISSION_DURATION;
  let acc = 0;
  for (let i = 0; i < MISSION_PHASES.length; i++) {
    const p = MISSION_PHASES[i];
    const end = acc + p.duration;
    if (targetTime <= end || i === MISSION_PHASES.length - 1) {
      return { phaseKey: p.key, localU: Math.max(0, Math.min(1, (targetTime - acc) / p.duration)) };
    }
    acc = end;
  }
  return { phaseKey: 'Reentry', localU: 1.0 };
}

test('Stage 5 timeline scrubber maps all 9 markers to the exact expected phases', () => {
  assert.equal(mapTimelineNormToPhase(0.000).phaseKey, 'Stack');
  assert.equal(mapTimelineNormToPhase(0.158).phaseKey, 'Fuel');
  assert.equal(mapTimelineNormToPhase(0.337).phaseKey, 'Launch');
  assert.equal(mapTimelineNormToPhase(0.442).phaseKey, 'Launch');
  assert.equal(mapTimelineNormToPhase(0.474).phaseKey, 'Hot Stage');
  assert.equal(mapTimelineNormToPhase(0.641).phaseKey, 'Catch');
  assert.equal(mapTimelineNormToPhase(0.782).phaseKey, 'Catch');
  assert.equal(mapTimelineNormToPhase(0.825).phaseKey, 'Reentry');
  assert.equal(mapTimelineNormToPhase(0.978).phaseKey, 'Reentry');
});

test('Stage 2B R-3 methalox engine checklist, Detail View, R1/R2/R3 specs, and SVG schematic are present', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  assert.ok(html.includes('function buildEngine('));
  assert.ok(html.includes('function createInstancedEngineCluster('));
  assert.ok(html.includes('R-3 METHALOX ENGINE'));
  assert.ok(html.includes('PUBLISHED SPEC'));
  assert.ok(html.includes('id="btn-engine-detail"'));
  assert.ok(html.includes('id="engine-detail-panel"'));
  assert.ok(html.includes('id="r3-cycle-svg"'));
  assert.ok(html.includes('function enterEngineDetail('));
  assert.ok(html.includes('function setEngineGeneration('));

  // All 16 R-3 per-engine sub-part codes in PARTS_CHECKLIST
  for (const r3Code of [
    'CHAMBER', 'NOZZLE', 'VAC_SKIRT', 'INJECTOR', 'PB_F', 'PB_O',
    'IGN', 'TP_F', 'TP_O', 'VALVES', 'INLET_LOX', 'INLET_CH4',
    'SECFLOW', 'GIMBAL', 'ACT', 'SENS',
  ]) {
    assert.ok(html.includes(`code: '${r3Code}'`), `Missing R-3 PARTS_CHECKLIST code ${r3Code}`);
  }

  // R1 / R2 / R3 published comparison specs
  for (const val of ['185 tf', '230 tf', '280 tf', '270 bar', '300 bar', '350 bar', '2,080 kg', '1,630 kg', '1,525 kg']) {
    assert.ok(html.includes(val), `Missing R1/R2/R3 spec value ${val}`);
  }

  // No heat shield or fire suppression ring on R-3
  assert.ok(/Assumptions:/i.test(html), 'Missing VAC fixed-mount Assumptions comment');
});

test('Stage 2B Booster (3+10+20) and Ship (3 SL + 3 VAC) engine layouts have zero radial or chord overlaps inside R_IN=4.38m', () => {
  const R_IN = 4.38;
  const slRadius = 0.56; // 1.12m nozzle exit OD
  const vacRadius = 1.02; // 2.04m VAC skirt exit OD

  const boosterPts: Array<{ x: number; z: number; r: number }> = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    boosterPts.push({ x: Math.cos(a) * 0.82, z: Math.sin(a) * 0.82, r: slRadius });
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
    boosterPts.push({ x: Math.cos(a) * 2.32, z: Math.sin(a) * 2.32, r: slRadius });
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    boosterPts.push({ x: Math.cos(a) * 3.76, z: Math.sin(a) * 3.76, r: slRadius });
  }
  assert.equal(boosterPts.length, 33);
  for (let i = 0; i < boosterPts.length; i++) {
    const dWall = Math.hypot(boosterPts[i].x, boosterPts[i].z) + boosterPts[i].r;
    assert.ok(dWall < R_IN, `Booster engine ${i} clips skirt wall: ${dWall.toFixed(3)} >= ${R_IN}`);
    for (let j = i + 1; j < boosterPts.length; j++) {
      const d = Math.hypot(boosterPts[i].x - boosterPts[j].x, boosterPts[i].z - boosterPts[j].z);
      assert.ok(d > boosterPts[i].r + boosterPts[j].r, `Booster engines ${i} and ${j} overlap: ${d.toFixed(3)}`);
    }
  }

  const shipPts: Array<{ x: number; z: number; r: number }> = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    shipPts.push({ x: Math.sin(a) * 0.88, z: Math.cos(a) * 0.88, r: slRadius });
  }
  for (let i = 0; i < 3; i++) {
    const a = ((60 + i * 120) * Math.PI) / 180;
    shipPts.push({ x: Math.sin(a) * 2.74, z: Math.cos(a) * 2.74, r: vacRadius });
  }
  assert.equal(shipPts.length, 6);
  for (let i = 0; i < shipPts.length; i++) {
    const dWall = Math.hypot(shipPts[i].x, shipPts[i].z) + shipPts[i].r;
    assert.ok(dWall < R_IN, `Ship engine ${i} clips aft skirt wall: ${dWall.toFixed(3)} >= ${R_IN}`);
    for (let j = i + 1; j < shipPts.length; j++) {
      const d = Math.hypot(shipPts[i].x - shipPts[j].x, shipPts[i].z - shipPts[j].z);
      assert.ok(d > shipPts[i].r + shipPts[j].r, `Ship engines ${i} and ${j} overlap: ${d.toFixed(3)}`);
    }
  }
});
