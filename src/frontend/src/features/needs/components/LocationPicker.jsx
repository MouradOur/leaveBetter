import React, { useState, useRef, useCallback } from 'react';
import { GoogleMap, Marker, StandaloneSearchBox, useJsApiLoader } from '@react-google-maps/api';

const LIBRARIES = ['places'];
const DEFAULT_CENTER = { lat: 20, lng: 0 };
const DEFAULT_ZOOM = 2;

export default function LocationPicker({ onLocationSelect }) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '',
    libraries: LIBRARIES,
  });

  const [pin, setPin] = useState(null);
  const [address, setAddress] = useState('');
  const [geocodeError, setGeocodeError] = useState('');
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const searchBoxRef = useRef(null);

  const geocode = useCallback((latLng) => {
    if (!window.google) return;
    new window.google.maps.Geocoder().geocode({ location: latLng }, (results, status) => {
      if (status === 'OK' && results[0]) {
        setAddress(results[0].formatted_address);
        setGeocodeError('');
      } else {
        setAddress('');
        setGeocodeError('Address not found. You can still confirm this pin location.');
      }
    });
  }, []);

  function handleMapClick(e) {
    const latLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
    setPin(latLng);
    geocode(latLng);
  }

  function handleMarkerDrag(e) {
    const latLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
    setPin(latLng);
    geocode(latLng);
  }

  function handleSearchBoxLoad(ref) {
    searchBoxRef.current = ref;
  }

  function handlePlacesChanged() {
    const places = searchBoxRef.current.getPlaces();
    if (!places || places.length === 0) {
      setGeocodeError('Address not found. Try dragging the pin manually.');
      return;
    }
    const place = places[0];
    if (!place.geometry) {
      setGeocodeError('No location data for that address.');
      return;
    }
    const latLng = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    };
    setPin(latLng);
    setCenter(latLng);
    setAddress(place.formatted_address || '');
    setGeocodeError('');
  }

  function handleConfirm() {
    if (!pin) return;
    onLocationSelect({ latitude: pin.lat, longitude: pin.lng, address });
  }

  if (loadError) {
    return (
      <div style={styles.error}>
        Map failed to load. Please check your API key or internet connection.
        {geocodeError && <p>{geocodeError}</p>}
      </div>
    );
  }

  if (!isLoaded) return <div style={styles.placeholder}>Loading map…</div>;

  return (
    <div style={styles.wrap}>
      <StandaloneSearchBox onLoad={handleSearchBoxLoad} onPlacesChanged={handlePlacesChanged}>
        <input
          type="text"
          placeholder="Search for an address…"
          style={styles.searchInput}
        />
      </StandaloneSearchBox>

      {geocodeError && <p style={styles.geocodeError}>{geocodeError}</p>}

      <GoogleMap
        mapContainerStyle={styles.map}
        center={center}
        zoom={pin ? 13 : DEFAULT_ZOOM}
        onClick={handleMapClick}
      >
        {pin && (
          <Marker
            position={pin}
            draggable
            onDragEnd={handleMarkerDrag}
          />
        )}
      </GoogleMap>

      {pin && (
        <div style={styles.confirmation}>
          {address && <p style={styles.addressText}>📍 {address}</p>}
          <p style={styles.coords}>
            Lat: {pin.lat.toFixed(6)}, Lng: {pin.lng.toFixed(6)}
          </p>
          <button onClick={handleConfirm} style={styles.confirmBtn}>
            Confirm location
          </button>
        </div>
      )}

      {!pin && (
        <p style={styles.hint}>Click on the map or search an address to set the pin.</p>
      )}
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 8 },
  searchInput: {
    width: '100%', padding: '8px 12px', fontSize: 14,
    border: '1px solid #cbd5e1', borderRadius: 4, boxSizing: 'border-box',
  },
  map: { width: '100%', height: 320, borderRadius: 6, border: '1px solid #e2e8f0' },
  placeholder: { height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' },
  error: { padding: 16, background: '#fef2f2', color: '#b91c1c', borderRadius: 4 },
  geocodeError: { color: '#b45309', fontSize: 13, margin: '2px 0' },
  confirmation: { background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 4, padding: 12 },
  addressText: { margin: '0 0 4px', fontSize: 14, color: '#065f46' },
  coords: { margin: '0 0 8px', fontSize: 12, color: '#374151' },
  confirmBtn: {
    padding: '7px 18px', background: '#0F2A44', color: '#fff',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14,
  },
  hint: { fontSize: 13, color: '#6b7280', margin: 0 },
};
