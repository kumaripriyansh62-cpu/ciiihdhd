
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ===============================
// GAME SETUP
// ===============================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91a99a);
scene.fog = new THREE.FogExp2(0x91a99a, 0.012);

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.appendChild(renderer.domElement);

// ===============================
// LIGHTING
// ===============================

const ambient = new THREE.HemisphereLight(
    0xc6d8cc,
    0x344126,
    2
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffe3ad, 3);
sun.position.set(-40, 70, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -90;
sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90;
sun.shadow.camera.bottom = -90;
scene.add(sun);

// ===============================
// TERRAIN
// ===============================

const WORLD = 180;

function terrainHeight(x, z) {
    return (
        Math.sin(x * 0.045) * 1.5 +
        Math.cos(z * 0.05) * 1.4 +
        Math.sin((x + z) * 0.025) * 2
    );
}

const terrainGeo = new THREE.PlaneGeometry(
    WORLD, WORLD, 120, 120
);

terrainGeo.rotateX(-Math.PI / 2);

const positions = terrainGeo.attributes.position;

for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    positions.setY(i, terrainHeight(x, z));
}

terrainGeo.computeVertexNormals();

const terrainMat = new THREE.MeshStandardMaterial({
    color: 0x48643a,
    roughness: 1,
    metalness: 0
});

const ground = new THREE.Mesh(terrainGeo, terrainMat);
ground.receiveShadow = true;
scene.add(ground);

// ===============================
// RIVER
// ===============================

const river = new THREE.Mesh(
    new THREE.PlaneGeometry(13, WORLD),
    new THREE.MeshStandardMaterial({
        color: 0x276b7c,
        roughness: 0.2,
        metalness: 0.25,
        transparent: true,
        opacity: 0.9
    })
);

river.rotation.x = -Math.PI / 2;
river.position.set(27, 0.15, 0);
river.receiveShadow = true;
scene.add(river);

// River banks
for (let i = 0; i < 35; i++) {
    const z = -85 + i * 5;

    for (const x of [19, 35]) {
        const stone = new THREE.Mesh(
            new THREE.DodecahedronGeometry(
                1.2 + Math.random() * 1.5, 0
            ),
            new THREE.MeshStandardMaterial({
                color: 0x777466,
                roughness: 1
            })
        );

        stone.position.set(
            x + Math.random() * 2,
            terrainHeight(x, z) + 0.4,
            z
        );

        stone.scale.y = 0.5;
        stone.castShadow = true;
        scene.add(stone);
    }
}

// ===============================
// TREES
// ===============================

function createTree(x, z, scale = 1) {
    const y = terrainHeight(x, z);
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.55, 6, 8),
        new THREE.MeshStandardMaterial({
            color: 0x59402b,
            roughness: 1
        })
    );

    trunk.position.y = 3;
    trunk.castShadow = true;
    tree.add(trunk);

    const colors = [0x284b29, 0x365d32, 0x496d38];

    for (let i = 0; i < 4; i++) {
        const leaves = new THREE.Mesh(
            new THREE.IcosahedronGeometry(
                2.5 + Math.random() * 1.5, 1
            ),
            new THREE.MeshStandardMaterial({
                color: colors[i % colors.length],
                roughness: 1
            })
        );

        leaves.position.set(
            (Math.random() - 0.5) * 2,
            5 + i * 1.1,
            (Math.random() - 0.5) * 2
        );

        leaves.scale.set(1.2, 1.3, 1.2);
        leaves.castShadow = true;
        tree.add(leaves);
    }

    tree.position.set(x, y, z);
    tree.scale.setScalar(scale);
    scene.add(tree);
}

// ===============================
// ROCKS
// ===============================

function createRock(x, z, scale) {
    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1, 1),
        new THREE.MeshStandardMaterial({
            color: 0x77766b,
            roughness: 1
        })
    );

    rock.position.set(
        x,
        terrainHeight(x, z) + scale * 0.4,
        z
    );

    rock.scale.set(
        scale,
        scale * 0.65,
        scale * 0.9
    );

    rock.rotation.set(
        Math.random(),
        Math.random(),
        Math.random()
    );

    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
}

// Random forest
for (let i = 0; i < 180; i++) {
    const x = (Math.random() - 0.5) * 155;
    const z = (Math.random() - 0.5) * 155;

    // Keep starting area and temple clear
    if (Math.abs(x) < 9 && z > 5 && z < 35) continue;
    if (Math.abs(x) < 17 && z < -25 && z > -55) continue;

    if (Math.abs(x - 27) < 9) continue;

    createTree(
        x, z,
        0.7 + Math.random() * 0.8
    );
}

