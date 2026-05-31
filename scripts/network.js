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
        
        // 1. Build Nodes & Links Data Model from Parsed Subconscious Data
        const nodes = [];
        const links = [];
        
        // Add Emotion Core nodes
        const emotions = Object.keys(data.emotions); // joy, fear, curiosity, confusion
        const emotionColors = {
            joy: '#ffbd39',
            fear: '#ff5e7e',
            curiosity: '#00f2fe',
            confusion: '#00e5ff'
        };
        
        emotions.forEach(em => {
            nodes.push({
                id: em,
                name: em.charAt(0).toUpperCase() + em.slice(1),
                type: 'emotion',
                color: emotionColors[em] || '#ffffff',
                size: 20 + (data.emotions[em] / 5), // Size proportional to gravity
                meaning: 'Emotional Core',
                interpretation: `Primary psychic anchor radiating ${data.emotions[em]}% of total dream density.`
            });
        });
        
        // Add Symbol Nodes
        data.symbols.forEach(sym => {
            nodes.push({
                id: sym.key,
                name: sym.name,
                type: 'symbol',
                color: '#f5f8fa',
                size: 15,
                meaning: sym.meaning,
                interpretation: sym.interpretation
            });
            
            // Connect symbols to dominant emotion OR custom logical mappings
            let targetEmotion = 'curiosity'; // Fallback
            
            if (sym.key === 'shadow' || sym.key === 'falling' || sym.key === 'death') {
                targetEmotion = 'fear';
            } else if (sym.key === 'flight' || sym.key === 'money' || sym.key === 'fire') {
                targetEmotion = 'joy';
            } else if (sym.key === 'clock' || sym.key === 'mirror' || sym.key === 'water') {
                targetEmotion = 'confusion';
            } else {
                targetEmotion = 'curiosity';
            }
            
            // Ensure target exists in active emotions
            if (!emotions.includes(targetEmotion)) {
                targetEmotion = emotions[0] || 'curiosity';
            }
            
            links.push({
                source: sym.key,
                target: targetEmotion,
                value: 2
            });
        });
        
        // 2. Setup D3 SVG Viewport
        this.svg = d3.select(`#${this.containerId}`)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${width} ${height}`)
            .style('display', 'block');
            
        // Append neon glow filter definitions (strictly adhering to design palettes)
        const defs = this.svg.append('defs');
        
        nodes.forEach(node => {
            const filter = defs.append('filter')
                .attr('id', `glow-${node.id}`)
                .attr('x', '-50%')
                .attr('y', '-50%')
                .attr('width', '200%')
                .attr('height', '200%');
                
            filter.append('feGaussianBlur')
                .attr('stdDeviation', 5)
                .attr('result', 'blur');
                
            const merge = filter.append('feMerge');
            merge.append('feMergeNode').attr('in', 'blur');
            merge.append('feMergeNode').attr('in', 'SourceGraphic');
        });
        
        // 3. Initialize Force Simulation
        this.simulation = d3.forceSimulation(nodes)
            .force('link', d3.forceLink(links).id(d => d.id).distance(120))
            .force('charge', d3.forceManyBody().strength(-200))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(d => d.size + 15));
            
        // 4. Render Link paths
        const link = this.svg.append('g')
            .attr('class', 'links')
            .selectAll('line')
            .data(links)
            .enter()
            .append('line')
            .attr('stroke', 'rgba(255, 255, 255, 0.05)')
            .attr('stroke-width', d => d.value)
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
                
        // Draw Glowing Core circle
        node.append('circle')
            .attr('r', d => d.size)
            .attr('fill', d => d.color)
            .attr('fill-opacity', d => d.type === 'emotion' ? 0.2 : 0.7)
            .attr('stroke', d => d.color)
            .attr('stroke-width', 2)
            .style('filter', d => `url(#glow-${d.id})`);
            
        // Inner core circle for solid styling
        node.append('circle')
            .attr('r', d => d.type === 'emotion' ? 5 : 2)
            .attr('fill', '#ffffff');
            
        // Floating label texts
        node.append('text')
            .attr('dy', d => d.size + 16)
            .attr('text-anchor', 'middle')
            .attr('fill', '#8b9fa5')
            .attr('font-family', 'Space Grotesk')
            .attr('font-size', '0.7rem')
            .attr('letter-spacing', '0.05em')
            .text(d => d.name.toUpperCase());
            
        // 6. Bind Hover Details Interactions
        node.on('mouseover', function(event, d) {
            // Highlighting links connected to this node
            link.attr('stroke', l => (l.source.id === d.id || l.target.id === d.id) ? 'rgba(0, 242, 254, 0.4)' : 'rgba(255, 255, 255, 0.02)')
                .attr('stroke-width', l => (l.source.id === d.id || l.target.id === d.id) ? 3 : 1);
                
            // Dim other nodes
            node.style('opacity', n => (n.id === d.id || links.some(l => (l.source.id === d.id && l.target.id === n.id) || (l.target.id === d.id && l.source.id === n.id))) ? 1 : 0.2);
            
            // Pop the glass details overlay
            const detailCard = document.getElementById('symbol-detail-card');
            document.getElementById('detail-symbol-name').innerText = d.name;
            document.getElementById('detail-symbol-trigger').innerText = d.type === 'emotion' ? 'Emotion Score' : 'Subconscious Symbol';
            document.getElementById('detail-symbol-meaning').innerText = d.meaning;
            document.getElementById('detail-symbol-interpretation').innerText = d.interpretation;
            
            detailCard.classList.add('active');
            detailCard.style.opacity = 1;
        });
        
        node.on('mouseout', function() {
            // Restore default opacity
            link.attr('stroke', 'rgba(255, 255, 255, 0.05)')
                .attr('stroke-width', 2);
            node.style('opacity', 1);
            
            const detailCard = document.getElementById('symbol-detail-card');
            detailCard.classList.remove('active');
            detailCard.style.opacity = 0;
        });
        
        // 7. Update coordinates on force simulation ticks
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
