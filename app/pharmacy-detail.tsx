import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Mock pharmacy data
const PHARMACY_DATA = {
  id: "1",
  name: "Pharmacie du Plateau",
  address: "Plateau, Dakar",
  phone: "+221 33 869 50 00",
  hours: "08:00 - 22:00",
  rating: 4.8,
  reviews: 124,
  isOpen: true,
  isGuard: false,
  medicines: [
    {
      id: "1",
      name: "Paracétamol",
      dosage: "500mg",
      form: "Comprimé",
      price: 2500,
      inStock: true,
      quantity: 50,
    },
    {
      id: "2",
      name: "Ibuprofène",
      dosage: "400mg",
      form: "Comprimé",
      price: 3000,
      inStock: true,
      quantity: 30,
    },
    {
      id: "3",
      name: "Amoxicilline",
      dosage: "500mg",
      form: "Gélule",
      price: 5000,
      inStock: true,
      quantity: 20,
    },
  ],
  reviews_list: [
    {
      id: "1",
      author: "Marie D.",
      rating: 5,
      comment: "Excellent service, très rapide!",
      date: "2024-12-15",
    },
    {
      id: "2",
      author: "Jean B.",
      rating: 4,
      comment: "Bonne pharmacie, personnel courtois",
      date: "2024-12-10",
    },
  ],
};

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  form: string;
  price: number;
  inStock: boolean;
  quantity: number;
}

