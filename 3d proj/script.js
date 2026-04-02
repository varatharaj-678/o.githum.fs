let camera, scene, renderer, controls;
let score = 0;
const scoreElement = document.getElementById('score');

// Game objects
const bullets = [];
const enemies = [];
let isPlaying = false;
let clock = new THREE.Clock();

init();
animate();

function init() {
    // 1. SCENE SETUP
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050510);
    scene.fog = new THREE.FogExp2(0x050510, 0.03); // Creates fade-out distance effect

    // 2. CAMERA SETUP
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.y = 1.5; // Player eye level

    // 3. LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    // 4. ENVIRONMENT (Grid Floor)
    const floorGeometry = new THREE.PlaneGeometry(200, 200, 40, 40);
    const floorMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x0044ff, 
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Add Stars/Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(2000 * 3);
    for(let i = 0; i < 2000 * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 150;
    }
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({ size: 0.1, color: 0x00ffcc });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // 5. FPS CONTROLS
    controls = new THREE.PointerLockControls(camera, document.body);
    const instructions = document.getElementById('instructions');

    instructions.addEventListener('click', () => controls.lock());
    controls.addEventListener('lock', () => {
        instructions.style.display = 'none';
        isPlaying = true;
    });
    controls.addEventListener('unlock', () => {
        instructions.style.display = 'block';
        isPlaying = false;
    });
    scene.add(controls.getObject());

    // 6. SHOOTING EVENT
    window.addEventListener('mousedown', shoot);
    window.addEventListener('resize', onWindowResize);

    // 7. RENDERER
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // Initial enemies
    for (let i = 0; i < 15; i++) spawnEnemy();
}

function shoot(event) {
    if (!isPlaying || event.button !== 0) return;

    // Create a glowing bullet
    const geometry = new THREE.SphereGeometry(0.15, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ffcc });
    const bullet = new THREE.Mesh(geometry, material);

    // Position bullet at camera
    bullet.position.copy(controls.getObject().position);

    // Shoot in direction camera is looking
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    bullet.userData.velocity = direction.multiplyScalar(1.5); // Speed

    scene.add(bullet);
    bullets.push(bullet);
}

function spawnEnemy() {
    const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    // Give enemies a nice glowing red/pink color
    const material = new THREE.MeshLambertMaterial({ 
        color: 0xff0055,
        emissive: 0x440011
    });
    const enemy = new THREE.Mesh(geometry, material);

    // Spawn randomly in a circle around the player
    const radius = 25 + Math.random() * 20;
    const angle = Math.random() * Math.PI * 2;
    enemy.position.set(
        Math.cos(angle) * radius,
        0.75, // Half height so it sits on floor
        Math.sin(angle) * radius
    );

    // Make them slightly different speeds
    enemy.userData.speed = 0.03 + Math.random() * 0.05;
    
    scene.add(enemy);
    enemies.push(enemy);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    if (isPlaying) {
        const delta = clock.getDelta();
        const playerPos = controls.getObject().position;

        // 1. UPDATE ENEMIES
        enemies.forEach(enemy => {
            // Move slowly towards player
            const dir = new THREE.Vector3().subVectors(playerPos, enemy.position).normalize();
            dir.y = 0; // Don't fly
            enemy.position.add(dir.multiplyScalar(enemy.userData.speed));
            
            // Spin effect
            enemy.rotation.x += 0.02;
            enemy.rotation.y += 0.02;
        });

        // 2. UPDATE BULLETS & COLLISION
        for (let i = bullets.length - 1; i >= 0; i--) {
            let bullet = bullets[i];
            bullet.position.add(bullet.userData.velocity);

            let hit = false;
            for (let j = enemies.length - 1; j >= 0; j--) {
                let enemy = enemies[j];
                // Distance check for collision
                if (bullet.position.distanceTo(enemy.position) < 1.5) {
                    scene.remove(enemy);
                    enemies.splice(j, 1);
                    hit = true;
                    
                    score += 100;
                    scoreElement.innerText = `Score: ${score}`;
                    
                    // Spawn a new enemy to replace
                    spawnEnemy();
                    break;
                }
            }

            if (hit) {
                scene.remove(bullet);
                bullets.splice(i, 1);
                continue;
            }

            // Remove if it flies too far away
            if (bullet.position.distanceTo(playerPos) > 100) {
                scene.remove(bullet);
                bullets.splice(i, 1);
            }
        }
    }

    renderer.render(scene, camera);
}
