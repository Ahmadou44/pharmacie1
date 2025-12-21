import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Mock data for pharmacies
const MOCK_PHARMACIES = [
  {
    id: "1",
    name: "Pharmacie du Plateau",
    address: "Plateau, Dakar",
    distance: 0.5,
    rating: 4.8,
    reviews: 124,
    isOpen: true,
    medicineInStock: true,
    price: 2500,
  },
  {
    id: "2",
    name: "Pharmacie Medina",
    address: "Medina, Dakar",
    distance: 1.2,
    rating: 4.5,
    reviews: 89,
    isOpen: true,
    medicineInStock: true,
    price: 2800,
  },
  {
    id: "3",
    name: "Pharmacie Mermoz",
    address: "Mermoz, Dakar",
    distance: 2.1,
    rating: 4.3,
    reviews: 56,
    isOpen: false,
    medicineInStock: false,
    price: 2600,
  },
  {
    id: "4",
    name: "Pharmacie Ngor",
    address: "Ngor, Dakar",
    distance: 3.5,
    rating: 4.6,
    reviews: 102,
    isOpen: true,
    medicineInStock: true,
    price: 2700,
  },
];

const FILTERS = ["Distance", "Prix", "Garde"];

interface Pharmacy {
  id: string;
  name: string;
  address: string;
  distance: number;
  rating: number;
  reviews: number;
  isOpen: boolean;
  medicineInStock: boolean;
  price: number;
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(MOCK_PHARMACIES);
  const [loading, setLoading] = useState(false);

  const colors = Colors[colorScheme ?? "light"];

  // Simulate search
  useEffect(() => {
    if (searchQuery.length > 0) {
      setLoading(true);
      const timer = setTimeout(() => {
        // Filter pharmacies based on search query
        const filtered = MOCK_PHARMACIES.filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.address.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setPharmacies(filtered);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setPharmacies(MOCK_PHARMACIES);
    }
  }, [searchQuery]);

  const handlePharmacyPress = (pharmacy: Pharmacy) => {
    router.push({
      pathname: "/pharmacy-detail",
      params: { id: pharmacy.id, name: pharmacy.name },
    });
  };

  const renderPharmacyCard = ({ item }: { item: Pharmacy }) => (
    <Pressable
      onPress={() => handlePharmacyPress(item)}
      style={({ pressed }) => [
        styles.pharmacyCard,
        {
          backgroundColor: colors.background,
          borderColor: colors.icon,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={styles.pharmacyHeader}>
        <View style={styles.pharmacyInfo}>
          <ThemedText type="defaultSemiBold" style={styles.pharmacyName}>
            {item.name}
          </ThemedText>
          <View style={styles.ratingRow}>
            <IconSymbol name="star.fill" size={14} color="#FFC107" />
            <ThemedText type="default" style={styles.rating}>
              {item.rating} ({item.reviews})
            </ThemedText>
          </View>
        </View>
        {item.isOpen ? (
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: colors.tint + "20" },
            ]}
          >
            <ThemedText
              type="default"
              style={[styles.statusText, { color: colors.tint }]}
            >
              Ouvert
            </ThemedText>
          </View>
        ) : (
          <View style={[styles.statusBadge, { backgroundColor: "#E74C3C20" }]}>
            <ThemedText type="default" style={[styles.statusText, { color: "#E74C3C" }]}>
              Fermé
            </ThemedText>
          </View>
        )}
      </View>

      <View style={styles.pharmacyDetails}>
        <View style={styles.detailItem}>
          <IconSymbol name="location.fill" size={16} color={colors.icon} />
          <ThemedText type="default" style={styles.detailText}>
            {item.distance} km
          </ThemedText>
        </View>
        <View style={styles.detailItem}>
          <IconSymbol name="phone.fill" size={16} color={colors.icon} />
          <ThemedText type="default" style={styles.detailText}>
            {item.address}
          </ThemedText>
        </View>
      </View>

      {item.medicineInStock ? (
        <View style={styles.priceRow}>
          <ThemedText type="defaultSemiBold" style={styles.priceText}>
            {item.price} FCFA
          </ThemedText>
          <View
            style={[
              styles.stockBadge,
              { backgroundColor: colors.tint + "20" },
            ]}
          >
            <ThemedText
              type="default"
              style={[styles.stockText, { color: colors.tint }]}
            >
              En stock
            </ThemedText>
          </View>
        </View>
      ) : (
        <View style={styles.priceRow}>
          <ThemedText type="default" style={styles.outOfStockText}>
            Non disponible
          </ThemedText>
        </View>
      )}
    </Pressable>
  );

  return (
    <ThemedView
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 16),
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>
          Fadj Ma
        </ThemedText>
        <Pressable
          style={({ pressed }) => [
            styles.notificationButton,
            { opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <IconSymbol name="bell.fill" size={24} color={colors.tint} />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <IconSymbol name="magnifyingglass" size={20} color={colors.icon} />
        <TextInput
          style={[
            styles.searchInput,
            {
              color: colors.text,
              borderColor: colors.icon,
            },
          ]}
          placeholder="Rechercher un médicament..."
          placeholderTextColor={colors.icon}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => setSearchQuery("")}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          >
            <IconSymbol name="xmark" size={20} color={colors.icon} />
          </Pressable>
        )}
      </View>

      {/* Filter Chips */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={FILTERS}
        keyExtractor={(item) => item}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              setSelectedFilter(selectedFilter === item ? null : item)
            }
            style={({ pressed }) => [
              styles.filterChip,
              {
                backgroundColor:
                  selectedFilter === item ? colors.tint : colors.background,
                borderColor: colors.tint,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <ThemedText
              type="default"
              style={[
                styles.filterText,
                {
                  color:
                    selectedFilter === item ? "#FFFFFF" : colors.tint,
                },
              ]}
            >
              {item}
            </ThemedText>
          </Pressable>
        )}
      />

      {/* Pharmacies List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : pharmacies.length > 0 ? (
        <FlatList
          data={pharmacies}
          keyExtractor={(item) => item.id}
          renderItem={renderPharmacyCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <ThemedText type="subtitle" style={styles.emptyText}>
            Aucune pharmacie trouvée
          </ThemedText>
          <ThemedText type="default" style={styles.emptySubtext}>
            Essayez une autre recherche
          </ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
  },
  notificationButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    padding: 0,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 16,
  },
  pharmacyCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  pharmacyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  pharmacyInfo: {
    flex: 1,
    marginRight: 8,
  },
  pharmacyName: {
    fontSize: 16,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rating: {
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  pharmacyDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    flex: 1,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  priceText: {
    fontSize: 16,
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stockText: {
    fontSize: 12,
    fontWeight: "500",
  },
  outOfStockText: {
    fontSize: 14,
    color: "#E74C3C",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  emptyText: {
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: "center",
  },
});
