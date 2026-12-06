import * as THREE from 'three';
import { rollFate, STORY_NODES, generateInfiniteEnding } from './storyEngine.js';
import { createToonGradient, buildAnimeWorld, getTerrainHeight } from './world.js';
import { createParty } from './characters.js';
import { spawnSmartEntities, updateSmartEntities } from './aiAgents.js';
import { playSlashSFX, playBurstSFX, playChimeSFX } from './audio.js';

// --- Game State ---
const state = {
  started: false,
  fate: rollFate(),
  gold: 0,
  karma: 0,
  affinity: 50,
  level: 1,
  xp: 0,
  kills: 0,
  tags: [],
  activeIndex: 0,
  perfMode: 'Med', // Low | Med | High
  inDialogue: false
};

// --- DOM Elements ---
const canvas = document.getElementById('game-canvas');
const launcherScreen = document.getElementById('launcher-screen');
const settingsModal = document.getElementById('settings-modal');
const reincScreen = document.getElementById('reincarnation-screen');
const hud = document.getElementById('hud');
const dlgModal = document.getElementById('dialogue-modal');
const endingScreen = document.getElementById('ending-screen');
const aiMessageEl = document.getElementById('ai-message');
const interactPrompt = document.getElementById('interact-prompt');
const fpsEl = document.getElementById('fps-counter');

function renderFateCards() {
  document.getElementById('roll-origin').textContent = state.fate.origin.name;
  document.getElementById('roll-origin-desc').textContent = state.fate.origin.desc;
  document.getElementById('roll-skill').textContent = state.fate.skill.name;
  document.getElementById('roll-skill-desc').textContent = state.fate.skill.desc;
  document.getElementById('roll-relic').textContent = state.fate.relic.name;
  document.getElementById('roll-relic-desc').textContent = state.fate.relic.desc;
}
renderFateCards();

document.getElementById('btn-roll-fate').addEventListener('click', () => {
  state.fate = rollFate();
  renderFateCards();
});

// --- Launcher & Settings ---
if (localStorage.getItem('aetheria_save_v1')) {
  document.getElementById('btn-launch-continue').classList.remove('hidden');
}

document.getElementById('btn-launch-new').addEventListener('click', () => {
  launcherScreen.classList.add('hidden');
  reincScreen.classList.remove('hidden');
});

document.getElementById('btn-launch-continue').addEventListener('click', () => {
  const saved = JSON.parse(localStorage.getItem('aetheria_save_v1') || 'null');
  if (saved) {
    state.fate = saved.fate;
    state.gold = saved.gold;
    state.karma = saved.karma;
    state.affinity = saved.affinity;
    state.tags = saved.tags || [];
    launcherScreen.classList.add('hidden');
    document.getElementById('btn-start-isekai').click();
  }
});

document.getElementById('btn-launch-settings').addEventListener('click', () => {
  settingsModal.classList.remove('hidden');
});
document.getElementById('btn-open-settings').addEventListener('click', () => {
  settingsModal.classList.remove('hidden');
});
document.getElementById('btn-close-settings').addEventListener('click', () => {
  const q = document.getElementById('set-quality').value;
  state.perfMode = q;
  if (q === 'Low') {
    renderer.setPixelRatio(0.75);
    renderer.shadowMap.enabled = false;
  } else if (q === 'High') {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
  } else {
    renderer.setPixelRatio(1.0);
    renderer.shadowMap.enabled = true;
  }
  document.getElementById('btn-perf-toggle').textContent = `⚙️ ${q}`;
  settingsModal.classList.add('hidden');
});
document.getElementById('btn-reset-save').addEventListener('click', () => {
  localStorage.removeItem('aetheria_save_v1');
  document.getElementById('btn-launch-continue').classList.add('hidden');
  settingsModal.classList.add('hidden');
});

// --- Three.js Setup (Optimized for 60 FPS on Ryzen 3 3250U) ---
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 220);

const toonGrad = createToonGradient();
const world = buildAnimeWorld(scene, toonGrad);
const smartEntities = spawnSmartEntities(scene, toonGrad);
let party = [];

function saveOffline() {
  localStorage.setItem('aetheria_save_v1', JSON.stringify({
    fate: state.fate,
    gold: state.gold,
    karma: state.karma,
    affinity: state.affinity,
    tags: state.tags
  }));
}

