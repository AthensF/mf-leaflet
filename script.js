/**
 * Cambridge Complaint Data Map Application
 * Interactive map showing various complaint types with filtering capabilities
 */

class CambridgeComplaintMap {
    constructor() {
        // Map configuration
        this.map = null;
        this.markers = [];
        this.markerLayer = null;
        
        // Cambridge coordinates (approximate center)
        this.cambridgeCenter = [42.3736, -71.1097];
        
        // Complaint type configurations
        this.complaintTypes = {
            rodents: {
                name: 'Rodent Sightings',
                color: '#e74c3c',
                icon: 'fa-bug'
            },
            graffiti: {
                name: 'Graffiti Removal',
                color: '#f39c12',
                icon: 'fa-spray-can'
            },
            noise: {
                name: 'Noise Complaints',
                color: '#9b59b6',
                icon: 'fa-volume-high'
            },
            parking: {
                name: 'Parking Violations',
                color: '#3498db',
                icon: 'fa-car'
            },
            trash: {
                name: 'Trash/Litter',
                color: '#27ae60',
                icon: 'fa-trash'
            }
        };
        
        // Sample data for demonstration
        this.complaintData = this.generateSampleData();
        
        // DOM elements
        this.elements = {
            complaintType: document.getElementById('complaint-type'),
            startDate: document.getElementById('start-date'),
            endDate: document.getElementById('end-date'),
            resetFilters: document.getElementById('reset-filters'),
            totalComplaints: document.getElementById('total-complaints'),
            filteredComplaints: document.getElementById('filtered-complaints'),
            loadingOverlay: document.getElementById('loading-overlay')
        };
        
        this.init();
    }
    
    /**
     * Initialize the application
     */
    async init() {
        try {
            this.setupDateInputs();
            this.initializeMap();
            this.setupEventListeners();
            await this.loadInitialData();
            this.hideLoading();
        } catch (error) {
            console.error('Error initializing map:', error);
            this.showError('Failed to initialize map. Please refresh the page.');
        }
    }
    
    /**
     * Setup date input default values
     */
    setupDateInputs() {
        const today = new Date();
        const threeMonthsAgo = new Date(today.getTime() - (90 * 24 * 60 * 60 * 1000));
        
        this.elements.startDate.value = threeMonthsAgo.toISOString().split('T')[0];
        this.elements.endDate.value = today.toISOString().split('T')[0];
        
        // Set min/max dates
        this.elements.startDate.max = today.toISOString().split('T')[0];
        this.elements.endDate.max = today.toISOString().split('T')[0];
    }
    
