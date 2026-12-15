"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  AlertTriangle,
  Box,
  Camera,
  Crosshair,
  Eye,
  Maximize2,
  Minimize2,
  Navigation,
  Orbit,
  Pause,
  Play,
  Sparkles,
  StepForward,
  Video,
} from "lucide-react";

import { useTheme } from "@/components/layout/ThemeProvider";
import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import {
  createFloorTileTexture,
  createGoalBeacon,
  createRobotRover,
  createStartPad,
  createStoneWallTextures,
  getClearHeatmapColor,
  type GoalBeaconRig,
  type RobotRig,
} from "@/features/simulator/three/mazeAssets";
import { getCostStats, posKey } from "@/lib/utils/grid";

type CameraPreset = "isometric" | "top" | "low" | "follow" | "fpv" | "cinematic";

interface Maze3DCanvasProps {
  onDynamicObstacle: (row: number, col: number) => void;
  onRun?: () => void;
  onTogglePlayPause?: () => void;
  onStep?: () => void;
}

interface HoverInfo {
  row: number;
  col: number;
  isObstacle: boolean;
  cost: number | null;
}

function cellToWorld(
  row: number,
  col: number,
  rows: number,
  cols: number,
): { x: number; z: number } {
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

export function Maze3DCanvas({
  onDynamicObstacle,
  onRun,
  onTogglePlayPause,
  onStep,
}: Maze3DCanvasProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const grid = useNavigationStore((state) => state.grid);
  const start = useNavigationStore((state) => state.start);
  const goal = useNavigationStore((state) => state.goal);
  const robotPosition = useNavigationStore((state) => state.robotPosition);
  const costMap = useNavigationStore((state) => state.costMap);
  const showHeatmap = useNavigationStore((state) => state.showHeatmap);
  const searchResult = useNavigationStore((state) => state.searchResult);
  const phase = useNavigationStore((state) => state.phase);
  const loading = useNavigationStore((state) => state.loading);
  const exploredStep = useNavigationStore((state) => state.exploredStep);
  const applyCellEdit = useNavigationStore((state) => state.applyCellEdit);

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("isometric");
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const mazeGroupRef = useRef<THREE.Group | null>(null);
  const overlayGroupRef = useRef<THREE.Group | null>(null);
  const pathGroupRef = useRef<THREE.Group | null>(null);
  const hoverCursorRef = useRef<THREE.Mesh | null>(null);
  const robotRigRef = useRef<RobotRig | null>(null);
  const goalRigRef = useRef<GoalBeaconRig | null>(null);
  const startPadRef = useRef<THREE.Group | null>(null);

  const robotTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const robotCurrentYawRef = useRef<number>(0);
  const fpvLookTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.4, 1));
  const cinematicAngleRef = useRef<number>(0.7);
  const cameraPresetRef = useRef<CameraPreset>("isometric");
  const dimsRef = useRef<{ rows: number; cols: number }>({
    rows: grid.length,
    cols: grid[0]?.length ?? 1,
  });

  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;
  dimsRef.current = { rows, cols };
  cameraPresetRef.current = cameraPreset;

  const isLiveReplanMode =
    phase === "moving" || (phase === "paused" && Boolean(searchResult?.found));

  const interactionRef = useRef({
    grid,
    costMap,
    isLiveReplanMode,
    onDynamicObstacle,
    applyCellEdit,
  });
  interactionRef.current = {
    grid,
    costMap,
    isLiveReplanMode,
    onDynamicObstacle,
    applyCellEdit,
  };

  const costStats = useMemo(() => getCostStats(grid, costMap), [grid, costMap]);

  const applyCameraPresetView = (preset: CameraPreset, rCount: number, cCount: number) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) {
      return;
    }
    const maxDim = Math.max(rCount, cCount);
    if (preset === "top") {
      controls.enabled = true;
      camera.position.set(0, maxDim * 1.25, 0.01);
      controls.target.set(0, 0, 0);
      controls.update();
      return;
    }
    if (preset === "isometric") {
      controls.enabled = true;
      camera.position.set(maxDim * 0.72, maxDim * 0.92, maxDim * 0.88);
      controls.target.set(0, 0, 0);
      controls.update();
      return;
    }
    if (preset === "low") {
      controls.enabled = true;
      camera.position.set(
        -maxDim * 0.82,
        Math.max(3.6, maxDim * 0.34),
        maxDim * 0.86,
      );
      controls.target.set(0, 0.25, 0);
      controls.update();
      return;
    }
    if (preset === "cinematic") {
      cinematicAngleRef.current = Math.atan2(camera.position.z, camera.position.x);
      return;
    }
    if (preset === "fpv" && robotRigRef.current) {
      const pos = robotRigRef.current.group.position;
      const yaw = robotCurrentYawRef.current;
      fpvLookTargetRef.current.set(
        pos.x + Math.sin(yaw) * 4.5,
        0.42,
        pos.z + Math.cos(yaw) * 4.5,
      );
    }
  };

  useEffect(() => {
    if (!isExpanded) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isExpanded]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.04;
    controls.minDistance = 4;
    controls.maxDistance = 55;
    controlsRef.current = controls;

    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.55);
    sunLight.position.set(14, 24, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 70;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    const mazeGroup = new THREE.Group();
    const overlayGroup = new THREE.Group();
    const pathGroup = new THREE.Group();
    scene.add(mazeGroup);
    scene.add(overlayGroup);
    scene.add(pathGroup);
    mazeGroupRef.current = mazeGroup;
    overlayGroupRef.current = overlayGroup;
    pathGroupRef.current = pathGroup;

    const hoverCursor = new THREE.Mesh(
      new THREE.RingGeometry(0.41, 0.49, 4),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
      }),
    );
    hoverCursor.rotation.x = -Math.PI / 2;
    hoverCursor.rotation.z = Math.PI / 4;
    hoverCursor.position.y = 0.06;
    hoverCursor.visible = false;
    scene.add(hoverCursor);
    hoverCursorRef.current = hoverCursor;

    const robotRig = createRobotRover();
    scene.add(robotRig.group);
    robotRigRef.current = robotRig;

    const goalRig = createGoalBeacon();
    scene.add(goalRig.group);
    goalRigRef.current = goalRig;

    const startPad = createStartPad();
    scene.add(startPad);
    startPadRef.current = startPad;

    const initialWorld = cellToWorld(
      useNavigationStore.getState().robotPosition[0],
      useNavigationStore.getState().robotPosition[1],
      dimsRef.current.rows,
      dimsRef.current.cols,
    );
    robotRig.group.position.set(initialWorld.x, 0, initialWorld.z);
    robotTargetRef.current.set(initialWorld.x, 0, initialWorld.z);

    applyCameraPresetView("isometric", dimsRef.current.rows, dimsRef.current.cols);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();
    let pointerDownPos = { x: 0, y: 0 };

    const pickCellFromPointer = (clientX: number, clientY: number): { row: number; col: number } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.ray.intersectPlane(hitPlane, hitPoint);
      if (!hit) {
        return null;
      }
      const { rows: rCount, cols: cCount } = dimsRef.current;
      const col = Math.round(hitPoint.x + (cCount - 1) / 2);
      const row = Math.round(hitPoint.z + (rCount - 1) / 2);
      if (row < 0 || row >= rCount || col < 0 || col >= cCount) {
        return null;
      }
      return { row, col };
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) {
        return;
      }
      pointerDownPos = { x: event.clientX, y: event.clientY };
    };

    const handlePointerMove = (event: PointerEvent) => {
      const picked = pickCellFromPointer(event.clientX, event.clientY);
      if (!picked) {
        hoverCursor.visible = false;
        setHoverInfo(null);
        return;
      }
      const { rows: rCount, cols: cCount } = dimsRef.current;
      const world = cellToWorld(picked.row, picked.col, rCount, cCount);
      const currentGrid = interactionRef.current.grid;
      const isObs = currentGrid[picked.row]?.[picked.col] === 1;
      const currentCostMap = interactionRef.current.costMap;
      const cellCost =
        !isObs && currentCostMap ? currentCostMap[picked.row]?.[picked.col] ?? null : null;

      hoverCursor.position.set(world.x, isObs ? 1.06 : 0.06, world.z);
      hoverCursor.visible = true;
      setHoverInfo({
        row: picked.row,
        col: picked.col,
        isObstacle: isObs,
        cost: cellCost,
      });
    };

    const handlePointerLeave = () => {
      hoverCursor.visible = false;
      setHoverInfo(null);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.button !== 0) {
        return;
      }
      const dx = event.clientX - pointerDownPos.x;
      const dy = event.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) {
        return;
      }
      const picked = pickCellFromPointer(event.clientX, event.clientY);
      if (!picked) {
        return;
      }
      if (interactionRef.current.isLiveReplanMode) {
        interactionRef.current.onDynamicObstacle(picked.row, picked.col);
      } else {
        interactionRef.current.applyCellEdit(picked.row, picked.col);
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) {
        return;
      }
      const nextW = container.clientWidth || 800;
      const nextH = container.clientHeight || 560;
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

      if (robotRigRef.current) {
        const rig = robotRigRef.current;
        const currentPos = rig.group.position;
        const target = robotTargetRef.current;
        const diffX = target.x - currentPos.x;
        const diffZ = target.z - currentPos.z;
        const dist = Math.hypot(diffX, diffZ);

        if (dist > 0.005) {
          currentPos.x += diffX * 0.22;
          currentPos.z += diffZ * 0.22;

          const desiredYaw = Math.atan2(diffX, diffZ);
          let deltaYaw = desiredYaw - robotCurrentYawRef.current;
          while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
          while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
          robotCurrentYawRef.current += deltaYaw * 0.25;
          rig.group.rotation.y = robotCurrentYawRef.current;

          for (const wheel of rig.wheels) {
            wheel.rotation.x += dist * 0.55;
          }
        } else {
          currentPos.x = target.x;
          currentPos.z = target.z;
        }

        rig.lidarTurret.rotation.y = elapsed * 3.6;
      }

      const activePreset = cameraPresetRef.current;
      const activeMaxDim = Math.max(dimsRef.current.rows, dimsRef.current.cols);

      if (activePreset === "follow" && robotRigRef.current) {
        controls.enabled = true;
        const currentPos = robotRigRef.current.group.position;
        const desiredCamPos = new THREE.Vector3(
          currentPos.x - Math.sin(robotCurrentYawRef.current) * 5.2,
          4.8,
          currentPos.z - Math.cos(robotCurrentYawRef.current) * 5.2,
        );
        camera.position.lerp(desiredCamPos, 0.08);
        controls.target.lerp(
          new THREE.Vector3(currentPos.x, 0.3, currentPos.z),
          0.12,
        );
        controls.update();
      } else if (activePreset === "fpv" && robotRigRef.current) {
        controls.enabled = false;
        const currentPos = robotRigRef.current.group.position;
        const yaw = robotCurrentYawRef.current;
        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        const desiredCamPos = new THREE.Vector3(
          currentPos.x + sinY * 0.25,
          0.86,
          currentPos.z + cosY * 0.25,
        );
        const desiredLook = new THREE.Vector3(
          currentPos.x + sinY * 4.5,
          0.42,
          currentPos.z + cosY * 4.5,
        );
        camera.position.lerp(desiredCamPos, 0.16);
        fpvLookTargetRef.current.lerp(desiredLook, 0.18);
        camera.lookAt(fpvLookTargetRef.current);
      } else if (activePreset === "cinematic") {
        controls.enabled = false;
        cinematicAngleRef.current += 0.0055;
        const radius = activeMaxDim * 1.05;
        const desiredCamPos = new THREE.Vector3(
          Math.cos(cinematicAngleRef.current) * radius,
          activeMaxDim * 0.62,
          Math.sin(cinematicAngleRef.current) * radius,
        );
        camera.position.lerp(desiredCamPos, 0.06);
        camera.lookAt(0, 0.2, 0);
      } else {
        controls.enabled = true;
        controls.update();
      }

      if (goalRigRef.current) {
        goalRigRef.current.crystal.rotation.y = elapsed * 1.8;
        goalRigRef.current.crystal.position.y = 0.52 + Math.sin(elapsed * 2.8) * 0.08;
        const pulse = 1 + Math.sin(elapsed * 3.2) * 0.08;
        goalRigRef.current.outerRing.scale.set(pulse, pulse, 1);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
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
    const bgHex = isDark ? 0x070d19 : 0xe2e8f0;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 26, 72);
  }, [isDark]);

  useEffect(() => {
    const mazeGroup = mazeGroupRef.current;
    if (!mazeGroup) {
      return;
    }
    disposeGroup(mazeGroup);

    const { map: wallMap, bumpMap: wallBump } = createStoneWallTextures(isDark);
    const floorTex = createFloorTileTexture(isDark);

    const baseWidth = cols + 0.9;
    const baseDepth = rows + 0.9;
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth, 0.42, baseDepth),
      new THREE.MeshStandardMaterial({
        color: isDark ? 0x0f172a : 0x475569,
        metalness: 0.35,
        roughness: 0.7,
      }),
    );
    platform.position.y = -0.24;
    platform.receiveShadow = true;
    mazeGroup.add(platform);

    const borderMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1e293b : 0x334155,
      metalness: 0.5,
      roughness: 0.4,
    });
    const borderH = 0.34;
    const borderThickness = 0.22;
    const northBorder = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth, borderH, borderThickness),
      borderMat,
    );
    northBorder.position.set(0, borderH / 2 - 0.03, -(rows / 2) - 0.34);
    northBorder.castShadow = true;
    northBorder.receiveShadow = true;
    mazeGroup.add(northBorder);

    const southBorder = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth, borderH, borderThickness),
      borderMat,
    );
    southBorder.position.set(0, borderH / 2 - 0.03, rows / 2 + 0.34);
    southBorder.castShadow = true;
    southBorder.receiveShadow = true;
    mazeGroup.add(southBorder);

    const westBorder = new THREE.Mesh(
      new THREE.BoxGeometry(borderThickness, borderH, baseDepth),
      borderMat,
    );
    westBorder.position.set(-(cols / 2) - 0.34, borderH / 2 - 0.03, 0);
    westBorder.castShadow = true;
    westBorder.receiveShadow = true;
    mazeGroup.add(westBorder);

    const eastBorder = new THREE.Mesh(
      new THREE.BoxGeometry(borderThickness, borderH, baseDepth),
      borderMat,
    );
    eastBorder.position.set(cols / 2 + 0.34, borderH / 2 - 0.03, 0);
    eastBorder.castShadow = true;
    eastBorder.receiveShadow = true;
    mazeGroup.add(eastBorder);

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

    const obstacleCoords: Array<{ x: number; z: number }> = [];
    const freeTiles: Array<{ x: number; z: number; color: THREE.Color | null }> = [];

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const world = cellToWorld(r, c, rows, cols);
        if (grid[r][c] === 1) {
          obstacleCoords.push(world);
        } else {
          const costVal = costMap ? costMap[r]?.[c] ?? null : null;
          const heatColor =
            showHeatmap && costVal !== null
              ? getClearHeatmapColor(costVal, costStats.min, costStats.max)
              : null;
          freeTiles.push({ x: world.x, z: world.z, color: heatColor });
        }
      }
    }

    if (freeTiles.length > 0) {
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        color: 0xffffff,
        roughness: 0.68,
        metalness: 0.08,
      });
      const floorInstanced = new THREE.InstancedMesh(
        floorGeo,
        floorMat,
        freeTiles.length,
      );
      floorInstanced.receiveShadow = true;

      const neutralColor = new THREE.Color(isDark ? 0x64748b : 0xffffff);
      const dummy = new THREE.Object3D();

      freeTiles.forEach((tile, index) => {
        dummy.position.set(tile.x, -0.02, tile.z);
        dummy.updateMatrix();
        floorInstanced.setMatrixAt(index, dummy.matrix);
        floorInstanced.setColorAt(index, tile.color ?? neutralColor);
      });
      floorInstanced.instanceMatrix.needsUpdate = true;
      if (floorInstanced.instanceColor) {
        floorInstanced.instanceColor.needsUpdate = true;
      }
      mazeGroup.add(floorInstanced);
    }

    if (obstacleCoords.length > 0) {
      const wallInstanced = new THREE.InstancedMesh(
        wallGeo,
        wallMat,
        obstacleCoords.length,
      );
      wallInstanced.castShadow = true;
      wallInstanced.receiveShadow = true;

      const capInstanced = new THREE.InstancedMesh(
        capGeo,
        capMat,
        obstacleCoords.length,
      );
      capInstanced.castShadow = true;
      capInstanced.receiveShadow = true;

      const dummy = new THREE.Object3D();
      obstacleCoords.forEach((obs, index) => {
        dummy.position.set(obs.x, 0.46, obs.z);
        dummy.updateMatrix();
        wallInstanced.setMatrixAt(index, dummy.matrix);

        dummy.position.set(obs.x, 0.96, obs.z);
        dummy.updateMatrix();
        capInstanced.setMatrixAt(index, dummy.matrix);
      });
      wallInstanced.instanceMatrix.needsUpdate = true;
      capInstanced.instanceMatrix.needsUpdate = true;
      mazeGroup.add(wallInstanced);
      mazeGroup.add(capInstanced);
    }
  }, [grid, costMap, showHeatmap, costStats, isDark, rows, cols]);

  useEffect(() => {
    const startPad = startPadRef.current;
    if (startPad) {
      const sw = cellToWorld(start[0], start[1], rows, cols);
      startPad.position.set(sw.x, 0, sw.z);
    }
    const goalRig = goalRigRef.current;
    if (goalRig) {
      const gw = cellToWorld(goal[0], goal[1], rows, cols);
      goalRig.group.position.set(gw.x, 0, gw.z);
    }
  }, [start, goal, rows, cols]);

  useEffect(() => {
    const rw = cellToWorld(robotPosition[0], robotPosition[1], rows, cols);
    robotTargetRef.current.set(rw.x, 0, rw.z);
  }, [robotPosition, rows, cols]);

  useEffect(() => {
    const overlayGroup = overlayGroupRef.current;
    if (!overlayGroup) {
      return;
    }
    disposeGroup(overlayGroup);

    if (!searchResult || exploredStep <= 0) {
      return;
    }

    const limit = Math.min(exploredStep, searchResult.explored.length);
    const seen = new Set<string>();
    const points: Array<{ x: number; z: number }> = [];

    for (let i = 0; i < limit; i += 1) {
      const [r, c] = searchResult.explored[i];
      const key = posKey(r, c);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      points.push(cellToWorld(r, c, rows, cols));
    }

    if (points.length === 0) {
      return;
    }

    const padGeo = new THREE.BoxGeometry(0.76, 0.04, 0.76);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.62,
      roughness: 0.2,
    });
    const instanced = new THREE.InstancedMesh(padGeo, padMat, points.length);
    const dummy = new THREE.Object3D();
    points.forEach((pt, idx) => {
      dummy.position.set(pt.x, 0.035, pt.z);
      dummy.updateMatrix();
      instanced.setMatrixAt(idx, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    overlayGroup.add(instanced);
  }, [searchResult, exploredStep, rows, cols]);

  useEffect(() => {
    const pathGroup = pathGroupRef.current;
    if (!pathGroup) {
      return;
    }
    disposeGroup(pathGroup);

    if (!searchResult || !searchResult.found || searchResult.path.length === 0) {
      return;
    }
    if (phase === "exploring" && exploredStep < searchResult.explored.length) {
      return;
    }

    const worldPoints = searchResult.path.map(([r, c]) => {
      const w = cellToWorld(r, c, rows, cols);
      return new THREE.Vector3(w.x, 0.14, w.z);
    });

    const nodeGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.06, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x22c55e,
      emissiveIntensity: 1.15,
      roughness: 0.15,
      metalness: 0.25,
    });
    const nodesInstanced = new THREE.InstancedMesh(
      nodeGeo,
      nodeMat,
      worldPoints.length,
    );
    const dummy = new THREE.Object3D();
    worldPoints.forEach((pt, idx) => {
      dummy.position.set(pt.x, 0.065, pt.z);
      dummy.updateMatrix();
      nodesInstanced.setMatrixAt(idx, dummy.matrix);
    });
    nodesInstanced.instanceMatrix.needsUpdate = true;
    pathGroup.add(nodesInstanced);

    if (worldPoints.length >= 2) {
      const curve = new THREE.CatmullRomCurve3(worldPoints, false, "catmullrom", 0.12);
      const tubeGeo = new THREE.TubeGeometry(
        curve,
        worldPoints.length * 10,
        0.075,
        12,
        false,
      );
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0x4ade80,
        emissive: 0x16a34a,
        emissiveIntensity: 1.35,
        roughness: 0.15,
        metalness: 0.2,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      pathGroup.add(tube);
    }
  }, [searchResult, phase, exploredStep, rows, cols]);

  const handleSwitchCamera = (preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset !== "follow") {
      applyCameraPresetView(preset, rows, cols);
    }
  };

  const isRunning = phase === "exploring" || phase === "moving";

  return (
    <div
      onClick={isExpanded ? () => setIsExpanded(false) : undefined}
      className={
        isExpanded
          ? "fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-2.5 backdrop-blur-md transition-all duration-200 sm:p-4"
          : ""
      }
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className={
          isExpanded
            ? "flex h-[92dvh] w-[96vw] max-w-[1680px] flex-col gap-2.5 rounded-2xl border border-slate-700/80 bg-white/95 p-3 shadow-2xl shadow-black/50 transition-all duration-200 sm:h-[88vh] sm:w-[92vw] sm:gap-3 sm:rounded-3xl sm:p-5 dark:border-slate-700 dark:bg-slate-900/95"
            : "flex flex-col gap-3 rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-sm transition-all duration-200 sm:p-5 dark:border-slate-800 dark:bg-slate-900/80"
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-2.5 py-1 font-mono text-sky-700 dark:text-sky-300">
              <Box className="h-3.5 w-3.5" />
              3D Maze · {rows} × {cols}
            </span>

            {isLiveReplanMode ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                Live Replan — Click any open floor tile to drop a 3D wall!
              </span>
            ) : (
              <span className="hidden items-center gap-1.5 text-slate-500 xl:inline-flex dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                Drag to orbit · Scroll to zoom · Click tile to edit
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isExpanded && onRun && onTogglePlayPause && onStep && (
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950/70">
                <button
                  type="button"
                  onClick={onRun}
                  disabled={loading}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-sky-600 to-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  <Play className="h-3 w-3" />
                  Run
                </button>
                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  disabled={!searchResult}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  {isRunning ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                  {isRunning ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  onClick={onStep}
                  disabled={!searchResult || isRunning}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  <StepForward className="h-3 w-3" />
                  Step
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950/70">
              {(
                [
                  { id: "isometric", label: "3D Iso", icon: Camera },
                  { id: "top", label: "Top", icon: Eye },
                  { id: "low", label: "Low Angle", icon: Video },
                  { id: "follow", label: "Follow Rover", icon: Navigation },
                  { id: "fpv", label: "Driver POV", icon: Crosshair },
                  { id: "cinematic", label: "Orbit 360°", icon: Orbit },
                ] as Array<{ id: CameraPreset; label: string; icon: typeof Camera }>
              ).map((cam) => {
                const Icon = cam.icon;
                const active = cameraPreset === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => handleSwitchCamera(cam.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? "bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-300"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {cam.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              title={isExpanded ? "Exit expanded view (Esc)" : "Expand 3D Maze (85% screen)"}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                isExpanded
                  ? "border-rose-400/70 bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 dark:border-rose-500/50 dark:text-rose-300"
                  : "border-sky-400/70 bg-sky-500/10 text-sky-700 hover:bg-sky-500/20 dark:border-sky-500/50 dark:text-sky-300"
              }`}
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  Minimize
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Expand
                </>
              )}
            </button>
          </div>
        </div>

        <div
          className={`relative w-full overflow-hidden rounded-2xl border border-slate-300/80 bg-slate-950 shadow-inner dark:border-slate-800 ${
            isExpanded ? "min-h-0 flex-1" : "h-[360px] sm:h-[480px] lg:h-[580px]"
          }`}
        >
          <div
            ref={containerRef}
            className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          />

          {hoverInfo && (
            <div className="pointer-events-none absolute top-3 left-3 rounded-xl border border-slate-700/80 bg-slate-950/85 px-3 py-1.5 font-mono text-xs text-slate-100 shadow-lg backdrop-blur-md">
              Cell ({hoverInfo.row}, {hoverInfo.col}) ·{" "}
              {hoverInfo.isObstacle
                ? "Stone Wall"
                : hoverInfo.cost !== null
                  ? `ML Cost ${hoverInfo.cost.toFixed(2)}`
                  : "Open Floor"}
            </div>
          )}

          {isExpanded && (
            <div className="pointer-events-none absolute top-3 right-3 rounded-xl border border-slate-700/80 bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-300 backdrop-blur-md">
              Press ESC to exit
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex flex-wrap items-center gap-3 font-semibold text-slate-700 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-blue-600 ring-2 ring-blue-300" />
              Start
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-amber-400" />
              Goal Beacon
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-green-400 shadow-xs shadow-green-500" />
              Optimal Path
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-cyan-400" />
              Explored Wave
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs border border-slate-400 bg-slate-600" />
              3D Stone Wall
            </span>
          </div>

          {showHeatmap && costMap && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                Safe ({costStats.min.toFixed(1)})
              </span>
              <div className="h-2.5 w-28 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500" />
              <span className="font-mono text-[11px] font-bold text-red-600 dark:text-red-400">
                High Risk ({costStats.max.toFixed(1)})
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
