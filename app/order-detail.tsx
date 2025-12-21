import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Mock order detail data
const ORDER_DETAIL = {
  id: "ORD-001",
  pharmacyName: "Pharmacie du Plateau",
  pharmacyPhone: "+221 33 869 50 00",
  pharmacyAddress: "Plateau, Dakar",
  date: "2024-12-21 14:30",
  status: "in_delivery",
  items: [
    {
      id: "1",
      name: "Paracétamol",
      dosage: "500mg",
      quantity: 2,
      price: 2500,
    },
    {
      id: "2",
      name: "Ibuprofène",
      dosage: "400mg",
      quantity: 1,
      price: 3000,
    },
  ],
  subtotal: 8000,
  deliveryFee: 2000,
  total: 10000,
  deliveryMode: "delivery",
  deliveryAddress: "Sacré-Cœur, Dakar",
  estimatedDelivery: "2024-12-21 18:00",
  timeline: [
    {
      status: "confirmed",
      label: "Commande confirmée",
      time: "14:35",
      completed: true,
    },
    {
      status: "preparing",
      label: "Préparation en cours",
      time: "15:00",
      completed: true,
    },
    {
      status: "in_delivery",
      label: "En livraison",
      time: "16:45",
      completed: true,
    },
    {
      status: "delivered",
      label: "Livrée",
      time: "18:00",
      completed: false,
    },
  ],
};

