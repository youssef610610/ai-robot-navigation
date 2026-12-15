"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import { useTheme } from "@/components/layout/ThemeProvider";
import {
  createFloorTileTexture,
  createRobotRover,
  createStartPad,
  createStoneWallTextures,
  type RobotRig,
} from "@/features/simulator/three/mazeAssets";

export interface JourneyGoal {
  id: number;
  code: string;
  label: string;
  shortLabel: string;
  pos: [number, number];
  colorHex: number;
  cssColor: string;
}

export const HOME_MAZE_GRID: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1],
  [1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1],
  [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1],
  [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export const HOME_START_POS: [number, number] = [1, 1];

export const JOURNEY_GOALS: JourneyGoal[] = [
  {
    id: 0,
    code: "01",
    label: "Platform Overview",
    shortLabel: "Overview",
    pos: [5, 5],
    colorHex: 0x0ea5e9,
    cssColor: "#0ea5e9",
  },
  {
    id: 1,
    code: "02",
    label: "4-Stage AI Pipeline",
    shortLabel: "Pipeline",
    pos: [1, 13],
    colorHex: 0x8b5cf6,
    cssColor: "#8b5cf6",
  },
  {
    id: 2,
    code: "03",
    label: "Random Forest ML Cost",
    shortLabel: "ML Risk",
    pos: [5, 10],
    colorHex: 0xf59e0b,
    cssColor: "#f59e0b",
  },
  {
    id: 3,
    code: "04",
    label: "5 Search Algorithms",
    shortLabel: "Algorithms",
    pos: [9, 1],
    colorHex: 0x10b981,
    cssColor: "#10b981",
  },
  {
    id: 4,
    code: "05",
    label: "Engineering Team",
    shortLabel: "Team",
    pos: [9, 13],
    colorHex: 0x06b6d4,
    cssColor: "#06b6d4",
  },
];

export function findMazePath(
  from: [number, number],
  to: [number, number],
): Array<[number, number]> {
  const rows = HOME_MAZE_GRID.length;
  const cols = HOME_MAZE_GRID[0].length;
  const queue: Array<[number, number]> = [from];
  const parent = new Map<string, [number, number] | null>();
  const keyOf = (r: number, c: number) => `${r},${c}`;
  parent.set(keyOf(from[0], from[1]), null);

  const dirs: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) {
      break;
    }
    if (current[0] === to[0] && current[1] === to[1]) {
      const path: Array<[number, number]> = [];
      let cursor: [number, number] | null = current;
      while (cursor) {
        path.push(cursor);
        cursor = parent.get(keyOf(cursor[0], cursor[1])) ?? null;
      }
      path.reverse();
      return path;
    }

    for (const [dr, dc] of dirs) {
      const nr = current[0] + dr;
      const nc = current[1] + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
        continue;
      }
      if (HOME_MAZE_GRID[nr][nc] === 1) {
        continue;
      }
      const nKey = keyOf(nr, nc);
      if (parent.has(nKey)) {
        continue;
      }
      parent.set(nKey, current);
      queue.push([nr, nc]);
    }
  }

  return [from, to];
}

interface ColoredBeaconRig {
  goalId: number;
  group: THREE.Group;
  crystal: THREE.Mesh;
  ring: THREE.Mesh;
  pillar: THREE.Mesh;
  crystalMat: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshBasicMaterial;
  pillarMat: THREE.MeshBasicMaterial;
  baseColor: number;
}