for (let i = 0; i < 75; i++) {
    const x = (Math.random() - 0.5) * 150;
    const z = (Math.random() - 0.5) * 150;
    createRock(x, z, 0.5 + Math.random() * 1.5);
}

// ===============================
// ANCIENT TEMPLE
// ===============================

const temple = new THREE.Group();

const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x9b927b,
    roughness: 0.95
});

function templeBox(w, h, d, x, y, z) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        stoneMat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    temple.add(mesh);

    return mesh;
}

// Temple platform
templeBox(30, 1.5, 23, 0, 0.8, -42);

// Stairs
for (let i = 0; i < 6; i++) {
    templeBox(
        15, 0.4,
        2,
        0,
        1.2 + i * 0.35,
        -30 - i * 2
    );
}

// Main walls
templeBox(24, 13, 2, 0, 8, -53);
templeBox(2, 13, 20, -11, 8, -43);
templeBox(2, 13, 20, 11, 8, -43);
templeBox(24, 2, 2, 0, 14, -33);

// Pillars
for (let x of [-10, -6, 6, 10]) {
    const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 13, 1.5),
        new THREE.MeshStandardMaterial({
            color: 0xb4a58b,
            roughness: 0.9
        })
    );

    pillar.position.set(x, 8, -33);
    pillar.castShadow = true;
    temple.add(pillar);

    const top = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.8, 2.2),
        stoneMat
    );

    top.position.set(x, 14.5, -33);
    temple.add(top);
}

// Temple roof decoration
const roof = new THREE.Mesh(
    new THREE.ConeGeometry(17, 6, 4),
    new THREE.MeshStandardMaterial({
        color: 0x776e59,
        roughness: 1
    })
);

roof.position.set(0, 17, -43);
roof.rotation.y = Math.PI / 4;
roof.castShadow = true;
temple.add(roof);

// Glowing entrance
const gate = new THREE.Mesh(
    new THREE.BoxGeometry(7, 9, 0.5),
    new THREE.MeshStandardMaterial({
        color: 0x133c35,
        emissive: 0x176b50,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.85
    })
);

gate.position.set(0, 5.5, -52);
temple.add(gate);

scene.add(temple);
temple.position.y = terrainHeight(0, -42);

// ===============================
// PLAYER
// ===============================

const player = new THREE.Group();

const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x88603c,
    roughness: 0.9
});

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.65, 1.1, 5, 10),
    bodyMat
);

body.position.y = 1.2;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 16),
    new THREE.MeshStandardMaterial({
        color: 0xb98b63
    })
);

head.position.y = 2.25;
head.castShadow = true;
player.add(head);

const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1, 0.5),
    new THREE.MeshStandardMaterial({
        color: 0x463a29
    })
);

backpack.position.set(0, 1.3, 0.65);
player.add(backpack);

player.position.set(0, terrainHeight(0, 20), 20);
scene.add(player);

// ===============================
// ANCIENT RELICS
// ===============================

const relics = [];

const relicPositions = [
    [-20, -10],
    [20, 5],
    [-35, -40],
    [40, -55],
    [-15, -70]
];

function createRelic(x, z) {
    const relic = new THREE.Group();

    const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.9, 1),
        new THREE.MeshStandardMaterial({
            color: 0xffcf55,
            emissive: 0x996000,
            emissiveIntensity: 1.5,
            metalness: 0.65,
            roughness: 0.2
        })
    );

    gem.castShadow = true;
    relic.add(gem);

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.2, 0.07, 8, 32),
        new THREE.MeshStandardMaterial({
            color: 0xe9c56b,
            metalness: 0.9,
            roughness: 0.2
        })
    );

    ring.rotation.x = Math.PI / 2;
    relic.add(ring);

    relic.position.set(
        x,
        terrainHeight(x, z) + 1.5,
        z
    );

    scene.add(relic);
    relics.push({
        object: relic,
        collected: false
    });
}

relicPositions.forEach(pos => {
    createRelic(pos[0], pos[1]);
});

// ===============================
// CONTROLS
// ===============================

const keys = {};

let started = false;
let yaw = 0;
let pitch = -0.12;
let verticalVelocity = 0;
let onGround = true;
let relicCount = 0;
let messageTimer;
let won = false;

const startScreen = document.getElementById('startScreen');
const winScreen = document.getElementById('winScreen');
const message = document.getElementById('message');

