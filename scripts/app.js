/* ==========================================================================
   DREAM VISUALIZER — MASTER APPLICATION ORCHESTRATOR
   ========================================================================== */

const DreamApp = {
    currentScreenIndex: 0,
    parsedData: null,
    isTransitioning: false,
    
    screenIds: [
        'screen-portal',
        'screen-analysis',
        'screen-universe',
        'screen-network',
        'screen-galaxy',
        'screen-timeline',
        'screen-insights'
    ],
    
    statusMessages: [
        'Awaiting Subconscious Signals',
        'Deconstructing Neural Synapses',
        'Exploring Spatial Symbol Universe',
        'Tracing Psychological Symbol Connections',
        'Navigating Emotion Planet Densities',
        'Replaying Chronological Mind Journey',
        'Integrating Deep Subconscious Insights'
    ],
    
    // Initializer
    init: function() {
        // 1. Initial 3D Backdrop Setup
        if (window.DreamVisualizer3D) {
            window.DreamVisualizer3D.init('bg-canvas');
        }
        
        // 2. Bind DOM Event Listeners
        this.bindEvents();
        
        // 3. Check for historic logs to pre-populate systems
        this.loadPatternTracker();
    },
    
    // Bind click / key inputs
    bindEvents: function() {
        const self = this;
        
        // Submit Dream Button click
        document.getElementById('btn-submit-dream').addEventListener('click', () => {
            const input = document.getElementById('dream-input').value;
            self.processDreamSubmission(input);
        });
        
        // Suggestion Tags click
        document.querySelectorAll('.tag-suggestion').forEach(tag => {
            tag.addEventListener('click', function() {
                const text = this.getAttribute('data-text');
                const textInput = document.getElementById('dream-input');
                textInput.value = text;
                // Add soft glowing flash effect to border
                gsap.fromTo('.textarea-glow-border', 
                    { boxShadow: '0 0 0px rgba(0,242,254,0)' },
                    { boxShadow: '0 0 25px rgba(0,242,254,0.3)', duration: 0.5, yoyo: true, repeat: 1 }
                );
            });
        });
        
        // Direct Stage Steppers (Chevrons)
        document.getElementById('btn-ascend-stage').addEventListener('click', () => {
            self.navigate(-1);
        });
        document.getElementById('btn-descend-stage').addEventListener('click', () => {
            self.navigate(1);
        });
        
        // Bottom Dot Indicators Navigation
        document.querySelectorAll('.hud-nav-dot').forEach(dot => {
            dot.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-screen'));
                if (idx !== self.currentScreenIndex && self.parsedData) {
                    self.navigateTo(idx);
                }
            });
        });
        
        // Screen 2 Next Button click
        document.querySelector('.btn-next-screen').addEventListener('click', () => {
            self.navigate(1);
        });
        
        // Screen 6 Timeline Replayer
        document.querySelectorAll('.timeline-dot').forEach(dot => {
            dot.addEventListener('click', function() {
                const step = parseInt(this.getAttribute('data-step'));
                self.setTimelineStep(step);
            });
        });
        
        document.getElementById('btn-prev-timeline').addEventListener('click', () => {
            const currentStep = self.getActiveTimelineStep();
            if (currentStep > 0) self.setTimelineStep(currentStep - 1);
        });
        
        document.getElementById('btn-next-timeline').addEventListener('click', () => {
            const currentStep = self.getActiveTimelineStep();
            if (currentStep < 2) self.setTimelineStep(currentStep + 1);
        });
        
        // Encyclopedia Modals toggling
        document.getElementById('btn-open-encyclopedia').addEventListener('click', () => {
            self.openModal('encyclopedia-modal');
            self.renderEncyclopediaList();
        });
        document.getElementById('btn-close-encyclopedia').addEventListener('click', () => {
            self.closeModal('encyclopedia-modal');
        });
        
        // Save Pattern & Pattern Modal logs
        document.getElementById('btn-save-pattern').addEventListener('click', () => {
            self.logDreamToTracker();
        });
        document.getElementById('btn-close-pattern').addEventListener('click', () => {
            self.closeModal('pattern-tracker-modal');
        });
        
        // Close modals on background clicking
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', function(e) {
                if (e.target === this) {
                    self.closeModal(this.id);
                }
            });
        });
    },
    
    // Core submission processing
    processDreamSubmission: function(text) {
        if (!text || text.trim() === '') {
            text = "I was flying above a sprawling city while a giant hollow moon watched me in absolute silence.";
        }
        
        const self = this;
        
        // Lock screen and transition to Analysis Loading view
        this.navigateTo(1);
        
        // Deconstruct text using subconscious parser algorithm
        this.parsedData = window.SubconsciousParser.parseDream(text);
        
        // Simulate advanced neural processing (premium cinematic wait)
        setTimeout(() => {
            // A. Hide Analysis Loader with smooth GSAP fade
            gsap.to('#analysis-loader', {
                opacity: 0,
                y: -20,
                duration: 0.6,
                onComplete: () => {
                    document.getElementById('analysis-loader').style.display = 'none';
                    
                    // B. Populates Analysis Grid and reveal with smooth morphing
                    self.populateAnalysisData();
                    const grid = document.querySelector('.analysis-grid');
                    grid.style.display = 'grid';
                    gsap.fromTo(grid, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 });
                    
                    // C. Animate glowing radial gauges
                    self.animateRadialGauges();
                    
                    // D. Push parsed metadata into 3D and D3 simulation layers
                    if (window.DreamVisualizer3D) {
                        window.DreamVisualizer3D.updateDreamData(self.parsedData);
                    }
                    if (window.DreamNetwork) {
                        window.DreamNetwork.drawNetwork(self.parsedData);
                    }
                    
                    // E. Populate other DOM containers (timeline & insights)
                    self.populateRemainingScreens();
                    
                    // F. Unlock immersive bottom Nav bar and chevrons HUD
                    gsap.to('#hud-nav-bar', { opacity: 1, pointerEvents: 'auto', duration: 0.6 });
                    gsap.to('.side-stepper', { opacity: 1, pointerEvents: 'auto', duration: 0.6 });
                }
            });
        }, 2600); // Cinematic duration
    },
    
    // Populates screen 2 dashboard metrics
    populateAnalysisData: function() {
        let maxEmotion = 'curiosity';
        let maxVal = -1;
        for (let em in this.parsedData.emotions) {
            if (this.parsedData.emotions[em] > maxVal) {
                maxVal = this.parsedData.emotions[em];
                maxEmotion = em;
            }
        }
        
        document.getElementById('analysis-dominant-tone').innerText = maxEmotion.toUpperCase();
        document.getElementById('analysis-archetype-shift').innerText = this.parsedData.archetype.name.toUpperCase();
    },
    
    // Circular radial gauges stroke calculations
    animateRadialGauges: function() {
        const self = this;
        const radius = 40;
        const circumference = 2 * Math.PI * radius; // 251.2
        
        for (let em in this.parsedData.emotions) {
            const val = this.parsedData.emotions[em];
            const offset = circumference - (val / 100) * circumference;
            
            const pathId = `gauge-${em}-path`;
            const textId = `gauge-${em}-val`;
            
            const pathElement = document.getElementById(pathId);
            const textElement = document.getElementById(textId);
            
            if (pathElement && textElement) {
                // Animate circle ring
                gsap.to(pathElement, {
                    strokeDashoffset: offset,
                    duration: 2,
                    ease: 'power3.out'
                });
                
                // Text numerical counter animation
                let counter = { val: 0 };
                gsap.to(counter, {
                    val: val,
                    duration: 1.8,
                    ease: 'power2.out',
                    onUpdate: () => {
                        textElement.innerText = Math.round(counter.val) + '%';
                    }
                });
            }
        }
    },
    
    // Populates timeline sequences and final analysis
    populateRemainingScreens: function() {
        const self = this;
        
        // 1. Screen 6 timeline text cards
        this.parsedData.timeline.forEach((stage, idx) => {
            const titleEl = document.getElementById(`narrative-title-${idx}`);
            const bodyEl = document.getElementById(`narrative-body-${idx}`);
            if (titleEl && bodyEl) {
                titleEl.innerText = stage.title;
                bodyEl.innerText = stage.desc;
            }
        });
        
        // Reset timeline slider to Stage 0
        this.setTimelineStep(0);
        
        // 2. Screen 7 Insights
        document.getElementById('insights-summary-text').innerText = this.parsedData.summary;
        document.getElementById('insights-archetype-name').innerText = this.parsedData.archetype.name;
        document.getElementById('insights-archetype-desc').innerText = this.parsedData.archetype.desc;
        document.getElementById('insights-weather-title').innerText = this.parsedData.weather.title;
        document.getElementById('insights-weather-desc').innerText = this.parsedData.weather.desc;
        
        // Lucid Awareness circular dial
        const lRadius = 40;
        const lCircumference = 2 * Math.PI * lRadius;
        const lVal = this.parsedData.lucidProbability;
        const lOffset = lCircumference - (lVal / 100) * lCircumference;
        
        const lucidPath = document.getElementById('lucid-ring-path');
        const lucidValText = document.getElementById('insights-lucid-val');
        
        if (lucidPath && lucidValText) {
            gsap.to(lucidPath, {
                strokeDashoffset: lOffset,
                duration: 2.2,
                ease: 'power2.out'
            });
            
            let counter = { val: 0 };
            gsap.to(counter, {
                val: lVal,
                duration: 2,
                ease: 'power2.out',
                onUpdate: () => {
                    lucidValText.innerText = Math.round(counter.val) + '%';
                }
            });
        }
        
        // Render theme ambient background overlay color based on mood weather
        const ambient = document.getElementById('ambient-overlay');
        const moodWeather = this.parsedData.weather.title;
        
        if (moodWeather === 'Creative Sunrise') {
            ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(60, 40, 10, 0.45) 0%, rgba(6, 9, 10, 0.95) 100%)';
        } else if (moodWeather === 'Stormy Mind') {
            ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(45, 13, 20, 0.45) 0%, rgba(6, 9, 10, 0.95) 100%)';
        } else if (moodWeather === 'Calm Ocean') {
            ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(10, 30, 45, 0.45) 0%, rgba(6, 9, 10, 0.95) 100%)';
        } else if (moodWeather === 'Electric Tempest') {
            ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(13, 45, 40, 0.45) 0%, rgba(6, 9, 10, 0.95) 100%)';
        } else {
            ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(13, 40, 45, 0.4) 0%, rgba(6, 9, 10, 0.9) 100%)';
        }
    },
    
    // Core dynamic transition function mapping screen-to-screen
    navigateTo: function(nextIndex) {
        if (this.isTransitioning || nextIndex < 0 || nextIndex >= this.screenIds.length) return;
        this.isTransitioning = true;
        
        const self = this;
        const currentScreen = document.getElementById(this.screenIds[this.currentScreenIndex]);
        const nextScreen = document.getElementById(this.screenIds[nextIndex]);
        
        // Synchronize HUD navigation dots active states
        document.querySelectorAll('.hud-nav-dot').forEach((dot, idx) => {
            if (idx === nextIndex) dot.classList.add('active');
            else dot.classList.remove('active');
        });
        
        // Update Brand Status texts
        document.getElementById('hud-status-indicator').innerText = this.statusMessages[nextIndex];
        
        // Transition Screens: Zoom/Fade cinematic GSAP
        gsap.killTweensOf([currentScreen, nextScreen]);
        
        const timeline = gsap.timeline({
            onComplete: () => {
                currentScreen.classList.remove('active');
                currentScreen.style.opacity = 0;
                currentScreen.style.visibility = 'hidden';
                
                nextScreen.classList.add('active');
                
                self.currentScreenIndex = nextIndex;
                self.isTransitioning = false;
                self.updateChevronsState();
            }
        });
        
        // A. Slide out current screen overlays
        timeline.to(currentScreen, {
            opacity: 0,
            y: nextIndex > this.currentScreenIndex ? -30 : 30,
            duration: 0.6,
            ease: 'power2.in',
            onComplete: () => {
                // Ensure proper visibility toggle
                currentScreen.style.visibility = 'hidden';
            }
        });
        
        // B. Animate spatial Three.js camera position
        if (window.DreamVisualizer3D) {
            window.DreamVisualizer3D.transitionToScreen(nextIndex);
        }
        
        // C. Zoom in next screen overlays
        nextScreen.style.visibility = 'visible';
        timeline.fromTo(nextScreen, 
            { opacity: 0, y: nextIndex > this.currentScreenIndex ? 30 : -30 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
        );
    },
    
    // Dynamic chevrons enabled/disabled check
    updateChevronsState: function() {
        const leftChevron = document.getElementById('btn-ascend-stage');
        const rightChevron = document.getElementById('btn-descend-stage');
        
        // Left is previous, Right is next
        leftChevron.disabled = (this.currentScreenIndex === 0);
        rightChevron.disabled = (this.currentScreenIndex === this.screenIds.length - 1);
    },
    
    // Relative chevrons navigation wrapper
    navigate: function(direction) {
        // Limit navigation if dream is not submitted yet
        if (!this.parsedData && this.currentScreenIndex === 0 && direction === 1) {
            // Force submit dream on portal if clicking next chevron
            const input = document.getElementById('dream-input').value;
            this.processDreamSubmission(input);
            return;
        }
        
        this.navigateTo(this.currentScreenIndex + direction);
    },
    
    // Set active narrative stage card inside screen 6 replayer
    setTimelineStep: function(stepIndex) {
        // Toggle active dots
        document.querySelectorAll('.timeline-dot').forEach((dot, idx) => {
            if (idx === stepIndex) dot.classList.add('active');
            else dot.classList.remove('active');
        });
        
        // Scale timeline progress bar widths
        const pct = (stepIndex / 2) * 80;
        document.getElementById('timeline-progress').style.width = pct + '%';
        
        // Cross fade active cards
        document.querySelectorAll('.narrative-card').forEach((card, idx) => {
            if (idx === stepIndex) {
                card.style.display = 'flex';
                // Add soft delay to match dot selection
                setTimeout(() => card.classList.add('active'), 50);
            } else {
                card.classList.remove('active');
                setTimeout(() => card.style.display = 'none', 500);
            }
        });
        
        // Update chevrons on replayer HUD
        document.getElementById('btn-prev-timeline').disabled = (stepIndex === 0);
        document.getElementById('btn-next-timeline').disabled = (stepIndex === 2);
    },
    
    getActiveTimelineStep: function() {
        const activeDot = document.querySelector('.timeline-dot.active');
        return activeDot ? parseInt(activeDot.getAttribute('data-step')) : 0;
    },
    
    // MODAL WINDOW HANDLING
    openModal: function(modalId) {
        const el = document.getElementById(modalId);
        el.style.display = 'flex';
        setTimeout(() => el.classList.add('active'), 10);
    },
    
    closeModal: function(modalId) {
        const el = document.getElementById(modalId);
        el.classList.remove('active');
        setTimeout(() => el.style.display = 'none', 500);
    },
    
    // Render Symbol Encyclopedia dynamic index
    renderEncyclopediaList: function() {
        const list = document.getElementById('encyclopedia-list');
        list.innerHTML = '';
        
        if (!this.parsedData) return;
        
        this.parsedData.symbols.forEach(sym => {
            const item = document.createElement('div');
            item.className = 'ency-item';
            item.innerHTML = `
                <div class="ency-title-row">
                    <h4 class="ency-title">${sym.name}</h4>
                    <span class="ency-interpretation">${sym.meaning}</span>
                </div>
                <p class="ency-desc">${sym.interpretation}</p>
            `;
            list.appendChild(item);
        });
        
        // Plus inject general archetypes interpretation index for depth!
        const extraSymbols = [
            { name: 'Ancient Forest', meaning: 'The Subconscious', desc: 'Journeying into woods signifies diving into the mysterious, unexplored zones of your mind, indicating psychic growth.' },
            { name: 'Sacred Fire', meaning: 'Transformation', desc: 'Represents intense passion, internal anger, or profound transition. Burning old constructs to welcome new paths.' }
        ];
        
        extraSymbols.forEach(ex => {
            const item = document.createElement('div');
            item.className = 'ency-item';
            item.innerHTML = `
                <div class="ency-title-row">
                    <h4 class="ency-title">${ex.name}</h4>
                    <span class="ency-interpretation">${ex.meaning}</span>
                </div>
                <p class="ency-desc">${ex.desc}</p>
            `;
            list.appendChild(item);
        });
    },
    
    // LOCAL PERSISTED PATTERN TRACKER SYSTEMS
    logDreamToTracker: function() {
        if (!this.parsedData) return;
        
        const logs = JSON.parse(localStorage.getItem('dream_visualizer_logs') || '[]');
        
        // Append new entry
        const entry = {
            date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
            snippet: this.parsedData.rawText.substring(0, 42) + (this.parsedData.rawText.length > 42 ? '...' : ''),
            tone: this.parsedData.archetype.name,
            weather: this.parsedData.weather.title,
            emotions: this.parsedData.emotions
        };
        
        logs.push(entry);
        localStorage.setItem('dream_visualizer_logs', JSON.stringify(logs));
        
        // Open pattern tracker and reload
        this.loadPatternTracker();
        this.openModal('pattern-tracker-modal');
    },
    
    // Load local logs and render dynamically
    loadPatternTracker: function() {
        const logs = JSON.parse(localStorage.getItem('dream_visualizer_logs') || '[]');
        
        const emptyMsg = document.getElementById('pattern-empty-msg');
        const container = document.getElementById('historic-dreams-container');
        
        if (logs.length === 0) {
            emptyMsg.style.display = 'block';
            container.innerHTML = '';
            return;
        }
        
        emptyMsg.style.display = 'none';
        container.innerHTML = '';
        
        // Populates historical list
        logs.forEach(log => {
            const entry = document.createElement('div');
            entry.className = 'historic-entry';
            entry.innerHTML = `
                <div class="historic-details">
                    <span class="historic-date">${log.date}</span>
                    <p class="historic-snippet">"${log.snippet}"</p>
                </div>
                <div class="historic-meta">
                    <span class="historic-tag tone">${log.tone}</span>
                    <span class="historic-tag weather">${log.weather}</span>
                </div>
            `;
            container.appendChild(entry);
        });
        
        // Draw historic wavelength chart (D3 dynamic line plotting!)
        this.drawPatternWavelengthChart(logs);
    },
    
    // Dynamic stardust line chart showing mood fluctuations over multiple entries
    drawPatternWavelengthChart: function(logs) {
        const chartWrapper = document.getElementById('pattern-chart-container');
        chartWrapper.innerHTML = ''; // Reset old elements
        
        const width = chartWrapper.clientWidth || 550;
        const height = 150;
        
        // Plot coordinates array
        const dataset = logs.map((log, idx) => ({
            index: idx,
            joy: log.emotions.joy || 0,
            fear: log.emotions.fear || 0
        }));
        
        // D3 svg mapping
        const svg = d3.select('#pattern-chart-container')
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${width} ${height}`);
            
        // Scaling formulas
        const xScale = d3.scaleLinear()
            .domain([0, Math.max(2, dataset.length - 1)])
            .range([40, width - 40]);
            
        const yScale = d3.scaleLinear()
            .domain([0, 100])
            .range([height - 30, 20]);
            
        // D3 Path lines generator
        const lineJoy = d3.line()
            .x(d => xScale(d.index))
            .y(d => yScale(d.joy))
            .curve(d3.curveMonotoneX);
            
        const lineFear = d3.line()
            .x(d => xScale(d.index))
            .y(d => yScale(d.fear))
            .curve(d3.curveMonotoneX);
            
        // Plot link lines
        svg.append('path')
            .datum(dataset)
            .attr('fill', 'none')
            .attr('stroke', '#ffbd39') // Joy
            .attr('stroke-width', 2)
            .attr('stroke-opacity', 0.8)
            .attr('d', lineJoy);
            
        svg.append('path')
            .datum(dataset)
            .attr('fill', 'none')
            .attr('stroke', '#ff5e7e') // Fear
            .attr('stroke-width', 2)
            .attr('stroke-opacity', 0.8)
            .attr('d', lineFear);
            
        // Draw coordinate stardust dots
        svg.selectAll('.joy-dot')
            .data(dataset)
            .enter()
            .append('circle')
            .attr('class', 'joy-dot')
            .attr('cx', d => xScale(d.index))
            .attr('cy', d => yScale(d.joy))
            .attr('r', 4)
            .attr('fill', '#ffbd39');
            
        svg.selectAll('.fear-dot')
            .data(dataset)
            .enter()
            .append('circle')
            .attr('class', 'fear-dot')
            .attr('cx', d => xScale(d.index))
            .attr('cy', d => yScale(d.fear))
            .attr('r', 4)
            .attr('fill', '#ff5e7e');
            
        // Add minimal labels
        svg.append('text')
            .attr('x', 40)
            .attr('y', height - 8)
            .attr('fill', '#ffbd39')
            .attr('font-family', 'Space Grotesk')
            .attr('font-size', '0.55rem')
            .attr('letter-spacing', '0.05em')
            .text('● JOY WAVELENGTH');
            
        svg.append('text')
            .attr('x', 170)
            .attr('y', height - 8)
            .attr('fill', '#ff5e7e')
            .attr('font-family', 'Space Grotesk')
            .attr('font-size', '0.55rem')
            .attr('letter-spacing', '0.05em')
            .text('● FEAR WAVELENGTH');
    }
};

// Start application when DOM is fully prepared
window.addEventListener('DOMContentLoaded', () => {
    DreamApp.init();
});
