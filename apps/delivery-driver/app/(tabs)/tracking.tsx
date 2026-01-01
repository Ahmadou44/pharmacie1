import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CurrentMission {
  id: string;
  orderId: string;
  pharmacyName: string;
  pharmacyAddress: string;
  customerName: string;
  customerAddress: string;
  status: 'PICKUP' | 'IN_DELIVERY' | 'DELIVERED';
  distance: number;
  estimatedTime: number;
  reward: number;
  currentLatitude: number;
  currentLongitude: number;
  destinationLatitude: number;
  destinationLongitude: number;
}

export default function TrackingScreen() {
  const insets = useSafeAreaInsets();
  const [mission, setMission] = useState<CurrentMission | null>(null);
  const [loading, setLoading] = useState(true);
  const [tracking, setTracking] = useState(false);
  const [locationUpdates, setLocationUpdates] = useState(0);

  // Fetch current mission
  useEffect(() => {
    const fetchCurrentMission = async () => {
      try {
        setLoading(true);
        // Mock data - replace with API call
        const mockMission: CurrentMission = {
          id: 'mission_001',
          orderId: 'order_001',
          pharmacyName: 'Pharmacie du Plateau',
          pharmacyAddress: 'Plateau, Dakar',
          customerName: 'Fatou Sow',
          customerAddress: 'Mermoz, Dakar',
          status: 'IN_DELIVERY',
          distance: 2.5,
          estimatedTime: 15,
          reward: 5000,
          currentLatitude: 14.7167,
          currentLongitude: -17.4674,
          destinationLatitude: 14.7200,
          destinationLongitude: -17.4700,
        };

        setMission(mockMission);
      } catch (error) {
        console.error('Fetch mission error:', error);
        Alert.alert('Erreur', 'Impossible de charger la mission');
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentMission();
  }, []);

  // Simulate GPS tracking
  useEffect(() => {
    if (!tracking || !mission) return;

    const interval = setInterval(() => {
      // Simulate location update
      setMission((prev) => {
        if (!prev) return null;

        // Move towards destination
        const latDiff = prev.destinationLatitude - prev.currentLatitude;
        const lonDiff = prev.destinationLongitude - prev.currentLongitude;

        return {
          ...prev,
          currentLatitude: prev.currentLatitude + latDiff * 0.1,
          currentLongitude: prev.currentLongitude + lonDiff * 0.1,
        };
      });

      setLocationUpdates((prev) => prev + 1);
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [tracking, mission]);

  const handleStartTracking = () => {
    setTracking(true);
    Alert.alert('Suivi GPS activé', 'Votre position est maintenant partagée avec le client');
  };

  const handleStopTracking = () => {
    setTracking(false);
    Alert.alert('Suivi GPS désactivé', 'Votre position ne sera plus partagée');
  };

  const handleUpdateStatus = (newStatus: 'PICKUP' | 'IN_DELIVERY' | 'DELIVERED') => {
    if (!mission) return;

    const statusLabels: Record<string, string> = {
      PICKUP: 'Récupération en cours',
      IN_DELIVERY: 'En cours de livraison',
      DELIVERED: 'Livrée',
    };

    Alert.alert(
      'Mettre à jour le statut',
      `Marquer comme "${statusLabels[newStatus]}"?`,
      [
        { text: 'Annuler', onPress: () => {} },
        {
          text: 'Confirmer',
          onPress: () => {
            setMission((prev) =>
              prev
                ? {
                    ...prev,
                    status: newStatus,
                  }
                : null
            );

            if (newStatus === 'DELIVERED') {
              Alert.alert(
                'Livraison complétée',
                `Vous avez gagné ${mission.reward} FCFA!`
              );
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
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

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!mission) {
    return (
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <ThemedText>Aucune mission en cours</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Map placeholder */}
      <View style={styles.mapPlaceholder}>
        <ThemedText style={styles.mapPlaceholderText}>🗺️ Carte GPS</ThemedText>
        <ThemedText style={styles.mapCoordinates}>
          Position: {mission.currentLatitude.toFixed(4)}, {mission.currentLongitude.toFixed(4)}
        </ThemedText>
        <ThemedText style={styles.mapCoordinates}>
          Destination: {mission.destinationLatitude.toFixed(4)}, {mission.destinationLongitude.toFixed(4)}
        </ThemedText>
        {tracking && (
          <View style={styles.trackingIndicator}>
            <View style={styles.trackingDot} />
            <ThemedText style={styles.trackingText}>Suivi en direct</ThemedText>
          </View>
        )}
      </View>

      {/* Mission info */}
      <View style={styles.missionInfo}>
        <View style={styles.missionHeader}>
          <View>
            <ThemedText type="defaultSemiBold" style={styles.pharmacyName}>
              {mission.pharmacyName}
            </ThemedText>
            <ThemedText style={styles.address}>{mission.pharmacyAddress}</ThemedText>
          </View>
          <View style={styles.rewardBadge}>
            <ThemedText style={styles.rewardText}>{mission.reward}</ThemedText>
            <ThemedText style={styles.rewardCurrency}>FCFA</ThemedText>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.customerInfo}>
          <ThemedText style={styles.label}>Livrer à:</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.customerName}>
            {mission.customerName}
          </ThemedText>
          <ThemedText style={styles.address}>{mission.customerAddress}</ThemedText>
        </View>

        <View style={styles.missionDetails}>
          <View style={styles.detailItem}>
            <ThemedText style={styles.detailLabel}>Distance</ThemedText>
            <ThemedText type="defaultSemiBold">
              {mission.distance.toFixed(1)} km
            </ThemedText>
          </View>
          <View style={styles.detailItem}>
            <ThemedText style={styles.detailLabel}>Temps estimé</ThemedText>
            <ThemedText type="defaultSemiBold">
              {mission.estimatedTime} min
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Status and tracking controls */}
      <View style={styles.controls}>
        {/* Current status */}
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

        {/* Tracking button */}
        <Pressable
          style={[
            styles.trackingButton,
            tracking && styles.trackingButtonActive,
          ]}
          onPress={tracking ? handleStopTracking : handleStartTracking}
        >
          <ThemedText style={styles.trackingButtonText}>
            {tracking ? '⏹️ Arrêter le suivi' : '▶️ Démarrer le suivi GPS'}
          </ThemedText>
        </Pressable>

        {/* Status update buttons */}
        <View style={styles.statusButtons}>
          <Pressable
            style={[
              styles.statusButton,
              mission.status === 'PICKUP' && styles.statusButtonActive,
            ]}
            onPress={() => handleUpdateStatus('PICKUP')}
          >
            <ThemedText style={styles.statusButtonText}>Récupération</ThemedText>
          </Pressable>

          <Pressable
            style={[
              styles.statusButton,
              mission.status === 'IN_DELIVERY' && styles.statusButtonActive,
            ]}
            onPress={() => handleUpdateStatus('IN_DELIVERY')}
          >
            <ThemedText style={styles.statusButtonText}>En livraison</ThemedText>
          </Pressable>

          <Pressable
            style={[
              styles.statusButton,
              mission.status === 'DELIVERED' && styles.statusButtonActive,
            ]}
            onPress={() => handleUpdateStatus('DELIVERED')}
          >
            <ThemedText style={styles.statusButtonText}>Livrée</ThemedText>
          </Pressable>
        </View>

        {/* Location updates counter */}
        {tracking && (
          <ThemedText style={styles.updateCounter}>
            ✓ {locationUpdates} mises à jour envoyées
          </ThemedText>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  mapPlaceholder: {
    height: 250,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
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
  trackingIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2ECC71',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  trackingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginRight: 6,
  },
  trackingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  missionInfo: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  missionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  pharmacyName: {
    fontSize: 16,
    marginBottom: 4,
  },
  address: {
    fontSize: 12,
    color: '#666',
  },
  rewardBadge: {
    backgroundColor: '#2ECC71',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  rewardText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  rewardCurrency: {
    color: '#fff',
    fontSize: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginBottom: 12,
  },
  customerInfo: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 14,
    marginBottom: 4,
  },
  missionDetails: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
  },
  controls: {
    gap: 12,
    paddingBottom: 20,
  },
  statusBadge: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusBadgeText: {
    color: '#fff',
    fontWeight: '600',
  },
  trackingButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  trackingButtonActive: {
    backgroundColor: '#FF3B30',
  },
  trackingButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  statusButtonActive: {
    borderColor: '#2ECC71',
    backgroundColor: '#f0fdf4',
  },
  statusButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  updateCounter: {
    textAlign: 'center',
    fontSize: 12,
    color: '#2ECC71',
    fontWeight: '600',
  },
});
