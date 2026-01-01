import { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Pressable, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDeliveryTracking, useDeliveryStatus, useWebSocket } from '@/hooks/use-websocket';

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

  // WebSocket hooks
  const { connected } = useWebSocket();
  const { location, loading: locationLoading } = useDeliveryTracking(mission?.id || null);
  const status = useDeliveryStatus(mission?.id || null);

  // Fetch mission details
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

  // Update mission with real-time location data
  useEffect(() => {
    if (location && mission) {
      setMission((prev) =>
        prev
          ? {
              ...prev,
              currentLatitude: location.latitude,
              currentLongitude: location.longitude,
              eta: location.eta,
              distance: location.distance,
            }
          : null
      );
    }
  }, [location]);

  // Update mission status
  useEffect(() => {
    if (status && mission) {
      setMission((prev) =>
        prev
          ? {
              ...prev,
              status: status.status as any,
            }
          : null
      );
    }
  }, [status]);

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return '#FFA500';
      case 'PICKUP':
        return '#007AFF';
      case 'IN_DELIVERY':
        return '#2ECC71';
      case 'DELIVERED':
        return '#34C759';
      default:
        return '#999';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return 'Acceptée';
      case 'PICKUP':
        return 'Récupération en cours';
      case 'IN_DELIVERY':
        return 'En cours de livraison';
      case 'DELIVERED':
        return 'Livrée';
      default:
        return 'En attente';
    }
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Connection status */}
        <View style={styles.connectionStatus}>
          <View
            style={[
              styles.connectionDot,
              { backgroundColor: connected ? '#2ECC71' : '#FF3B30' },
            ]}
          />
          <ThemedText style={styles.connectionText}>
            {connected ? 'Connecté' : 'Déconnecté'}
          </ThemedText>
        </View>

        {/* Map placeholder */}
        <View style={styles.mapPlaceholder}>
          <ThemedText style={styles.mapPlaceholderText}>
            🗺️ Carte (Intégration Google Maps)
          </ThemedText>
          <ThemedText style={styles.mapCoordinates}>
            Livreur: {mission.currentLatitude.toFixed(4)}, {mission.currentLongitude.toFixed(4)}
          </ThemedText>
          <ThemedText style={styles.mapCoordinates}>
            Destination: {mission.destinationLatitude.toFixed(4)}, {mission.destinationLongitude.toFixed(4)}
          </ThemedText>
        </View>

        {/* Driver info card */}
        <View style={styles.driverCard}>
          <View style={styles.driverHeader}>
            <View style={styles.driverInfo}>
              <ThemedText type="defaultSemiBold" style={styles.driverName}>
                {mission.driverName}
              </ThemedText>
              <ThemedText style={styles.driverStatus}>
                {mission.status === 'IN_DELIVERY' ? '🚗 En cours de livraison' : 'En attente'}
              </ThemedText>
            </View>
            <View style={[styles.etaBox, { backgroundColor: getStatusColor(mission.status) }]}>
              <ThemedText type="title" style={styles.etaTime}>
                {mission.eta}
              </ThemedText>
              <ThemedText style={styles.etaLabel}>min</ThemedText>
            </View>
          </View>

          {/* Distance info */}
          <View style={styles.distanceInfo}>
            <ThemedText style={styles.distanceText}>
              📍 À {mission.distance.toFixed(1)} km de vous
            </ThemedText>
            {locationLoading && <ActivityIndicator size="small" style={{ marginLeft: 8 }} />}
          </View>

          {/* Status badge */}
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(mission.status) },
            ]}
          >
            <ThemedText style={styles.statusBadgeText}>
              {getStatusLabel(mission.status)}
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
            <View
              style={[
                styles.timelineStep,
                (mission.status === 'PICKUP' ||
                  mission.status === 'IN_DELIVERY' ||
                  mission.status === 'DELIVERED') &&
                  styles.timelineStepActive,
              ]}
            >
              <View style={styles.timelineCircle} />
              <ThemedText style={styles.timelineLabel}>Acceptée</ThemedText>
            </View>
            <View
              style={[
                styles.timelineStep,
                (mission.status === 'IN_DELIVERY' || mission.status === 'DELIVERED') &&
                  styles.timelineStepActive,
              ]}
            >
              <View style={styles.timelineCircle} />
              <ThemedText style={styles.timelineLabel}>Récupération</ThemedText>
            </View>
            <View
              style={[
                styles.timelineStep,
                (mission.status === 'IN_DELIVERY' || mission.status === 'DELIVERED') &&
                  styles.timelineStepActive,
              ]}
            >
              <View style={styles.timelineCircle} />
              <ThemedText style={styles.timelineLabel}>En livraison</ThemedText>
            </View>
            <View
              style={[
                styles.timelineStep,
                mission.status === 'DELIVERED' && styles.timelineStepActive,
              ]}
            >
              <View style={styles.timelineCircle} />
              <ThemedText style={styles.timelineLabel}>Livrée</ThemedText>
            </View>
          </View>

          {/* WebSocket status */}
          <View style={styles.wsStatus}>
            <ThemedText style={styles.wsStatusText}>
              {locationLoading ? '⏳ Mise à jour en cours...' : '✓ Données en temps réel'}
            </ThemedText>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectionText: {
    fontSize: 12,
    color: '#666',
  },
  mapPlaceholder: {
    height: 250,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 12,
  },
  mapPlaceholderText: {
    color: '#999',
    fontSize: 14,
    marginBottom: 8,
  },
  mapCoordinates: {
    fontSize: 11,
    color: '#999',
  },
  driverCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  distanceText: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusBadgeText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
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
  wsStatus: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    alignItems: 'center',
  },
  wsStatusText: {
    fontSize: 12,
    color: '#2ECC71',
    fontWeight: '600',
  },
});
