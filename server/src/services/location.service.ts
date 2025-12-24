import axios from 'axios';
import { prisma } from '../index';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

export class LocationService {
  // Calculate distance between two coordinates
  static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  // Get nearby pharmacies
  static async getNearbyPharmacies(
    latitude: number,
    longitude: number,
    radiusKm: number = 5
  ) {
    try {
      // Get all pharmacies from database
      const pharmacies = await prisma.professionalProfile.findMany({
        where: {
          businessType: 'PHARMACY',
        },
        include: {
          user: true,
          subscriptions: {
            where: {
              status: 'ACTIVE',
            },
          },
        },
      });

      // Filter by distance and add distance info
      const nearbyPharmacies = pharmacies
        .map((pharmacy: any) => {
          const distance = this.calculateDistance(
            latitude,
            longitude,
            Number(pharmacy.latitude),
            Number(pharmacy.longitude)
          );

          return {
            ...pharmacy,
            distance,
            isActive: pharmacy.subscriptions.length > 0,
          };
        })
        .filter((pharmacy: any) => pharmacy.distance <= radiusKm)
        .sort((a: any, b: any) => a.distance - b.distance);

      return nearbyPharmacies;
    } catch (error: any) {
      console.error('Get nearby pharmacies error:', error.message);
      throw error;
    }
  }

  // Get directions and ETA
  static async getDirections(
    originLat: number,
    originLng: number,
    destinationLat: number,
    destinationLng: number
  ) {
    if (!GOOGLE_MAPS_API_KEY) {
      throw new Error('Google Maps API key not configured');
    }

    try {
      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/directions/json',
        {
          params: {
            origin: `${originLat},${originLng}`,
            destination: `${destinationLat},${destinationLng}`,
            key: GOOGLE_MAPS_API_KEY,
            mode: 'driving',
          },
        }
      );

      if (response.data.status !== 'OK') {
        throw new Error(`Google Maps API error: ${response.data.status}`);
      }

      const route = response.data.routes[0];
      const leg = route.legs[0];

      return {
        distance: leg.distance.text,
        distanceValue: leg.distance.value, // in meters
        duration: leg.duration.text,
        durationValue: leg.duration.value, // in seconds
        polyline: route.overview_polyline.points,
        steps: leg.steps,
      };
    } catch (error: any) {
      console.error('Get directions error:', error.message);
      throw error;
    }
  }

  // Geocode address to coordinates
  static async geocodeAddress(address: string) {
    if (!GOOGLE_MAPS_API_KEY) {
      throw new Error('Google Maps API key not configured');
    }

    try {
      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/geocode/json',
        {
          params: {
            address,
            key: GOOGLE_MAPS_API_KEY,
          },
        }
      );

      if (response.data.status !== 'OK') {
        throw new Error(`Geocoding error: ${response.data.status}`);
      }

      const result = response.data.results[0];

      return {
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        formattedAddress: result.formatted_address,
      };
    } catch (error: any) {
      console.error('Geocode address error:', error.message);
      throw error;
    }
  }

  // Reverse geocode coordinates to address
  static async reverseGeocodeAddress(latitude: number, longitude: number) {
    if (!GOOGLE_MAPS_API_KEY) {
      throw new Error('Google Maps API key not configured');
    }

    try {
      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/geocode/json',
        {
          params: {
            latlng: `${latitude},${longitude}`,
            key: GOOGLE_MAPS_API_KEY,
          },
        }
      );

      if (response.data.status !== 'OK') {
        throw new Error(`Reverse geocoding error: ${response.data.status}`);
      }

      const result = response.data.results[0];

      return {
        address: result.formatted_address,
        city: this.extractCity(result),
        country: this.extractCountry(result),
      };
    } catch (error: any) {
      console.error('Reverse geocode error:', error.message);
      throw error;
    }
  }

  // Update delivery mission location
  static async updateDeliveryLocation(
    missionId: string,
    latitude: number,
    longitude: number
  ) {
    try {
      const mission = await prisma.deliveryMission.update({
        where: { id: missionId },
        data: {
          currentLatitude: latitude,
          currentLongitude: longitude,
          lastLocationUpdate: new Date(),
        },
      });

      return mission;
    } catch (error: any) {
      console.error('Update delivery location error:', error.message);
      throw error;
    }
  }

  // Helper: Extract city from geocoding result
  private static extractCity(result: any): string {
    const addressComponents = result.address_components;
    const cityComponent = addressComponents.find((component: any) =>
      component.types.includes('locality')
    );
    return cityComponent?.long_name || '';
  }

  // Helper: Extract country from geocoding result
  private static extractCountry(result: any): string {
    const addressComponents = result.address_components;
    const countryComponent = addressComponents.find((component: any) =>
      component.types.includes('country')
    );
    return countryComponent?.long_name || '';
  }
}