    /**
     * Initialize Leaflet map
     */
    initializeMap() {
        this.map = L.map('map', {
            center: this.cambridgeCenter,
            zoom: 13,
            zoomControl: true,
            scrollWheelZoom: true,
            doubleClickZoom: true,
            touchZoom: true
        });
        
        // Add tile layer (OpenStreetMap)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18,
            minZoom: 10
        }).addTo(this.map);
        
        // Create marker layer group
        this.markerLayer = L.layerGroup().addTo(this.map);
        
        // Add map controls
        this.addMapControls();
    }
    
    /**
     * Add custom map controls
     */
    addMapControls() {
        // Custom zoom control positioning
        this.map.zoomControl.setPosition('topright');
        
        // Add scale control
        L.control.scale({
            position: 'bottomright',
            imperial: true,
            metric: true
        }).addTo(this.map);
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        this.elements.complaintType.addEventListener('change', () => {
            this.filterAndDisplayData();
            this.updateLegendSelection(this.elements.complaintType.value);
        });
        
        this.elements.startDate.addEventListener('change', () => {
            this.filterAndDisplayData();
        });
        
        this.elements.endDate.addEventListener('change', () => {
            this.filterAndDisplayData();
        });
        
        this.elements.resetFilters.addEventListener('click', () => {
            this.resetFilters();
        });
        
        // Map event listeners
        this.map.on('zoomend', () => {
            this.updateMarkerVisibility();
        });
        
        // Legend item click listeners
        const legendItems = document.querySelectorAll('.legend-item');
        legendItems.forEach(item => {
            item.addEventListener('click', () => {
                const type = item.dataset.type;
                this.elements.complaintType.value = type;
                this.filterAndDisplayData();
                this.updateLegendSelection(type);
            });
        });
    }
    
    /**
     * Generate sample complaint data for demonstration
     */
    generateSampleData() {
        const data = [];
        const complaintTypeKeys = Object.keys(this.complaintTypes);
        
        // Cambridge area bounds (approximate)
        const bounds = {
            north: 42.4,
            south: 42.35,
            east: -71.08,
            west: -71.16
        };
        
        // Generate 150 sample complaints over the past 3 months
        for (let i = 0; i < 150; i++) {
            const type = complaintTypeKeys[Math.floor(Math.random() * complaintTypeKeys.length)];
            const date = this.generateRandomDate();
            
            const complaint = {
                id: `complaint_${i + 1}`,
                type: type,
                lat: bounds.south + Math.random() * (bounds.north - bounds.south),
                lng: bounds.west + Math.random() * (bounds.east - bounds.west),
                date: date,
                description: this.generateComplaintDescription(type),
                status: this.generateRandomStatus(),
                reporterId: `Reporter_${Math.floor(Math.random() * 1000)}`,
                address: this.generateRandomAddress()
            };
            
            data.push(complaint);
        }
        
        return data;
    }
    
    /**
     * Generate random date within the past 3 months
     */
    generateRandomDate() {
        const now = new Date();
        const threeMonthsAgo = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
        const randomTime = threeMonthsAgo.getTime() + Math.random() * (now.getTime() - threeMonthsAgo.getTime());
        return new Date(randomTime);
    }
    
    /**
     * Generate complaint description based on type
     */
    generateComplaintDescription(type) {
        const descriptions = {
            rodents: [
                'Rat sighting in basement area',
                'Mouse droppings found in kitchen',
                'Large rat seen near garbage bins',
                'Rodent activity in storage room',
                'Multiple mice observed in pantry'
            ],
            graffiti: [
                'Spray paint on building wall',
                'Graffiti on public property',
                'Vandalism on street signs',
                'Tags on bridge underpass',
                'Defacement of public art'
            ],
            noise: [
                'Loud music after midnight',
                'Construction noise early morning',
                'Barking dogs disturbing neighbors',
                'Street party excessive volume',
                'Traffic noise from modified vehicles'
            ],
            parking: [
                'Car parked in no-parking zone',
                'Vehicle blocking driveway',
                'Expired meter parking violation',
                'Double parking on busy street',
                'Parking in handicap space without permit'
            ],
            trash: [
                'Overflowing garbage bins',
                'Litter scattered on sidewalk',
                'Illegal dumping in alley',
                'Recycling not properly sorted',
                'Trash bags left outside collection area'
            ]
        };
        
        const typeDescriptions = descriptions[type] || ['General complaint'];
        return typeDescriptions[Math.floor(Math.random() * typeDescriptions.length)];
    }
    
    /**
     * Generate random status
     */
    generateRandomStatus() {
        const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
        return statuses[Math.floor(Math.random() * statuses.length)];
    }
    
    /**
     * Generate random Cambridge address
     */
    generateRandomAddress() {
        const streets = [
            'Harvard St', 'MIT Ave', 'Cambridge St', 'Massachusetts Ave',
            'Broadway', 'Memorial Drive', 'Porter St', 'Kendall St',
            'Central Square', 'Harvard Square', 'Inman St', 'Beacon St'
        ];
        
        const street = streets[Math.floor(Math.random() * streets.length)];
        const number = Math.floor(Math.random() * 999) + 1;
        
        return `${number} ${street}, Cambridge, MA`;
    }
    
    /**
     * Aggregate data points by location for density visualization
     */
    aggregateData(data) {
        const aggregated = {};
        
        data.forEach(complaint => {
            // Round coordinates to group nearby points (about 100m precision)
            const latKey = Math.round(complaint.lat * 1000) / 1000;
            const lngKey = Math.round(complaint.lng * 1000) / 1000;
            const key = `${latKey}_${lngKey}`;
            
            if (!aggregated[key]) {
                aggregated[key] = {
                    lat: latKey,
                    lng: lngKey,
                    count: 0,
                    types: {}
                };
            }
            
            aggregated[key].count++;
            aggregated[key].types[complaint.type] = (aggregated[key].types[complaint.type] || 0) + 1;
        });
        
        return Object.values(aggregated);
    }
    
    /**
     * Load initial data and display
     */
    async loadInitialData() {
        this.updateStats();
        this.filterAndDisplayData();
    }
    
    /**
     * Filter data based on current filter settings
     */
    getFilteredData() {
        const selectedType = this.elements.complaintType.value;
        const startDate = new Date(this.elements.startDate.value);
        const endDate = new Date(this.elements.endDate.value);
        
        return this.complaintData.filter(complaint => {
            // Type filter
            if (selectedType !== 'all' && complaint.type !== selectedType) {
                return false;
            }
            
            // Date filter
            const complaintDate = new Date(complaint.date);
            if (complaintDate < startDate || complaintDate > endDate) {
                return false;
            }
            
            return true;
        });
    }
    
    /**
     * Filter and display data on map
     */
    filterAndDisplayData() {
        const filteredData = this.getFilteredData();
        this.displayMarkers(filteredData);
        this.updateFilteredStats(filteredData.length);
    }
    
    /**
     * Display markers on map
     */
    displayMarkers(data) {
        const aggregated = this.aggregateData(data);
        this.displayBubbles(aggregated);
    }
    
    /**
     * Display bubble markers for aggregated data
     */
    displayBubbles(aggregated) {
        // Clear existing markers
        this.markerLayer.clearLayers();
        this.markers = [];
        
        if (aggregated.length === 0) return;
        
        // Calculate min and max counts for proportional sizing
        const counts = aggregated.map(agg => agg.count);
        const minCount = Math.min(...counts);
        const maxCount = Math.max(...counts);
        
        aggregated.forEach(agg => {
            const bubble = this.createBubble(agg, minCount, maxCount);
            if (bubble) {
                this.markers.push(bubble);
                this.markerLayer.addLayer(bubble);
            }
        });
    }
    
    /**
     * Create marker for complaint
     */
    createMarker(complaint) {
        try {
            const config = this.complaintTypes[complaint.type];
            if (!config) return null;
            
            // Create custom icon
            const icon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="
                    background-color: ${config.color};
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                ">
                    <i class="fas ${config.icon}" style="color: white; font-size: 8px;"></i>
                </div>`,
                iconSize: [26, 26],
                iconAnchor: [13, 13]
            });
            
            const marker = L.marker([complaint.lat, complaint.lng], { icon })
                .bindPopup(this.createPopupContent(complaint), {
                    maxWidth: 300,
                    className: 'complaint-popup'
                });
            
            // Add click event
            marker.on('click', () => {
                this.onMarkerClick(complaint);
            });
            
            return marker;
        } catch (error) {
            console.error('Error creating marker:', error);
            return null;
        }
    }
    
    /**
     * Create bubble marker for aggregated data
     */
    createBubble(agg, minCount, maxCount) {
        try {
            // Determine dominant complaint type for color
            const dominantType = Object.keys(agg.types).reduce((a, b) => agg.types[a] > agg.types[b] ? a : b);
            const config = this.complaintTypes[dominantType] || { color: '#3498db', name: 'Mixed' };
            
            // Calculate radius proportionally (20px min to 80px max)
            let radius;
            if (maxCount === minCount) {
                radius = 50; // Midpoint if all counts are equal
            } else {
                radius = 20 + ((agg.count - minCount) / (maxCount - minCount)) * 60;
            }
            
            const bubble = L.circleMarker([agg.lat, agg.lng], {
                color: config.color,
                fillColor: config.color,
                fillOpacity: 0.7,
                radius: radius,
                weight: 2,
                opacity: 1
            }).bindPopup(this.createBubblePopup(agg), {
                maxWidth: 300,
                className: 'complaint-popup'
            });
            
            // Add click event
            bubble.on('click', () => {
                this.onBubbleClick(agg);
            });
            
            return bubble;
        } catch (error) {
            console.error('Error creating bubble:', error);
            return null;
        }
    }
    
    /**
     * Create popup content for marker
     */
    createPopupContent(complaint) {
        const config = this.complaintTypes[complaint.type];
        const formattedDate = complaint.date.toLocaleDateString();
        
        return `
            <div class="complaint-popup">
                <h4>
                    <i class="fas ${config.icon}" style="color: ${config.color};"></i>
                    ${config.name}
                </h4>
                <div class="popup-details">
                    <div class="popup-detail">
                        <strong>Date:</strong> ${formattedDate}
                    </div>
                    <div class="popup-detail">
                        <strong>Description:</strong> ${complaint.description}
                    </div>
                    <div class="popup-detail">
                        <strong>Status:</strong> <span style="color: ${this.getStatusColor(complaint.status)}">${complaint.status}</span>
                    </div>
                    <div class="popup-detail">
                        <strong>Address:</strong> ${complaint.address}
                    </div>
                    <div class="popup-detail">
                        <strong>ID:</strong> ${complaint.id}
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Create popup content for bubble marker
     */
    createBubblePopup(agg) {
        const dominantType = Object.keys(agg.types).reduce((a, b) => agg.types[a] > agg.types[b] ? a : b);
        const config = this.complaintTypes[dominantType] || { color: '#3498db', name: 'Mixed', icon: 'fa-map-marker-alt' };
        
        const typesList = Object.entries(agg.types)
            .map(([type, count]) => `<li>${this.complaintTypes[type]?.name || type}: ${count}</li>`)
            .join('');
        
        return `
            <div class="complaint-popup">
                <h4>
                    <i class="fas ${config.icon}" style="color: ${config.color};"></i>
                    Density Area
                </h4>
                <div class="popup-details">
                    <div class="popup-detail">
                        <strong>Total Complaints:</strong> ${agg.count}
                    </div>
                    <div class="popup-detail">
                        <strong>Breakdown:</strong>
                        <ul style="margin: 5px 0; padding-left: 20px;">
                            ${typesList}
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Get color for status
     */
    getStatusColor(status) {
        const colors = {
            'Open': '#e74c3c',
            'In Progress': '#f39c12',
            'Resolved': '#27ae60',
            'Closed': '#95a5a6'
        };
        return colors[status] || '#333';
    }
    
    /**
     * Handle marker click
     */
    onMarkerClick(complaint) {
        console.log('Marker clicked:', complaint);
        // Additional marker click functionality can be added here
    }
    
    /**
     * Handle bubble click
     */
    onBubbleClick(agg) {
        console.log('Bubble clicked:', agg);
        // Additional bubble click functionality can be added here
    }
    
    /**
     * Update marker visibility based on zoom level
     */
    updateLegendSelection(selectedType) {
        const legendItems = document.querySelectorAll('.legend-item');
        legendItems.forEach(item => {
            if (item.dataset.type === selectedType) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }
    
    /**
     * Update statistics
     */
    updateStats() {
        this.elements.totalComplaints.textContent = this.complaintData.length;
    }
    
    /**
     * Update filtered statistics
     */
    updateFilteredStats(count) {
        this.elements.filteredComplaints.textContent = count;
    }
    
    /**
     * Reset all filters to default
     */
    resetFilters() {
        this.elements.complaintType.value = 'rodents';
        this.setupDateInputs();
        this.filterAndDisplayData();
    }
    
    /**
     * Hide loading overlay
     */
    hideLoading() {
        this.elements.loadingOverlay.classList.add('hidden');
    }
    
    /**
     * Show error message
     */
    showError(message) {
        console.error(message);
        // In a production app, you might want to show a user-friendly error dialog
        alert(message);
    }
}

/**
 * Initialize the application when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    try {
        new CambridgeComplaintMap();
    } catch (error) {
        console.error('Failed to initialize Cambridge Complaint Map:', error);
    }
});

/**
 * Handle any uncaught errors
 */
window.addEventListener('error', (event) => {
    console.error('Uncaught error:', event.error);
});

/**
 * Handle unhandled promise rejections
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    event.preventDefault();
});
