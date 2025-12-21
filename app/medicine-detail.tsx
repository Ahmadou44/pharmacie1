import { useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Mock medicine detail data
const MEDICINE_DETAIL = {
  id: "1",
  name: "Paracétamol",
  dosage: "500mg",
  form: "Comprimé",
  therapeutic_class: "Analgésique",
  description:
    "Le paracétamol est un analgésique et antipyrétique utilisé pour soulager la douleur et réduire la fièvre.",
  uses: [
    "Maux de tête",
    "Fièvre",
    "Douleurs musculaires",
    "Douleurs menstruelles",
  ],
  side_effects: ["Nausées", "Vomissements", "Réactions allergiques"],
  pharmacies: [
    {
      id: "1",
      name: "Pharmacie du Plateau",
      distance: 0.5,
      price: 2500,
      inStock: true,
      rating: 4.8,
    },
    {
      id: "2",
      name: "Pharmacie Medina",
      distance: 1.2,
      price: 2800,
      inStock: true,
      rating: 4.5,
    },
    {
      id: "3",
      name: "Pharmacie Ngor",
      distance: 3.5,
      price: 2700,
      inStock: true,
      rating: 4.6,
    },
  ],
};

export default function MedicineDetailScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors[colorScheme ?? "light"];

  const handlePharmacyPress = (pharmacy: typeof MEDICINE_DETAIL.pharmacies[0]) => {
    router.push({
      pathname: "/pharmacy-detail" as any,
      params: {
        id: pharmacy.id,
        name: pharmacy.name,
      },
    });
  };

  const renderPharmacyCard = ({ item }: { item: typeof MEDICINE_DETAIL.pharmacies[0] }) => (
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
              {item.rating}
            </ThemedText>
          </View>
        </View>
        <View style={styles.priceContainer}>
          <ThemedText type="defaultSemiBold" style={styles.price}>
            {item.price} FCFA
          </ThemedText>
        </View>
      </View>

      <View style={styles.pharmacyDetails}>
        <View style={styles.detailItem}>
          <IconSymbol name="location.fill" size={14} color={colors.icon} />
          <ThemedText type="default" style={styles.detailText}>
            {item.distance} km
          </ThemedText>
        </View>

        {item.inStock ? (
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
        ) : (
          <View style={[styles.stockBadge, { backgroundColor: "#E74C3C20" }]}>
            <ThemedText
              type="default"
              style={[styles.stockText, { color: "#E74C3C" }]}
            >
              Rupture
            </ThemedText>
          </View>
        )}
      </View>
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
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </Pressable>
        <ThemedText type="subtitle" style={styles.headerTitle}>
          Détails du médicament
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Medicine Header */}
        <View style={styles.medicineHeader}>
          <View
            style={[
              styles.medicineIcon,
              { backgroundColor: colors.tint + "20" },
            ]}
          >
            <IconSymbol name="bag.fill" size={32} color={colors.tint} />
          </View>

          <View style={styles.medicineInfo}>
            <ThemedText type="title" style={styles.medicineName}>
              {MEDICINE_DETAIL.name}
            </ThemedText>
            <ThemedText type="default" style={styles.medicineDetails}>
              {MEDICINE_DETAIL.dosage} - {MEDICINE_DETAIL.form}
            </ThemedText>
            <View style={styles.classTag}>
              <ThemedText
                type="default"
                style={[styles.classText, { color: colors.tint }]}
              >
                {MEDICINE_DETAIL.therapeutic_class}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Description
          </ThemedText>
          <ThemedText type="default" style={styles.description}>
            {MEDICINE_DETAIL.description}
          </ThemedText>
        </View>

        {/* Uses */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Utilisations
          </ThemedText>
          {MEDICINE_DETAIL.uses.map((use, index) => (
            <View key={index} style={styles.listItem}>
              <View
                style={[
                  styles.bullet,
                  { backgroundColor: colors.tint },
                ]}
              />
              <ThemedText type="default" style={styles.listItemText}>
                {use}
              </ThemedText>
            </View>
          ))}
        </View>

        {/* Side Effects */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Effets secondaires possibles
          </ThemedText>
          {MEDICINE_DETAIL.side_effects.map((effect, index) => (
            <View key={index} style={styles.listItem}>
              <View
                style={[
                  styles.bullet,
                  { backgroundColor: "#E74C3C" },
                ]}
              />
              <ThemedText type="default" style={styles.listItemText}>
                {effect}
              </ThemedText>
            </View>
          ))}
        </View>

        {/* Available in Pharmacies */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Disponible dans {MEDICINE_DETAIL.pharmacies.length} pharmacies
          </ThemedText>

          <FlatList
            data={MEDICINE_DETAIL.pharmacies}
            keyExtractor={(item) => item.id}
            renderItem={renderPharmacyCard}
            scrollEnabled={false}
            contentContainerStyle={styles.pharmaciesList}
          />
        </View>
      </ScrollView>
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  headerTitle: {
    fontSize: 18,
  },
  medicineHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
    gap: 12,
  },
  medicineIcon: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  medicineInfo: {
    flex: 1,
  },
  medicineName: {
    fontSize: 20,
    marginBottom: 4,
  },
  medicineDetails: {
    fontSize: 13,
    marginBottom: 8,
  },
  classTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  classText: {
    fontSize: 12,
    fontWeight: "500",
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
    gap: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
  listItemText: {
    flex: 1,
    fontSize: 13,
  },
  pharmaciesList: {
    gap: 12,
  },
  pharmacyCard: {
    borderRadius: 12,
    padding: 12,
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
  },
  pharmacyName: {
    fontSize: 14,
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
  priceContainer: {
    alignItems: "flex-end",
  },
  price: {
    fontSize: 15,
  },
  pharmacyDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 12,
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stockText: {
    fontSize: 11,
    fontWeight: "500",
  },
});
