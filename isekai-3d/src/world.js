import * as THREE from 'three';

// Create a crisp 3-step anime cel-shading gradient map
export function createToonGradient() {
  const data = new Uint8Array([70, 155, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic terrain height function for smooth 60 FPS ground collision
export function getTerrainHeight(x, z) {
  const distCenter = Math.hypot(x, z);
  const flatFactor = THREE.MathUtils.smoothstep(distCenter, 6, 22);
  const h =
    Math.sin(x * 0.045) * Math.cos(z * 0.045) * 3.2 +
    Math.sin(x * 0.11 + z * 0.09) * 0.9;
  return h * flatFactor;
}

export function buildAnimeWorld(scene, toonGrad) {
  const interactables = [];

  // 1. Anime Sky & Fog
  scene.background = new THREE.Color(0x7cc8ff);
  scene.fog = new THREE.FogExp2(0x9ad8ff, 0.0065);

  // 2. Lighting (1 directional sun + hemisphere sky/ground for Vega 3 60fps)
  const hemi = new THREE.HemisphereLight(0xdff4ff, 0x3b6e4c, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5d6, 1.4);
  sun.position.set(45, 70, 35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 160;
  const d = 55;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  scene.add(sun);

  // 3. Cel-shaded Terrain
  const terrainGeo = new THREE.PlaneGeometry(260, 260, 72, 72);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, getTerrainHeight(x, z));
  }
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshToonMaterial({
    color: 0x58b968,
    gradientMap: toonGrad
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // 4. Stylized Anime Trees (instanced-friendly low-poly cones)
  const trunkMat = new THREE.MeshToonMaterial({ color: 0x6b4423, gradientMap: toonGrad });
  const leafMat = new THREE.MeshToonMaterial({ color: 0x2e9e5b, gradientMap: toonGrad });
  const sakuraMat = new THREE.MeshToonMaterial({ color: 0xff8fb8, gradientMap: toonGrad });

  for (let i = 0; i < 65; i++) {
    const angle = (i / 65) * Math.PI * 2 + (i % 5) * 0.4;
    const radius = 18 + (i * 7) % 85;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = getTerrainHeight(x, z);

    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.4, 6), trunkMat);
    trunk.position.y = 1.2;
    trunk.castShadow = true;
    tree.add(trunk);

    const isSakura = i % 4 === 0;
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 4.2, 7),
      isSakura ? sakuraMat : leafMat
    );
    crown.position.y = 4.0;
    crown.castShadow = true;
    tree.add(crown);

    tree.position.set(x, y, z);
    scene.add(tree);
  }

  // 5. Floating Sky Islands (Isekai aesthetic)
  const islandMat = new THREE.MeshToonMaterial({ color: 0x6c7a96, gradientMap: toonGrad });
  const islandTopMat = new THREE.MeshToonMaterial({ color: 0x66cc7a, gradientMap: toonGrad });
  const skyIslands = [];
  for (let i = 0; i < 5; i++) {
    const isl = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.ConeGeometry(6 + i, 8, 6), islandMat);
    rock.rotation.x = Math.PI;
    isl.add(rock);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(6 + i, 6 + i, 1, 6), islandTopMat);
    top.position.y = 4.2;
    isl.add(top);

    const ang = (i / 5) * Math.PI * 2;
    isl.position.set(Math.cos(ang) * 55, 26 + (i % 3) * 6, Math.sin(ang) * 55);
    scene.add(isl);
    skyIslands.push(isl);
  }

  // 6. World God Astral Shrine (Interactive)
  const shrine = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.8, 0.8, 8),
    new THREE.MeshToonMaterial({ color: 0xdbeafe, gradientMap: toonGrad })
  );
  base.position.y = 0.4;
  shrine.add(base);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.1, 0),
    new THREE.MeshToonMaterial({ color: 0x7ce8ff, emissive: 0x2288cc, gradientMap: toonGrad })
  );
  crystal.position.y = 2.6;
  shrine.add(crystal);
  shrine.position.set(0, getTerrainHeight(0, -14), -14);
  scene.add(shrine);

  interactables.push({
    id: 'shrine',
    label: 'World God Astral Shrine',
    position: shrine.position,
    radius: 4.5,
    mesh: crystal
  });

  // 7. Royal Envoy Outpost (Interactive)
  const envoyGroup = new THREE.Group();
  const envoyBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.45, 1.0, 4, 8),
    new THREE.MeshToonMaterial({ color: 0xf59e0b, gradientMap: toonGrad })
  );
  envoyBody.position.y = 1.0;
  envoyGroup.add(envoyBody);
  const envoyHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 10, 10),
    new THREE.MeshToonMaterial({ color: 0xffe0bd, gradientMap: toonGrad })
  );
  envoyHead.position.y = 1.95;
  envoyGroup.add(envoyHead);
  envoyGroup.position.set(18, getTerrainHeight(18, 8), 8);
  scene.add(envoyGroup);

  interactables.push({
    id: 'envoy',
    label: 'Royal Envoy of Solaris',
    position: envoyGroup.position,
    radius: 4.0
  });

  // 8. Crimson Demon Gate (Interactive)
  const gateGroup = new THREE.Group();
  const gateMat = new THREE.MeshToonMaterial({ color: 0x3b0764, emissive: 0x581c87, gradientMap: toonGrad });
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6, 1.2), gateMat);
  pillarL.position.set(-2.2, 3, 0);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6, 1.2), gateMat);
  pillarR.position.set(2.2, 3, 0);
  const portal = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 5.2),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  portal.position.set(0, 2.8, 0);
  gateGroup.add(pillarL, pillarR, portal);
  gateGroup.position.set(-22, getTerrainHeight(-22, -26), -26);
  scene.add(gateGroup);

  interactables.push({
    id: 'demon_gate',
    label: 'Crimson Demon Gate',
    position: gateGroup.position,
    radius: 5.0
  });

  // 9. 3D Anime Town, Royal Solaris Castle, Guild Hall & Stone Roads
  const stoneMat = new THREE.MeshToonMaterial({ color: 0x94a3b8, gradientMap: toonGrad });
  const wallMat = new THREE.MeshToonMaterial({ color: 0xf1f5f9, gradientMap: toonGrad });
  const roofBlueMat = new THREE.MeshToonMaterial({ color: 0x2563eb, gradientMap: toonGrad });
  const roofRedMat = new THREE.MeshToonMaterial({ color: 0xe11d48, gradientMap: toonGrad });
  const goldMat = new THREE.MeshToonMaterial({ color: 0xfbbf24, gradientMap: toonGrad });

  // Stone Plaza & Main Road
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(12, 12.5, 0.25, 16), stoneMat);
  plaza.position.set(0, getTerrainHeight(0, 0) + 0.05, 0);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const road = new THREE.Mesh(new THREE.BoxGeometry(5, 0.2, 48), stoneMat);
  road.position.set(0, getTerrainHeight(0, 10) + 0.02, 10);
  road.receiveShadow = true;
  scene.add(road);

  // Royal Solaris Castle (North-East)
  const castle = new THREE.Group();
  const keep = new THREE.Mesh(new THREE.BoxGeometry(10, 9, 10), wallMat);
  keep.position.y = 4.5;
  keep.castShadow = true;
  castle.add(keep);
  const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(7.5, 4.5, 4), roofBlueMat);
  keepRoof.position.y = 11.2;
  keepRoof.rotation.y = Math.PI / 4;
  castle.add(keepRoof);

  [[-5.5, -5.5], [5.5, -5.5], [-5.5, 5.5], [5.5, 5.5]].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 11, 8), wallMat);
    tower.position.set(tx, 5.5, tz);
    tower.castShadow = true;
    const tRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.2, 8), roofBlueMat);
    tRoof.position.set(tx, 12.5, tz);
    castle.add(tower, tRoof);
  });
  castle.position.set(28, getTerrainHeight(28, -20), -20);
  scene.add(castle);

  // Adventurer's Guild Hall (West of Plaza)
  const guild = new THREE.Group();
  const gBody = new THREE.Mesh(new THREE.BoxGeometry(8, 4.5, 6), wallMat);
  gBody.position.y = 2.25;
  gBody.castShadow = true;
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.2, 4), roofRedMat);
  gRoof.position.y = 6.1;
  gRoof.rotation.y = Math.PI / 4;
  const gSign = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.3), goldMat);
  gSign.position.set(0, 3.4, 3.15);
  guild.add(gBody, gRoof, gSign);
  guild.position.set(-16, getTerrainHeight(-16, 8), 8);
  guild.rotation.y = Math.PI * 0.2;
  scene.add(guild);

  // Anime Town Houses
  const houseSpots = [
    [14, 22, 0.3], [-14, 22, -0.3], [22, 16, 1.2], [-22, -4, 0.8]
  ];
  houseSpots.forEach(([hx, hz, rot], idx) => {
    const house = new THREE.Group();
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.2, 4.5), wallMat);
    hBody.position.y = 1.6;
    hBody.castShadow = true;
    const hRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 2.4, 4),
      idx % 2 === 0 ? roofBlueMat : roofRedMat
    );
    hRoof.position.y = 4.4;
    hRoof.rotation.y = Math.PI / 4;
    house.add(hBody, hRoof);
    house.position.set(hx, getTerrainHeight(hx, hz), hz);
    house.rotation.y = rot;
    scene.add(house);
  });

  return { sun, skyIslands, interactables, crystal };
}
