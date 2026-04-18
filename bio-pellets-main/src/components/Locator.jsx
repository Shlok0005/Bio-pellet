import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import { getDistance } from 'geolib';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';
import plantsData from '../data/plantsData.json';

const availableStates = [
  "Assam", "Bihar", "Chhattisgarh", "Delhi", "Gujarat", "Karnataka", 
  "Maharashtra", "Odisha", "Rajasthan", "Tamil Nadu", "Telangana"
];

const Locator = () => {
  const [filteredPlants, setFilteredPlants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pincode, setPincode] = useState('');
  const [userCoords, setUserCoords] = useState(null);
  const [map, setMap] = useState(null);
  const [paymentComplete, setPaymentComplete] = useState(false); 

  const MAX_RADIUS_METERS = 30000;
  const apiKey = 'c215a7397ab8459fb0d6deb1dbc544c7'; 
  const googleMapsApiKey = 'AIzaSyA2JGP8nykoQZC6VkliJTWaXtsG7gYZ87Q'; 

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: googleMapsApiKey
  });

  const onMapLoad = useCallback((mapInstance) => {
    setMap(mapInstance);
  }, []);

  const locatePlants = (userLocation) => {
    setUserCoords(userLocation);

    const nearbyPlants = plantsData
      .map((plant) => {
        const distance = getDistance(userLocation, {
          latitude: plant.latitude,
          longitude: plant.longitude,
        });

        return {
          ...plant,
          distance
        };
      })
      .filter((plant) => plant.distance <= MAX_RADIUS_METERS)
      .sort((a, b) => a.distance - b.distance);

    setFilteredPlants(nearbyPlants);
    setLoading(false);
  };

  const handleUseCurrentLocation = () => {
    setLoading(true);
    setError('');
    setFilteredPlants([]);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        locatePlants(userLocation);
      },
      () => {
        setError('Unable to retrieve your location.');
        setLoading(false);
      }
    );
  };

  const handleUsePincode = async () => {
    setLoading(true);
    setError('');
    setFilteredPlants([]);

    try {
      // Using free Nominatim OSM API instead of OpenCage to avoid API key limits
      const response = await axios.get(`https://nominatim.openstreetmap.org/search`, {
        params: {
          postalcode: pincode,
          country: 'India',
          format: 'json',
          limit: 1
        }
      });

      const result = response.data[0];
      if (result) {
        const coords = {
          latitude: parseFloat(result.lat),
          longitude: parseFloat(result.lon)
        };
        locatePlants(coords);
      } else {
        setError('Unable to find location for this pincode. Try another valid Indian Pincode.');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError('Error fetching location for pincode. Service might be temporarily unavailable.');
      setLoading(false);
    }
  };

  const handleStateSelect = (selectedState) => {
    if (!selectedState) {
      setFilteredPlants([]);
      setUserCoords(null);
      return;
    }
    
    setLoading(true);
    setError('');
    setPincode('');
    
    const statePlants = plantsData.filter((plant) => {
       const stateFieldMatch = plant.state && plant.state.toLowerCase() === selectedState.toLowerCase();
       const addressMatch = plant.address && plant.address.toLowerCase().includes(selectedState.toLowerCase());
       return stateFieldMatch || addressMatch;
    });
    
    if (statePlants.length > 0) {
       setFilteredPlants(statePlants.map(p => ({...p, distance: null})));
       setUserCoords({
          latitude: statePlants[0].latitude,
          longitude: statePlants[0].longitude
       });
    } else {
       setFilteredPlants([]);
       setError(`No plants found for ${selectedState}`);
       setUserCoords(null);
    }
    setLoading(false);
  };

  const handleRazorpayPayment = (plantName) => {
    if (paymentComplete) {
      alert(`✅ Already paid! Proceeding to book/contact ${plantName}...`);
      return;
    }

    const options = {
      key: "rzp_test_RpcGXevGHzUVrf", 
      amount: 100,
      currency: "INR",
      name: "Bio Pellet Locator",
      description: "Access Plant Booking & Contacts",
      image: "https://yourlogo.url/logo.png",
      handler: function (response) {
        alert("✅ Payment successful! You can now book plants.");
        setPaymentComplete(true);
      },
      prefill: {
        name: "Kushagra",
        email: "kushagra@example.com",
        contact: "9999999999"
      },
      theme: {
        color: "#2b6777"
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '30px', fontFamily: 'Segoe UI, sans-serif', backgroundColor: '#f5f7fa', borderRadius: '12px', boxShadow: '0 6px 18px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#2b6777', marginBottom: '20px', textAlign: 'center' }}>🌿 Bio Pellet Plant Locator</h2>

      <button onClick={handleUseCurrentLocation} style={{ backgroundColor: '#52ab98', color: 'white', border: 'none', borderRadius: '6px', padding: '10px 20px', marginBottom: '20px', cursor: 'pointer', fontSize: '16px' }}>
        📍 Use My Current Location
      </button>

      <div style={{ marginTop: '10px' }}>
        <input
          type="text"
          placeholder="Or enter your Pincode"
          value={pincode}
          onChange={(e) => setPincode(e.target.value)}
          style={{ padding: '10px', width: '220px', borderRadius: '6px', border: '1px solid #ccc', marginRight: '10px' }}
        />
        <button onClick={handleUsePincode} style={{ padding: '10px 20px', backgroundColor: '#2b6777', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
          🔍 Search by Pincode
        </button>
      </div>

      <div style={{ marginTop: '20px', marginBottom: '20px' }}>
        <p style={{ fontWeight: 'bold', marginBottom: '8px', color: '#555' }}>Or Browse All Plants in a State:</p>
        <select 
          onChange={(e) => handleStateSelect(e.target.value)}
          style={{ padding: '10px', width: '220px', borderRadius: '6px', border: '1px solid #ccc', cursor: 'pointer' }}
        >
          <option value="">-- Select a State --</option>
          {availableStates.map(state => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>
      </div>

      {loading && <p style={{ fontStyle: 'italic', color: '#555' }}>Loading nearby plants...</p>}
      {error && <p style={{ color: '#e74c3c', fontWeight: 'bold' }}>{error}</p>}

      {/* Display Google Map with markers */}
      {isLoaded && userCoords && (
        <div style={{ height: '400px', marginTop: '20px', borderRadius: '8px', overflow: 'hidden' }}>
          <GoogleMap
            center={{ lat: userCoords.latitude, lng: userCoords.longitude }}
            zoom={12}
            mapContainerStyle={{ width: '100%', height: '100%' }}
            onLoad={onMapLoad}
          >
            <Marker
              position={{ lat: userCoords.latitude, lng: userCoords.longitude }}
              label={{ text: 'You', color: 'white', fontWeight: 'bold' }}
              icon={
                window.google
                  ? {
                      path: window.google.maps.SymbolPath.CIRCLE,
                      scale: 10,
                      fillColor: '#4285F4',
                      fillOpacity: 1,
                      strokeWeight: 2,
                      strokeColor: 'white'
                    }
                  : undefined
              }
            />
            {filteredPlants.map((plant, idx) => (
              <Marker
                key={idx}
                position={{ lat: plant.latitude, lng: plant.longitude }}
                title={plant.name}
              />
            ))}
          </GoogleMap>
        </div>
      )}

      <div style={{ marginTop: '20px' }}>
        {filteredPlants.length > 0 ? (
          filteredPlants.map((plant, index) => (
            <div
              key={index}
              style={{
                backgroundColor: 'white',
                border: '1px solid #ddd',
                padding: '15px',
                marginBottom: '15px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <h4>{plant.name}</h4>
                <p>{plant.address}, {plant.city || ''}, {plant.state || ''} - {plant.pincode || ''}</p>
                {plant.distance !== null && <p>📍 Distance: {(plant.distance / 1000).toFixed(2)} km</p>}
              </div>
              <button
                onClick={() => handleRazorpayPayment(plant.name)}
                style={{
                  padding: '10px 16px',
                  backgroundColor: paymentComplete ? '#52ab98' : '#2b6777',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {paymentComplete ? `Book ${plant.name}` : `Pay to Connect`}
              </button>
            </div>
          ))
        ) : (
          !loading && <p style={{ textAlign: 'center', color: '#777' }}>No bio pellet plants found within 30 km radius.</p>
        )}
      </div>
    </div>
  );
};

export default Locator;