function createColoredBeacon(goal: JourneyGoal): ColoredBeaconRig {
  const group = new THREE.Group();

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.46, 0.06, 28),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      metalness: 0.65,
    }),
  );
  pad.position.y = 0.03;
  group.add(pad);

  const ringMat = new THREE.MeshBasicMaterial({
    color: goal.colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 32), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.07;
  group.add(ring);

  const crystalMat = new THREE.MeshStandardMaterial({
    color: goal.colorHex,
    emissive: goal.colorHex,
    emissiveIntensity: 1.0,
    roughness: 0.15,
    metalness: 0.25,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalMat);
  crystal.position.y = 0.64;
  crystal.castShadow = true;
  group.add(crystal);

  const pillarMat = new THREE.MeshBasicMaterial({
    color: goal.colorHex,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.3, 2.2, 20, 1, true),
    pillarMat,
  );
  pillar.position.y = 1.1;
  group.add(pillar);

  return {
    goalId: goal.id,
    group,
    crystal,
    ring,
    pillar,
    crystalMat,
    ringMat,
    pillarMat,
    baseColor: goal.colorHex,
  };
}

function isWallAtWorld(worldX: number, worldZ: number, margin: number): boolean {
  const rows = HOME_MAZE_GRID.length;
  const cols = HOME_MAZE_GRID[0].length;
  const offsets = [-margin, margin];
  for (const ox of offsets) {
    for (const oz of offsets) {
      const col = Math.round(worldX + ox + (cols - 1) / 2);
      const row = Math.round(worldZ + oz + (rows - 1) / 2);
      if (row < 0 || row >= rows || col < 0 || col >= cols) {
        return true;
      }
      if (HOME_MAZE_GRID[row][col] === 1) {
        return true;
      }
    }
  }
  return false;
}

function computeSafeChaseDistance(
  posX: number,
  posZ: number,
  sinYaw: number,
  cosYaw: number,
  maxDist: number,
): number {
  const steps = 12;
  let safeDist = 0.28;
  for (let i = 1; i <= steps; i += 1) {
    const candidate = 0.28 + ((maxDist - 0.28) * i) / steps;
    const sampleX = posX - sinYaw * candidate;
    const sampleZ = posZ - cosYaw * candidate;
    if (isWallAtWorld(sampleX, sampleZ, 0.22)) {
      break;
    }
    safeDist = candidate;
  }
  return safeDist;
}

function cellToWorld(row: number, col: number): { x: number; z: number } {
  const rows = HOME_MAZE_GRID.length;
  const cols = HOME_MAZE_GRID[0].length;
  return {
    x: col - (cols - 1) / 2,
    z: row - (rows - 1) / 2,
  };
}

function disposeGroup(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((mat) => mat.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}

interface HomeMazeStage3DProps {
  robotPos: [number, number];
  activePath: Array<[number, number]>;
  targetGoalId: number | null;
  visitedGoalIds: number[];
  isCameraLocking: boolean;
  isDriving: boolean;
  hasStarted: boolean;
  desiredHeadingYaw: number | null;
  onCameraLocked: () => void;
  onSelectGoal: (goalId: number) => void;
}

export function HomeMazeStage3D({
  robotPos,
  activePath,
  targetGoalId,
  visitedGoalIds,
  isCameraLocking,
  isDriving,
  hasStarted,
  desiredHeadingYaw,
  onCameraLocked,
  onSelectGoal,
}: HomeMazeStage3DProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const mazeGroupRef = useRef<THREE.Group | null>(null);
  const pathGroupRef = useRef<THREE.Group | null>(null);
  const robotRigRef = useRef<RobotRig | null>(null);
  const beaconsRef = useRef<ColoredBeaconRig[]>([]);

  const robotTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const robotYawRef = useRef<number>(Math.PI / 2);
  const chaseYawRef = useRef<number>(Math.PI / 2);
  const chaseLookRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.5, 0));
  const lockNotifiedRef = useRef<boolean>(false);
  const stateRef = useRef({
    targetGoalId,
    visitedGoalIds,
    isCameraLocking,
    isDriving,
    hasStarted,
    desiredHeadingYaw,
    onCameraLocked,
    onSelectGoal,
  });
  stateRef.current = {
    targetGoalId,
    visitedGoalIds,
    isCameraLocking,
    isDriving,
    hasStarted,
    desiredHeadingYaw,
    onCameraLocked,
    onSelectGoal,
  };

  useEffect(() => {
    if (isCameraLocking) {
      lockNotifiedRef.current = false;
    }
  }, [isCameraLocking, targetGoalId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 720;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    camera.position.set(10.5, 13.5, 12.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = 2.6;
    controls.maxDistance = 36;
    controls.target.set(0, 0, 0);
    controls.update();

    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.55);
    sunLight.position.set(14, 24, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 70;
    sunLight.shadow.camera.left = -20;
    sunLight.shadow.camera.right = 20;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -20;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-14, 12, -14);
    scene.add(rimLight);

    const mazeGroup = new THREE.Group();
    const pathGroup = new THREE.Group();
    scene.add(mazeGroup);
    scene.add(pathGroup);
    mazeGroupRef.current = mazeGroup;
    pathGroupRef.current = pathGroup;

    const startPad = createStartPad();
    const sw = cellToWorld(HOME_START_POS[0], HOME_START_POS[1]);
    startPad.position.set(sw.x, 0, sw.z);
    scene.add(startPad);

    const beacons: ColoredBeaconRig[] = [];
    for (const goal of JOURNEY_GOALS) {
      const rig = createColoredBeacon(goal);
      const gw = cellToWorld(goal.pos[0], goal.pos[1]);
      rig.group.position.set(gw.x, 0, gw.z);
      scene.add(rig.group);
      beacons.push(rig);
    }
    beaconsRef.current = beacons;

    const robotRig = createRobotRover();
    robotRig.group.position.set(sw.x, 0, sw.z);
    robotRig.group.rotation.y = Math.PI / 2;
    robotTargetRef.current.set(sw.x, 0, sw.z);
    scene.add(robotRig.group);
    robotRigRef.current = robotRig;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();
    let pointerDown = { x: 0, y: 0 };

    const handlePointerDown = (event: PointerEvent) => {
      pointerDown = { x: event.clientX, y: event.clientY };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 8) {
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.ray.intersectPlane(hitPlane, hitPoint);
      if (!hit) {
        return;
      }
      for (const goal of JOURNEY_GOALS) {
        const gw = cellToWorld(goal.pos[0], goal.pos[1]);
        if (Math.hypot(hitPoint.x - gw.x, hitPoint.z - gw.z) < 0.95) {
          stateRef.current.onSelectGoal(goal.id);
          return;
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) {
        return;
      }
      const nextW = container.clientWidth || 1200;
      const nextH = container.clientHeight || 720;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const {
        targetGoalId: activeTarget,
        visitedGoalIds: visited,
        isCameraLocking: locking,
        isDriving: driving,
        hasStarted: started,
        desiredHeadingYaw: headingYaw,
      } = stateRef.current;

      if (robotRigRef.current) {
        const rig = robotRigRef.current;
        const pos = rig.group.position;
        const target = robotTargetRef.current;
        const dx = target.x - pos.x;
        const dz = target.z - pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.005) {
          pos.x += dx * 0.26;
          pos.z += dz * 0.26;
          const desiredYaw = Math.atan2(dx, dz);
          let deltaYaw = desiredYaw - robotYawRef.current;
          while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
          while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
          robotYawRef.current += deltaYaw * 0.34;
          rig.group.rotation.y = robotYawRef.current;
          for (const wheel of rig.wheels) {
            wheel.rotation.x += dist * 0.7;
          }
        } else {
          pos.x = target.x;
          pos.z = target.z;
          if (locking && headingYaw !== null) {
            let alignDelta = headingYaw - robotYawRef.current;
            while (alignDelta > Math.PI) alignDelta -= Math.PI * 2;
            while (alignDelta < -Math.PI) alignDelta += Math.PI * 2;
            robotYawRef.current += alignDelta * 0.22;
            rig.group.rotation.y = robotYawRef.current;
          }
        }

        rig.lidarTurret.rotation.y = elapsed * 4.2;

        const targetChaseYaw =
          locking && headingYaw !== null ? headingYaw : robotYawRef.current;
        let chaseDelta = targetChaseYaw - chaseYawRef.current;
        while (chaseDelta > Math.PI) chaseDelta -= Math.PI * 2;
        while (chaseDelta < -Math.PI) chaseDelta += Math.PI * 2;
        if (driving) {
          chaseYawRef.current = robotYawRef.current;
        } else {
          chaseYawRef.current += chaseDelta * (locking ? 0.22 : 0.16);
        }

        const sinYaw = Math.sin(chaseYawRef.current);
        const cosYaw = Math.cos(chaseYawRef.current);

        const isPortrait = camera.aspect < 0.85;
        const desiredFov =
          started || locking
            ? isPortrait
              ? 68
              : 56
            : isPortrait
              ? 58
              : 42;
        if (Math.abs(camera.fov - desiredFov) > 0.05) {
          camera.fov += (desiredFov - camera.fov) * 0.1;
          camera.updateProjectionMatrix();
        }

        if (locking || driving || started) {
          controls.enabled = false;
          const safeDist = computeSafeChaseDistance(pos.x, pos.z, sinYaw, cosYaw, 1.18);
          const roofCamPos = new THREE.Vector3(
            pos.x - sinYaw * safeDist,
            0.78,
            pos.z - cosYaw * safeDist,
          );
          const roofLookAhead = new THREE.Vector3(
            pos.x + sinYaw * 2.8,
            0.4,
            pos.z + cosYaw * 2.8,
          );

          const posAlpha = locking ? 0.12 : driving ? 0.68 : 0.18;
          const lookAlpha = locking ? 0.16 : driving ? 0.58 : 0.18;
          camera.position.lerp(roofCamPos, posAlpha);
          chaseLookRef.current.lerp(roofLookAhead, lookAlpha);
          camera.lookAt(chaseLookRef.current);

          if (locking && !lockNotifiedRef.current) {
            const camErr = camera.position.distanceTo(roofCamPos);
            const lookErr = chaseLookRef.current.distanceTo(roofLookAhead);
            const fovErr = Math.abs(camera.fov - desiredFov);
            if (camErr < 0.14 && lookErr < 0.25 && Math.abs(chaseDelta) < 0.08 && fovErr < 1.2) {
              lockNotifiedRef.current = true;
              stateRef.current.onCameraLocked();
            }
          }
        } else {
          controls.enabled = true;
          const orbitAngle = 0.72 + Math.sin(elapsed * 0.24) * 0.32;
          const idlePos = new THREE.Vector3(
            Math.cos(orbitAngle) * 14.5,
            12.2,
            Math.sin(orbitAngle) * 14.5,
          );
          camera.position.lerp(idlePos, 0.03);
          controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.05);
          chaseLookRef.current.copy(controls.target);
        }
      }

      for (const beacon of beaconsRef.current) {
        const isTarget = beacon.goalId === activeTarget;
        const isDone = visited.includes(beacon.goalId);
        const speed = isTarget ? 3.8 : 1.7;
        beacon.crystal.rotation.y = elapsed * speed;
        beacon.crystal.position.y =
          (isTarget ? 0.78 : 0.62) + Math.sin(elapsed * (isTarget ? 4.2 : 2.4) + beacon.goalId) * 0.1;

        const scale = isTarget ? 1.25 + Math.sin(elapsed * 5) * 0.12 : 1.0;
        beacon.crystal.scale.setScalar(scale);

        const ringPulse = 1 + Math.sin(elapsed * 3.5 + beacon.goalId) * (isTarget ? 0.16 : 0.07);
        beacon.ring.scale.set(ringPulse, ringPulse, 1);

        const displayColor = isDone && !isTarget ? 0x22c55e : beacon.baseColor;
        beacon.crystalMat.color.setHex(displayColor);
        beacon.crystalMat.emissive.setHex(displayColor);
        beacon.crystalMat.emissiveIntensity = isTarget ? 1.55 : isDone ? 0.7 : 0.95;
        beacon.ringMat.color.setHex(displayColor);
        beacon.pillarMat.color.setHex(displayColor);
        beacon.pillarMat.opacity = isTarget ? 0.34 : isDone ? 0.08 : 0.16;
      }

      if (controls.enabled) {
        controls.update();
      }
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) {
      return;
    }
    const bgHex = isDark ? 0x060b16 : 0xe2e8f0;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 24, 62);
  }, [isDark]);

  useEffect(() => {
    const mazeGroup = mazeGroupRef.current;
    if (!mazeGroup) {
      return;
    }
    disposeGroup(mazeGroup);

    const rows = HOME_MAZE_GRID.length;
    const cols = HOME_MAZE_GRID[0].length;
    const { map: wallMap, bumpMap: wallBump } = createStoneWallTextures(isDark);
    const floorTex = createFloorTileTexture(isDark);

    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(cols + 0.8, 0.42, rows + 0.8),
      new THREE.MeshStandardMaterial({
        color: isDark ? 0x0f172a : 0x475569,
        metalness: 0.35,
        roughness: 0.7,
      }),
    );
    platform.position.y = -0.24;
    platform.receiveShadow = true;
    mazeGroup.add(platform);

    const floorGeo = new THREE.BoxGeometry(0.96, 0.06, 0.96);
    const wallGeo = new THREE.BoxGeometry(0.95, 0.92, 0.95);
    const capGeo = new THREE.BoxGeometry(0.99, 0.09, 0.99);

    const wallMat = new THREE.MeshStandardMaterial({
      map: wallMap,
      bumpMap: wallBump,
      bumpScale: 0.04,
      roughness: 0.72,
      metalness: 0.14,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x334155 : 0x1e293b,
      roughness: 0.38,
      metalness: 0.45,
    });

    const obstacles: Array<{ x: number; z: number }> = [];
    const floors: Array<{ x: number; z: number }> = [];

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const w = cellToWorld(r, c);
        if (HOME_MAZE_GRID[r][c] === 1) {
          obstacles.push(w);
        } else {
          floors.push(w);
        }
      }
    }

    const dummy = new THREE.Object3D();

    if (floors.length > 0) {
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        color: isDark ? 0x64748b : 0xffffff,
        roughness: 0.68,
        metalness: 0.08,
      });
      const floorMesh = new THREE.InstancedMesh(floorGeo, floorMat, floors.length);
      floorMesh.receiveShadow = true;
      floors.forEach((pt, i) => {
        dummy.position.set(pt.x, -0.02, pt.z);
        dummy.updateMatrix();
        floorMesh.setMatrixAt(i, dummy.matrix);
      });
      floorMesh.instanceMatrix.needsUpdate = true;
      mazeGroup.add(floorMesh);
    }

    if (obstacles.length > 0) {
      const wallMesh = new THREE.InstancedMesh(wallGeo, wallMat, obstacles.length);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;

      const capMesh = new THREE.InstancedMesh(capGeo, capMat, obstacles.length);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;

      obstacles.forEach((pt, i) => {
        dummy.position.set(pt.x, 0.46, pt.z);
        dummy.updateMatrix();
        wallMesh.setMatrixAt(i, dummy.matrix);

        dummy.position.set(pt.x, 0.96, pt.z);
        dummy.updateMatrix();
        capMesh.setMatrixAt(i, dummy.matrix);
      });
      wallMesh.instanceMatrix.needsUpdate = true;
      capMesh.instanceMatrix.needsUpdate = true;
      mazeGroup.add(wallMesh);
      mazeGroup.add(capMesh);
    }
  }, [isDark]);

  useEffect(() => {
    const world = cellToWorld(robotPos[0], robotPos[1]);
    robotTargetRef.current.set(world.x, 0, world.z);
  }, [robotPos]);

  useEffect(() => {
    const pathGroup = pathGroupRef.current;
    if (!pathGroup) {
      return;
    }
    disposeGroup(pathGroup);

    if (activePath.length < 2) {
      return;
    }

    const activeGoal = JOURNEY_GOALS.find((g) => g.id === targetGoalId);
    const beamColor = activeGoal ? activeGoal.colorHex : 0x4ade80;

    const points = activePath.map(([r, c]) => {
      const w = cellToWorld(r, c);
      return new THREE.Vector3(w.x, 0.14, w.z);
    });

    const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.12);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, points.length * 10, 0.08, 12, false),
      new THREE.MeshStandardMaterial({
        color: beamColor,
        emissive: beamColor,
        emissiveIntensity: 1.4,
        roughness: 0.15,
        metalness: 0.2,
      }),
    );
    pathGroup.add(tube);

    const nodeGeo = new THREE.CylinderGeometry(0.15, 0.19, 0.05, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: beamColor,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    });
    const instanced = new THREE.InstancedMesh(nodeGeo, nodeMat, points.length);
    const dummy = new THREE.Object3D();
    points.forEach((pt, idx) => {
      dummy.position.set(pt.x, 0.055, pt.z);
      dummy.updateMatrix();
      instanced.setMatrixAt(idx, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    pathGroup.add(instanced);
  }, [activePath, targetGoalId]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
