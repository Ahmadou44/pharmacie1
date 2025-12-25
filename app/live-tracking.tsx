import { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';



interface DeliveryMission {
  id: string;
  orderId: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  status: 'ACCEPTED' | 'PICKUP' | 'IN_DELIVERY' | 'DELIVERED';
  currentLatitude: number;
  currentLongitude: number;
  destinationLatitude: number;
  destinationLongitude: number;
  eta: number; // in minutes
  distance: number; // in km
}

export default function LiveTrackingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { orderId } = useLocalSearchParams();

  const [mission, setMission] = useState<DeliveryMission | null>(null);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  // Request location permission
  useEffect(() => {
    // Mock location - in production, use expo-location
    setUserLocation({
      latitude: 14.7167,
      longitude: -17.4674,
    });
  }, []);

  // Fetch mission details and subscribe to location updates
  useEffect(() => {
    const fetchMissionDetails = async () => {
      try {
        setLoading(true);
        // Mock data - replace with API call
        const mockMission: DeliveryMission = {
          id: 'mission_001',
          orderId: orderId as string,
          driverId: 'driver_001',
          driverName: 'Mamadou Sow',
          driverPhone: '+221771234567',
          status: 'IN_DELIVERY',
          currentLatitude: 14.7167,
          currentLongitude: -17.4674,
          destinationLatitude: 14.7200,
          destinationLongitude: -17.4700,
          eta: 5,
          distance: 0.5,
        };

        setMission(mockMission);

        // In production, subscribe to WebSocket for real-time updates
      } catch (error) {
        console.error('Fetch mission error:', error);
        Alert.alert('Erreur', 'Impossible de charger les détails de la livraison');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchMissionDetails();
    }
  }, [orderId]);

  const handleCallDriver = () => {
    if (mission?.driverPhone) {
      Alert.alert('Appeler le livreur', `Appeler ${mission.driverName} au ${mission.driverPhone}?`, [
        { text: 'Annuler', onPress: () => {} },
        { text: 'Appeler', onPress: () => {} },
      ]);
    }
  };

  const handleMessageDriver = () => {
    if (mission?.driverId) {
      Alert.alert('Message', `Envoyer un message à ${mission.driverName}?`);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!mission) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Impossible de charger la livraison</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Map placeholder */}
      <View style={styles.mapPlaceholder}>
        <ThemedText style={styles.mapPlaceholderText}>🗺️ Carte (Intégration Google Maps)</ThemedText>
      </View>

      {/* Driver info card */}
      <View style={[styles.driverCard, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.driverHeader}>
          <View style={styles.driverInfo}>
            <ThemedText type="defaultSemiBold" style={styles.driverName}>
              {mission.driverName}
            </ThemedText>
            <ThemedText style={styles.driverStatus}>
              {mission.status === 'IN_DELIVERY' ? '🚗 En cours de livraison' : 'En attente'}
            </ThemedText>
          </View>
          <View style={styles.etaBox}>
            <ThemedText type="title" style={styles.etaTime}>
              {mission.eta}
            </ThemedText>
            <ThemedText style={styles.etaLabel}>min</ThemedText>
          </View>
        </View>

        {/* Distance info */}
        <View style={styles.distanceInfo}>
          <ThemedText style={styles.distanceText}>
            📍 À {mission.distance} km de vous
          </ThemedText>
        </View>

        {/* Action buttons */}
        <View style={styles.actionButtons}>
          <Pressable style={styles.callButton} onPress={handleCallDriver}>
            <ThemedText style={styles.buttonText}>📞 Appeler</ThemedText>
          </Pressable>
          <Pressable style={styles.messageButton} onPress={handleMessageDriver}>
            <ThemedText style={styles.buttonText}>💬 Message</ThemedText>
          </Pressable>
        </View>

        {/* Status timeline */}
        <View style={styles.timeline}>
          <View style={[styles.timelineStep, mission.status !== 'ACCEPTED' && styles.timelineStepActive]}>
            <View style={styles.timelineCircle} />
            <ThemedText style={styles.timelineLabel}>Acceptée</ThemedText>
          </View>
          <View style={[styles.timelineStep, mission.status !== 'PICKUP' && styles.timelineStepActive]}>
            <View style={styles.timelineCircle} />
            <ThemedText style={styles.timelineLabel}>Récupération</ThemedText>
          </View>
          <View style={[styles.timelineStep, mission.status === 'IN_DELIVERY' && styles.timelineStepActive]}>
            <View style={styles.timelineCircle} />
            <ThemedText style={styles.timelineLabel}>En livraison</ThemedText>
          </View>
          <View style={[styles.timelineStep, mission.status === 'DELIVERED' && styles.timelineStepActive]}>
            <View style={styles.timelineCircle} />
            <ThemedText style={styles.timelineLabel}>Livrée</ThemedText>
          </View>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholderText: {
    color: '#999',
    fontSize: 14,
  },
  driverCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    gap: 12,
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    marginBottom: 4,
  },
  driverStatus: {
    fontSize: 14,
    color: '#666',
  },
  etaBox: {
    alignItems: 'center',
    backgroundColor: '#2ECC71',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  etaTime: {
    color: '#fff',
    fontSize: 24,
  },
  etaLabel: {
    color: '#fff',
    fontSize: 12,
  },
  distanceInfo: {
    paddingVertical: 8,
  },
  distanceText: {
    fontSize: 14,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  callButton: {
    flex: 1,
    backgroundColor: '#2ECC71',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  messageButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  timeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  timelineStep: {
    alignItems: 'center',
    flex: 1,
  },
  timelineStepActive: {
    opacity: 1,
  },
  timelineCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ddd',
    marginBottom: 8,
  },
  timelineLabel: {
    fontSize: 11,
    textAlign: 'center',
    color: '#666',
  },
});
