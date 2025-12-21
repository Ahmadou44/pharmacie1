import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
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

const PAYMENT_METHODS = [
  {
    id: "wave",
    name: "Wave",
    icon: "bag.fill",
    color: "#3498DB",
    description: "Paiement mobile Wave",
  },
  {
    id: "orange",
    name: "Orange Money",
    icon: "phone.fill",
    color: "#FF6600",
    description: "Paiement mobile Orange Money",
  },
  {
    id: "free",
    name: "Free Money",
    icon: "paperplane.fill",
    color: "#FF6B35",
    description: "Paiement mobile Free Money",
  },
];

export default function PaymentScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors[colorScheme ?? "light"];

  const total = parseInt(params.total as string) || 0;
  const pharmacyName = params.pharmacyName || "Pharmacie";
  const deliveryMode = params.deliveryMode || "pickup";

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    if (!selectedPaymentMethod || !phoneNumber) {
      alert("Veuillez sélectionner un mode de paiement et entrer votre numéro");
      return;
    }

    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      // Navigate to order confirmation
      router.push({
        pathname: "/order-confirmation" as any,
        params: {
          orderId: "ORD-" + Date.now(),
          pharmacyName,
          total,
          paymentMethod: selectedPaymentMethod,
        },
      });
    }, 2000);
  };

  const renderPaymentMethod = (method: typeof PAYMENT_METHODS[0]) => (
    <Pressable
      key={method.id}
      onPress={() => setSelectedPaymentMethod(method.id)}
      style={({ pressed }) => [
        styles.paymentMethodCard,
        {
          backgroundColor: colors.background,
          borderColor:
            selectedPaymentMethod === method.id ? colors.tint : colors.icon,
          borderWidth: selectedPaymentMethod === method.id ? 2 : 1,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.methodIcon,
          { backgroundColor: method.color + "20" },
        ]}
      >
        <IconSymbol name={method.icon as any} size={24} color={method.color} />
      </View>
      <View style={styles.methodInfo}>
        <ThemedText type="defaultSemiBold" style={styles.methodName}>
          {method.name}
        </ThemedText>
        <ThemedText type="default" style={styles.methodDescription}>
          {method.description}
        </ThemedText>
      </View>
      {selectedPaymentMethod === method.id && (
        <View
          style={[
            styles.checkmark,
            { backgroundColor: colors.tint },
          ]}
        >
          <IconSymbol name="xmark" size={16} color="#FFFFFF" />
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
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </Pressable>
        <ThemedText type="subtitle" style={styles.headerTitle}>
          Paiement
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Order Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <ThemedText type="default" style={styles.summaryLabel}>
              Pharmacie
            </ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.summaryValue}>
              {pharmacyName}
            </ThemedText>
          </View>
          <View style={styles.summaryRow}>
            <ThemedText type="default" style={styles.summaryLabel}>
              Mode de livraison
            </ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.summaryValue}>
              {deliveryMode === "pickup" ? "Retrait" : "Livraison"}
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
              Montant à payer
            </ThemedText>
            <ThemedText type="title" style={[styles.totalValue, { color: colors.tint }]}>
              {total} FCFA
            </ThemedText>
          </View>
        </View>

        {/* Payment Methods */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Choisir un mode de paiement
          </ThemedText>
          <View style={styles.methodsList}>
            {PAYMENT_METHODS.map(renderPaymentMethod)}
          </View>
        </View>

        {/* Phone Number Input */}
        {selectedPaymentMethod && (
          <View style={styles.section}>
            <ThemedText type="default" style={styles.inputLabel}>
              Numéro de téléphone
            </ThemedText>
            <View
              style={[
                styles.phoneInputContainer,
                {
                  borderColor: colors.icon,
                },
              ]}
            >
              <ThemedText type="default" style={styles.countryCode}>
                +221
              </ThemedText>
              <TextInput
                style={[
                  styles.phoneInput,
                  {
                    color: colors.text,
                  },
                ]}
                placeholder="77 123 45 67"
                placeholderTextColor={colors.icon}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
              />
            </View>
            <ThemedText type="default" style={styles.inputHint}>
              Entrez votre numéro {selectedPaymentMethod === "wave" ? "Wave" : selectedPaymentMethod === "orange" ? "Orange" : "Free"}
            </ThemedText>
          </View>
        )}

        {/* Security Info */}
        <View
          style={[
            styles.securityInfo,
            {
              backgroundColor: colors.tint + "10",
              borderColor: colors.tint,
            },
          ]}
        >
          <IconSymbol name="gearshape.fill" size={18} color={colors.tint} />
          <ThemedText type="default" style={styles.securityText}>
            Vos données de paiement sont sécurisées et chiffrées
          </ThemedText>
        </View>
      </ScrollView>

      {/* Pay Button */}
      <View
        style={[
          styles.paymentContainer,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          onPress={handlePayment}
          disabled={!selectedPaymentMethod || !phoneNumber || isProcessing}
          style={({ pressed }) => [
            styles.payButton,
            {
              backgroundColor:
                selectedPaymentMethod && phoneNumber && !isProcessing
                  ? colors.tint
                  : colors.icon,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          {isProcessing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <ThemedText type="defaultSemiBold" style={styles.payButtonText}>
              Payer {total} FCFA
            </ThemedText>
          )}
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
  summaryCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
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
    fontSize: 20,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  methodsList: {
    gap: 12,
  },
  paymentMethodCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  methodIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 15,
    marginBottom: 2,
  },
  methodDescription: {
    fontSize: 12,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  phoneInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 8,
  },
  countryCode: {
    fontSize: 14,
    marginRight: 8,
    fontWeight: "500",
  },
  phoneInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  inputHint: {
    fontSize: 12,
  },
  securityInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
  },
  paymentContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  payButton: {
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 50,
  },
  payButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
});
