/* ==========================================================================
   DREAM VISUALIZER — THREE.JS 3D ENGINE
   ========================================================================== */

const DreamVisualizer3D = {
    container: null,
    canvas: null,
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    
    // Animation properties
    clock: null,
    activeScreenIndex: 0,
    mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
    
    // 3D Objects
    starfield: null,
    universeGroup: null, // Group for Screen 3 elements
    galaxyGroup: null,   // Group for Screen 5 elements
    neuralGroup: null,   // Group for Screen 2 particles
    
    // Interactive state
    hoveredObject: null,
    activeData: null,
    
    // Initializer
    init: function(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.clock = new THREE.Clock();
        
        // 1. Setup Scene & Camera
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x06090a, 0.002);
        
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 1, 1000);
        this.camera.position.z = 100;
        
        // 2. Setup Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // 3. Setup OrbitControls (for Screen 3 & Screen 5)
        if (window.THREE.OrbitControls) {
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.enableZoom = true;
            this.controls.maxDistance = 250;
            this.controls.minDistance = 20;
            this.controls.enabled = false; // Disable initially, let portal pan with mouse
        }
        
        // 4. Create Lighting
        const ambientLight = new THREE.AmbientLight(0x0d2c30, 0.8);
        this.scene.add(ambientLight);
        
        const mainDirectionalLight = new THREE.DirectionalLight(0x00f2fe, 1.5);
        mainDirectionalLight.position.set(50, 100, 50);
        this.scene.add(mainDirectionalLight);
        
        const pointLight = new THREE.PointLight(0xffbd39, 2, 100);
        pointLight.position.set(-30, -20, 20);
        this.scene.add(pointLight);
        
        // 5. Create Core 3D Groups
        this.universeGroup = new THREE.Group();
        this.galaxyGroup = new THREE.Group();
        this.neuralGroup = new THREE.Group();
        
        this.scene.add(this.universeGroup);
        this.scene.add(this.galaxyGroup);
        this.scene.add(this.neuralGroup);
        
        this.universeGroup.visible = false;
        this.galaxyGroup.visible = false;
        this.neuralGroup.visible = false;
        
        // 6. Build Background Starfield
        this.buildStarfield();
        
        // 7. Event Listeners
        window.addEventListener('resize', this.onWindowResize.bind(this));
        window.addEventListener('mousemove', this.onMouseMove.bind(this));
        
        // Raycaster for click events
        this.raycaster = new THREE.Raycaster();
        this.rayOrigin = new THREE.Vector2();
        window.addEventListener('click', this.onSceneClick.bind(this));
        
        // 8. Start Loop
        this.animate();
    },
    
    // Core Background Stars System (Starfield)
    buildStarfield: function() {
        const starCount = 5000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        
        const tealColor = new THREE.Color(0x00f2fe);
        const amberColor = new THREE.Color(0xffbd39);
        const whiteColor = new THREE.Color(0xf5f8fa);
        
        for (let i = 0; i < starCount * 3; i += 3) {
            // Spherical distribution to ensure massive depth in all directions
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = 250 + Math.random() * 250; // Place far away
            
            positions[i] = r * Math.sin(phi) * Math.cos(theta);
            positions[i+1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i+2] = r * Math.cos(phi);
            
            // Randomly color stars
            const rand = Math.random();
            let c;
            if (rand < 0.3) c = tealColor;
            else if (rand < 0.5) c = amberColor;
            else c = whiteColor;
            
            colors[i] = c.r;
            colors[i+1] = c.g;
            colors[i+2] = c.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        // Custom texture: dynamic particle point
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 16, 16);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.PointsMaterial({
            size: 1.5,
            vertexColors: true,
            map: texture,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.starfield = new THREE.Points(geometry, material);
        this.scene.add(this.starfield);
    },
    
    // Updates Three.js entities with parsed subconscious data
    updateDreamData: function(data) {
        this.activeData = data;
        
        // Clear old geometries
        this.clearGroup(this.universeGroup);
        this.clearGroup(this.galaxyGroup);
        this.clearGroup(this.neuralGroup);
        
        // 1. Build Analysis Neural Cloud (Screen 2)
        this.buildNeuralConstellation(data);
        
        // 2. Build Dream Universe (Screen 3)
        this.buildDreamUniverseScene(data);
        
        // 3. Build Emotion Galaxy (Screen 5)
        this.buildEmotionGalaxyScene(data);
    },
    
    // Screen 2 Neural Particles Constellation
    buildNeuralConstellation: function(data) {
        const numNodes = 40;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(numNodes * 3);
        
        for (let i = 0; i < numNodes; i++) {
            // Cluster in a neural-like sphere
            const r = 25;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            
            positions[i*3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i*3+2] = r * Math.cos(phi);
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0x00f2fe,
            size: 2,
            transparent: true,
            opacity: 0.6
        });
        
        const points = new THREE.Points(geometry, material);
        this.neuralGroup.add(points);
    },
    
    // SCREEN 3: Dream Universe Implementation
    buildDreamUniverseScene: function(data) {
        // A. Floating Moon (Stellar wireframe overlay)
        const moonGeo = new THREE.SphereGeometry(14, 32, 32);
        
        // Beautiful crater gradient drawn to a dynamic canvas texture
        const moonCanvas = document.createElement('canvas');
        moonCanvas.width = 128;
        moonCanvas.height = 128;
        const mCtx = moonCanvas.getContext('2d');
        mCtx.fillStyle = '#0a1719';
        mCtx.fillRect(0, 0, 128, 128);
        mCtx.strokeStyle = 'rgba(0, 242, 254, 0.4)';
        mCtx.lineWidth = 2;
        // Random craters
        for(let i=0; i<15; i++) {
            mCtx.beginPath();
            mCtx.arc(Math.random()*128, Math.random()*128, 5+Math.random()*15, 0, Math.PI*2);
            mCtx.stroke();
        }
        
        const moonTex = new THREE.CanvasTexture(moonCanvas);
        const moonMat = new THREE.MeshBasicMaterial({
            map: moonTex,
            color: 0x00e5ff
        });
        
        const moon = new THREE.Mesh(moonGeo, moonMat);
        moon.position.set(-25, 15, -20);
        this.universeGroup.add(moon);
        
        // Holographic surrounding rings
        const ringGeo = new THREE.RingGeometry(16, 17, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x00ffca,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.4
        });
        const rings = new THREE.Mesh(ringGeo, ringMat);
        rings.position.copy(moon.position);
        rings.rotation.x = Math.PI / 3;
        this.universeGroup.add(rings);
        
        // B. Flying Islands (Procedural crystalline geometries representing active symbols)
        const numIslands = Math.min(5, data.symbols.length);
        const colors = [0x00f2fe, 0xffbd39, 0x00ffca, 0xff5e7e, 0x00e5ff];
        
        for (let i = 0; i < numIslands; i++) {
            const sym = data.symbols[i];
            const islandGroup = new THREE.Group();
            
            // Create double crystal geometry (crystalline rock core)
            const crystalTop = new THREE.ConeGeometry(4, 9, 5);
            const crystalBot = new THREE.ConeGeometry(4, 9, 5);
            crystalBot.rotation.x = Math.PI;
            
            const crystalMat = new THREE.MeshPhongMaterial({
                color: colors[i % colors.length],
                wireframe: true,
                shininess: 100,
                transparent: true,
                opacity: 0.65
            });
            
            const topMesh = new THREE.Mesh(crystalTop, crystalMat);
            const botMesh = new THREE.Mesh(crystalBot, crystalMat);
            topMesh.position.y = 4.5;
            botMesh.position.y = -4.5;
            
            islandGroup.add(topMesh);
            islandGroup.add(botMesh);
            
            // Add a floating glowing light particle above the crystal
            const particleGeo = new THREE.SphereGeometry(0.8, 8, 8);
            const particleMat = new THREE.MeshBasicMaterial({
                color: colors[i % colors.length]
            });
            const glowParticle = new THREE.Mesh(particleGeo, particleMat);
            glowParticle.position.y = 11;
            islandGroup.add(glowParticle);
            
            // Position crystals widely in 3D depth space
            const angle = (i / numIslands) * Math.PI * 2;
            const radius = 35 + Math.random() * 15;
            islandGroup.position.set(
                Math.cos(angle) * radius + 10,
                (Math.random() - 0.5) * 20,
                Math.sin(angle) * radius - 10
            );
            
            // Attach custom symbol metadata for raycasting click discovery
            islandGroup.userData = {
                type: 'symbol_island',
                name: sym.name,
                meaning: sym.meaning,
                interpretation: sym.interpretation
            };
            
            this.universeGroup.add(islandGroup);
        }
        
        // C. Local Dream Particles System inside Screen 3
        const localCount = 400;
        const localGeo = new THREE.BufferGeometry();
        const localPos = new Float32Array(localCount * 3);
        
        for (let i = 0; i < localCount * 3; i++) {
            localPos[i] = (Math.random() - 0.5) * 150;
        }
        localGeo.setAttribute('position', new THREE.BufferAttribute(localPos, 3));
        const localMat = new THREE.PointsMaterial({
            color: 0x00f2fe,
            size: 0.8,
            transparent: true,
            opacity: 0.4
        });
        const localParticles = new THREE.Points(localGeo, localMat);
        this.universeGroup.add(localParticles);
    },
    
    // SCREEN 5: Emotion Galaxy Implementation
    buildEmotionGalaxyScene: function(data) {
        // Orbit rings and spheres for emotions
        const emotions = Object.keys(data.emotions); // joy, fear, curiosity, confusion
        const colors = {
            joy: 0xffbd39,      // Amber Gold
            fear: 0xff5e7e,     // Crimson Rose
            curiosity: 0x00f2fe, // Cosmic Teal
            confusion: 0x00e5ff  // Electric Cyan
        };
        const descriptions = {
            joy: 'Radiates stellar heat, holding powerful creative energies and positive vibes.',
            fear: 'A cold, dense obsidian planet containing active conflicts awaiting resolution.',
            curiosity: 'Wrapped in bright stardust, shifting dynamically across new psychological structures.',
            confusion: 'A nebulous, cloudy world drifting in complex, mysterious cycles.'
        };
        
        // Center Cosmic Core
        const coreGeo = new THREE.SphereGeometry(6, 32, 32);
        const coreMat = new THREE.MeshBasicMaterial({
            color: 0xf5f8fa,
            transparent: true,
            opacity: 0.9
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        this.galaxyGroup.add(core);
        
        const coreRingGeo = new THREE.RingGeometry(8, 9, 32);
        const coreRingMat = new THREE.MeshBasicMaterial({ color: 0x00f2fe, side: THREE.DoubleSide, transparent: true, opacity: 0.3 });
        const coreRing = new THREE.Mesh(coreRingGeo, coreRingMat);
        coreRing.rotation.x = Math.PI / 2;
        this.galaxyGroup.add(coreRing);
        
        // Orbiting planet spheres
        emotions.forEach((em, idx) => {
            const size = 3 + (data.emotions[em] / 25); // Scale size based on score
            const radius = 25 + (idx * 14);
            const speed = 0.2 / (idx + 1);
            
            const planetGroup = new THREE.Group();
            
            // Sphere body
            const sphereGeo = new THREE.SphereGeometry(size, 24, 24);
            const sphereMat = new THREE.MeshPhongMaterial({
                color: colors[em] || 0xffffff,
                wireframe: true,
                transparent: true,
                opacity: 0.7
            });
            const sphere = new THREE.Mesh(sphereGeo, sphereMat);
            planetGroup.add(sphere);
            
            // Planet orbital ring
            const planetRingGeo = new THREE.RingGeometry(size * 1.5, size * 1.7, 32);
            const planetRingMat = new THREE.MeshBasicMaterial({
                color: colors[em],
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.3
            });
            const planetRing = new THREE.Mesh(planetRingGeo, planetRingMat);
            planetRing.rotation.x = Math.PI / 3;
            planetGroup.add(planetRing);
            
            // Set initial circular coordinate position
            const angle = Math.random() * Math.PI * 2;
            planetGroup.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
            
            // Attach unique metadata for clicks
            planetGroup.userData = {
                type: 'emotion_planet',
                name: em.charAt(0).toUpperCase() + em.slice(1),
                density: data.emotions[em] + '%',
                velocity: idx === 0 ? 'High' : idx === 1 ? 'Moderate' : 'Stable',
                desc: descriptions[em] || 'An emotional satellite orbiting your subconscious mind.'
            };
            
            // Store orbital parameters in properties
            planetGroup.userData.orbitalRadius = radius;
            planetGroup.userData.orbitalSpeed = speed;
            planetGroup.userData.orbitalAngle = angle;
            
            this.galaxyGroup.add(planetGroup);
            
            // Draw Orbit Ring path
            const pathGeo = new THREE.RingGeometry(radius - 0.2, radius + 0.2, 128);
            const pathMat = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.05
            });
            const pathMesh = new THREE.Mesh(pathGeo, pathMat);
            pathMesh.rotation.x = Math.PI / 2;
            this.galaxyGroup.add(pathMesh);
        });
    },
    
    // Clear WebGL memory when updating
    clearGroup: function(group) {
        while(group.children.length > 0){ 
            const obj = group.children[0];
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                else obj.material.dispose();
            }
            group.remove(obj); 
        }
    },
    
    // Smooth GSAP screen transitions for Camera
    transitionToScreen: function(screenIndex) {
        this.activeScreenIndex = screenIndex;
        
        // Hide/Show correct 3D layers
        this.universeGroup.visible = (screenIndex === 2);
        this.galaxyGroup.visible = (screenIndex === 4);
        this.neuralGroup.visible = (screenIndex === 1);
        
        // Disable controls immediately during transition to prevent fighting
        if (this.controls) {
            this.controls.enabled = false;
        }
        
        // Zoom and sweep camera coordinates for rich cinematic feels
        if (screenIndex === 0) {
            // Portal: Calm, far out
            gsap.to(this.camera.position, { x: 0, y: 0, z: 100, duration: 2, ease: 'power2.inOut' });
        } else if (screenIndex === 1) {
            // Analysis: Deep slide
            gsap.to(this.camera.position, { x: 10, y: 10, z: 60, duration: 2.5, ease: 'power3.inOut' });
        } else if (screenIndex === 2) {
            // Universe: Pull out spacious coordinate
            gsap.to(this.camera.position, {
                x: 0, y: 30, z: 90, 
                duration: 3, 
                ease: 'power2.out',
                onComplete: () => {
                    if (this.controls) {
                        this.controls.target.set(0, 0, 0);
                        this.controls.enabled = true;
                    }
                }
            });
        } else if (screenIndex === 3) {
            // Symbol Network (D3 screen): Reset camera deep
            gsap.to(this.camera.position, { x: 0, y: 0, z: 120, duration: 2 });
        } else if (screenIndex === 4) {
            // Galaxy: Beautiful bird eye tilt
            gsap.to(this.camera.position, {
                x: 0, y: 55, z: 75, 
                duration: 3.5, 
                ease: 'power3.inOut',
                onComplete: () => {
                    if (this.controls) {
                        this.controls.target.set(0, 0, 0);
                        this.controls.enabled = true;
                    }
                }
            });
        } else if (screenIndex === 5) {
            // Timeline: Horizontal slide path
            gsap.to(this.camera.position, { x: 40, y: 0, z: 80, duration: 2.5, ease: 'power2.inOut' });
        } else if (screenIndex === 6) {
            // Insights: Clean front spatial
            gsap.to(this.camera.position, { x: 0, y: 0, z: 80, duration: 3, ease: 'power2.out' });
        }
    },
    
    // Core Render Loop
    animate: function() {
        requestAnimationFrame(this.animate.bind(this));
        
        const elapsedTime = this.clock.getElapsedTime();
        
        // A. Background Starfield Rotation (Simulates infinite depth panning)
        if (this.starfield) {
            this.starfield.rotation.y = elapsedTime * 0.015;
            
            // React starfield speeds during transitions
            if (this.activeScreenIndex === 1) {
                this.starfield.rotation.y = elapsedTime * 0.08; // speed up during analysis
            }
        }
        
        // B. Animate screen 3 elements (Dream Universe)
        if (this.activeScreenIndex === 2 && this.universeGroup.visible) {
            this.universeGroup.children.forEach(child => {
                // Wave flying islands slowly up and down
                if (child.userData.type === 'symbol_island') {
                    // Floating frequency derived from position x coordinate
                    const freq = 0.5 + Math.abs(child.position.x) * 0.01;
                    child.position.y += Math.sin(elapsedTime * freq) * 0.012;
                    child.rotation.y += 0.005;
                }
            });
        }
        
        // C. Animate screen 5 planets (Emotion Galaxy circular paths)
        if (this.activeScreenIndex === 4 && this.galaxyGroup.visible) {
            this.galaxyGroup.children.forEach(child => {
                if (child.userData.type === 'emotion_planet') {
                    const r = child.userData.orbitalRadius;
                    const speed = child.userData.orbitalSpeed;
                    
                    // Increment orbit angle
                    child.userData.orbitalAngle += speed * 0.05;
                    const angle = child.userData.orbitalAngle;
                    
                    child.position.set(Math.cos(angle) * r, Math.sin(angle) * 3, Math.sin(angle) * r);
                    child.rotation.y += 0.01;
                }
            });
        }
        
        // D. Animate Screen 2 neural points rotation
        if (this.activeScreenIndex === 1 && this.neuralGroup.visible) {
            this.neuralGroup.rotation.y = elapsedTime * 0.04;
            this.neuralGroup.rotation.z = elapsedTime * 0.02;
        }
        
        // Smooth Mouse Camera Pan (Only if controls are disabled)
        if (this.controls && !this.controls.enabled) {
            this.mouse.targetX = (this.mouse.x * 0.1);
            this.mouse.targetY = (this.mouse.y * 0.1);
            
            this.camera.position.x += (this.mouse.targetX - this.camera.position.x) * 0.05;
            this.camera.position.y += (-this.mouse.targetY - this.camera.position.y) * 0.05;
            this.camera.lookAt(this.scene.position);
        } else if (this.controls && this.controls.enabled) {
            this.controls.update();
        }
        
        this.renderer.render(this.scene, this.camera);
    },
    
    // Raycaster Click Handler
    onSceneClick: function(e) {
        if (this.activeScreenIndex !== 2 && this.activeScreenIndex !== 4) return;
        
        // Calculate mouse viewport coordinate
        this.rayOrigin.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.rayOrigin.y = -(e.clientY / window.innerHeight) * 2 + 1;
        
        this.raycaster.setFromCamera(this.rayOrigin, this.camera);
        
        // Intersect meshes inside Universe / Galaxy groups
        let intersects;
        if (this.activeScreenIndex === 2) {
            intersects = this.raycaster.intersectObjects(this.universeGroup.children, true);
        } else {
            intersects = this.raycaster.intersectObjects(this.galaxyGroup.children, true);
        }
        
        if (intersects.length > 0) {
            // Find parent object with metadata
            let current = intersects[0].object;
            while(current && current.parent && !current.userData.type) {
                current = current.parent;
            }
            
            if (current && current.userData.type) {
                this.triggerSpatialHUDClick(current);
            }
        }
    },
    
    // Dispatches clicks to visual DOM panels
    triggerSpatialHUDClick: function(object) {
        const meta = object.userData;
        
        if (meta.type === 'symbol_island') {
            // Screen 3 HUD trigger: Pop up details about hovered symbol
            const detailCard = document.getElementById('symbol-detail-card');
            document.getElementById('detail-symbol-name').innerText = meta.name;
            document.getElementById('detail-symbol-trigger').innerText = meta.name;
            document.getElementById('detail-symbol-meaning').innerText = meta.meaning;
            document.getElementById('detail-symbol-interpretation').innerText = meta.interpretation;
            
            detailCard.classList.add('active');
            detailCard.style.opacity = 1;
            
            // Automatically close detail card after 8s
            clearTimeout(this.detailTimer);
            this.detailTimer = setTimeout(() => {
                detailCard.classList.remove('active');
                detailCard.style.opacity = 0;
            }, 8000);
            
        } else if (meta.type === 'emotion_planet') {
            // Screen 5 planet Approaches: animate camera directly to planet
            const planetCard = document.getElementById('planet-hud-card');
            const statsGrid = document.getElementById('planet-stats-grid');
            
            document.getElementById('planet-tag').innerText = 'Atmospheric Approach';
            document.getElementById('planet-name').innerText = meta.name;
            document.getElementById('planet-description').innerText = meta.desc;
            
            document.getElementById('planet-stat-density').innerText = meta.density;
            document.getElementById('planet-stat-velocity').innerText = meta.velocity;
            
            statsGrid.style.display = 'grid';
            
            // Approach planet animation
            if (this.controls) this.controls.enabled = false;
            
            const targetPos = new THREE.Vector3();
            // Calculate a point slightly in front of the planet
            const dir = new THREE.Vector3().copy(object.position).normalize();
            targetPos.copy(object.position).add(dir.multiplyScalar(15));
            targetPos.y += 3;
            
            gsap.to(this.camera.position, {
                x: targetPos.x,
                y: targetPos.y,
                z: targetPos.z,
                duration: 2.2,
                ease: 'power3.out',
                onUpdate: () => {
                    this.camera.lookAt(object.position);
                },
                onComplete: () => {
                    if (this.controls) {
                        this.controls.target.copy(object.position);
                        this.controls.enabled = true;
                    }
                }
            });
        }
    },
    
    // Updates internal normalized coordinates on mousemove
    onMouseMove: function(e) {
        this.mouse.x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
        this.mouse.y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    },
    
    // Dynamic resize handler
    onWindowResize: function() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
};

window.DreamVisualizer3D = DreamVisualizer3D;
