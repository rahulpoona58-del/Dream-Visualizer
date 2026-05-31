/* ==========================================================================
   DREAM VISUALIZER — D3.JS NETWORK GRAPH
   ========================================================================== */

const DreamNetwork = {
    containerId: 'd3-graph-container',
    svg: null,
    simulation: null,
    
    // Core Draw Function
    drawNetwork: function(data) {
        const container = document.getElementById(this.containerId);
        container.innerHTML = ''; // Reset old SVG
        
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        
        // 1. Build Nodes & Links Data Model from Subconscious Data
        const nodes = [];
        const links = [];
        
        // Emotion Colors Map
        const emotionColors = {
            joy: '#ffbd39',      // Amber
            fear: '#ff5e7e',     // Rose
            curiosity: '#00f2fe', // Teal
            sadness: '#0072ff',   // Blue
            anxiety: '#ff758c',   // Coral
            wonder: '#00ffca'     // Mint
        };
        
        // A. Add Active Emotion Core Nodes
        const activeEmotions = Object.keys(data.emotions);
        activeEmotions.forEach(em => {
            nodes.push({
                id: em,
                name: em.charAt(0).toUpperCase() + em.slice(1),
                type: 'emotion',
                color: emotionColors[em] || '#ffffff',
                size: 18 + (data.emotions[em] / 6), // Sized by density
                meaning: 'Subconscious Core',
                interpretation: `Primary psychic anchor radiating ${data.emotions[em]}% of total dream density.`
            });
        });
        
        // B. Add Symbol Nodes and link to parent Emotion Nodes
        data.symbols.forEach(sym => {
            nodes.push({
                id: sym.key,
                name: sym.name,
                type: 'symbol',
                color: '#f5f8fa', // Silver stardust
                size: 12,
                meaning: sym.meaning,
                interpretation: sym.interpretation
            });
            
            // Link symbols to emotional cores
            let targetEmotion = 'curiosity'; // Fallback
            
            if (sym.key === 'shadow' || sym.key === 'falling' || sym.key === 'death') {
                targetEmotion = 'fear';
            } else if (sym.key === 'flight' || sym.key === 'money' || sym.key === 'fire') {
                targetEmotion = 'joy';
            } else if (sym.key === 'clock' || sym.key === 'mirror' || sym.key === 'water') {
                targetEmotion = 'sadness';
            } else {
                targetEmotion = 'curiosity';
            }
            
            // Ensure target exists in active emotions
            if (!activeEmotions.includes(targetEmotion)) {
                targetEmotion = activeEmotions[0] || 'curiosity';
            }
            
            links.push({
                source: sym.key,
                target: targetEmotion,
                type: 'emotion-link',
                value: 3
            });
            
            // C. Add Psychological Meaning Nodes branching from Symbols!
            const meaningId = `meaning-${sym.key}`;
            nodes.push({
                id: meaningId,
                name: sym.meaning.toUpperCase(),
                type: 'meaning',
                color: '#00ffca', // Neon emerald terminals
                size: 7,
                meaning: sym.meaning,
                interpretation: sym.interpretation
            });
            
            // Link Meaning Terminal Node to Symbol Node
            links.push({
                source: meaningId,
                target: sym.key,
                type: 'meaning-link',
                value: 1.5
            });
        });
        
        // 2. Setup D3 SVG Viewport
        this.svg = d3.select(`#${this.containerId}`)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${width} ${height}`)
            .style('display', 'block');
            
        // Append neon glow filters
        const defs = this.svg.append('defs');
        
        nodes.forEach(node => {
            const filter = defs.append('filter')
                .attr('id', `glow-${node.id}`)
                .attr('x', '-50%')
                .attr('y', '-50%')
                .attr('width', '200%')
                .attr('height', '200%');
                
            filter.append('feGaussianBlur')
                .attr('stdDeviation', node.type === 'emotion' ? 6 : 3)
                .attr('result', 'blur');
                
            const merge = filter.append('feMerge');
            merge.append('feMergeNode').attr('in', 'blur');
            merge.append('feMergeNode').attr('in', 'SourceGraphic');
        });
        
        // 3. Initialize Force Simulation
        if (this.simulation) {
            this.simulation.stop();
        }
        this.simulation = d3.forceSimulation(nodes)
            .force('link', d3.forceLink(links).id(d => d.id).distance(d => d.type === 'meaning-link' ? 65 : 120))
            .force('charge', d3.forceManyBody().strength(-180))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(d => d.size + 20));
            
        // 4. Render links (curved synapses)
        const link = this.svg.append('g')
            .attr('class', 'links')
            .selectAll('line')
            .data(links)
            .enter()
            .append('line')
            .attr('stroke', d => d.type === 'meaning-link' ? 'rgba(0, 255, 202, 0.08)' : 'rgba(255, 255, 255, 0.04)')
            .attr('stroke-width', d => d.value)
            .attr('stroke-dasharray', d => d.type === 'meaning-link' ? '3, 3' : 'none') // Dashed paths for meanings
            .attr('stroke-linecap', 'round');
            
        // 5. Render Node groups (circle + stardust text labels)
        const node = this.svg.append('g')
            .attr('class', 'nodes')
            .selectAll('.node-group')
            .data(nodes)
            .enter()
            .append('g')
            .attr('class', 'node-group')
            .style('cursor', 'pointer')
            .call(d3.drag()
                .on('start', dragstarted.bind(this))
                .on('drag', dragged.bind(this))
                .on('end', dragended.bind(this)));
                
        // Draw Core circle
        node.append('circle')
            .attr('r', d => d.size)
            .attr('fill', d => d.color)
            .attr('fill-opacity', d => d.type === 'emotion' ? 0.15 : d.type === 'symbol' ? 0.75 : 0.3)
            .attr('stroke', d => d.color)
            .attr('stroke-width', d => d.type === 'meaning' ? 1 : 2)
            .style('filter', d => `url(#glow-${d.id})`);
            
        // Inner core circle for solid coordinate centers
        node.append('circle')
            .attr('r', d => d.type === 'emotion' ? 4 : d.type === 'symbol' ? 2 : 1)
            .attr('fill', '#ffffff');
            
        // Dynamic label texts
        node.append('text')
            .attr('dy', d => d.size + 14)
            .attr('text-anchor', 'middle')
            .attr('fill', d => d.type === 'meaning' ? '#00ffca' : '#8b9fa5')
            .attr('font-family', 'Space Grotesk')
            .attr('font-size', d => d.type === 'meaning' ? '0.55rem' : '0.65rem')
            .attr('letter-spacing', '0.05em')
            .text(d => d.name);
            
        // 6. Bind Hover Details and highlighting
        node.on('mouseover', function(event, d) {
            // Highlight connections directly linked to hovered node
            link.attr('stroke', l => (l.source.id === d.id || l.target.id === d.id) ? 'rgba(0, 242, 254, 0.45)' : 'rgba(255, 255, 255, 0.01)')
                .attr('stroke-width', l => (l.source.id === d.id || l.target.id === d.id) ? 3.5 : 1);
                
            // Dim distant nodes
            node.style('opacity', n => {
                const isSelf = (n.id === d.id);
                const isLinked = links.some(l => (l.source.id === d.id && l.target.id === n.id) || (l.target.id === d.id && l.source.id === n.id));
                return (isSelf || isLinked) ? 1 : 0.15;
            });
            
            // Pop the glass details HUD
            const detailCard = document.getElementById('symbol-detail-card');
            document.getElementById('detail-symbol-name').innerText = d.name;
            document.getElementById('detail-symbol-trigger').innerText = 
                d.type === 'emotion' ? 'Emotion Core' : d.type === 'symbol' ? 'Subconscious Symbol' : 'Profound Interpretation';
            document.getElementById('detail-symbol-meaning').innerText = d.meaning;
            document.getElementById('detail-symbol-interpretation').innerText = d.interpretation;
            
            detailCard.classList.add('active');
            detailCard.style.opacity = 1;
        });
        
        node.on('mouseout', function() {
            // Restore defaults
            link.attr('stroke', d => d.type === 'meaning-link' ? 'rgba(0, 255, 202, 0.08)' : 'rgba(255, 255, 255, 0.04)')
                .attr('stroke-width', d => d.value);
            node.style('opacity', 1);
            
            const detailCard = document.getElementById('symbol-detail-card');
            detailCard.classList.remove('active');
            detailCard.style.opacity = 0;
        });
        
        // 7. Update coordinates on simulation ticks
        this.simulation.on('tick', () => {
            link
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);
                
            node.attr('transform', d => `translate(${d.x}, ${d.y})`);
        });
        
        // Drag Event Helpers
        function dragstarted(event, d) {
            if (!event.active) this.simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }
        
        function dragged(event, d) {
            d.fx = event.x;
            d.fy = event.y;
        }
        
        function dragended(event, d) {
            if (!event.active) this.simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        }
    }
};

window.DreamNetwork = DreamNetwork;
