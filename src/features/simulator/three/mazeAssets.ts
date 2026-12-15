import * as THREE from "three";

export interface RobotRig {
  group: THREE.Group;
  lidarTurret: THREE.Group;
  wheels: THREE.Mesh[];
}

export interface GoalBeaconRig {
  group: THREE.Group;
  crystal: THREE.Mesh;
  outerRing: THREE.Mesh;
}

export function createStoneWallTextures(isDark: boolean): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = isDark ? "#1e293b" : "#334155";
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = "#202020";
    bCtx.fillRect(0, 0, size, size);

    const rows = 4;
    const cols = 2;
    const brickH = size / rows;
    const brickW = size / cols;
    const mortar = 5;

    for (let r = 0; r < rows; r += 1) {
      const offset = (r % 2) * (brickW * 0.5);
      for (let c = -1; c <= cols; c += 1) {
        const x = c * brickW + offset;
        const y = r * brickH;
        const shade = ((r * 17 + c * 31) % 16) - 8;
        const baseR = (isDark ? 56 : 78) + shade;
        const baseG = (isDark ? 68 : 92) + shade;
        const baseB = (isDark ? 88 : 112) + shade;

        ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
        ctx.fillRect(
          x + mortar * 0.5,
          y + mortar * 0.5,
          brickW - mortar,
          brickH - mortar,
        );

        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(
          x + mortar * 0.5,
          y + mortar * 0.5,
          brickW - mortar,
          4,
        );

        ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
        ctx.fillRect(
          x + mortar * 0.5,
          y + brickH - mortar * 0.5 - 4,
          brickW - mortar,
          4,
        );

        bCtx.fillStyle = "#d8d8d8";
        bCtx.fillRect(
          x + mortar * 0.5,
          y + mortar * 0.5,
          brickW - mortar,
          brickH - mortar,
        );
      }
    }

    for (let i = 0; i < 900; i += 1) {
      const gx = (i * 73) % size;
      const gy = (i * 137) % size;
      const alpha = (i % 5) * 0.015;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

export function createFloorTileTexture(isDark: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = isDark ? "#0f172a" : "#cbd5e1";
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = isDark ? "#1e293b" : "#f1f5f9";
    ctx.fillRect(8, 8, size - 16, size - 16);

    ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.22)" : "rgba(100, 116, 139, 0.28)";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, size - 20, size - 20);

    for (let i = 0; i < 450; i += 1) {
      const px = 12 + ((i * 59) % (size - 24));
      const py = 12 + ((i * 97) % (size - 24));
      ctx.fillStyle = isDark
        ? "rgba(255, 255, 255, 0.025)"
        : "rgba(15, 23, 42, 0.03)";
      ctx.fillRect(px, py, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createRobotRover(): RobotRig {
  const group = new THREE.Group();

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.45,
    roughness: 0.28,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    metalness: 0.55,
    roughness: 0.25,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.6,
    roughness: 0.4,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
    metalness: 0.1,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.9,
    metalness: 0.4,
    roughness: 0.2,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.8,
    roughness: 0.1,
  });

  const baseBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.22, 0.68),
    chassisMat,
  );
  baseBody.position.y = 0.22;
  baseBody.castShadow = true;
  baseBody.receiveShadow = true;
  group.add(baseBody);

  const topDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.1, 0.52),
    trimMat,
  );
  topDeck.position.set(0, 0.36, -0.02);
  topDeck.castShadow = true;
  group.add(topDeck);

  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.09, 0.08),
    darkMetalMat,
  );
  frontBumper.position.set(0, 0.16, 0.36);
  frontBumper.castShadow = true;
  group.add(frontBumper);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.08, 0.05),
    visorMat,
  );
  visor.position.set(0, 0.27, 0.34);
  group.add(visor);

  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.1, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.106, 12);
  hubGeo.rotateZ(Math.PI / 2);

  const wheelPositions: Array<[number, number, number]> = [
    [-0.31, 0.12, 0.2],
    [0.31, 0.12, 0.2],
    [-0.31, 0.12, -0.2],
    [0.31, 0.12, -0.2],
  ];

  for (const [wx, wy, wz] of wheelPositions) {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.set(wx, wy, wz);
    wheel.castShadow = true;
    const hub = new THREE.Mesh(hubGeo, hubMat);
    wheel.add(hub);
    group.add(wheel);
    wheels.push(wheel);
  }

  const lidarTurret = new THREE.Group();
  lidarTurret.position.set(0, 0.45, -0.02);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.08, 16),
    darkMetalMat,
  );
  lidarTurret.add(stem);

  const dome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.1, 20),
    darkMetalMat,
  );
  dome.position.y = 0.08;
  dome.castShadow = true;
  lidarTurret.add(dome);

  const laserBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.136, 0.136, 0.03, 20),
    visorMat,
  );
  laserBand.position.y = 0.08;
  lidarTurret.add(laserBand);

  const lens = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.04, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 2.0,
    }),
  );
  lens.position.set(0, 0.08, 0.12);
  lidarTurret.add(lens);

  group.add(lidarTurret);

  const headLight = new THREE.PointLight(0x38bdf8, 1.4, 3.5);
  headLight.position.set(0, 0.45, 0.35);
  group.add(headLight);

  return { group, lidarTurret, wheels };
}

export function createGoalBeacon(): GoalBeaconRig {
  const group = new THREE.Group();

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.42, 0.06, 24),
    new THREE.MeshStandardMaterial({
      color: 0x059669,
      emissive: 0x10b981,
      emissiveIntensity: 0.7,
      metalness: 0.5,
      roughness: 0.25,
    }),
  );
  pad.position.y = 0.03;
  pad.receiveShadow = true;
  group.add(pad);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.5,
      metalness: 0.25,
      roughness: 0.1,
    }),
  );
  crystal.position.y = 0.52;
  crystal.castShadow = true;
  group.add(crystal);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.032, 12, 32),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.18;
  group.add(outerRing);

  const glow = new THREE.PointLight(0x10b981, 2.2, 4.5);
  glow.position.y = 0.65;
  group.add(glow);

  return { group, crystal, outerRing };
}

export function createStartPad(): THREE.Group {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.38, 28),
    new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  group.add(ring);

  const innerDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 24),
    new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.5,
    }),
  );
  innerDisc.rotation.x = -Math.PI / 2;
  innerDisc.position.y = 0.02;
  group.add(innerDisc);

  return group;
}

export function getClearHeatmapColor(
  cost: number,
  min: number,
  max: number,
): THREE.Color {
  const span = max - min;
  const t = span <= 0.0001 ? 0.5 : Math.max(0, Math.min(1, (cost - min) / span));

  const safeColor = new THREE.Color(0x10b981);
  const midColor = new THREE.Color(0xf59e0b);
  const dangerColor = new THREE.Color(0xef4444);

  if (t <= 0.5) {
    return safeColor.clone().lerp(midColor, t * 2);
  }
  return midColor.clone().lerp(dangerColor, (t - 0.5) * 2);
}