// --- HUD Helpers ---
function updateStatsHUD() {
  document.getElementById('stat-level').textContent = `Lv. ${state.level}`;
  document.getElementById('stat-gold').textContent = `🪙 ${state.gold.toLocaleString()} G`;
  document.getElementById('stat-karma').textContent = `⚖️ Karma: ${state.karma}`;
  document.getElementById('stat-affinity').textContent = `♥ Lyra: ${state.affinity}`;
  const qEl = document.getElementById('quest-text');
  if (state.kills < 3) {
    qEl.textContent = `Defeat Monsters (${state.kills}/3) & explore the Shrine/Castle`;
  } else {
    qEl.textContent = `Quest Complete! Visit the Crimson Demon Gate [E] or check Fate`;
  }
}

function gainXP(amount) {
  state.xp += amount;
  if (state.xp >= state.level * 100) {
    state.xp -= state.level * 100;
    state.level++;
    playChimeSFX();
    setAIMessage(`ARIA-09: LEVEL UP! You reached Level ${state.level}! Attack power increased.`);
  }
}

function setAIMessage(msg) {
  aiMessageEl.textContent = msg;
}

function switchCharacter(index) {
  if (!party.length) return;
  state.activeIndex = index % party.length;
  document.querySelectorAll('.char-slot').forEach((el, i) => {
    el.classList.toggle('active', i === state.activeIndex);
  });
  const active = party[state.activeIndex];
  setAIMessage(`ARIA-09: Switched control to ${active.name}. Party formation synced.`);
}

document.querySelectorAll('.char-slot').forEach((el) => {
  el.addEventListener('click', () => switchCharacter(Number(el.dataset.index)));
});

// --- Start Reincarnation ---
document.getElementById('btn-start-isekai').addEventListener('click', () => {
  state.gold = state.fate.origin.gold + state.fate.relic.gold;
  state.karma = state.fate.origin.karma;
  state.affinity = 50 + (state.fate.relic.affinity || 0) + (state.fate.skill.affinityBonus || 0);
  state.tags = [];

  party.forEach((p) => scene.remove(p.mesh));
  party = createParty(scene, toonGrad, state.fate.origin.color);
  document.getElementById('name-0').textContent = `Hero (${state.fate.origin.name.split(' ')[0]})`;

  // Add Lyra as an interactable companion too
  const existingLyra = world.interactables.find((i) => i.id === 'lyra_talk');
  if (!existingLyra) {
    world.interactables.push({
      id: 'lyra_talk',
      label: 'Lyra ♥ (Your Wife)',
      position: party[1].mesh.position,
      radius: 3.5
    });
  } else {
    existingLyra.position = party[1].mesh.position;
  }

  reincScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  state.started = true;
  updateStatsHUD();
  switchCharacter(0);
  setAIMessage(`ARIA-09: Welcome to Aetheria, ${state.fate.origin.name}! Skill [${state.fate.skill.name}] active. Press [E] near the Shrine or Lyra.`);
});

// --- Performance Toggle ---
document.getElementById('btn-perf-toggle').addEventListener('click', (e) => {
  if (state.perfMode === 'Med') {
    state.perfMode = 'Low';
    renderer.setPixelRatio(0.75);
    renderer.shadowMap.enabled = false;
  } else if (state.perfMode === 'Low') {
    state.perfMode = 'High';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
  } else {
    state.perfMode = 'Med';
    renderer.setPixelRatio(1.0);
    renderer.shadowMap.enabled = true;
  }
  e.target.textContent = `⚙️ ${state.perfMode}`;
});

// --- Dialogue & Infinite Ending ---
function openDialogue(nodeId) {
  const node = STORY_NODES[nodeId];
  if (!node) return;
  state.inDialogue = true;
  document.getElementById('dlg-speaker').textContent = node.speaker;
  document.getElementById('dlg-text').textContent = node.text;
  const choicesEl = document.getElementById('dlg-choices');
  choicesEl.innerHTML = '';

  node.choices.forEach((c) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = c.label;
    btn.onclick = () => {
      state.karma += c.karma || 0;
      state.affinity = Math.max(0, Math.min(100, state.affinity + (c.affinity || 0)));
      state.gold += c.gold || 0;
      if (c.tag) state.tags.push(c.tag);
      updateStatsHUD();
      setAIMessage(c.ai);
      dlgModal.classList.add('hidden');
      state.inDialogue = false;
    };
    choicesEl.appendChild(btn);
  });

  dlgModal.classList.remove('hidden');
}

