/* ==========================================================================
   DREAM VISUALIZER — SUBCONSCIOUS PARSER
   ========================================================================== */

const SubconsciousParser = {
    // Extensive Psychological Symbol Dictionary
    symbolsDict: {
        flight: {
            keywords: ['fly', 'flying', 'flight', 'soar', 'soaring', 'wings', 'above', 'sky', 'float', 'floating'],
            name: 'Flight',
            meaning: 'Liberation & Perspective',
            interpretation: 'Flight suggests a strong desire for personal freedom, rising above a current waking-life conflict, or achieving a higher state of consciousness and perspective.'
        },
        moon: {
            keywords: ['moon', 'lunar', 'moonlight', 'crescent'],
            name: 'The Moon',
            meaning: 'The Intuitive Mind',
            interpretation: 'The moon represents hidden mysteries, deep intuition, the dark waters of the subconscious mind, and the cyclical nature of your emotional state.'
        },
        city: {
            keywords: ['city', 'buildings', 'streets', 'skyscraper', 'metropolis', 'tower', 'alley'],
            name: 'Sprawling City',
            meaning: 'Social Architecture & Ambition',
            interpretation: 'Sprawling cities represent your social network, intellectual ambitions, complex thought structures, and how you navigate the structured systems of society.'
        },
        water: {
            keywords: ['water', 'ocean', 'sea', 'lake', 'river', 'swim', 'swimming', 'drown', 'drowning', 'waves', 'liquid'],
            name: 'Deep Water',
            meaning: 'Emotional Undercurrents',
            interpretation: 'Water is the classic representation of emotional flow. Calm water suggests internal peace, while turbulent waves or drowning indicates deep-seated anxieties and overwhelming feelings.'
        },
        shadow: {
            keywords: ['shadow', 'chase', 'chased', 'chasing', 'run', 'running', 'ghost', 'monster', 'demon', 'darkness', 'pursued'],
            name: 'The Shadow',
            meaning: 'Unresolved Avoidance',
            interpretation: 'The Shadow represents parts of yourself or unresolved anxieties that you are actively avoiding or running from in your waking life. Standing to face it symbolizes integration.'
        },
        clock: {
            keywords: ['clock', 'watch', 'time', 'calendar', 'hour', 'minute', 'alarm', 'ticking'],
            name: 'Ticking Clock',
            meaning: 'Temporal Pressures',
            interpretation: 'Clocks point to anxieties surrounding deadlines, fear of the passing of time, or a calling to seize a significant opportunity before it eludes you.'
        },
        door: {
            keywords: ['door', 'gate', 'portal', 'key', 'entrance', 'exit', 'lock', 'hallway'],
            name: 'The Portal',
            meaning: 'Transitions & Secrets',
            interpretation: 'Doors and portals represent transitions, crossing thresholds, new opportunities, or deep secrets locked away in your psyche awaiting a key.'
        },
        mirror: {
            keywords: ['mirror', 'reflection', 'glass', 'reflected'],
            name: 'The Mirror',
            meaning: 'Self-Identity',
            interpretation: 'Mirrors represent self-examination, concern with how others perceive your identity, or a deep-seated disconnect between your internal self and external persona.'
        },
        forest: {
            keywords: ['forest', 'woods', 'trees', 'jungle', 'branches', 'leaves'],
            name: 'Ancient Forest',
            meaning: 'The Uncharted Mind',
            interpretation: 'Journeying into a forest symbolizes an exploration of the dark, uncharted areas of your subconscious mind, pointing to personal growth and self-discovery.'
        },
        fire: {
            keywords: ['fire', 'flames', 'burn', 'burning', 'ash', 'smoke', 'spark', 'inferno'],
            name: 'Sacred Fire',
            meaning: 'Transformation & Passion',
            interpretation: 'Fire symbolizes intense passion, raw creative energy, or destructive anger. It represents a profound state of transformation—burning the old to give birth to the new.'
        },
        falling: {
            keywords: ['fall', 'falling', 'dropped', 'slip', 'cliff', 'gravity'],
            name: 'The Fall',
            meaning: 'Loss of Control',
            interpretation: 'Falling signifies a perceived loss of control, deep insecurity, fear of failure, or a sudden realization of a lack of support in waking environments.'
        },
        money: {
            keywords: ['money', 'gold', 'coins', 'treasure', 'wealth', 'rich', 'jewels'],
            name: 'Treasure',
            meaning: 'Self-Worth & Energy',
            interpretation: 'Gold and currency represent self-esteem, personal energy reserves, and what you value most. It reflects feelings of spiritual abundance or psychological scarcity.'
        },
        death: {
            keywords: ['death', 'die', 'dying', 'dead', 'grave', 'tomb', 'funeral'],
            name: 'Transcendence',
            meaning: 'Endings & Rebirth',
            interpretation: 'In dreams, death is rarely literal. It represents a major transition—the ending of a life phase, letting go of outdated habits, and paving the way for rebirth.'
        }
    },

    // Location Dictionaries
    locationsDict: {
        city: { keywords: ['city', 'metropolis', 'streets', 'skyscraper', 'tower', 'alley'], name: 'Sprawling Metropolis' },
        forest: { keywords: ['forest', 'woods', 'jungle', 'trees', 'grove'], name: 'Ancient Forest' },
        ocean: { keywords: ['ocean', 'sea', 'water', 'beach', 'coast', 'shore', 'waves'], name: 'Deep Sea' },
        library: { keywords: ['library', 'archives', 'books', 'bookshelves', 'study'], name: 'Infinite Library' },
        maze: { keywords: ['maze', 'labyrinth', 'hedges', 'corridors'], name: 'Subconscious Labyrinth' },
        space: { keywords: ['space', 'galaxy', 'stars', 'nebula', 'void', 'cosmic'], name: 'Cosmic Void' },
        house: { keywords: ['house', 'mansion', 'bedroom', 'hallway', 'basement', 'home'], name: 'Forgotten Manor' },
        mountain: { keywords: ['mountain', 'peak', 'cliff', 'summit', 'hills'], name: 'Snowy Peak' },
        cave: { keywords: ['cave', 'cavern', 'tunnel', 'underground'], name: 'Dark Cavern' }
    },

    // Action Dictionaries
    actionsDict: {
        flying: { keywords: ['flying', 'fly', 'soar', 'soaring', 'floating', 'levitating'], name: 'Aerial Levitation' },
        swimming: { keywords: ['swimming', 'swim', 'diving', 'drowning', 'submerged'], name: 'Aquatic Submersion' },
        running: { keywords: ['running', 'run', 'escaping', 'fleeing', 'sprinting', 'chase', 'chased'], name: 'Rapid Flight' },
        falling: { keywords: ['falling', 'fall', 'dropping', 'dropped', 'gravity'], name: 'Gravitational Fall' },
        searching: { keywords: ['searching', 'search', 'exploring', 'explores', 'looking', 'finding', 'seeking'], name: 'Analytical Search' },
        building: { keywords: ['building', 'creating', 'crafting', 'making', 'assembling'], name: 'Subconscious Genesis' },
        fighting: { keywords: ['fighting', 'combat', 'war', 'defending', 'clashing', 'struggle'], name: 'Active Confrontation' }
    },

    // Emotion Keyword Maps
    emotionKeywords: {
        joy: ['happy', 'smile', 'glorious', 'singing', 'soaring', 'peaceful', 'calm', 'warm', 'friends', 'joy', 'delight', 'laugh', 'glowing', 'heaven'],
        fear: ['chase', 'run', 'monster', 'ghost', 'dark', 'scared', 'afraid', 'terrified', 'panic', 'hollow', 'creepy', 'nightmare', 'screaming', 'cold'],
        curiosity: ['explore', 'find', 'discover', 'door', 'key', 'search', 'mystery', 'unknown', 'look', 'portal', 'library', 'solve', 'seek', 'investigate'],
        sadness: ['cry', 'crying', 'sad', 'weep', 'weeping', 'alone', 'empty', 'lost', 'tears', 'grief', 'melancholy', 'darkness', 'hollow', 'deserted', 'gray'],
        anxiety: ['late', 'test', 'exam', 'naked', 'crowd', 'fall', 'falling', 'fail', 'pressure', 'heavy', 'stress', 'shaking', 'cannot', 'trapped', 'alert', 'time', 'clock'],
        wonder: ['moon', 'stars', 'galaxy', 'space', 'infinite', 'cosmic', 'nebula', 'magic', 'wonder', 'celestial', 'beautiful', 'glowing', 'crystal', 'shining', 'breathless']
    },

    // Archetype Triggers
    archetypeWeights: {
        explorer: { keywords: ['travel', 'explore', 'forest', 'flight', 'wings', 'stars', 'path', 'mountain', 'map', 'journey'], label: 'The Explorer', desc: 'Driven by an insatiable hunger for discovery, you seek to navigate the uncharted borders of your psyche.' },
        creator: { keywords: ['build', 'craft', 'dream', 'design', 'write', 'music', 'light', 'golden', 'sculpt', 'art', 'canvas'], label: 'The Creator', desc: 'Driven by imaginative expression, your mind thrives on forging beautiful new realities from internal chaos.' },
        warrior: { keywords: ['fight', 'weapon', 'shield', 'defeat', 'chase', 'dark', 'storm', 'fire', 'conquer', 'protect', 'defend'], label: 'The Warrior', desc: 'Driven by strength and protection, you directly confront internal shadows and shield your psychic core.' },
        seeker: { keywords: ['lost', 'find', 'search', 'code', 'book', 'key', 'clock', 'library', 'door', 'riddle', 'question'], label: 'The Seeker', desc: 'Driven by deep truth, you search through repositories of memory to unlock the ultimate keys to your identity.' },
        visionary: { keywords: ['moon', 'portal', 'galaxy', 'space', 'divine', 'magic', 'oracle', 'third eye', 'cosmic', 'nebula', 'crystal'], label: 'The Visionary', desc: 'Driven by spiritual intuition, you transcend material logic to observe the cosmic rhythms of deep reality.' },
        mystic: { keywords: ['spirit', 'divine', 'mystic', 'ritual', 'altar', 'meditate', 'silence', 'liquid', 'sacred', 'peace', 'glow', 'glowing'], label: 'The Mystic', desc: 'Driven by spiritual unity with the infinite, you dissolve conscious boundaries into liquid stardust to merge with the source.' }
    },

    // Main Parse Function
    parseDream: function(text) {
        if (!text || text.trim() === '') {
            text = "I was flying above a sprawling city while a giant hollow moon watched me in absolute silence.";
        }

        const normalizedText = text.toLowerCase();

        // 1. Calculate Emotions
        let emotionScores = { joy: 5, fear: 5, curiosity: 5, sadness: 5, anxiety: 5, wonder: 5 }; // Base weights
        let totalMatches = 30;

        for (let emotion in this.emotionKeywords) {
            this.emotionKeywords[emotion].forEach(word => {
                const regex = new RegExp('\\b' + word + '\\b', 'g');
                const count = (normalizedText.match(regex) || []).length;
                if (count > 0) {
                    emotionScores[emotion] += count * 15;
                    totalMatches += count * 15;
                }
            });
        }

        // Convert to percentages
        let finalEmotions = {};
        for (let emotion in emotionScores) {
            finalEmotions[emotion] = Math.round((emotionScores[emotion] / totalMatches) * 100);
        }

        // 2. Identify Symbols
        let activeSymbols = [];
        for (let symbolKey in this.symbolsDict) {
            let matched = false;
            this.symbolsDict[symbolKey].keywords.forEach(word => {
                if (normalizedText.includes(word)) {
                    matched = true;
                }
            });
            if (matched) {
                activeSymbols.push({
                    key: symbolKey,
                    name: this.symbolsDict[symbolKey].name,
                    meaning: this.symbolsDict[symbolKey].meaning,
                    interpretation: this.symbolsDict[symbolKey].interpretation
                });
            }
        }

        const defaultSymbols = [
            { key: 'flight', name: 'Flight', meaning: 'Liberation', interpretation: this.symbolsDict.flight.interpretation },
            { key: 'moon', name: 'The Moon', meaning: 'Intuition', interpretation: this.symbolsDict.moon.interpretation },
            { key: 'city', name: 'City', meaning: 'Social Life', interpretation: this.symbolsDict.city.interpretation },
            { key: 'water', name: 'Deep Water', meaning: 'Emotions', interpretation: this.symbolsDict.water.interpretation },
            { key: 'shadow', name: 'The Shadow', meaning: 'Avoidance', interpretation: this.symbolsDict.shadow.interpretation }
        ];

        while (activeSymbols.length < 3) {
            let nextDefault = defaultSymbols.find(d => !activeSymbols.some(a => a.key === d.key));
            if (nextDefault) {
                activeSymbols.push(nextDefault);
            } else {
                break;
            }
        }

        // 3. Extract Locations
        let activeLocations = [];
        for (let locKey in this.locationsDict) {
            let matched = false;
            this.locationsDict[locKey].keywords.forEach(word => {
                if (normalizedText.includes(word)) matched = true;
            });
            if (matched) {
                activeLocations.push(this.locationsDict[locKey].name);
            }
        }
        if (activeLocations.length === 0) {
            activeLocations.push('Subconscious Ether');
        }

        // 4. Extract Actions
        let activeActions = [];
        for (let actKey in this.actionsDict) {
            let matched = false;
            this.actionsDict[actKey].keywords.forEach(word => {
                if (normalizedText.includes(word)) matched = true;
            });
            if (matched) {
                activeActions.push(this.actionsDict[actKey].name);
            }
        }
        if (activeActions.length === 0) {
            activeActions.push('Introspective Observation');
        }

        // 5. Classify Archetype
        let archetypeScores = { explorer: 0, creator: 0, warrior: 0, seeker: 0, visionary: 0, mystic: 0 };
        for (let arch in this.archetypeWeights) {
            this.archetypeWeights[arch].keywords.forEach(word => {
                const regex = new RegExp(word, 'g');
                const count = (normalizedText.match(regex) || []).length;
                archetypeScores[arch] += count;
            });
        }

        let dominantArchKey = 'visionary';
        let maxScore = -1;
        for (let arch in archetypeScores) {
            if (archetypeScores[arch] > maxScore) {
                maxScore = archetypeScores[arch];
                dominantArchKey = arch;
            }
        }

        if (maxScore === 0) {
            if (finalEmotions.fear > 25) dominantArchKey = 'warrior';
            else if (finalEmotions.curiosity > 25) dominantArchKey = 'explorer';
            else if (finalEmotions.joy > 25) dominantArchKey = 'creator';
            else if (finalEmotions.wonder > 25) dominantArchKey = 'mystic';
            else if (finalEmotions.sadness > 25) dominantArchKey = 'seeker';
        }

        const dominantArchetype = {
            key: dominantArchKey,
            name: this.archetypeWeights[dominantArchKey].label,
            desc: this.archetypeWeights[dominantArchKey].desc
        };

        // 6. Lucid Dream Probability
        const lucidKeywords = ['lucid', 'realized', 'woke up', 'controlled', 'knew', 'awareness', 'consciousness', 'observing', 'conscious', 'dreaming'];
        let lucidMatches = 0;
        lucidKeywords.forEach(word => {
            if (normalizedText.includes(word)) lucidMatches++;
        });
        let lucidProbability = Math.min(95, 10 + (lucidMatches * 25));

        // 7. Dream Mood Weather
        let dominantEmotion = 'curiosity';
        let maxEmotionScore = -1;
        for (let em in finalEmotions) {
            if (finalEmotions[em] > maxEmotionScore) {
                maxEmotionScore = finalEmotions[em];
                dominantEmotion = em;
            }
        }

        let moodWeather = { title: 'Ethereal Mist', desc: 'Your subconscious drifts through foggy, mysterious horizons with deep spiritual curiosity.' };
        if (dominantEmotion === 'joy') {
            moodWeather = { title: 'Creative Sunrise', desc: 'Bright emotional alignment. Your mind reveals powerful creative sparks and warm spiritual clarity.' };
        } else if (dominantEmotion === 'fear') {
            moodWeather = { title: 'Stormy Mind', desc: 'Dense structural turbulence. Heavy emotional forces indicate active fears seeking direct confrontation.' };
        } else if (dominantEmotion === 'anxiety') {
            moodWeather = { title: 'Electric Tempest', desc: 'High electrical storm activity. Rapid thought changes and hyperactive, pulsing subconscious currents.' };
        } else if (normalizedText.includes('water') || normalizedText.includes('ocean')) {
            moodWeather = { title: 'Calm Ocean', desc: 'Deep emotional waters. A sense of absolute spiritual trust and tranquil introspection.' };
        }

        // 8. Chronological Narrative Arc (Beginning, Middle, End)
        let sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
        if (sentences.length === 0) {
            sentences = ["I was entering a deep subconscious space.", "A sequence of visual constructs emerged.", "I returned slowly back to the waking world."];
        }

        let beginning = "";
        let middle = "";
        let end = "";

        if (sentences.length >= 3) {
            let sliceSize = Math.floor(sentences.length / 3);
            beginning = sentences.slice(0, sliceSize).join(". ") + ".";
            middle = sentences.slice(sliceSize, sliceSize * 2).join(". ") + ".";
            end = sentences.slice(sliceSize * 2).join(". ") + ".";
        } else if (sentences.length === 2) {
            beginning = sentences[0] + ".";
            middle = "Your subconscious makes a sudden shift, bridging key dream coordinates.";
            end = sentences[1] + ".";
        } else {
            let words = sentences[0].split(' ');
            let wordThird = Math.floor(words.length / 3);
            beginning = words.slice(0, wordThird).join(' ') + "...";
            middle = "Suddenly, " + words.slice(wordThird, wordThird * 2).join(' ') + "...";
            end = "Finally, " + words.slice(wordThird * 2).join(' ') + ".";
        }

        const timeline = [
            { title: 'The Initial Descent', desc: beginning },
            { title: 'The Subconscious Pivot', desc: middle },
            { title: 'The Synaptic Synthesis', desc: end }
        ];

        // 9. General Insight Summary Text
        let insightSummary = `Your dream suggests a deep exploration of ${activeSymbols[0].name.toLowerCase()} (${activeSymbols[0].meaning.toLowerCase()}) within a ${activeLocations[0].toLowerCase()}, heavily guided by ${dominantEmotion} during ${activeActions[0].toLowerCase()}.`;

        return {
            emotions: finalEmotions,
            symbols: activeSymbols,
            locations: activeLocations,
            actions: activeActions,
            archetype: dominantArchetype,
            lucidProbability: lucidProbability,
            weather: moodWeather,
            timeline: timeline,
            summary: insightSummary,
            rawText: text
        };
    }
};

// Make accessible in global scope
window.SubconsciousParser = SubconsciousParser;
