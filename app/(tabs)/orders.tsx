import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Mock orders data
const MOCK_ORDERS: Order[] = [
  {
    id: "ORD-001",
    pharmacyName: "Pharmacie du Plateau",
    date: "2024-12-21",
    total: 7500,
    status: "in_delivery",
    items: 2,
    estimatedDelivery: "2024-12-21 18:00",
  },
  {
    id: "ORD-002",
    pharmacyName: "Pharmacie Medina",
    date: "2024-12-20",
    total: 5200,
    status: "confirmed",
    items: 1,
    estimatedDelivery: "2024-12-21 10:00",
  },
  {
    id: "ORD-003",
    pharmacyName: "Pharmacie du Plateau",
    date: "2024-12-18",
    total: 3500,
    status: "delivered",
    items: 1,
    estimatedDelivery: "2024-12-18 16:30",
  },
  {
    id: "ORD-004",
    pharmacyName: "Pharmacie Ngor",
    date: "2024-12-15",
    total: 6800,
    status: "delivered",
    items: 3,
    estimatedDelivery: "2024-12-15 14:00",
  },
];

interface Order {
  id: string;
  pharmacyName: string;
  date: string;
  total: number;
  status: "pending" | "confirmed" | "in_delivery" | "delivered";
  items: number;
  estimatedDelivery: string;
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case "pending":
      return "En attente";
    case "confirmed":
      return "Confirmée";
    case "in_delivery":
      return "En livraison";
    case "delivered":
      return "Livrée";
    default:
      return status;
  }
};

const getStatusColor = (status: string, colors: any) => {
  switch (status) {
    case "pending":
      return "#FFC107";
    case "confirmed":
      return colors.tint;
    case "in_delivery":
      return "#3498DB";
    case "delivered":
      return colors.tint;
    default:
      return colors.icon;
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "pending":
      return "gearshape.fill";
    case "confirmed":
      return "bag.fill";
    case "in_delivery":
      return "paperplane.fill";
    case "delivered":
      return "star.fill";
    default:
      return "bag.fill";
  }
};

export default function OrdersScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = Colors[colorScheme ?? "light"];

  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const filteredOrders = filterStatus
    ? MOCK_ORDERS.filter((o) => o.status === filterStatus)
    : MOCK_ORDERS;

  const ongoingOrders = filteredOrders.filter(
    (o) => o.status !== "delivered"
  );
  const completedOrders = filteredOrders.filter(
    (o) => o.status === "delivered"
  );

  const handleOrderPress = (order: Order) => {
    router.push({
      pathname: "/order-detail" as any,
      params: { orderId: order.id, pharmacyName: order.pharmacyName },
    });
  };

  const renderOrderCard = ({ item }: { item: Order }) => {
    const statusColor = getStatusColor(item.status, colors);
    const statusIcon = getStatusIcon(item.status);

    return (
      <Pressable
        onPress={() => handleOrderPress(item)}
        style={({ pressed }) => [
          styles.orderCard,
          {
            backgroundColor: colors.background,
            borderColor: colors.icon,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderInfo}>
            <ThemedText type="defaultSemiBold" style={styles.orderId}>
              {item.id}
            </ThemedText>
            <ThemedText type="default" style={styles.pharmacyName}>
              {item.pharmacyName}
            </ThemedText>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + "20" },
            ]}
          >
            <IconSymbol name={statusIcon as any} size={16} color={statusColor} />
            <ThemedText
              type="default"
              style={[styles.statusText, { color: statusColor }]}
            >
              {getStatusLabel(item.status)}
            </ThemedText>
          </View>
        </View>

        <View style={styles.orderDetails}>
          <View style={styles.detailItem}>
            <ThemedText type="default" style={styles.detailLabel}>
              {item.items} article(s)
            </ThemedText>
            <ThemedText type="default" style={styles.detailLabel}>
              {item.date}
            </ThemedText>
          </View>
        </View>

        <View style={styles.orderFooter}>
          <ThemedText type="defaultSemiBold" style={styles.totalPrice}>
            {item.total} FCFA
          </ThemedText>
          <View style={styles.estimatedDelivery}>
            <IconSymbol name="location.fill" size={14} color={colors.icon} />
            <ThemedText type="default" style={styles.estimatedText}>
              {item.estimatedDelivery}
            </ThemedText>
          </View>
        </View>
      </Pressable>
    );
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
        <ThemedText type="title" style={styles.headerTitle}>
          Mes commandes
        </ThemedText>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        <Pressable
          onPress={() => setFilterStatus(null)}
          style={({ pressed }) => [
            styles.filterTab,
            {
              borderBottomColor:
                filterStatus === null ? colors.tint : "transparent",
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <ThemedText
            type="defaultSemiBold"
            style={[
              styles.filterTabText,
              {
                color: filterStatus === null ? colors.tint : colors.icon,
              },
            ]}
          >
            Tous
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setFilterStatus("in_delivery")}
          style={({ pressed }) => [
            styles.filterTab,
            {
              borderBottomColor:
                filterStatus === "in_delivery" ? colors.tint : "transparent",
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <ThemedText
            type="defaultSemiBold"
            style={[
              styles.filterTabText,
              {
                color:
                  filterStatus === "in_delivery" ? colors.tint : colors.icon,
              },
            ]}
          >
            En cours
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setFilterStatus("delivered")}
          style={({ pressed }) => [
            styles.filterTab,
            {
              borderBottomColor:
                filterStatus === "delivered" ? colors.tint : "transparent",
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <ThemedText
            type="defaultSemiBold"
            style={[
              styles.filterTabText,
              {
                color:
                  filterStatus === "delivered" ? colors.tint : colors.icon,
              },
            ]}
          >
            Livrées
          </ThemedText>
        </Pressable>
      </View>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrderCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <IconSymbol name="bag.fill" size={48} color={colors.icon} />
          <ThemedText type="subtitle" style={styles.emptyText}>
            Aucune commande
          </ThemedText>
          <ThemedText type="default" style={styles.emptySubtext}>
            Vous n'avez pas encore de commande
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
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
  },
  filterTabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
    marginBottom: 16,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
  },
  filterTabText: {
    fontSize: 14,
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 16,
  },
  orderCard: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 14,
    marginBottom: 4,
  },
  pharmacyName: {
    fontSize: 13,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "500",
  },
  orderDetails: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  detailItem: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailLabel: {
    fontSize: 12,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalPrice: {
    fontSize: 15,
  },
  estimatedDelivery: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  estimatedText: {
    fontSize: 11,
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
});
