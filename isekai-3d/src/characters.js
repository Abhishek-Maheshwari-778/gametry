import * as THREE from 'three';

function addOutline(mesh, scale = 1.06) {
  const outlineMat = new THREE.MeshBasicMaterial({
    color: 0x11111a,
    side: THREE.BackSide
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.setScalar(scale);
  mesh.add(outline);
}

export function createAnimeCharacter({ name, outfitColor, hairColor, weaponColor, elementColor, toonGrad }) {
  const group = new THREE.Group();

  // Torso (tapered anime tunic)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.36, 0.78, 8),
    new THREE.MeshToonMaterial({ color: outfitColor, gradientMap: toonGrad })
  );
  torso.position.y = 1.05;
  torso.castShadow = true;
  addOutline(torso);
  group.add(torso);

  // Flowing Anime Cape / Coat-tail
  const cape = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.65, 0.06),
    new THREE.MeshToonMaterial({ color: elementColor, gradientMap: toonGrad })
  );
  cape.position.set(0, 0.88, -0.24);
  cape.rotation.x = 0.14;
  addOutline(cape, 1.05);
  group.add(cape);

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 12),
    new THREE.MeshToonMaterial({ color: 0xffe4c4, gradientMap: toonGrad })
  );
  head.position.y = 1.74;
  head.castShadow = true;
  addOutline(head);
  group.add(head);

  // Anime Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: elementColor });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.04), eyeMat);
  eyeL.position.set(-0.11, 1.74, 0.29);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.04), eyeMat);
  eyeR.position.set(0.11, 1.74, 0.29);
  group.add(eyeL, eyeR);

  // Stylized Anime Hair
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.68),
    new THREE.MeshToonMaterial({ color: hairColor, gradientMap: toonGrad })
  );
  hair.position.y = 1.79;
  addOutline(hair, 1.05);
  group.add(hair);

  // Articulated Legs
  const legMat = new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: toonGrad });
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.45, 4, 6), legMat);
  legL.position.set(-0.14, 0.36, 0);
  addOutline(legL);
  const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.45, 4, 6), legMat);
  legR.position.set(0.14, 0.36, 0);
  addOutline(legR);
  group.add(legL, legR);

  // Articulated Arms + Weapon
  const armMat = new THREE.MeshToonMaterial({ color: outfitColor, gradientMap: toonGrad });
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 4, 6), armMat);
  armL.position.set(-0.4, 1.05, 0);
  addOutline(armL);
  group.add(armL);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.42, 1.12, 0.08);
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 4, 6), armMat);
  armR.position.y = -0.12;
  addOutline(armR);
  weaponPivot.add(armR);

  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.4, 0.14),
    new THREE.MeshToonMaterial({
      color: weaponColor,
      emissive: weaponColor,
      emissiveIntensity: 0.35,
      gradientMap: toonGrad
    })
  );
  blade.position.set(0, 0.45, 0.25);
  blade.rotation.x = Math.PI * 0.25;
  addOutline(blade, 1.08);
  weaponPivot.add(blade);
  group.add(weaponPivot);

  return {
    name,
    mesh: group,
    legL,
    legR,
    armL,
    cape,
    weaponPivot,
    elementColor,
    velocity: new THREE.Vector3(),
    hp: 100,
    maxHp: 100,
    attackTimer: 0,
    burstCooldown: 0,
    walkPhase: 0
  };
}

export function createParty(scene, toonGrad, originColor) {
  const hero = createAnimeCharacter({
    name: 'Hero',
    outfitColor: originColor || 0x3b82f6,
    hairColor: 0x1e293b,
    weaponColor: 0x7ce8ff,
    elementColor: 0x38bdf8,
    toonGrad
  });
  hero.mesh.position.set(0, 0, 0);
  scene.add(hero.mesh);

  const lyra = createAnimeCharacter({
    name: 'Lyra ♥ (Wife)',
    outfitColor: 0xf43f5e,
    hairColor: 0xe2e8f0,
    weaponColor: 0xffd76e,
    elementColor: 0xff7eb3,
    toonGrad
  });
  lyra.mesh.position.set(-2.2, 0, 1.8);
  scene.add(lyra.mesh);

  const seraphina = createAnimeCharacter({
    name: 'Seraphina',
    outfitColor: 0x8b5cf6,
    hairColor: 0x38bdf8,
    weaponColor: 0xc084fc,
    elementColor: 0xa855f7,
    toonGrad
  });
  seraphina.mesh.position.set(2.2, 0, 1.8);
  scene.add(seraphina.mesh);

  return [hero, lyra, seraphina];
}
