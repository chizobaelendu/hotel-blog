//Access token (from https://account.mapbox.com) must be added before Mapbox map can be displayed on a webpage
mapboxgl.accessToken = mapBoxToken;
const map = new mapboxgl.Map({
    container: 'map', // container ID
    // Choose from Mapbox's core styles, or make your own style with Mapbox Studio
    style: "mapbox://styles/mapbox/light-v10", //stylesheet location
    center: hotel.geometry.coordinates, // starting position [lng, lat]
    zoom: 9 // starting zoom
});

const popup = new mapboxgl.Popup({offset: 25}).setHTML(`<h3>${hotel.name}</h3><p>${hotel.location}</p>`); //Create a popup

// Create a default marker and add it to the map.
const marker1 = new mapboxgl.Marker()
    .setLngLat(hotel.geometry.coordinates)  //marker position [lng, lat]
    .setPopup(popup) //Set a popup on the marker
    .addTo(map); //Add marker to the map

// Add zoom and rotation controls to the map.
const control = new mapboxgl.NavigationControl(); //configure navigation control
map.addControl(control); //add navigation control to the map

