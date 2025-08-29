# Cambridge Complaint Data Map

## Overview

This is an interactive web application that visualizes complaint data across Cambridge using an interactive map interface. The application allows users to view different types of complaints (rodent sightings, graffiti removal, noise complaints, parking violations, and trash/litter) plotted on a map with filtering capabilities by complaint type and date range. Built as a client-side application using vanilla JavaScript, Leaflet.js for mapping, and Font Awesome for icons.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

**Frontend Architecture**
- Pure client-side web application with no backend dependencies
- Object-oriented JavaScript architecture with a main `CambridgeComplaintMap` class
- Modular CSS with component-based styling approach
- Responsive design using Flexbox layout system

**Mapping System**
- Leaflet.js as the core mapping library for interactive map functionality
- Marker clustering and layering system for efficient data visualization
- Custom marker styling based on complaint types with color-coded categories
- Geographic focus centered on Cambridge, Massachusetts coordinates

**Data Management**
- Sample data generation for demonstration purposes
- Client-side data filtering and manipulation
- Complaint categorization system with predefined types and visual styling
- Date range filtering capabilities for temporal data analysis

**User Interface Design**
- Clean, modern interface with gradient header styling
- Interactive control panel for filtering options
- Responsive design that adapts to different screen sizes
- Font Awesome integration for consistent iconography

## External Dependencies

**Core Libraries**
- Leaflet.js (v1.9.4) - Interactive mapping functionality
- Font Awesome (v6.4.0) - Icon library for UI elements

**CDN Services**
- unpkg.com for Leaflet.js distribution
- cdnjs.cloudflare.com for Font Awesome assets

**Note**: The application currently uses sample/mock data for demonstration. Integration with actual Cambridge complaint data APIs or databases would require additional backend infrastructure.