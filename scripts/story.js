/* ==========================================================================
   DREAM VISUALIZER — AI DREAM STORY GENERATOR (PROCEDURAL)
   ========================================================================== */

const DreamStoryGenerator = {
    generateStories: function(data) {
        if (!data) return null;

        const archetype = data.archetype.name;
        const location = data.locations[0] || 'Subconscious Ether';
        const action = data.actions[0] || 'Introspective Observation';
        const primarySymbolObj = data.symbols[0] || { name: 'The Portal', meaning: 'Transition', interpretation: '' };
        const secondarySymbolObj = data.symbols[1] || { name: 'Ancient Forest', meaning: 'The Subconscious', interpretation: '' };
        
        const primarySymbol = primarySymbolObj.name;
        const secondarySymbol = secondarySymbolObj.name;
        
        // Find dominant emotion
        let dominantEmotion = 'curiosity';
        let maxVal = -1;
        for (let em in data.emotions) {
            if (data.emotions[em] > maxVal) {
                maxVal = data.emotions[em];
                dominantEmotion = em;
            }
        }
        
        // 1. Short Story (Introspective, Psychological)
        const shortStoryTitle = `The Silent Echoes of ${location}`;
        const shortStoryText = `It began as a subtle distortion in the fabric of thought. You felt the weight of ${dominantEmotion} pulling you down, descending deep past conscious memory until the horizon dissolved. In this infinite space, you were no longer a mere observer; you became ${archetype}, a navigator of synaptic patterns. The architecture of ${location} loomed before you, cold and majestic, humming with raw subconscious frequency.

As you initiated ${action}, a profound focal point crystallized. It was ${primarySymbol}, radiating an intense gravitational pull that seemed to warp the very boundaries of self. It whispered of ${primarySymbolObj.meaning.toLowerCase()}—a secret waiting to be recognized by your conscious mind. Near the edges of this mental landscape, a secondary coordinates system sparked, revealing ${secondarySymbol}. 

You understood then: this was a psychic map. By directly integrating these fragments, you realized that the journey was not about escaping the deep mind, but learning to walk its paths with open eyes. The coordinates faded back into stardust, leaving behind a profound trace of self-discovery that would follow you long after waking.`;

        // 2. Horror Version (Cosmic Dread, Decaying mind)
        const horrorTitle = `The Decaying Matrix: Dread of the ${primarySymbol}`;
        const horrorText = `The atmosphere in the ${location} was thick, smelling of old paper and electric decay. An overwhelming, suffocating sense of ${dominantEmotion === 'joy' ? 'artificial dread' : dominantEmotion} gripped your throat as the shadows began to warp. You were trapped in a cognitive maze, designated as ${archetype}, but your credentials offered no protection from the creeping terror of this realm.

You started ${action}, desperately trying to establish a diagnostic baseline, but the environment actively resisted. Out of the obsidian fog rose ${primarySymbol}. It was massive, hollow, and wrong—its geometry shifting in ways that made your eyes bleed. It was a monolith of absolute ${primarySymbolObj.meaning.toLowerCase()}, a monument of mental avoidance that had grown sentient in your absence. You tried to run, but your limbs moved as if submerged in liquid lead. 

From the periphery of your fading vision, ${secondarySymbol} began to rot, oozing a dark, whispering anxiety that spoke your name. The construct was collapsing. You realized with absolute horror that this was not a dream, but a psychic prison. As the obsidian walls of the ${location} closed in, you woke up in a cold sweat, but the phantom ticking of the deep mind still echoed in the darkness of your bedroom.`;

        // 3. Fantasy Version (Epic Quest, Magical Alignment)
        const fantasyTitle = `The Chronicles of Eldoria: Voyage of the ${archetype}`;
        const fantasyText = `In the ancient era of the subconscious sphere, the cosmic heavens aligned. You materialized at the gates of the ${location}, a legendary realm of stardust arches and crystalline columns. You were ${archetype}, a celestial guardian carrying the glowing soul-fire of the deep mind. A glorious frequency of ${dominantEmotion} filled the solar winds, calling you to fulfill your sacred prophecy.

To begin the trial, you initiated ${action}, channelling stellar light through your fingers to trace the ancient magical pathways. Suddenly, the sky parted, revealing ${primarySymbol} floating above the high-fantasy landscape. It was a holy relic of ${primarySymbolObj.meaning.toLowerCase()}, radiating a warm, emerald glow that dissolved all active fears and anxieties. 

Your quest led you through the crystalline groves of the ${location}, where you discovered the mythical ${secondarySymbol} resting upon a pedestal of solid gold. By uniting these sacred items, you unlocked the ultimate magical gateway, restoring absolute harmony and spiritual balance to the entire galaxy. The stars sang your name in perfect unison as you drifted back into the waking world, crowned in liquid stardust.`;

        // 4. Sci-Fi Version (Cyberpunk simulation, purges)
        const sciFiTitle = `Telemetry Core: The ${archetype} Protocol`;
        const sciFiText = `SYSTEM BOOT... SEQUENCE INITIALIZED. Subject designated: ${archetype}. Core directory: virtual simulation matrix ${location}. Synaptic analysis detects high-frequency ${dominantEmotion} telemetry loops radiating from the central processor, threatening structural integrity.

You initiated the ${action} command array, injecting custom logic blocks to isolate the rogue threads. At coordinate center zero, ${primarySymbol} materialized as a towering hologram. It was a digital construct of ${primarySymbolObj.meaning.toLowerCase()}, flashing in high-density teal bytes as it attempted to rewrite the system files. 

Purging the anomaly required linking the host nodes directly to the auxiliary processor, represented by the virtual ${secondarySymbol} network. You mapped the mathematical correlation, executing the system overwrite protocol. The simulation stabilized. The neon grids of the ${location} returned to low-frequency hums. Cognitive singularity achieved. Preparing cognitive host for physical re-entry sequence... Wake up.`;

        return {
            short: { title: shortStoryTitle, text: shortStoryText, footnote: `Generated from ${location} • Powered by ${archetype} Archetype Core` },
            horror: { title: horrorTitle, text: horrorText, footnote: `Generated from ${location} • Warning: Dense Cosmic Dread Detected` },
            fantasy: { title: fantasyTitle, text: fantasyText, footnote: `Generated from ${location} • Mythic Spellbound Resonance Level: High` },
            scifi: { title: sciFiTitle, text: sciFiText, footnote: `Generated from ${location} • Virtual telemetry diagnostics verified` }
        };
    }
};

window.DreamStoryGenerator = DreamStoryGenerator;