function showEnding() {
  state.inDialogue = true;
  const end = generateInfiniteEnding(state);
  document.getElementById('ending-title').textContent = end.title;
  document.getElementById('ending-subtitle').textContent = end.subtitle;
  document.getElementById('ending-body').textContent = end.body;
  endingScreen.classList.remove('hidden');
}

document.getElementById('btn-ending-check').addEventListener('click', showEnding);
document.getElementById('btn-continue-world').addEventListener('click', () => {
  endingScreen.classList.add('hidden');
  state.inDialogue = false;
});
document.getElementById('btn-new-reincarnation').addEventListener('click', () => {
  endingScreen.classList.add('hidden');
  hud.classList.add('hidden');
  reincScreen.classList.remove('hidden');
  state.started = false;
  state.inDialogue = false;
  state.fate = rollFate();
  renderFateCards();
});

// --- Input & Camera ---
const keys = {};
let camYaw = 0;
let camPitch = 0.35;
let nearestInteractable = null;

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (!state.started || state.inDialogue) return;

  if (k === 'tab') {
    e.preventDefault();
    switchCharacter(state.activeIndex + 1);
  } else if (k === '1') switchCharacter(0);
  else if (k === '2') switchCharacter(1);
  else if (k === '3') switchCharacter(2);
  else if (k === 'f') triggerAttack();
  else if (k === 'q') triggerElementalBurst();
  else if (k === 'e' && nearestInteractable) {
    openDialogue(nearestInteractable.id);
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

window.addEventListener('mousemove', (e) => {
  if (!state.started || state.inDialogue) return;
  if (e.buttons === 1 || document.pointerLockElement === canvas) {
    camYaw -= e.movementX * 0.004;
    camPitch = THREE.MathUtils.clamp(camPitch + e.movementY * 0.004, 0.1, 1.1);
  }
});

canvas.addEventListener('mousedown', () => {
  if (state.started && !state.inDialogue) triggerAttack();
});

function triggerAttack() {
  const active = party[state.activeIndex];
  if (active && active.attackTimer <= 0) {
    active.attackTimer = 0.35;
    playSlashSFX();
    const dmg = 25 * (state.fate.skill.atkMult || 1) * (1 + (state.level - 1) * 0.15);
    for (const ent of smartEntities) {
      if (ent.hp > 0 && active.mesh.position.distanceTo(ent.mesh.position) < 3.2) {
        ent.hp -= dmg;
        if (ent.role === 'citizen' || ent.role === 'guard') {
          state.karma -= 15;
          setAIMessage(`ARIA-09: You attacked ${ent.name}! Karma dropped to ${state.karma}. Guards are alerted!`);
        } else if (ent.hp <= 0) {
          ent.timer = 12;
          state.gold += 150;
          state.karma += 5;
          state.kills++;
          gainXP(60);
          setAIMessage(`ARIA-09: Defeated ${ent.name}! +150 Gold, +60 XP.`);
        }
        updateStatsHUD();
        saveOffline();
      }
    }
  }
}

function triggerElementalBurst() {
  const active = party[state.activeIndex];
  if (!active || active.burstCooldown > 0) return;
  active.burstCooldown = 5.0;
  active.attackTimer = 0.5;
  playBurstSFX();
  let hits = 0;
  for (const ent of smartEntities) {
    if (ent.hp > 0 && active.mesh.position.distanceTo(ent.mesh.position) < 7.5) {
      ent.hp -= 60 * (state.fate.skill.atkMult || 1);
      hits++;
      if (ent.hp <= 0 && ent.role === 'enemy') {
        ent.timer = 12;
        state.gold += 200;
      }
    }
  }
  updateStatsHUD();
  saveOffline();
  setAIMessage(`ARIA-09: ELEMENTAL BURST unleashed by ${active.name}! Hit ${hits} target(s).`);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Main 60 FPS Loop ---
let lastTime = performance.now();
let frames = 0;
let fpsTimer = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // FPS Counter
  frames++;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) {
    fpsEl.textContent = `${Math.round(frames / fpsTimer)} FPS`;
    frames = 0;
    fpsTimer = 0;
  }

  // World animations & Day/Night Sky Cycle
  world.crystal.rotation.y += dt * 1.4;
  world.skyIslands.forEach((isl, idx) => {
    isl.position.y += Math.sin(now * 0.001 + idx) * 0.006;
  });
  const dayFactor = (Math.sin(now * 0.00004) + 1) * 0.5;
  const dayCol = new THREE.Color(0x7cc8ff);
  const duskCol = new THREE.Color(0x1e1b4b);
  scene.background.lerpColors(duskCol, dayCol, dayFactor);
  scene.fog.color.copy(scene.background);
  world.sun.intensity = 0.4 + dayFactor * 1.1;

  if (state.started && party.length) {
    const active = party[state.activeIndex];
    const speed = (keys['shift'] ? 16 : 9) * (state.fate.skill.speedMult || 1);

    if (!state.inDialogue) {
      const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
      const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
      const move = new THREE.Vector3();

      if (keys['w']) move.add(forward);
      if (keys['s']) move.sub(forward);
      if (keys['d']) move.add(right);
      if (keys['a']) move.sub(right);

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed * dt);
        active.mesh.position.add(move);
        active.mesh.rotation.y = Math.atan2(move.x, move.z);
        active.walkPhase += dt * 12;
        active.legL.rotation.x = Math.sin(active.walkPhase) * 0.65;
        active.legR.rotation.x = -Math.sin(active.walkPhase) * 0.65;
        active.armL.rotation.x = -Math.sin(active.walkPhase) * 0.5;
      } else {
        active.legL.rotation.x = 0;
        active.legR.rotation.x = 0;
        active.armL.rotation.x = 0;
      }

      const groundY = getTerrainHeight(active.mesh.position.x, active.mesh.position.z);
      if (keys[' '] && active.mesh.position.y <= groundY + 0.05) {
        active.velocity.y = 9.5;
      }
      active.velocity.y -= 24 * dt;
      active.mesh.position.y += active.velocity.y * dt;
      if (active.mesh.position.y < groundY) {
        active.mesh.position.y = groundY;
        active.velocity.y = 0;
      }
    }

    // Companion Follow AI & Weapon Swing
    party.forEach((member, idx) => {
      if (member.burstCooldown > 0) member.burstCooldown -= dt;
      if (member.attackTimer > 0) {
        member.attackTimer -= dt;
        member.weaponPivot.rotation.x = Math.sin((0.35 - member.attackTimer) * 18) * 1.4;
      } else {
        member.weaponPivot.rotation.x = 0;
      }

      if (idx !== state.activeIndex) {
        const offsetAngle = idx * 2.1;
        const targetPos = new THREE.Vector3(
          active.mesh.position.x + Math.cos(offsetAngle) * 2.5,
          0,
          active.mesh.position.z + Math.sin(offsetAngle) * 2.5
        );
        const dx = targetPos.x - member.mesh.position.x;
        const dz = targetPos.z - member.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.6) {
          member.mesh.position.x += dx * Math.min(1, dt * 4.5);
          member.mesh.position.z += dz * Math.min(1, dt * 4.5);
          member.mesh.rotation.y = Math.atan2(dx, dz);
        }
        member.mesh.position.y = getTerrainHeight(member.mesh.position.x, member.mesh.position.z);
      }
    });

    // Update Smart GTA-style NPCs & Enemies
    updateSmartEntities(smartEntities, active.mesh.position, state, dt, (evt, ent) => {
      if (evt === 'enemy_hit') {
        active.hp = Math.max(10, active.hp - 8);
        document.getElementById(`hp-${state.activeIndex}`).style.width = `${active.hp}%`;
      }
    });

    // Nearest Interactable Check
    nearestInteractable = null;
    let bestDist = Infinity;
    for (const item of world.interactables) {
      if (item.id === 'lyra_talk' && state.activeIndex === 1) continue;
      const d = active.mesh.position.distanceTo(item.position);
      if (d < item.radius && d < bestDist) {
        bestDist = d;
        nearestInteractable = item;
      }
    }
    if (nearestInteractable && !state.inDialogue) {
      interactPrompt.innerHTML = `Press <strong>[E]</strong> — ${nearestInteractable.label}`;
      interactPrompt.classList.remove('hidden');
    } else {
      interactPrompt.classList.add('hidden');
    }

    // Smooth Third-Person Anime Camera
    const camDist = 8.5;
    const targetCamPos = new THREE.Vector3(
      active.mesh.position.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
      active.mesh.position.y + 2.2 + Math.sin(camPitch) * camDist,
      active.mesh.position.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
    );
    camera.position.lerp(targetCamPos, Math.min(1, dt * 10));
    camera.lookAt(active.mesh.position.x, active.mesh.position.y + 1.5, active.mesh.position.z);
  } else {
    // Orbit camera around shrine on title screen
    const t = now * 0.0003;
    camera.position.set(Math.sin(t) * 24, 12, Math.cos(t) * 24);
    camera.lookAt(0, 2, -8);
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
