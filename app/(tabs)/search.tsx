import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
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

// Mock medicines data
const MOCK_MEDICINES = [
  {
    id: "1",
    name: "Paracétamol",
    dosage: "500mg",
    form: "Comprimé",
    therapeutic_class: "Analgésique",
    pharmacies_count: 12,
  },
  {
    id: "2",
    name: "Ibuprofène",
    dosage: "400mg",
    form: "Comprimé",
    therapeutic_class: "Anti-inflammatoire",
    pharmacies_count: 8,
  },
  {
    id: "3",
    name: "Amoxicilline",
    dosage: "500mg",
    form: "Gélule",
    therapeutic_class: "Antibiotique",
    pharmacies_count: 5,
  },
  {
    id: "4",
    name: "Vitamine C",
    dosage: "1000mg",
    form: "Comprimé",
    therapeutic_class: "Supplément",
    pharmacies_count: 15,
  },
];

const RECENT_SEARCHES = [
  "Paracétamol",
  "Ibuprofène",
  "Amoxicilline",
  "Vitamine C",
];

const THERAPEUTIC_CLASSES = [
  "Analgésique",
  "Anti-inflammatoire",
  "Antibiotique",
  "Supplément",
  "Antitussif",
  "Antihistaminique",
];

export default function SearchScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = Colors[colorScheme ?? "light"];

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);

  const filteredMedicines = MOCK_MEDICINES.filter((m) => {
    const matchesQuery =
      searchQuery.length === 0 ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass =
      selectedClass === null || m.therapeutic_class === selectedClass;
    return matchesQuery && matchesClass;
  });

  const handleMedicinePress = (medicine: typeof MOCK_MEDICINES[0]) => {
    router.push({
      pathname: "/medicine-detail" as any,
      params: {
        id: medicine.id,
        name: medicine.name,
        dosage: medicine.dosage,
      },
    });
  };

  const handleRecentSearch = (query: string) => {
    setSearchQuery(query);
    setShowResults(true);
  };

  const renderMedicineCard = ({ item }: { item: typeof MOCK_MEDICINES[0] }) => (
    <Pressable
      onPress={() => handleMedicinePress(item)}
      style={({ pressed }) => [
        styles.medicineCard,
        {
          backgroundColor: colors.background,
          borderColor: colors.icon,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={styles.medicineInfo}>
        <ThemedText type="defaultSemiBold" style={styles.medicineName}>
          {item.name}
        </ThemedText>
        <ThemedText type="default" style={styles.medicineDetails}>
          {item.dosage} - {item.form}
        </ThemedText>
        <View style={styles.classTag}>
          <ThemedText type="default" style={[styles.classText, { color: colors.tint }]}>
            {item.therapeutic_class}
          </ThemedText>
        </View>
      </View>
      <View style={styles.pharmaciesCount}>
        <IconSymbol name="bag.fill" size={16} color={colors.tint} />
        <ThemedText type="default" style={styles.countText}>
          {item.pharmacies_count}
        </ThemedText>
      </View>
    </Pressable>
  );

  const renderClassChip = (className: string) => (
    <Pressable
      key={className}
      onPress={() => setSelectedClass(selectedClass === className ? null : className)}
      style={({ pressed }) => [
        styles.classChip,
        {
          backgroundColor:
            selectedClass === className ? colors.tint : colors.background,
          borderColor: colors.tint,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <ThemedText
        type="default"
        style={[
          styles.classChipText,
          {
            color: selectedClass === className ? "#FFFFFF" : colors.tint,
          },
        ]}
      >
        {className}
      </ThemedText>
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
          Rechercher
        </ThemedText>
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
          onChangeText={(text) => {
            setSearchQuery(text);
            setShowResults(text.length > 0);
          }}
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => {
              setSearchQuery("");
              setShowResults(false);
            }}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          >
            <IconSymbol name="xmark" size={20} color={colors.icon} />
          </Pressable>
        )}
      </View>

      {showResults ? (
        <>
          {/* Filter by Class */}
          <View style={styles.filterSection}>
            <ThemedText type="default" style={styles.filterLabel}>
              Classe thérapeutique
            </ThemedText>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={THERAPEUTIC_CLASSES}
              keyExtractor={(item) => item}
              style={styles.classesContainer}
              contentContainerStyle={styles.classesContent}
              renderItem={({ item }) => renderClassChip(item)}
            />
          </View>

          {/* Results */}
          {filteredMedicines.length > 0 ? (
            <FlatList
              data={filteredMedicines}
              keyExtractor={(item) => item.id}
              renderItem={renderMedicineCard}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <IconSymbol name="magnifyingglass" size={48} color={colors.icon} />
              <ThemedText type="subtitle" style={styles.emptyText}>
                Aucun médicament trouvé
              </ThemedText>
              <ThemedText type="default" style={styles.emptySubtext}>
                Essayez une autre recherche
              </ThemedText>
            </View>
          )}
        </>
      ) : (
        <>
          {/* Recent Searches */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Recherches récentes
              </ThemedText>
              <Pressable
                onPress={() => {
                  // Clear recent searches
                }}
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
              >
                <ThemedText type="link" style={styles.clearLink}>
                  Effacer
                </ThemedText>
              </Pressable>
            </View>

            <View style={styles.recentSearches}>
              {RECENT_SEARCHES.map((search) => (
                <Pressable
                  key={search}
                  onPress={() => handleRecentSearch(search)}
                  style={({ pressed }) => [
                    styles.recentSearchItem,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.icon,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <IconSymbol name="gearshape.fill" size={16} color={colors.icon} />
                  <ThemedText type="default" style={styles.recentSearchText}>
                    {search}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Popular Classes */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Classes thérapeutiques populaires
            </ThemedText>

            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={THERAPEUTIC_CLASSES}
              keyExtractor={(item) => item}
              style={styles.classesContainer}
              contentContainerStyle={styles.classesContent}
              renderItem={({ item }) => renderClassChip(item)}
            />
          </View>
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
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
  filterSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  classesContainer: {
    marginBottom: 0,
  },
  classesContent: {
    gap: 8,
  },
  classChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  classChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 16,
  },
  medicineCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  medicineInfo: {
    flex: 1,
  },
  medicineName: {
    fontSize: 15,
    marginBottom: 4,
  },
  medicineDetails: {
    fontSize: 12,
    marginBottom: 6,
  },
  classTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  classText: {
    fontSize: 11,
    fontWeight: "500",
  },
  pharmaciesCount: {
    alignItems: "center",
    gap: 4,
  },
  countText: {
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  emptyText: {
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
  },
  clearLink: {
    fontSize: 13,
  },
  recentSearches: {
    gap: 8,
  },
  recentSearchItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  recentSearchText: {
    fontSize: 14,
  },
});
