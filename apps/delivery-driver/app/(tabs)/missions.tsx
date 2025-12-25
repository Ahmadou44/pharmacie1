import { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Pressable, RefreshControl, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Mission {
  id: string;
  orderId: string;
  pharmacyName: string;
  pharmacyAddress: string;
  customerName: string;
  customerAddress: string;
  distance: number;
  estimatedTime: number;
  reward: number;
  status: 'PENDING' | 'ACCEPTED' | 'COMPLETED';
  createdAt: string;
}

export default function MissionsScreen() {
  const insets = useSafeAreaInsets();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'PENDING' | 'ACCEPTED' | 'COMPLETED'>('PENDING');

  // Fetch missions
  useEffect(() => {
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    try {
      setLoading(true);
      // Mock data - replace with API call
      const mockMissions: Mission[] = [
        {
          id: 'mission_001',
          orderId: 'order_001',
          pharmacyName: 'Pharmacie du Plateau',
          pharmacyAddress: 'Plateau, Dakar',
          customerName: 'Fatou Sow',
          customerAddress: 'Mermoz, Dakar',
          distance: 2.5,
          estimatedTime: 15,
          reward: 5000,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'mission_002',
          orderId: 'order_002',
          pharmacyName: 'Pharmacie Medina',
          pharmacyAddress: 'Medina, Dakar',
          customerName: 'Moussa Diallo',
          customerAddress: 'Sacré-Cœur, Dakar',
          distance: 1.8,
          estimatedTime: 12,
          reward: 4000,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'mission_003',
          orderId: 'order_003',
          pharmacyName: 'Pharmacie du Plateau',
          pharmacyAddress: 'Plateau, Dakar',
          customerName: 'Aïssatou Ba',
          customerAddress: 'Ngor, Dakar',
          distance: 5.2,
          estimatedTime: 25,
          reward: 7500,
          status: 'ACCEPTED',
          createdAt: new Date().toISOString(),
        },
      ];

      setMissions(mockMissions);
    } catch (error) {
      console.error('Fetch missions error:', error);
      Alert.alert('Erreur', 'Impossible de charger les missions');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchMissions();
    setRefreshing(false);
  };

  const handleAcceptMission = (mission: Mission) => {
    Alert.alert(
      'Accepter la mission',
      `${mission.pharmacyName} → ${mission.customerAddress}\nRécompense: ${mission.reward} FCFA`,
      [
        { text: 'Annuler', onPress: () => {} },
        {
          text: 'Accepter',
          onPress: () => {
            // Update mission status
            setMissions((prev) =>
              prev.map((m) =>
                m.id === mission.id ? { ...m, status: 'ACCEPTED' as const } : m
              )
            );
            Alert.alert('Succès', 'Mission acceptée! Allez chercher le colis à la pharmacie.');
          },
        },
      ]
    );
  };

  const filteredMissions = missions.filter((m) => m.status === filter);

  const renderMissionCard = ({ item }: { item: Mission }) => (
    <Pressable
      style={[
        styles.missionCard,
        item.status === 'ACCEPTED' && styles.missionCardAccepted,
      ]}
      onPress={() => handleAcceptMission(item)}
    >
      {/* Header */}
      <View style={styles.missionHeader}>
        <View style={styles.missionInfo}>
          <ThemedText type="defaultSemiBold" style={styles.pharmacyName}>
            {item.pharmacyName}
          </ThemedText>
          <ThemedText style={styles.pharmacyAddress}>
            📍 {item.pharmacyAddress}
          </ThemedText>
        </View>
        <View style={styles.rewardBadge}>
          <ThemedText style={styles.rewardText}>{item.reward}</ThemedText>
          <ThemedText style={styles.rewardCurrency}>FCFA</ThemedText>
        </View>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Customer info */}
      <View style={styles.customerInfo}>
        <ThemedText style={styles.customerLabel}>Livrer à:</ThemedText>
        <ThemedText type="defaultSemiBold" style={styles.customerName}>
          {item.customerName}
        </ThemedText>
        <ThemedText style={styles.customerAddress}>
          📍 {item.customerAddress}
        </ThemedText>
      </View>

      {/* Distance and time */}
      <View style={styles.missionDetails}>
        <View style={styles.detailItem}>
          <ThemedText style={styles.detailLabel}>Distance</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.detailValue}>
            {item.distance} km
          </ThemedText>
        </View>
        <View style={styles.detailItem}>
          <ThemedText style={styles.detailLabel}>Temps estimé</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.detailValue}>
            {item.estimatedTime} min
          </ThemedText>
        </View>
      </View>

      {/* Action button */}
      {item.status === 'PENDING' && (
        <Pressable style={styles.acceptButton}>
          <ThemedText style={styles.acceptButtonText}>Accepter cette mission</ThemedText>
        </Pressable>
      )}

      {item.status === 'ACCEPTED' && (
        <View style={styles.acceptedBadge}>
          <ThemedText style={styles.acceptedText}>✓ Mission acceptée</ThemedText>
        </View>
      )}
    </Pressable>
  );

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title">Missions</ThemedText>
        <ThemedText style={styles.subtitle}>
          {filteredMissions.length} mission{filteredMissions.length !== 1 ? 's' : ''}
        </ThemedText>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterTabs}>
        {(['PENDING', 'ACCEPTED', 'COMPLETED'] as const).map((status) => (
          <Pressable
            key={status}
            style={[
              styles.filterTab,
              filter === status && styles.filterTabActive,
            ]}
            onPress={() => setFilter(status)}
          >
            <ThemedText
              style={[
                styles.filterTabText,
                filter === status && styles.filterTabTextActive,
              ]}
            >
              {status === 'PENDING' ? 'Disponibles' : status === 'ACCEPTED' ? 'Acceptées' : 'Complétées'}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {/* Missions list */}
      <FlatList
        data={filteredMissions}
        keyExtractor={(item) => item.id}
        renderItem={renderMissionCard}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyStateText}>
              Aucune mission {filter === 'PENDING' ? 'disponible' : 'pour le moment'}
            </ThemedText>
          </View>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    marginBottom: 16,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#2ECC71',
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  filterTabTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingBottom: 20,
  },
  missionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  missionCardAccepted: {
    borderColor: '#2ECC71',
    backgroundColor: '#f0fdf4',
  },
  missionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  missionInfo: {
    flex: 1,
  },
  pharmacyName: {
    fontSize: 16,
    marginBottom: 4,
  },
  pharmacyAddress: {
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
  customerLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 14,
    marginBottom: 4,
  },
  customerAddress: {
    fontSize: 12,
    color: '#666',
  },
  missionDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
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
  detailValue: {
    fontSize: 14,
  },
  acceptButton: {
    backgroundColor: '#2ECC71',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  acceptedBadge: {
    backgroundColor: '#e8f5e9',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptedText: {
    color: '#2ECC71',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    color: '#999',
    fontSize: 14,
  },
});
