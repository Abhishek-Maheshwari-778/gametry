import * as THREE from 'three';
import { getTerrainHeight } from './world.js';

export function spawnSmartEntities(scene, toonGrad) {
  const entities = [];

  // 1. Smart Townspeople / Guards (GTA-style reactive AI)
  const npcConfigs = [
    { name: 'Royal Guard', role: 'guard', color: 0xf59e0b, x: 10, z: 6 },
    { name: 'Royal Guard', role: 'guard', color: 0xf59e0b, x: -10, z: 6 },
    { name: 'Villager', role: 'citizen', color: 0x10b981, x: 6, z: -4 },
    { name: 'Villager', role: 'citizen', color: 0x38bdf8, x: -7, z: -5 }
  ];

  npcConfigs.forEach((cfg, i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.38, 0.85, 4, 8),
      new THREE.MeshToonMaterial({ color: cfg.color, gradientMap: toonGrad })
    );
    body.position.y = 0.9;
    body.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 10, 10),
      new THREE.MeshToonMaterial({ color: 0xffe0bd, gradientMap: toonGrad })
    );
    head.position.y = 1.7;
    g.add(body, head);
    g.position.set(cfg.x, getTerrainHeight(cfg.x, cfg.z), cfg.z);
    scene.add(g);

    entities.push({
      id: `npc_${i}`,
      name: cfg.name,
      role: cfg.role, // 'guard' | 'citizen' | 'enemy'
      mesh: g,
      hp: 80,
      maxHp: 80,
      state: 'patrol', // patrol | chase | flee | attack
      home: new THREE.Vector3(cfg.x, 0, cfg.z),
      patrolTarget: new THREE.Vector3(cfg.x + 4, 0, cfg.z + 4),
      timer: Math.random() * 3,
      hitFlash: 0
    });
  });

  // 2. Elemental Slimes & Shadow Knights (Genshin-style enemies)
  const enemySpots = [
    { name: 'Pyro Slime', color: 0xef4444, x: -16, z: -12, hp: 50 },
    { name: 'Hydro Slime', color: 0x38bdf8, x: 22, z: -16, hp: 50 },
    { name: 'Shadow Knight', color: 0x7e22ce, x: -24, z: -20, hp: 110 },
    { name: 'Shadow Knight', color: 0x7e22ce, x: 16, z: -28, hp: 110 }
  ];

  enemySpots.forEach((cfg, i) => {
    const g = new THREE.Group();
    const isSlime = cfg.name.includes('Slime');
    const body = new THREE.Mesh(
      isSlime ? new THREE.SphereGeometry(0.65, 10, 10) : new THREE.CapsuleGeometry(0.45, 1.0, 4, 8),
      new THREE.MeshToonMaterial({ color: cfg.color, emissive: cfg.color, emissiveIntensity: 0.2, gradientMap: toonGrad })
    );
    body.position.y = isSlime ? 0.65 : 1.0;
    body.castShadow = true;
    g.add(body);
    g.position.set(cfg.x, getTerrainHeight(cfg.x, cfg.z), cfg.z);
    scene.add(g);

    entities.push({
      id: `enemy_${i}`,
      name: cfg.name,
      role: 'enemy',
      mesh: g,
      hp: cfg.hp,
      maxHp: cfg.hp,
      state: 'patrol',
      home: new THREE.Vector3(cfg.x, 0, cfg.z),
      patrolTarget: new THREE.Vector3(cfg.x + 5, 0, cfg.z - 5),
      timer: Math.random() * 2,
      hitFlash: 0
    });
  });

  return entities;
}

export function updateSmartEntities(entities, playerPos, state, dt, onEvent) {
  for (const ent of entities) {
    if (ent.hp <= 0) {
      ent.mesh.visible = false;
      ent.timer -= dt;
      if (ent.timer <= 0) {
        // Respawn after 12s
        ent.hp = ent.maxHp;
        ent.mesh.position.copy(ent.home);
        ent.mesh.visible = true;
        ent.state = 'patrol';
      }
      continue;
    }

    const distToPlayer = ent.mesh.position.distanceTo(playerPos);

    // GTA-style Utility AI State Transitions
    if (ent.role === 'citizen') {
      if (state.karma <= -30 && distToPlayer < 12) {
        ent.state = 'flee';
      } else if (ent.state === 'flee' && distToPlayer > 18) {
        ent.state = 'patrol';
      }
    } else if (ent.role === 'guard') {
      if (state.karma <= -40 && distToPlayer < 14) {
        ent.state = 'chase';
      } else if (distToPlayer > 20) {
        ent.state = 'patrol';
      }
    } else if (ent.role === 'enemy') {
      if (ent.hp < ent.maxHp * 0.25 && distToPlayer < 10) {
        ent.state = 'flee';
      } else if (distToPlayer < 14) {
        ent.state = 'chase';
      } else if (distToPlayer > 22) {
        ent.state = 'patrol';
      }
    }

    // Execute State Movement
    const speed = ent.state === 'flee' ? 6.5 : ent.state === 'chase' ? 5.2 : 2.2;
    const dir = new THREE.Vector3();

    if (ent.state === 'patrol') {
      ent.timer -= dt;
      if (ent.timer <= 0 || ent.mesh.position.distanceTo(ent.patrolTarget) < 1.0) {
        ent.patrolTarget.set(
          ent.home.x + (Math.random() - 0.5) * 12,
          0,
          ent.home.z + (Math.random() - 0.5) * 12
        );
        ent.timer = 3 + Math.random() * 3;
      }
      dir.subVectors(ent.patrolTarget, ent.mesh.position);
    } else if (ent.state === 'chase') {
      dir.subVectors(playerPos, ent.mesh.position);
      if (distToPlayer < 2.2) {
        ent.timer -= dt;
        if (ent.timer <= 0) {
          ent.timer = 1.4;
          onEvent('enemy_hit', ent);
        }
      }
    } else if (ent.state === 'flee') {
      dir.subVectors(ent.mesh.position, playerPos);
    }

    dir.y = 0;
    if (dir.lengthSq() > 0.01) {
      dir.normalize();
      ent.mesh.position.x += dir.x * speed * dt;
      ent.mesh.position.z += dir.z * speed * dt;
      ent.mesh.rotation.y = Math.atan2(dir.x, dir.z);
    }
    ent.mesh.position.y = getTerrainHeight(ent.mesh.position.x, ent.mesh.position.z);
  }
}