export default function PharmacyDetailScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedMedicines, setSelectedMedicines] = useState<Medicine[]>([]);
  const [deliveryMode, setDeliveryMode] = useState<"pickup" | "delivery">(
    "pickup"
  );

  const handleAddToCart = (medicine: Medicine) => {
    setSelectedMedicines([...selectedMedicines, medicine]);
  };

  const handleRemoveFromCart = (medicineId: string) => {
    setSelectedMedicines(
      selectedMedicines.filter((m) => m.id !== medicineId)
    );
  };

  const handleCheckout = () => {
    router.push({
      pathname: "/cart" as any,
      params: {
        pharmacyId: PHARMACY_DATA.id,
        pharmacyName: PHARMACY_DATA.name,
        medicines: JSON.stringify(selectedMedicines),
        deliveryMode,
      },
    });
  };

  const renderMedicineCard = ({ item }: { item: Medicine }) => {
    const isSelected = selectedMedicines.some((m) => m.id === item.id);

    return (
      <View
        style={[
          styles.medicineCard,
          {
            backgroundColor: colors.background,
            borderColor: isSelected ? colors.tint : colors.icon,
            borderWidth: isSelected ? 2 : 1,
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
          <ThemedText type="defaultSemiBold" style={styles.medicinePrice}>
            {item.price} FCFA
          </ThemedText>
        </View>

        {item.inStock ? (
          <Pressable
            onPress={() =>
              isSelected
                ? handleRemoveFromCart(item.id)
                : handleAddToCart(item)
            }
            style={({ pressed }) => [
              styles.addButton,
              {
                backgroundColor: isSelected ? colors.tint : colors.background,
                borderColor: colors.tint,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <IconSymbol
              name={isSelected ? "xmark" : "plus"}
              size={20}
              color={isSelected ? "#FFFFFF" : colors.tint}
            />
          </Pressable>
        ) : (
          <View
            style={[
              styles.outOfStockBadge,
              { backgroundColor: "#E74C3C20" },
            ]}
          >
            <ThemedText
              type="default"
              style={[styles.outOfStockText, { color: "#E74C3C" }]}
            >
              Rupture
            </ThemedText>
          </View>
        )}
      </View>
    );
  };

  const renderReviewCard = ({ item }: { item: any }) => (
    <View
      style={[
        styles.reviewCard,
        {
          backgroundColor: colors.background,
          borderColor: colors.icon,
        },
      ]}
    >
      <View style={styles.reviewHeader}>
        <ThemedText type="defaultSemiBold" style={styles.reviewAuthor}>
          {item.author}
        </ThemedText>
        <View style={styles.reviewRating}>
          {Array.from({ length: 5 }).map((_, i) => (
            <IconSymbol
              key={i}
              name="star.fill"
              size={14}
              color={i < item.rating ? "#FFC107" : "#DDD"}
            />
          ))}
        </View>
      </View>
      <ThemedText type="default" style={styles.reviewComment}>
        {item.comment}
      </ThemedText>
      <ThemedText type="default" style={styles.reviewDate}>
        {item.date}
      </ThemedText>
    </View>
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
          Détails Pharmacie
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Pharmacy Info */}
        <View style={styles.pharmacyInfoSection}>
          <View style={styles.pharmacyHeader}>
            <View>
              <ThemedText type="title" style={styles.pharmacyName}>
                {PHARMACY_DATA.name}
              </ThemedText>
              <View style={styles.ratingRow}>
                <IconSymbol name="star.fill" size={16} color="#FFC107" />
                <ThemedText type="default" style={styles.rating}>
                  {PHARMACY_DATA.rating} ({PHARMACY_DATA.reviews} avis)
                </ThemedText>
              </View>
            </View>
            {PHARMACY_DATA.isOpen ? (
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
                <ThemedText
                  type="default"
                  style={[styles.statusText, { color: "#E74C3C" }]}
                >
                  Fermé
                </ThemedText>
              </View>
            )}
          </View>

          <View style={styles.contactInfo}>
            <View style={styles.contactItem}>
              <IconSymbol name="location.fill" size={18} color={colors.tint} />
              <ThemedText type="default" style={styles.contactText}>
                {PHARMACY_DATA.address}
              </ThemedText>
            </View>
            <View style={styles.contactItem}>
              <IconSymbol name="phone.fill" size={18} color={colors.tint} />
              <Pressable style={styles.phoneButton}>
                <ThemedText type="link" style={styles.contactText}>
                  {PHARMACY_DATA.phone}
                </ThemedText>
              </Pressable>
            </View>
            <View style={styles.contactItem}>
              <IconSymbol name="gearshape.fill" size={18} color={colors.tint} />
              <ThemedText type="default" style={styles.contactText}>
                {PHARMACY_DATA.hours}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Delivery Mode Selection */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Mode de livraison
          </ThemedText>
          <View style={styles.deliveryModes}>
            <Pressable
              onPress={() => setDeliveryMode("pickup")}
              style={({ pressed }) => [
                styles.deliveryOption,
                {
                  backgroundColor:
                    deliveryMode === "pickup" ? colors.tint : colors.background,
                  borderColor: colors.tint,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <IconSymbol
                name="bag.fill"
                size={20}
                color={
                  deliveryMode === "pickup" ? "#FFFFFF" : colors.tint
                }
              />
              <ThemedText
                type="default"
                style={[
                  styles.deliveryText,
                  {
                    color:
                      deliveryMode === "pickup" ? "#FFFFFF" : colors.tint,
                  },
                ]}
              >
                Retrait
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setDeliveryMode("delivery")}
              style={({ pressed }) => [
                styles.deliveryOption,
                {
                  backgroundColor:
                    deliveryMode === "delivery"
                      ? colors.tint
                      : colors.background,
                  borderColor: colors.tint,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <IconSymbol
                name="paperplane.fill"
                size={20}
                color={
                  deliveryMode === "delivery" ? "#FFFFFF" : colors.tint
                }
              />
              <ThemedText
                type="default"
                style={[
                  styles.deliveryText,
                  {
                    color:
                      deliveryMode === "delivery" ? "#FFFFFF" : colors.tint,
                  },
                ]}
              >
                Livraison
              </ThemedText>
            </Pressable>
          </View>
        </View>

        {/* Medicines List */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Médicaments disponibles
          </ThemedText>
          <FlatList
            data={PHARMACY_DATA.medicines}
            keyExtractor={(item) => item.id}
            renderItem={renderMedicineCard}
            scrollEnabled={false}
            contentContainerStyle={styles.medicinesList}
          />
        </View>

        {/* Reviews */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Avis clients
          </ThemedText>
          <FlatList
            data={PHARMACY_DATA.reviews_list}
            keyExtractor={(item) => item.id}
            renderItem={renderReviewCard}
            scrollEnabled={false}
            contentContainerStyle={styles.reviewsList}
          />
        </View>
      </ScrollView>

      {/* Checkout Button */}
      {selectedMedicines.length > 0 && (
        <View
          style={[
            styles.checkoutContainer,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <View style={styles.checkoutInfo}>
            <ThemedText type="default" style={styles.checkoutLabel}>
              {selectedMedicines.length} article(s)
            </ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.checkoutTotal}>
              {selectedMedicines.reduce((sum, m) => sum + m.price, 0)} FCFA
            </ThemedText>
          </View>
          <Pressable
            onPress={handleCheckout}
            style={({ pressed }) => [
              styles.checkoutButton,
              { backgroundColor: colors.tint, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <ThemedText type="defaultSemiBold" style={styles.checkoutButtonText}>
              Continuer
            </ThemedText>
          </Pressable>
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  headerTitle: {
    fontSize: 18,
  },
  pharmacyInfoSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  pharmacyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  pharmacyName: {
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rating: {
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  contactInfo: {
    gap: 12,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  contactText: {
    flex: 1,
    fontSize: 14,
  },
  phoneButton: {
    flex: 1,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  sectionTitle: {
    marginBottom: 12,
  },
  deliveryModes: {
    flexDirection: "row",
    gap: 12,
  },
  deliveryOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    gap: 8,
  },
  deliveryText: {
    fontSize: 14,
    fontWeight: "500",
  },
  medicinesList: {
    gap: 12,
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
    marginBottom: 4,
  },
  medicinePrice: {
    fontSize: 14,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  outOfStockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  outOfStockText: {
    fontSize: 12,
    fontWeight: "500",
  },
  reviewsList: {
    gap: 12,
  },
  reviewCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  reviewAuthor: {
    fontSize: 14,
  },
  reviewRating: {
    flexDirection: "row",
    gap: 2,
  },
  reviewComment: {
    fontSize: 13,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 11,
  },
  checkoutContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  checkoutInfo: {
    flex: 1,
  },
  checkoutLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  checkoutTotal: {
    fontSize: 18,
  },
  checkoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 44,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
});
