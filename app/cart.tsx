import { useLocalSearchParams, useRouter } from "expo-router";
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

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  form: string;
  price: number;
  inStock: boolean;
  quantity: number;
}

export default function CartScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors[colorScheme ?? "light"];

  const medicines: Medicine[] = params.medicines
    ? JSON.parse(params.medicines as string)
    : [];
  const pharmacyName = params.pharmacyName || "Pharmacie";
  const deliveryMode = (params.deliveryMode as "pickup" | "delivery") || "pickup";

  const [quantities, setQuantities] = useState<Record<string, number>>(
    medicines.reduce((acc, m) => ({ ...acc, [m.id]: 1 }), {})
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const handleQuantityChange = (medicineId: string, delta: number) => {
    const newQuantity = Math.max(1, (quantities[medicineId] || 1) + delta);
    setQuantities({ ...quantities, [medicineId]: newQuantity });
  };

  const handleRemove = (medicineId: string) => {
    const newMedicines = medicines.filter((m) => m.id !== medicineId);
    if (newMedicines.length === 0) {
      router.back();
    }
  };

  const totalPrice = medicines.reduce(
    (sum, m) => sum + m.price * (quantities[m.id] || 1),
    0
  );

  const deliveryFee = deliveryMode === "delivery" ? 2000 : 0;
  const finalTotal = totalPrice + deliveryFee;

  const renderMedicineItem = ({ item }: { item: Medicine }) => (
    <View
      style={[
        styles.cartItem,
        {
          backgroundColor: colors.background,
          borderColor: colors.icon,
        },
      ]}
    >
      <View style={styles.itemInfo}>
        <ThemedText type="defaultSemiBold" style={styles.itemName}>
          {item.name}
        </ThemedText>
        <ThemedText type="default" style={styles.itemDetails}>
          {item.dosage} - {item.form}
        </ThemedText>
        <ThemedText type="defaultSemiBold" style={styles.itemPrice}>
          {item.price} FCFA
        </ThemedText>
      </View>

      <View style={styles.quantityControl}>
        <Pressable
          onPress={() => handleQuantityChange(item.id, -1)}
          style={({ pressed }) => [
            styles.quantityButton,
            {
              backgroundColor: colors.background,
              borderColor: colors.tint,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <ThemedText type="defaultSemiBold" style={{ color: colors.tint }}>
            −
          </ThemedText>
        </Pressable>

        <ThemedText type="defaultSemiBold" style={styles.quantityText}>
          {quantities[item.id] || 1}
        </ThemedText>

        <Pressable
          onPress={() => handleQuantityChange(item.id, 1)}
          style={({ pressed }) => [
            styles.quantityButton,
            {
              backgroundColor: colors.tint,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <ThemedText type="defaultSemiBold" style={{ color: "#FFFFFF" }}>
            +
          </ThemedText>
        </Pressable>
      </View>

      <Pressable
        onPress={() => handleRemove(item.id)}
        style={({ pressed }) => [
          styles.removeButton,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <IconSymbol name="trash.fill" size={18} color="#E74C3C" />
      </Pressable>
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
          Panier
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      {/* Pharmacy Info */}
      <View
        style={[
          styles.pharmacyInfo,
          {
            backgroundColor: colors.tint + "10",
            borderColor: colors.tint,
          },
        ]}
      >
        <IconSymbol name="bag.fill" size={20} color={colors.tint} />
        <View style={styles.pharmacyDetails}>
          <ThemedText type="default" style={styles.pharmacyLabel}>
            Pharmacie
          </ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.pharmacyName}>
            {pharmacyName}
          </ThemedText>
        </View>
      </View>

      {/* Cart Items */}
      <FlatList
        data={medicines}
        keyExtractor={(item) => item.id}
        renderItem={renderMedicineItem}
        contentContainerStyle={styles.itemsList}
        scrollEnabled={false}
      />

      {/* Delivery Mode Info */}
      <View
        style={[
          styles.deliveryInfo,
          {
            backgroundColor: colors.background,
            borderColor: colors.icon,
          },
        ]}
      >
        <View style={styles.deliveryModeRow}>
          <View style={styles.deliveryModeLabel}>
            <IconSymbol
              name={deliveryMode === "pickup" ? "bag.fill" : "paperplane.fill"}
              size={18}
              color={colors.tint}
            />
            <ThemedText type="default" style={styles.deliveryModeText}>
              {deliveryMode === "pickup" ? "Retrait en officine" : "Livraison à domicile"}
            </ThemedText>
          </View>
          <ThemedText type="defaultSemiBold" style={styles.deliveryFeeText}>
            {deliveryFee > 0 ? `+${deliveryFee} FCFA` : "Gratuit"}
          </ThemedText>
        </View>

        {deliveryMode === "delivery" && (
          <TextInput
            style={[
              styles.addressInput,
              {
                color: colors.text,
                borderColor: colors.icon,
              },
            ]}
            placeholder="Adresse de livraison"
            placeholderTextColor={colors.icon}
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
          />
        )}
      </View>

      {/* Notes */}
      <View style={styles.notesSection}>
        <ThemedText type="default" style={styles.notesLabel}>
          Notes (optionnel)
        </ThemedText>
        <TextInput
          style={[
            styles.notesInput,
            {
              color: colors.text,
              borderColor: colors.icon,
            },
          ]}
          placeholder="Ajouter une note..."
          placeholderTextColor={colors.icon}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Order Summary */}
      <View style={styles.summarySection}>
        <View style={styles.summaryRow}>
          <ThemedText type="default" style={styles.summaryLabel}>
            Sous-total
          </ThemedText>
          <ThemedText type="default" style={styles.summaryValue}>
            {totalPrice} FCFA
          </ThemedText>
        </View>

        {deliveryFee > 0 && (
          <View style={styles.summaryRow}>
            <ThemedText type="default" style={styles.summaryLabel}>
              Frais de livraison
            </ThemedText>
            <ThemedText type="default" style={styles.summaryValue}>
              {deliveryFee} FCFA
            </ThemedText>
          </View>
        )}

        <View
          style={[
            styles.summaryRow,
            {
              borderTopWidth: 1,
              borderTopColor: colors.icon,
              paddingTop: 12,
              marginTop: 12,
            },
          ]}
        >
          <ThemedText type="defaultSemiBold" style={styles.totalLabel}>
            Total
          </ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.totalValue}>
            {finalTotal} FCFA
          </ThemedText>
        </View>
      </View>

      {/* Checkout Button */}
      <View
        style={[
          styles.checkoutContainer,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          onPress={() =>
          router.push({
            pathname: "/payment" as any,
            params: {
              total: finalTotal,
              pharmacyName,
              deliveryMode,
            },
          })
          }
          style={({ pressed }) => [
            styles.checkoutButton,
            { backgroundColor: colors.tint, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <ThemedText type="defaultSemiBold" style={styles.checkoutButtonText}>
            Procéder au paiement
          </ThemedText>
        </Pressable>
      </View>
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
  pharmacyInfo: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  pharmacyDetails: {
    flex: 1,
  },
  pharmacyLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  pharmacyName: {
    fontSize: 14,
  },
  itemsList: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 12,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  quantityText: {
    fontSize: 14,
    minWidth: 24,
    textAlign: "center",
  },
  removeButton: {
    padding: 8,
  },
  deliveryInfo: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  deliveryModeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  deliveryModeLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  deliveryModeText: {
    fontSize: 14,
  },
  deliveryFeeText: {
    fontSize: 14,
  },
  addressInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 44,
  },
  notesSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  notesLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: "top",
  },
  summarySection: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
  },
  totalLabel: {
    fontSize: 16,
  },
  totalValue: {
    fontSize: 16,
  },
  checkoutContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  checkoutButton: {
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 50,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
});
