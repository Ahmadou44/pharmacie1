import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function OrderConfirmationScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors[colorScheme ?? "light"];

  const orderId = params.orderId || "ORD-000000";
  const pharmacyName = params.pharmacyName || "Pharmacie";
  const total = parseInt(params.total as string) || 0;
  const paymentMethod = params.paymentMethod || "wave";

  const paymentMethodLabel =
    paymentMethod === "wave"
      ? "Wave"
      : paymentMethod === "orange"
        ? "Orange Money"
        : "Free Money";

  const handleContinueShopping = () => {
    router.push("/(tabs)");
  };

  const handleTrackOrder = () => {
    router.push({
      pathname: "/(tabs)/orders" as any,
      params: { orderId },
    });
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
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Success Icon */}
        <View style={styles.successContainer}>
          <View
            style={[
              styles.successIcon,
              { backgroundColor: colors.tint + "20" },
            ]}
          >
            <IconSymbol name="star.fill" size={48} color={colors.tint} />
          </View>
          <ThemedText type="title" style={styles.successTitle}>
            Commande confirmée!
          </ThemedText>
          <ThemedText type="default" style={styles.successSubtitle}>
            Votre commande a été reçue avec succès
          </ThemedText>
        </View>

        {/* Order Details */}
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <ThemedText type="subtitle" style={styles.detailsTitle}>
              Détails de la commande
            </ThemedText>
          </View>

          <View style={styles.detailsContent}>
            <View style={styles.detailRow}>
              <ThemedText type="default" style={styles.detailLabel}>
                Numéro de commande
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={[styles.detailValue, { color: colors.tint }]}
              >
                {orderId}
              </ThemedText>
            </View>

            <View
              style={[
                styles.detailRow,
                {
                  borderTopWidth: 1,
                  borderTopColor: colors.icon,
                  paddingTop: 12,
                  marginTop: 12,
                },
              ]}
            >
              <ThemedText type="default" style={styles.detailLabel}>
                Pharmacie
              </ThemedText>
              <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                {pharmacyName}
              </ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="default" style={styles.detailLabel}>
                Mode de paiement
              </ThemedText>
              <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                {paymentMethodLabel}
              </ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="default" style={styles.detailLabel}>
                Montant payé
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={[styles.detailValue, { color: colors.tint }]}
              >
                {total} FCFA
              </ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="default" style={styles.detailLabel}>
                Date et heure
              </ThemedText>
              <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                {new Date().toLocaleString("fr-FR")}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Status Timeline */}
        <View style={styles.timelineCard}>
          <ThemedText type="subtitle" style={styles.timelineTitle}>
            Statut de votre commande
          </ThemedText>

          <View style={styles.timeline}>
            <View style={styles.timelineItem}>
              <View
                style={[
                  styles.timelineIcon,
                  { backgroundColor: colors.tint },
                ]}
              >
                <IconSymbol name="bag.fill" size={16} color="#FFFFFF" />
              </View>
              <View style={styles.timelineContent}>
                <ThemedText type="defaultSemiBold" style={styles.timelineLabel}>
                  Commande reçue
                </ThemedText>
                <ThemedText type="default" style={styles.timelineTime}>
                  À l'instant
                </ThemedText>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View
                style={[
                  styles.timelineIcon,
                  { backgroundColor: colors.icon },
                ]}
              >
                <IconSymbol name="gearshape.fill" size={16} color="#FFFFFF" />
              </View>
              <View style={styles.timelineContent}>
                <ThemedText type="defaultSemiBold" style={styles.timelineLabel}>
                  Pharmacie confirme
                </ThemedText>
                <ThemedText type="default" style={styles.timelineTime}>
                  En attente...
                </ThemedText>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View
                style={[
                  styles.timelineIcon,
                  { backgroundColor: colors.icon },
                ]}
              >
                <IconSymbol name="paperplane.fill" size={16} color="#FFFFFF" />
              </View>
              <View style={styles.timelineContent}>
                <ThemedText type="defaultSemiBold" style={styles.timelineLabel}>
                  Livraison
                </ThemedText>
                <ThemedText type="default" style={styles.timelineTime}>
                  En attente...
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Next Steps */}
        <View style={styles.nextStepsCard}>
          <ThemedText type="subtitle" style={styles.nextStepsTitle}>
            Prochaines étapes
          </ThemedText>
          <View style={styles.stepsList}>
            <View style={styles.step}>
              <View
                style={[
                  styles.stepNumber,
                  { backgroundColor: colors.tint + "20" },
                ]}
              >
                <ThemedText
                  type="defaultSemiBold"
                  style={{ color: colors.tint }}
                >
                  1
                </ThemedText>
              </View>
              <View style={styles.stepContent}>
                <ThemedText type="defaultSemiBold" style={styles.stepTitle}>
                  Confirmation pharmacie
                </ThemedText>
                <ThemedText type="default" style={styles.stepDescription}>
                  La pharmacie confirmera votre commande dans les 15 minutes
                </ThemedText>
              </View>
            </View>

            <View style={styles.step}>
              <View
                style={[
                  styles.stepNumber,
                  { backgroundColor: colors.tint + "20" },
                ]}
              >
                <ThemedText
                  type="defaultSemiBold"
                  style={{ color: colors.tint }}
                >
                  2
                </ThemedText>
              </View>
              <View style={styles.stepContent}>
                <ThemedText type="defaultSemiBold" style={styles.stepTitle}>
                  Préparation
                </ThemedText>
                <ThemedText type="default" style={styles.stepDescription}>
                  Votre commande sera préparée et prête pour le retrait/livraison
                </ThemedText>
              </View>
            </View>

            <View style={styles.step}>
              <View
                style={[
                  styles.stepNumber,
                  { backgroundColor: colors.tint + "20" },
                ]}
              >
                <ThemedText
                  type="defaultSemiBold"
                  style={{ color: colors.tint }}
                >
                  3
                </ThemedText>
              </View>
              <View style={styles.stepContent}>
                <ThemedText type="defaultSemiBold" style={styles.stepTitle}>
                  Livraison/Retrait
                </ThemedText>
                <ThemedText type="default" style={styles.stepDescription}>
                  Vous recevrez votre commande selon le mode choisi
                </ThemedText>
              </View>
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
          onPress={handleTrackOrder}
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: colors.tint, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <ThemedText type="defaultSemiBold" style={styles.primaryButtonText}>
            Suivre ma commande
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={handleContinueShopping}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              borderColor: colors.tint,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <ThemedText type="defaultSemiBold" style={[styles.secondaryButtonText, { color: colors.tint }]}>
            Continuer les achats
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
  successContainer: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  successTitle: {
    marginBottom: 8,
    textAlign: "center",
  },
  successSubtitle: {
    textAlign: "center",
  },
  detailsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
    overflow: "hidden",
  },
  detailsHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  detailsTitle: {
    fontSize: 16,
  },
  detailsContent: {
    padding: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
  },
  timelineCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  timelineTitle: {
    marginBottom: 16,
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
    backgroundColor: "rgba(0,0,0,0.1)",
    marginLeft: 17,
  },
  nextStepsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  nextStepsTitle: {
    marginBottom: 16,
  },
  stepsList: {
    gap: 16,
  },
  step: {
    flexDirection: "row",
    gap: 12,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    marginBottom: 2,
  },
  stepDescription: {
    fontSize: 12,
  },
  actionsContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  primaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 50,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  secondaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 50,
    borderWidth: 2,
  },
  secondaryButtonText: {
    fontSize: 16,
  },
});
