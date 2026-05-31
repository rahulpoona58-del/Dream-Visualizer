/* ==========================================================================
   DREAM VISUALIZER — DREAM PERSONALITY ENGINE
   ========================================================================== */

const DreamPersonalityEngine = {
    profiles: {
        explorer: {
            name: 'The Explorer',
            theme: 'explorer',
            color: '#00ffca', // Emerald Green
            motto: 'INFINITE HORIZON',
            desc: 'You possess a boundless hunger for psychological discovery, navigating deep psychic borders to chart unfamiliar areas of your inner landscape.',
            traits: ['Intrepid', 'Inquisitive', 'Independent'],
            symbols: 'Flight, Ancient Forest, The Portal',
            emotions: 'High Curiosity'
        },
        visionary: {
            name: 'The Visionary',
            theme: 'visionary',
            color: '#00f2fe', // Celestial Teal
            motto: 'THE THIRD EYE',
            desc: 'Driven by intense spiritual intuition, you transcend normal conscious limits to observe cosmic cycles and tap into deep subconscious patterns.',
            traits: ['Intuitive', 'Empathetic', 'Perceptive'],
            symbols: 'The Moon, Cosmic Void, The Mirror',
            emotions: 'High Wonder'
        },
        creator: {
            name: 'The Creator',
            theme: 'creator',
            color: '#ffbd39', // Solar Amber
            motto: 'SUBCONSCIOUS GENESIS',
            desc: 'An imaginative architect of the deep mind. Your dreams reflect a profound power to forge beautiful new visual realities from emotional chaos.',
            traits: ['Expressive', 'Inventive', 'Visionary'],
            symbols: 'Sacred Fire, Treasure, Sprawling Metropolis',
            emotions: 'High Joy'
        },
        warrior: {
            name: 'The Warrior',
            theme: 'warrior',
            color: '#ff5e7e', // Coral Rose
            motto: 'CONQUER THE SHADOW',
            desc: 'A protector of the psychic core. Your dreams directly confront looming conflicts, standing firm to face shadows rather than escaping them.',
            traits: ['Courageous', 'Resilient', 'Determined'],
            symbols: 'The Shadow, The Fall, Rapid Flight',
            emotions: 'High Fear / Anxiety'
        },
        mystic: {
            name: 'The Mystic',
            theme: 'mystic',
            color: '#00ffca', // Cosmic Mint
            motto: 'ETHEREAL ONENESS',
            desc: 'You dissolve conscious boundaries into deep emotional rivers. Your dreams show complete spiritual trust and absolute unity with the infinite universe.',
            traits: ['Contemplative', 'Peaceful', 'Harmonious'],
            symbols: 'Deep Water, Ticking Clock, Liquid Galaxy',
            emotions: 'High Sadness / Wonder'
        }
    },

    classifyPersonality: function(data) {
        if (!data) return null;
        
        const text = data.rawText.toLowerCase();
        
        // Base scoring weights for classification
        let scores = {
            explorer: 10,
            visionary: 10,
            creator: 10,
            warrior: 10,
            mystic: 10
        };
        
        // Emotion weights scaling
        scores.explorer += (data.emotions.curiosity || 0) * 0.8;
        scores.visionary += (data.emotions.wonder || 0) * 0.8;
        scores.creator += (data.emotions.joy || 0) * 0.8;
        scores.warrior += (data.emotions.fear || 0) * 0.5 + (data.emotions.anxiety || 0) * 0.5;
        scores.mystic += (data.emotions.sadness || 0) * 0.6 + (data.emotions.wonder || 0) * 0.4;
        
        // Keyword indicators
        const keywords = {
            explorer: ['travel', 'explore', 'forest', 'flight', 'wings', 'stars', 'path', 'mountain', 'map', 'journey', 'fly', 'flying', 'float', 'floating'],
            visionary: ['moon', 'portal', 'galaxy', 'space', 'divine', 'magic', 'oracle', 'third eye', 'cosmic', 'nebula', 'crystal', 'mirror', 'reflection', 'glass'],
            creator: ['build', 'craft', 'dream', 'design', 'write', 'music', 'light', 'golden', 'sculpt', 'art', 'canvas', 'create', 'building', 'fire', 'flames', 'money'],
            warrior: ['fight', 'weapon', 'shield', 'defeat', 'chase', 'dark', 'storm', 'fire', 'conquer', 'protect', 'defend', 'shadow', 'monster', 'ghost', 'running', 'escaping'],
            mystic: ['spirit', 'divine', 'mystic', 'ritual', 'altar', 'meditate', 'silence', 'liquid', 'sacred', 'peace', 'glow', 'glowing', 'water', 'ocean', 'sea', 'clock', 'time']
        };
        
        for (let p in keywords) {
            keywords[p].forEach(word => {
                const count = (text.match(new RegExp('\\b' + word + '\\b', 'g')) || []).length;
                scores[p] += count * 8;
            });
        }
        
        // Normalize coordinates into percentages
        let total = scores.explorer + scores.visionary + scores.creator + scores.warrior + scores.mystic;
        let percentages = {};
        let dominant = 'visionary';
        let maxPct = -1;
        
        for (let p in scores) {
            percentages[p] = Math.round((scores[p] / total) * 100);
            if (percentages[p] > maxPct) {
                maxPct = percentages[p];
                dominant = p;
            }
        }
        
        return {
            percentages: percentages,
            dominant: dominant,
            profile: this.profiles[dominant]
        };
    }
};

window.DreamPersonalityEngine = DreamPersonalityEngine;
