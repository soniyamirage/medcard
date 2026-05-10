import { useState } from 'react';
import api from '../utils/domain';

/**
 * Custom hook for location detection and reverse geocoding
 * Provides reusable location detection functionality for both Subscriber and Provider registration
 */
const useLocationDetection = () => {
  const [isDetecting, setIsDetecting] = useState(false);

  /**
   * Detects user's current location and performs reverse geocoding
   * @param {Function} onSuccess - Callback function called with the location data on success
   * @param {Function} onError - Callback function called with error message on failure
   * @returns {Promise} - Promise that resolves when location detection is complete
   */
  const detectLocation = async (onSuccess, onError) => {
    if (!navigator.geolocation) {
      onError({
        title: "Location Not Supported",
        text: "Geolocation is not supported by your browser. Please fill in the address manually.",
      });
      return;
    }

    setIsDetecting(true);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude: rawLat, longitude: rawLng } = position.coords;

          // Round to 8 decimal places to satisfy DecimalField(max_digits=10/11, decimal_places=8)
          const latitude = parseFloat(rawLat.toFixed(8));
          const longitude = parseFloat(rawLng.toFixed(8));

          try {
            console.log('Detected coordinates:', { latitude, longitude });
            
            // Call backend API for reverse geocoding
            // Note: axios baseURL already includes '/api/', so we must NOT repeat it here.
            const response = await api.post('location/reverse-geocode/', {
              latitude,
              longitude
            });

            if (response.data && response.data.success) {
              const locationData = {
                ...response.data.address,
                latitude,
                longitude,
                coordinates: {
                  latitude,
                  longitude
                }
              };
              
              console.log('Reverse geocoding successful:', locationData);
              onSuccess(locationData);
            } else {
              throw new Error(response.data?.message || 'Failed to process location data');
            }
          } catch (error) {
            console.error('Location processing error:', error);
            
            let errorMessage = 'We detected your coordinates but couldn\'t process the location details. Please fill in the address information manually.';
            
            if (error.response?.status === 429) {
              errorMessage = 'Location service is temporarily busy. Please try again in a moment or fill in the address manually.';
            } else if (error.response?.data?.message) {
              errorMessage = error.response.data.message;
            }
            
            onError({
              title: "Location Processing Error",
              text: errorMessage,
              coordinates: {
                latitude,
                longitude,
              },
            });
          } finally {
            setIsDetecting(false);
            resolve();
          }
        },
        (error) => {
          setIsDetecting(false);
          
          let errorMessage = 'Unable to detect your location.';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access was denied. Please enable location permissions and try again, or fill in the address manually.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable. Please fill in the address manually.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Please try again or fill in the address manually.';
              break;
          }
          
          onError({
            title: "Location Detection Failed",
            text: errorMessage,
          });
          
          resolve();
        },
        {
          enableHighAccuracy: true,
          timeout: 15000, // 15 seconds timeout
          maximumAge: 300000 // 5 minutes cache
        }
      );
    });
  };

  return {
    isDetecting,
    detectLocation
  };
};

export default useLocationDetection;