function showMessage(text) {
    message.textContent = text;
    message.style.opacity = 1;

    clearTimeout(messageTimer);

    messageTimer = setTimeout(() => {
        message.style.opacity = 0;
    }, 2500);
}

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (
        ['Space', 'ArrowUp', 'ArrowDown',
         'ArrowLeft', 'ArrowRight'].includes(e.code)
    ) {
        e.preventDefault();
    }

    if (e.code === 'KeyE' && started) {
        checkTemple();
    }

    if (e.code === 'Space' && onGround && started) {
        verticalVelocity = 9;
        onGround = false;
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

renderer.domElement.addEventListener('click', () => {
    if (started && !won) {
        renderer.domElement.requestPointerLock();
    }
});

document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === renderer.domElement) {
        yaw -= e.movementX * 0.002;
        pitch -= e.movementY * 0.002;
        pitch = THREE.MathUtils.clamp(pitch, -0.8, 0.5);
    }
});

document.getElementById('startBtn').addEventListener('click', () => {
    started = true;
    startScreen.classList.add('hidden');
    showMessage('Find all 5 ancient relics!');
    renderer.domElement.requestPointerLock();
});

// ===============================
// PLAYER MOVEMENT
// ===============================

const direction = new THREE.Vector3();
const cameraOffset = new THREE.Vector3();

function updatePlayer(delta) {
    if (!started || won) return;

    const forward =
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);

    const sideways =
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

    direction.set(
        -Math.sin(yaw) * forward + Math.cos(yaw) * sideways,
        0,
        -Math.cos(yaw) * forward - Math.sin(yaw) * sideways
    );

    if (direction.lengthSq() > 0) {
        direction.normalize();

        const speed = keys['ShiftLeft'] || keys['ShiftRight']
            ? 12 : 6;

        player.position.addScaledVector(
            direction,
            speed * delta
        );

        player.rotation.y = Math.atan2(
            direction.x,
            direction.z
        );
    }

    // Keep player inside world
    player.position.x = THREE.MathUtils.clamp(
        player.position.x, -85, 85
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z, -85, 85
    );

    // Jump and gravity
    verticalVelocity -= 22 * delta;
    player.position.y += verticalVelocity * delta;

    const floor = terrainHeight(
        player.position.x,
        player.position.z
    );

    if (player.position.y <= floor) {
        player.position.y = floor;
        verticalVelocity = 0;
        onGround = true;
    }

    // Camera follows player
    const distance = 9;

    cameraOffset.set(
        Math.sin(yaw) * distance,
        4.5 - pitch * 3,
        Math.cos(yaw) * distance
    );

    camera.position.copy(
        player.position
    ).add(cameraOffset);

    const lookTarget = player.position.clone();
    lookTarget.y += 2.1;

    lookTarget.x -= Math.sin(yaw) * 2;
    lookTarget.z -= Math.cos(yaw) * 2;

    lookTarget.y += pitch * 5;

    camera.lookAt(lookTarget);
}

// ===============================
// COLLECT RELICS
// ===============================

function updateRelics(time) {
    relics.forEach((item, i) => {
        if (item.collected) return;

        item.object.rotation.y += 0.015;
        item.object.position.y =
            terrainHeight(
                relicPositions[i][0],
                relicPositions[i][1]
            ) + 1.5 + Math.sin(time * 0.002 + i) * 0.25;

        const distance = player.position.distanceTo(
            item.object.position
        );

        if (distance < 2.5) {
            item.collected = true;
            scene.remove(item.object);

            relicCount++;

            document.getElementById('relicCount').textContent =
                `Relics: ${relicCount} / 5`;

            showMessage('Ancient relic discovered!');

            if (relicCount === 5) {
                showMessage('All relics found! Return to the temple.');
            }
        }
    });
}

// ===============================
// TEMPLE MISSION
// ===============================

function checkTemple() {
    const distance = player.position.distanceTo(
        new THREE.Vector3(
            0,
            terrainHeight(0, -42),
            -42
        )
    );

    if (distance > 19) {
        showMessage('Find the ancient temple first!');
        return;
    }

    if (relicCount < 5) {
        showMessage(
            `You need ${5 - relicCount} more relics to unlock the temple!`
        );
        return;
    }

    won = true;
    document.exitPointerLock();
    winScreen.classList.remove('hidden');
}

// ===============================
// LOCATION DISPLAY
// ===============================

function updateLocation() {
    const x = player.position.x;
    const z = player.position.z;

    let place = 'THE LOST JUNGLE';

    if (z < -25 && Math.abs(x) < 35) {
        place = 'ANCIENT TEMPLE';
    } else if (Math.abs(x - 27) < 12) {
        place = 'THE RIVER';
    } else if (z > 40) {
        place = 'WILD FOREST';
    }

    document.getElementById('location').textContent = place;
}

// ===============================
// ANIMATION LOOP
// ===============================

const clock = new THREE.Clock();

function animate(time) {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.04);

    updatePlayer(delta);
    updateRelics(time);

    if (started && !won) {
        updateLocation();
    }

    renderer.render(scene, camera);
}

animate(0);

// ===============================
// WINDOW RESIZE
// ===============================

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});