export default function OrderDetailScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors[colorScheme ?? "light"];

  const handleCallPharmacy = () => {
    // In a real app, this would initiate a phone call
    alert(`Appel à ${ORDER_DETAIL.pharmacyPhone}`);
  };

  const handleCancelOrder = () => {
    alert("Êtes-vous sûr de vouloir annuler cette commande?");
  };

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
          Détail de la commande
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View>
            <ThemedText type="default" style={styles.orderLabel}>
              Numéro de commande
            </ThemedText>
            <ThemedText type="title" style={[styles.orderId, { color: colors.tint }]}>
              {ORDER_DETAIL.id}
            </ThemedText>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: colors.tint + "20" },
            ]}
          >
            <IconSymbol
              name="paperplane.fill"
              size={20}
              color={colors.tint}
            />
            <ThemedText
              type="defaultSemiBold"
              style={[styles.statusText, { color: colors.tint }]}
            >
              En livraison
            </ThemedText>
          </View>
        </View>

        {/* Pharmacy Info Card */}
        <View
          style={[
            styles.pharmacyCard,
            {
              backgroundColor: colors.background,
              borderColor: colors.icon,
            },
          ]}
        >
          <View style={styles.pharmacyHeader}>
            <ThemedText type="defaultSemiBold" style={styles.pharmacyName}>
              {ORDER_DETAIL.pharmacyName}
            </ThemedText>
          </View>

          <View style={styles.pharmacyDetails}>
            <View style={styles.detailRow}>
              <IconSymbol name="location.fill" size={16} color={colors.tint} />
              <ThemedText type="default" style={styles.detailText}>
                {ORDER_DETAIL.pharmacyAddress}
              </ThemedText>
            </View>
            <View style={styles.detailRow}>
              <IconSymbol name="phone.fill" size={16} color={colors.tint} />
              <Pressable
                onPress={handleCallPharmacy}
                style={styles.phoneLink}
              >
                <ThemedText type="link" style={styles.detailText}>
                  {ORDER_DETAIL.pharmacyPhone}
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.timelineSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Suivi de la livraison
          </ThemedText>

          <View style={styles.timeline}>
            {ORDER_DETAIL.timeline.map((item, index) => (
              <View key={item.status}>
                <View style={styles.timelineItem}>
                  <View
                    style={[
                      styles.timelineIcon,
                      {
                        backgroundColor: item.completed
                          ? colors.tint
                          : colors.icon,
                      },
                    ]}
                  >
                    {item.completed ? (
                      <IconSymbol name="star.fill" size={16} color="#FFFFFF" />
                    ) : (
                      <View
                        style={[
                          styles.timelineDot,
                          { backgroundColor: colors.background },
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.timelineContent}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={styles.timelineLabel}
                    >
                      {item.label}
                    </ThemedText>
                    <ThemedText type="default" style={styles.timelineTime}>
                      {item.time}
                    </ThemedText>
                  </View>
                </View>

                {index < ORDER_DETAIL.timeline.length - 1 && (
                  <View
                    style={[
                      styles.timelineLine,
                      {
                        backgroundColor: item.completed
                          ? colors.tint
                          : colors.icon,
                      },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Items */}
        <View style={styles.itemsSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Articles commandés
          </ThemedText>

          {ORDER_DETAIL.items.map((item) => (
            <View
              key={item.id}
              style={[
                styles.itemRow,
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
                <ThemedText type="default" style={styles.itemDosage}>
                  {item.dosage}
                </ThemedText>
              </View>
              <View style={styles.itemPrice}>
                <ThemedText type="default" style={styles.quantity}>
                  x{item.quantity}
                </ThemedText>
                <ThemedText type="defaultSemiBold" style={styles.price}>
                  {item.price * item.quantity} FCFA
                </ThemedText>
              </View>
            </View>
          ))}
        </View>

        {/* Delivery Info */}
        <View style={styles.deliverySection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Adresse de livraison
          </ThemedText>
          <View
            style={[
              styles.deliveryCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.icon,
              },
            ]}
          >
            <View style={styles.deliveryRow}>
              <IconSymbol name="location.fill" size={20} color={colors.tint} />
              <View style={styles.deliveryInfo}>
                <ThemedText type="default" style={styles.deliveryLabel}>
                  Adresse
                </ThemedText>
                <ThemedText type="defaultSemiBold" style={styles.deliveryAddress}>
                  {ORDER_DETAIL.deliveryAddress}
                </ThemedText>
              </View>
            </View>

            <View
              style={[
                styles.deliveryRow,
                {
                  borderTopWidth: 1,
                  borderTopColor: colors.icon,
                  paddingTop: 12,
                  marginTop: 12,
                },
              ]}
            >
              <IconSymbol name="gearshape.fill" size={20} color={colors.tint} />
              <View style={styles.deliveryInfo}>
                <ThemedText type="default" style={styles.deliveryLabel}>
                  Livraison estimée
                </ThemedText>
                <ThemedText type="defaultSemiBold" style={styles.deliveryTime}>
                  {ORDER_DETAIL.estimatedDelivery}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Price Summary */}
        <View style={styles.summarySection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Résumé du paiement
          </ThemedText>
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.icon,
              },
            ]}
          >
            <View style={styles.summaryRow}>
              <ThemedText type="default" style={styles.summaryLabel}>
                Sous-total
              </ThemedText>
              <ThemedText type="default" style={styles.summaryValue}>
                {ORDER_DETAIL.subtotal} FCFA
              </ThemedText>
            </View>

            <View style={styles.summaryRow}>
              <ThemedText type="default" style={styles.summaryLabel}>
                Frais de livraison
              </ThemedText>
              <ThemedText type="default" style={styles.summaryValue}>
                {ORDER_DETAIL.deliveryFee} FCFA
              </ThemedText>
            </View>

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
                Total payé
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={[styles.totalValue, { color: colors.tint }]}
              >
                {ORDER_DETAIL.total} FCFA
              </ThemedText>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View
        style={[
          styles.actionsContainer,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          onPress={handleCallPharmacy}
          style={({ pressed }) => [
            styles.callButton,
            {
              backgroundColor: colors.tint,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <IconSymbol name="phone.fill" size={20} color="#FFFFFF" />
          <ThemedText type="defaultSemiBold" style={styles.callButtonText}>
            Appeler la pharmacie
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={handleCancelOrder}
          style={({ pressed }) => [
            styles.cancelButton,
            {
              borderColor: "#E74C3C",
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <ThemedText type="defaultSemiBold" style={styles.cancelButtonText}>
            Annuler la commande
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
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  orderLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  orderId: {
    fontSize: 24,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  statusText: {
    fontSize: 13,
  },
  pharmacyCard: {
    margin: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  pharmacyHeader: {
    marginBottom: 12,
  },
  pharmacyName: {
    fontSize: 15,
  },
  pharmacyDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    flex: 1,
    fontSize: 13,
  },
  phoneLink: {
    flex: 1,
  },
  timelineSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: "row",
    gap: 12,
  },
  timelineIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timelineContent: {
    flex: 1,
    paddingVertical: 8,
  },
  timelineLabel: {
    fontSize: 14,
    marginBottom: 2,
  },
  timelineTime: {
    fontSize: 12,
  },
  timelineLine: {
    width: 2,
    height: 24,
    marginLeft: 17,
  },
  itemsSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    marginBottom: 2,
  },
  itemDosage: {
    fontSize: 12,
  },
  itemPrice: {
    alignItems: "flex-end",
  },
  quantity: {
    fontSize: 12,
    marginBottom: 2,
  },
  price: {
    fontSize: 14,
  },
  deliverySection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  deliveryCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  deliveryRow: {
    flexDirection: "row",
    gap: 12,
  },
  deliveryInfo: {
    flex: 1,
  },
  deliveryLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  deliveryAddress: {
    fontSize: 14,
  },
  deliveryTime: {
    fontSize: 14,
  },
  summarySection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  summaryCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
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
    fontSize: 15,
  },
  totalValue: {
    fontSize: 15,
  },
  actionsContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    minHeight: 50,
  },
  callButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  cancelButton: {
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    minHeight: 50,
  },
  cancelButtonText: {
    color: "#E74C3C",
    fontSize: 16,
  },
});
