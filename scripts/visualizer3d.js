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
        const numNodes = 50;
        const positions = [];
        
        for (let i = 0; i < numNodes; i++) {
            const r = 22 + Math.random() * 6;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            positions.push(new THREE.Vector3(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            ));
        }
        
        // Add nodes points mesh
        const pointsGeo = new THREE.BufferGeometry().setFromPoints(positions);
        const pointsMat = new THREE.PointsMaterial({
            color: 0x00f2fe,
            size: 1.8,
            transparent: true,
            opacity: 0.8
        });
        const points = new THREE.Points(pointsGeo, pointsMat);
        this.neuralGroup.add(points);
        
        // Add connecting synaptic lines between close nodes
        const linePositions = [];
        for (let i = 0; i < numNodes; i++) {
            for (let j = i + 1; j < numNodes; j++) {
                const dist = positions[i].distanceTo(positions[j]);
                if (dist < 12) {
                    linePositions.push(positions[i]);
                    linePositions.push(positions[j]);
                }
            }
        }
        
        const lineGeo = new THREE.BufferGeometry().setFromPoints(linePositions);
        const lineMat = new THREE.LineBasicMaterial({
            color: 0x00ffca,
            transparent: true,
            opacity: 0.2,
            blending: THREE.AdditiveBlending
        });
        const lines = new THREE.LineSegments(lineGeo, lineMat);
        this.neuralGroup.add(lines);
    },
    
    // SCREEN 3: Dream Universe Implementation
    buildDreamUniverseScene: function(data) {
        // 1. Detect dominant emotion
        let dominantEmotion = 'curiosity';
        let maxVal = -1;
        for (let em in data.emotions) {
            if (data.emotions[em] > maxVal) {
                maxVal = data.emotions[em];
                dominantEmotion = em;
            }
        }
        
        // Emotion visual properties (base colors and dynamic wave speeds)
        const emotionThemes = {
            joy: { color: 0xffbd39, fog: 0x141006, speed: 0.8 },      // Warm gold
            fear: { color: 0xff5e7e, fog: 0x140608, speed: 1.5 },     // Crimson
            curiosity: { color: 0x00f2fe, fog: 0x030f11, speed: 1.0 },// Space teal
            sadness: { color: 0x0072ff, fog: 0x040a14, speed: 0.4 },  // Deep blue
            anxiety: { color: 0xff758c, fog: 0x14080a, speed: 2.2 },  // Electric coral
            wonder: { color: 0x00ffca, fog: 0x041411, speed: 1.1 }    // Emerald mint
        };
        
        const theme = emotionThemes[dominantEmotion] || emotionThemes.curiosity;
        
        // Update global scene fog color dynamically to match the emotional atmosphere!
        if (this.scene && this.scene.fog) {
            this.scene.fog.color.setHex(theme.fog);
        }
        
        // A. Floating Moon (Stellar textured core + emotionally colored wireframe)
        const moonGeo = new THREE.SphereGeometry(14, 32, 32);
        
        // Beautiful crater gradient drawn to a dynamic canvas texture
        const moonCanvas = document.createElement('canvas');
        moonCanvas.width = 128;
        moonCanvas.height = 128;
        const mCtx = moonCanvas.getContext('2d');
        mCtx.fillStyle = '#060a0c';
        mCtx.fillRect(0, 0, 128, 128);
        mCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        mCtx.lineWidth = 2;
        // Random craters
        for(let i=0; i<15; i++) {
            mCtx.beginPath();
            mCtx.arc(Math.random()*128, Math.random()*128, 5+Math.random()*15, 0, Math.PI*2);
            mCtx.stroke();
        }
        
        const moonTex = new THREE.CanvasTexture(moonCanvas);
        const moonMat = new THREE.MeshPhongMaterial({
            map: moonTex,
            color: theme.color,
            shininess: 30
        });
        
        const moon = new THREE.Mesh(moonGeo, moonMat);
        moon.position.set(-25, 15, -20);
        this.universeGroup.add(moon);
        
        // Holographic surrounding rings reacting to dominant emotion
        const ringGeo = new THREE.RingGeometry(16, 17.5, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: theme.color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.4
        });
        const rings = new THREE.Mesh(ringGeo, ringMat);
        rings.position.copy(moon.position);
        rings.rotation.x = Math.PI / 3;
        this.universeGroup.add(rings);
        
        // B. Flying Islands (Procedural crystalline geometries representing symbols)
        const numIslands = Math.min(5, data.symbols.length);
        
        for (let i = 0; i < numIslands; i++) {
            const sym = data.symbols[i];
            const islandGroup = new THREE.Group();
            
            // Create double crystal geometry (crystalline rock core)
            const crystalTop = new THREE.ConeGeometry(4, 9, 5);
            const crystalBot = new THREE.ConeGeometry(4, 9, 5);
            crystalBot.rotation.x = Math.PI;
            
            const crystalMat = new THREE.MeshPhongMaterial({
                color: theme.color,
                wireframe: true,
                shininess: 120,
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
                color: theme.color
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
            
            // Attach custom symbol metadata and dynamic wave speed multipliers
            islandGroup.userData = {
                type: 'symbol_island',
                name: sym.name,
                meaning: sym.meaning,
                interpretation: sym.interpretation,
                speedMultiplier: theme.speed
            };
            
            this.universeGroup.add(islandGroup);
        }
        
        // C. Reactive Gaseous Nebula Clouds (Soft large stardust cluster in center)
        const nebulaCount = 600;
        const nebulaGeo = new THREE.BufferGeometry();
        const nebulaPos = new Float32Array(nebulaCount * 3);
        
        for (let i = 0; i < nebulaCount * 3; i += 3) {
            // Cluster tightly near center coordinates
            const radius = Math.random() * 80;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            
            nebulaPos[i] = radius * Math.sin(phi) * Math.cos(theta);
            nebulaPos[i+1] = (radius * Math.sin(phi) * Math.sin(theta)) * 0.3; // flatten cloud
            nebulaPos[i+2] = radius * Math.cos(phi) - 20;
        }
        
        nebulaGeo.setAttribute('position', new THREE.BufferAttribute(nebulaPos, 3));
        
        // Draw soft gaseous particle canvas texture on-the-fly
        const nebCanvas = document.createElement('canvas');
        nebCanvas.width = 32;
        nebCanvas.height = 32;
        const nCtx = nebCanvas.getContext('2d');
        const nGradient = nCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
        nGradient.addColorStop(0, 'rgba(255,255,255,0.4)');
        nGradient.addColorStop(1, 'rgba(255,255,255,0)');
        nCtx.fillStyle = nGradient;
        nCtx.fillRect(0, 0, 32, 32);
        
        const nebTex = new THREE.CanvasTexture(nebCanvas);
        const nebMat = new THREE.PointsMaterial({
            color: theme.color,
            size: 15,
            map: nebTex,
            transparent: true,
            opacity: 0.18,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const nebClouds = new THREE.Points(nebGeo, nebMat);
        this.universeGroup.add(nebClouds);
        
        // D. Local Dream Particles System inside Screen 3 (glowing in emotion color)
        const localCount = 500;
        const localGeo = new THREE.BufferGeometry();
        const localPos = new Float32Array(localCount * 3);
        
        for (let i = 0; i < localCount * 3; i++) {
            localPos[i] = (Math.random() - 0.5) * 160;
        }
        localGeo.setAttribute('position', new THREE.BufferAttribute(localPos, 3));
        
        const localMat = new THREE.PointsMaterial({
            color: theme.color,
            size: 0.8,
            transparent: true,
            opacity: 0.45
        });
        const localParticles = new THREE.Points(localGeo, localMat);
        this.universeGroup.add(localParticles);
    },
    
    // SCREEN 5: Emotion Galaxy Implementation
    buildEmotionGalaxyScene: function(data) {
        // Orbit rings and spheres for emotions matching user's exact specification
        const targetEmotions = ['joy', 'fear', 'curiosity', 'wonder'];
        const colors = {
            joy: 0xffbd39,      // Golden Sun
            fear: 0xff3333,     // Red Planet
            curiosity: 0x0072ff, // Blue World
            wonder: 0xbd39ff    // Purple Nebula
        };
        const descriptions = {
            joy: 'A brilliant golden sun radiating raw psychic energy, representing positive spiritual alignments.',
            fear: 'A solid burning red planet representing heavy conflicts, direct fears, and obstacles awaiting confrontation.',
            curiosity: 'An electric deep blue world orbiting through stardust coordinates, representing exploratory thought cycles.',
            wonder: 'A planet core surrounded by a purple stardust gas cloud, representing cosmic magic and deep, infinite marvel.'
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
        targetEmotions.forEach((em, idx) => {
            const score = data.emotions[em] || 15;
            const size = 3 + (score / 20); // Scale size based on score
            const radius = 25 + (idx * 14);
            const speed = 0.2 / (idx + 1);
            
            const planetGroup = new THREE.Group();
            
            // Sphere body styling based on specific emotion
            let sphere;
            if (em === 'joy') {
                // Golden Sun: Solid self-luminous golden sphere
                const sphereGeo = new THREE.SphereGeometry(size, 32, 32);
                const sphereMat = new THREE.MeshBasicMaterial({
                    color: colors.joy
                });
                sphere = new THREE.Mesh(sphereGeo, sphereMat);
            } else if (em === 'wonder') {
                // Purple Nebula: Gaseous core enveloped in stardust points
                const sphereGeo = new THREE.SphereGeometry(size, 16, 16);
                const sphereMat = new THREE.MeshBasicMaterial({
                    color: colors.wonder,
                    wireframe: true,
                    transparent: true,
                    opacity: 0.4
                });
                sphere = new THREE.Mesh(sphereGeo, sphereMat);
                
                // Add local purple stardust point cloud surrounding the core
                const nebPointsCount = 120;
                const nebGeo = new THREE.BufferGeometry();
                const nebPos = new Float32Array(nebPointsCount * 3);
                for (let k = 0; k < nebPointsCount * 3; k += 3) {
                    const r = size * (1.1 + Math.random() * 0.8);
                    const theta = Math.random() * Math.PI * 2;
                    const phi = Math.acos(Math.random() * 2 - 1);
                    nebPos[k] = r * Math.sin(phi) * Math.cos(theta);
                    nebPos[k+1] = r * Math.sin(phi) * Math.sin(theta);
                    nebPos[k+2] = r * Math.cos(phi);
                }
                nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
                const nebMat = new THREE.PointsMaterial({
                    color: colors.wonder,
                    size: 0.5,
                    transparent: true,
                    opacity: 0.7,
                    blending: THREE.AdditiveBlending
                });
                const nebClouds = new THREE.Points(nebGeo, nebMat);
                planetGroup.add(nebClouds);
            } else {
                // Fear (Red wireframe) or Curiosity (Blue wireframe)
                const sphereGeo = new THREE.SphereGeometry(size, 24, 24);
                const sphereMat = new THREE.MeshPhongMaterial({
                    color: colors[em] || 0xffffff,
                    wireframe: true,
                    shininess: 80,
                    transparent: true,
                    opacity: 0.7
                });
                sphere = new THREE.Mesh(sphereGeo, sphereMat);
            }
            
            planetGroup.add(sphere);
            
            // Planet orbital ring styled in matching color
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
                name: em === 'joy' ? 'Joy (Golden Sun)' : em === 'fear' ? 'Fear (Red Planet)' : em === 'curiosity' ? 'Curiosity (Blue World)' : 'Wonder (Purple Nebula)',
                density: score + '%',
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
        group.traverse(node => {
            if (node.geometry) node.geometry.dispose();
            if (node.material) {
                if (Array.isArray(node.material)) node.material.forEach(m => m.dispose());
                else node.material.dispose();
            }
        });
        while(group.children.length > 0){ 
            group.remove(group.children[0]); 
        }
    },
    
    // Smooth GSAP screen transitions for Camera
    transitionToScreen: function(screenIndex) {
        this.activeScreenIndex = screenIndex;
        
        // Prevent GSAP camera animation collisions
        gsap.killTweensOf(this.camera.position);
        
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
        } else if (screenIndex === 7) {
            // Stories: Deep space pan left
            gsap.to(this.camera.position, { x: -25, y: -10, z: 85, duration: 2.8, ease: 'power2.inOut' });
        }
    },
    
    // Smooth 3D Cinematic camera sweeps representing dream stages
    replayTimelineStage: function(stageIndex) {
        gsap.killTweensOf(this.camera.position);
        if (stageIndex === 0) {
            // Stage I (Beginning): Sweep camera to left deep coordinate
            gsap.to(this.camera.position, { x: -35, y: 15, z: 65, duration: 2.2, ease: 'power2.inOut' });
        } else if (stageIndex === 1) {
            // Stage II (Middle): Sweep camera to right low coordinate
            gsap.to(this.camera.position, { x: 15, y: -20, z: 50, duration: 2.2, ease: 'power2.inOut' });
        } else if (stageIndex === 2) {
            // Stage III (End): Sweep camera to far high coordinate
            gsap.to(this.camera.position, { x: 45, y: 15, z: 70, duration: 2.4, ease: 'power2.inOut' });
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
                    // Floating frequency and wave amplitude scale with emotional speed multiplier!
                    const mult = child.userData.speedMultiplier || 1.0;
                    const freq = (0.5 + Math.abs(child.position.x) * 0.01) * mult;
                    child.position.y += Math.sin(elapsedTime * freq) * 0.012 * mult;
                    child.rotation.y += 0.005 * mult;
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
        
        // Ensure clicks register only on the WebGL canvas, ignoring HUD HTML overlay clicks
        if (e.target !== this.renderer.domElement) return;
        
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
            
            gsap.killTweensOf(this.camera.position);
            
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
