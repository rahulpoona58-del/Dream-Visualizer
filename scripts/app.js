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
        'screen-insights',
        'screen-story'
    ],
    
    statusMessages: [
        'Awaiting Subconscious Signals',
        'Deconstructing Neural Synapses',
        'Exploring Spatial Symbol Universe',
        'Tracing Psychological Symbol Connections',
        'Navigating Emotion Planet Densities',
        'Replaying Chronological Mind Journey',
        'Integrating Deep Subconscious Insights',
        'Generating Cinematic Subconscious Stories'
    ],
    
    // Initializer
    init: function() {
        // 1. Initial 3D Backdrop Setup
        if (window.DreamVisualizer3D) {
            window.DreamVisualizer3D.init('bg-canvas');
        }
        
        // 2. Typewriter Placeholder Animation
        this.typewriterPlaceholder();
        
        // 3. Bind DOM Event Listeners
        this.bindEvents();
        
        // 4. Check for historic logs to pre-populate systems
        this.loadPatternTracker();
    },
    
    // Looping typewriter placeholder animation
    typewriterPlaceholder: function() {
        const input = document.getElementById('dream-input');
        if (!input) return;
        
        const phs = [
            "Recall your descent... (e.g., I was flying above a sprawling neon city while a giant moon watched me...)",
            "Map your deep mind... (e.g., Lost in a massive ancient library where doors led to liquid stardust clocks...)",
            "Translate your dreams... (e.g., Chased by a shifting shadow through a deep forest, escaping into sunrise...)",
            "Broadcast your subconscious... (e.g., Swimming in deep glowing water under a sky of falling glass...)"
        ];
        
        let currentPhIndex = 0;
        let currentCharIndex = 0;
        let isDeleting = false;
        let delay = 100;
        
        function tick() {
            const currentStr = phs[currentPhIndex];
            
            if (isDeleting) {
                input.setAttribute('placeholder', currentStr.substring(0, currentCharIndex - 1));
                currentCharIndex--;
                delay = 20; // speed up backspace deletion
            } else {
                input.setAttribute('placeholder', currentStr.substring(0, currentCharIndex + 1));
                currentCharIndex++;
                delay = 50; // typewriter typing speed
            }
            
            if (!isDeleting && currentCharIndex === currentStr.length) {
                isDeleting = true;
                delay = 3500; // wait 3.5s before deleting
            } else if (isDeleting && currentCharIndex === 0) {
                isDeleting = false;
                currentPhIndex = (currentPhIndex + 1) % phs.length;
                delay = 500; // wait 0.5s before typing next suggestion
            }
            
            setTimeout(tick, delay);
        }
        
        setTimeout(tick, 1000); // start typing after 1s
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

        // Screen 8 Story Genre Tabs click
        document.querySelectorAll('.story-tab').forEach(tab => {
            tab.addEventListener('click', function() {
                const genre = this.getAttribute('data-genre');
                self.switchStoryGenre(genre);
            });
        });
        
        // Copy Narrative button
        document.getElementById('btn-copy-story').addEventListener('click', () => {
            self.copyStoryToClipboard();
        });
        
        // Recalibrate Matrix button
        document.getElementById('btn-regenerate-stories').addEventListener('click', () => {
            self.recalibrateStories();
        });

        // Screen 7 Personality Matrix rows click
        document.querySelectorAll('.matrix-row').forEach(row => {
            row.addEventListener('click', function() {
                const personality = this.getAttribute('data-personality');
                self.switchPersonalityProfile(personality, false);
            });
        });

        // Search & Filter event bindings inside the Dream Journal modal
        const searchInput = document.getElementById('journal-search-input');
        const emotionSelect = document.getElementById('journal-filter-emotion');
        const symbolSelect = document.getElementById('journal-filter-symbol');
        
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                self.loadPatternTracker();
            });
        }
        if (emotionSelect) {
            emotionSelect.addEventListener('change', () => {
                self.loadPatternTracker();
            });
        }
        if (symbolSelect) {
            symbolSelect.addEventListener('change', () => {
                self.loadPatternTracker();
            });
        }
        
        // Open Journal from Screen 1 suggests
        const openJournalBtn = document.getElementById('btn-open-journal-portal');
        if (openJournalBtn) {
            openJournalBtn.addEventListener('click', () => {
                self.openModal('pattern-tracker-modal');
                self.loadPatternTracker();
            });
        }
    },
    
    // Core submission processing
    processDreamSubmission: function(text) {
        if (!text || text.trim() === '') {
            text = "I was flying above a sprawling city while a giant hollow moon watched me in absolute silence.";
        }
        
        const self = this;
        
        // Lock screen and transition to Analysis view
        this.navigateTo(1);
        
        // Deconstruct text using subconscious parser algorithm
        this.parsedData = window.SubconsciousParser.parseDream(text);
        
        // Calculate subconscious personality matrix
        if (window.DreamPersonalityEngine) {
            this.personalityData = window.DreamPersonalityEngine.classifyPersonality(this.parsedData);
        }
        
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
                    
                    // Generate cinematic narrative stories
                    if (window.DreamStoryGenerator) {
                        self.storiesData = window.DreamStoryGenerator.generateStories(self.parsedData);
                        self.switchStoryGenre('short');
                    }
                    
                    // F. Unlock bottom Nav bar and chevrons HUD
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
        const summaryText = document.getElementById('insights-summary-text');
        if (summaryText) {
            summaryText.innerText = this.parsedData.summary;
        }
        
        // Render Subconscious Personality Matrix progress meters and switch profile card
        if (this.personalityData) {
            this.renderPersonalityMatrix();
            this.switchPersonalityProfile(this.personalityData.dominant, true);
        }
        
        // Render theme ambient background overlay color based on mood weather
        const ambient = document.getElementById('ambient-overlay');
        if (ambient) {
            this.setAmbientBackgroundToMoodWeather();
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
        
        leftChevron.disabled = (this.currentScreenIndex === 0);
        rightChevron.disabled = (this.currentScreenIndex === this.screenIds.length - 1);
    },
    
    // Relative chevrons navigation wrapper
    navigate: function(direction) {
        if (!this.parsedData && this.currentScreenIndex === 0 && direction === 1) {
            const input = document.getElementById('dream-input').value;
            this.processDreamSubmission(input);
            return;
        }
        
        this.navigateTo(this.currentScreenIndex + direction);
    },
    
    // Set active narrative stage card inside screen 6 replayer
    setTimelineStep: function(stepIndex) {
        document.querySelectorAll('.timeline-dot').forEach((dot, idx) => {
            if (idx === stepIndex) dot.classList.add('active');
            else dot.classList.remove('active');
        });
        
        const pct = (stepIndex / 2) * 80;
        document.getElementById('timeline-progress').style.width = pct + '%';
        
        document.querySelectorAll('.narrative-card').forEach((card, idx) => {
            if (idx === stepIndex) {
                card.style.display = 'flex';
                setTimeout(() => card.classList.add('active'), 50);
            } else {
                card.classList.remove('active');
                setTimeout(() => card.style.display = 'none', 500);
            }
        });
        
        // Trigger cinematic camera glide in Three.js
        if (window.DreamVisualizer3D) {
            window.DreamVisualizer3D.replayTimelineStage(stepIndex);
        }
        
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
        
        // Append new entry with locations, actions, and symbols extracted
        const entry = {
            date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
            snippet: this.parsedData.rawText.substring(0, 42) + (this.parsedData.rawText.length > 42 ? '...' : ''),
            tone: this.parsedData.archetype.name,
            weather: this.parsedData.weather.title,
            emotions: this.parsedData.emotions,
            locations: this.parsedData.locations,
            actions: this.parsedData.actions,
            symbols: this.parsedData.symbols,
            rawText: this.parsedData.rawText
        };
        
        logs.push(entry);
        localStorage.setItem('dream_visualizer_logs', JSON.stringify(logs));
        
        // Open pattern tracker and reload
        this.openModal('pattern-tracker-modal');
        this.loadPatternTracker();
    },
    
    // Load local logs and render dynamically
    loadPatternTracker: function() {
        const self = this;
        const logs = JSON.parse(localStorage.getItem('dream_visualizer_logs') || '[]');
        
        const searchInput = document.getElementById('journal-search-input');
        const emotionSelect = document.getElementById('journal-filter-emotion');
        const symbolSelect = document.getElementById('journal-filter-symbol');
        
        const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const emotionFilter = emotionSelect ? emotionSelect.value : 'all';
        const symbolFilter = symbolSelect ? symbolSelect.value : 'all';
        
        const container = document.getElementById('historic-dreams-container');
        
        // Helper to check if a log matches filters
        const filteredLogs = logs.filter(log => {
            // 1. Keyword search check
            let matchesSearch = true;
            if (searchVal) {
                const rawText = (log.rawText || '').toLowerCase();
                const snippet = (log.snippet || '').toLowerCase();
                const tone = (log.tone || '').toLowerCase();
                const weather = (log.weather || '').toLowerCase();
                
                const locationsMatch = log.locations ? log.locations.some(loc => loc.toLowerCase().includes(searchVal)) : false;
                const actionsMatch = log.actions ? log.actions.some(act => act.toLowerCase().includes(searchVal)) : false;
                const symbolsMatch = log.symbols ? log.symbols.some(sym => sym.name.toLowerCase().includes(searchVal)) : false;
                
                matchesSearch = rawText.includes(searchVal) || 
                                snippet.includes(searchVal) || 
                                tone.includes(searchVal) || 
                                weather.includes(searchVal) || 
                                locationsMatch || 
                                actionsMatch || 
                                symbolsMatch;
            }
            
            // 2. Emotion filter check (score > 15%)
            let matchesEmotion = true;
            if (emotionFilter !== 'all') {
                matchesEmotion = log.emotions && log.emotions[emotionFilter] !== undefined && log.emotions[emotionFilter] > 15;
            }
            
            // 3. Symbol filter check
            let matchesSymbol = true;
            if (symbolFilter !== 'all') {
                // Check if symbols array has matching key
                const hasSymbolInArray = log.symbols && log.symbols.some(sym => sym.key === symbolFilter);
                
                // Fallback: search for keywords of the symbol in rawText
                let hasSymbolKeywords = false;
                const parser = window.SubconsciousParser;
                if (parser && parser.symbolsDict && parser.symbolsDict[symbolFilter]) {
                    const keywords = parser.symbolsDict[symbolFilter].keywords || [];
                    const textToSearch = (log.rawText || log.snippet || '').toLowerCase();
                    hasSymbolKeywords = keywords.some(keyword => textToSearch.includes(keyword));
                }
                
                matchesSymbol = hasSymbolInArray || hasSymbolKeywords;
            }
            
            return matchesSearch && matchesEmotion && matchesSymbol;
        });
        
        // Manage empty messages dynamically
        const chartWrapper = document.getElementById('pattern-chart-container');
        if (filteredLogs.length === 0) {
            container.innerHTML = '';
            if (chartWrapper) {
                chartWrapper.innerHTML = `
                    <div class="pattern-empty-state" id="pattern-empty-msg" style="display: block;">
                        <p>No subconscious signals found matching the current search parameters.</p>
                    </div>
                `;
            }
            return;
        }
        
        // Clear old list items
        container.innerHTML = '';
        
        // Populates historical list with filtered logs
        filteredLogs.forEach(log => {
            const entry = document.createElement('div');
            entry.className = 'historic-entry';
            
            const originalIndex = logs.indexOf(log);
            
            // Format nice tags
            const toneTag = `<span class="historic-tag tone">${log.tone || 'Neutral'}</span>`;
            const locTag = log.locations && log.locations[0] ? `<span class="historic-tag weather">${log.locations[0]}</span>` : '';
            const actTag = log.actions && log.actions[0] ? `<span class="historic-tag">${log.actions[0]}</span>` : '';
            
            // Render symbols as badges if available
            let symbolTags = '';
            if (log.symbols) {
                log.symbols.slice(0, 2).forEach(sym => {
                    symbolTags += `<span class="historic-tag">${sym.name}</span>`;
                });
            }
            
            const date = log.date || 'Subconscious Date';
            const rawText = log.rawText || log.snippet;
            
            entry.innerHTML = `
                <div class="historic-card-header">
                    <span class="historic-date">${date}</span>
                    ${toneTag}
                </div>
                <p class="historic-snippet">"${rawText}"</p>
                <div class="historic-meta-block">
                    <div class="historic-tags-row">
                        ${locTag}
                        ${actTag}
                        ${symbolTags}
                    </div>
                    <button class="btn-reenter-dream">
                        <span class="reenter-dot"></span>
                        RE-ENTER
                    </button>
                </div>
            `;
            
            // Bind click handler specifically to the .btn-reenter-dream button
            const reenterBtn = entry.querySelector('.btn-reenter-dream');
            if (reenterBtn) {
                reenterBtn.addEventListener('click', (e) => {
                    e.stopPropagation(); // Prevent bubble
                    self.reenterSubconsciousDream(originalIndex);
                });
            }
            
            container.appendChild(entry);
        });
        
        // Dynamic D3 wavelength sync
        this.drawPatternWavelengthChart(filteredLogs);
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
    },

    // AI STORY NARRATIVE GENRE SWITCHING
    switchStoryGenre: function(genre) {
        if (!this.storiesData || !this.storiesData[genre]) return;
        
        const self = this;
        const story = this.storiesData[genre];
        
        // Update active tab visual highlight
        document.querySelectorAll('.story-tab').forEach(tab => {
            if (tab.getAttribute('data-genre') === genre) tab.classList.add('active');
            else tab.classList.remove('active');
        });
        
        // Update console data active genre theme
        const consoleEl = document.querySelector('.story-console');
        if (consoleEl) {
            consoleEl.setAttribute('data-active-genre', genre);
        }
        
        const titleEl = document.getElementById('story-display-title');
        const badgeEl = document.getElementById('story-meta-badge');
        const footnoteEl = document.getElementById('story-display-footnote');
        
        if (titleEl && badgeEl) {
            if (genre === 'short') {
                titleEl.innerText = 'Introspective Narrative';
                badgeEl.innerText = 'Core Psych';
            } else if (genre === 'horror') {
                titleEl.innerText = 'Cosmic Dread';
                badgeEl.innerText = 'The Shadow';
            } else if (genre === 'fantasy') {
                titleEl.innerText = 'Mythic Quest';
                badgeEl.innerText = 'Celestial Portal';
            } else if (genre === 'scifi') {
                titleEl.innerText = 'Cyber Diagnostic';
                badgeEl.innerText = 'Protocol Core';
            }
        }
        
        if (footnoteEl) {
            footnoteEl.innerText = story.footnote;
        }
        
        // Render text smoothly with dynamic typewriter scroll reveal
        const textEl = document.getElementById('story-display-text');
        if (textEl) {
            textEl.innerHTML = '';
            
            let charIndex = 0;
            const speed = 6; // character typing interval ms
            
            clearInterval(this.storyTypeInterval);
            
            function typeChar() {
                if (charIndex < story.text.length) {
                    textEl.innerHTML += story.text.charAt(charIndex);
                    charIndex++;
                    
                    const wrapper = document.querySelector('.story-body-wrapper');
                    if (wrapper) {
                        wrapper.scrollTop = wrapper.scrollHeight;
                    }
                } else {
                    clearInterval(self.storyTypeInterval);
                }
            }
            
            this.storyTypeInterval = setInterval(typeChar, speed);
        }
        
        // Dynamic Genre ambient overlay morphing!
        const ambient = document.getElementById('ambient-overlay');
        if (ambient) {
            if (genre === 'horror') {
                ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(65, 10, 20, 0.55) 0%, rgba(4, 6, 7, 0.98) 100%)';
            } else if (genre === 'fantasy') {
                ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(65, 50, 10, 0.45) 0%, rgba(5, 7, 8, 0.96) 100%)';
            } else if (genre === 'scifi') {
                ambient.style.background = 'radial-gradient(circle at 50% 50%, rgba(10, 45, 55, 0.45) 0%, rgba(4, 6, 8, 0.96) 100%)';
            } else {
                this.setAmbientBackgroundToMoodWeather();
            }
        }
    },
    
    // Smooth reset back to mood-based lighting ambient overlay
    setAmbientBackgroundToMoodWeather: function() {
        if (!this.parsedData) return;
        const ambient = document.getElementById('ambient-overlay');
        if (!ambient) return;
        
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
    
    // Narrative Copy Clipboard operations
    copyStoryToClipboard: function() {
        const textEl = document.getElementById('story-display-text');
        const titleEl = document.getElementById('story-display-title');
        if (!textEl || !titleEl) return;
        
        const fullText = `${titleEl.innerText}\n\n${textEl.innerText}`;
        navigator.clipboard.writeText(fullText).then(() => {
            const btn = document.getElementById('btn-copy-story');
            const origText = btn.querySelector('.btn-text').innerText;
            btn.querySelector('.btn-text').innerText = 'Copied to Mind!';
            btn.style.borderColor = 'var(--color-teal-bright)';
            
            setTimeout(() => {
                btn.querySelector('.btn-text').innerText = origText;
                btn.style.borderColor = '';
            }, 2000);
        });
    },
    
    // Matrix recalculation sweeps
    recalibrateStories: function() {
        if (!this.parsedData) return;
        
        gsap.fromTo('.story-console', 
            { opacity: 0.3, scale: 0.98 },
            { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }
        );
        
        this.storiesData = window.DreamStoryGenerator.generateStories(this.parsedData);
        const activeTab = document.querySelector('.story-tab.active');
        const genre = activeTab ? activeTab.getAttribute('data-genre') : 'short';
        this.switchStoryGenre(genre);
    },

    // PERSONALITY ENGINE MATRIX HUD RENDERING
    renderPersonalityMatrix: function() {
        if (!this.personalityData) return;
        
        const self = this;
        const pData = this.personalityData.percentages;
        
        for (let p in pData) {
            const pct = pData[p];
            const pctText = document.getElementById(`matrix-${p}-pct`);
            const fillBar = document.getElementById(`matrix-${p}-fill`);
            
            if (pctText && fillBar) {
                pctText.innerText = pct + '%';
                
                // Animate progress fill bar width smoothly using GSAP
                gsap.killTweensOf(fillBar);
                gsap.to(fillBar, {
                    width: pct + '%',
                    duration: 1.8,
                    ease: 'power3.out'
                });
            }
        }
    },
    
    // Switch Holographic Profile Card elements dynamically
    switchPersonalityProfile: function(pKey, isInitDominant) {
        if (!window.DreamPersonalityEngine || !this.personalityData) return;
        
        const self = this;
        const profiles = window.DreamPersonalityEngine.profiles;
        const profile = profiles[pKey];
        if (!profile) return;
        
        // Update active class on matrix HUD rows
        document.querySelectorAll('.matrix-row').forEach(row => {
            if (row.getAttribute('data-personality') === pKey) row.classList.add('active');
            else row.classList.remove('active');
        });
        
        // Update profile card data attributes for CSS border styling
        const card = document.getElementById('personality-profile-card');
        if (card) {
            card.setAttribute('data-active-profile', pKey);
        }
        
        // Update text labels
        const mottoEl = document.getElementById('profile-card-motto');
        const nameEl = document.getElementById('profile-card-name');
        const descEl = document.getElementById('profile-card-desc');
        
        if (mottoEl) mottoEl.innerText = profile.motto;
        if (nameEl) nameEl.innerText = profile.name;
        if (descEl) descEl.innerText = profile.desc;
        
        // Highlight beacon if this is the dominant profile
        const beacon = document.getElementById('dominant-beacon');
        if (beacon) {
            if (pKey === this.personalityData.dominant) {
                beacon.style.display = 'inline-block';
            } else {
                beacon.style.display = 'none';
            }
        }
        
        // Update traits
        const traitsContainer = document.getElementById('profile-card-traits');
        if (traitsContainer) {
            traitsContainer.innerHTML = '';
            profile.traits.forEach(trait => {
                const badge = document.createElement('span');
                badge.className = 'trait-badge';
                badge.innerText = trait;
                traitsContainer.appendChild(badge);
            });
        }
        
        // Animate visual element swap using CSS class morphing
        const visual = document.querySelector('.visual-core');
        if (visual) {
            // Remove old visual core classes
            visual.className = 'visual-core';
            
            // Map keys to specific icon styles
            let iconClass = 'thirdeye';
            if (pKey === 'explorer') iconClass = 'gyroscope';
            else if (pKey === 'creator') iconClass = 'particle-swirl';
            else if (pKey === 'warrior') iconClass = 'vibrating-shield';
            else if (pKey === 'mystic') iconClass = 'morphing-blob';
            
            visual.classList.add(iconClass);
            
            // Trigger dynamic GSAP bounce animation on card icon
            gsap.fromTo(visual, 
                { scale: 0.2, rotate: -45, opacity: 0 },
                { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.5)' }
            );
        }
        
        // Update Holographic glow color
        const glow = document.getElementById('personality-glow-field');
        if (glow) {
            glow.style.background = `radial-gradient(circle, ${profile.color}25 0%, transparent 60%)`;
        }
    },
    
    // REENTER A LOGGED HISTORICAL DREAM (SYNAPTIC TIME MACHINE)
    reenterSubconsciousDream: function(logIdx) {
        const logs = JSON.parse(localStorage.getItem('dream_visualizer_logs') || '[]');
        const log = logs[logIdx];
        if (!log) return;
        
        // Retrieve full text or fallback to snippet
        const textToReload = log.rawText || log.snippet;
        
        // Close modal smoothly
        this.closeModal('pattern-tracker-modal');
        
        // Load into textarea
        const textInput = document.getElementById('dream-input');
        if (textInput) {
            textInput.value = textToReload;
        }
        
        // Initiate deconstruction sequence
        this.processDreamSubmission(textToReload);
    }
};

// Start application when DOM is fully prepared
window.addEventListener('DOMContentLoaded', () => {
    DreamApp.init();
});
