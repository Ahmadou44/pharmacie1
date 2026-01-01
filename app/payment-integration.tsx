import { View, StyleSheet, Pressable, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useState } from 'react';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  minAmount: number;
  maxAmount: number;
  fees: number; // percentage
}

interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  message: string;
  error?: string;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'wave',
    name: 'Wave',
    icon: '💳',
    color: '#2ECC71',
    description: 'Paiement instantané par Wave',
    minAmount: 100,
    maxAmount: 1000000,
    fees: 2,
  },
  {
    id: 'orange_money',
    name: 'Orange Money',
    icon: '📱',
    color: '#FF6600',
    description: 'Paiement via Orange Money',
    minAmount: 100,
    maxAmount: 500000,
    fees: 1.5,
  },
  {
    id: 'free_money',
    name: 'Free Money',
    icon: '💰',
    color: '#FF0000',
    description: 'Paiement via Free Money',
    minAmount: 100,
    maxAmount: 500000,
    fees: 2,
  },
];

export default function PaymentIntegrationScreen() {
  const insets = useSafeAreaInsets();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactionHistory, setTransactionHistory] = useState<any[]>([]);

  const handlePayment = async () => {
    if (!selectedMethod || !amount || !phoneNumber) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    const numAmount = parseFloat(amount);
    const method = PAYMENT_METHODS.find((m) => m.id === selectedMethod);

    if (!method) return;

    if (numAmount < method.minAmount || numAmount > method.maxAmount) {
      Alert.alert(
        'Montant invalide',
        `Le montant doit être entre ${method.minAmount} et ${method.maxAmount} FCFA`
      );
      return;
    }

    setLoading(true);

    try {
      const response = await initiatePayment({
        method: selectedMethod,
        amount: numAmount,
        phoneNumber,
      });

      if (response.success) {
        Alert.alert('Succès', `Paiement de ${numAmount} FCFA effectué avec succès`);

        // Add to transaction history
        setTransactionHistory((prev) => [
          {
            id: response.transactionId,
            method: selectedMethod,
            amount: numAmount,
            phoneNumber,
            status: 'SUCCESS',
            timestamp: new Date().toLocaleString(),
            fees: Math.round((numAmount * method.fees) / 100),
          },
          ...prev,
        ]);

        // Reset form
        setAmount('');
        setPhoneNumber('');
        setSelectedMethod(null);
      } else {
        Alert.alert('Erreur', response.error || 'Erreur lors du paiement');
      }
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  const initiatePayment = async (data: {
    method: string;
    amount: number;
    phoneNumber: string;
  }): Promise<PaymentResponse> => {
    // Mock API call - remplacer avec l'appel API réel
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simuler 90% de succès
        if (Math.random() > 0.1) {
          resolve({
            success: true,
            transactionId: `TXN_${Date.now()}`,
            message: 'Paiement effectué avec succès',
          });
        } else {
          resolve({
            success: false,
            message: 'Erreur lors du paiement',
            error: 'Solde insuffisant ou numéro invalide',
          });
        }
      }, 2000);
    });
  };

  const calculateTotal = () => {
    if (!amount || !selectedMethod) return 0;
    const method = PAYMENT_METHODS.find((m) => m.id === selectedMethod);
    const numAmount = parseFloat(amount);
    const fees = (numAmount * (method?.fees || 0)) / 100;
    return numAmount + fees;
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Payment Methods */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Méthodes de paiement
          </ThemedText>

          {PAYMENT_METHODS.map((method) => (
            <Pressable
              key={method.id}
              style={[
                styles.methodCard,
                selectedMethod === method.id && styles.methodCardSelected,
              ]}
              onPress={() => setSelectedMethod(method.id)}
            >
              <View style={styles.methodHeader}>
                <ThemedText style={styles.methodIcon}>{method.icon}</ThemedText>
                <View style={styles.methodInfo}>
                  <ThemedText type="defaultSemiBold">{method.name}</ThemedText>
                  <ThemedText style={styles.methodDescription}>
                    {method.description}
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.methodCheckbox,
                    selectedMethod === method.id && styles.methodCheckboxSelected,
                  ]}
                >
                  {selectedMethod === method.id && (
                    <ThemedText style={styles.checkmark}>✓</ThemedText>
                  )}
                </View>
              </View>

              <View style={styles.methodFooter}>
                <ThemedText style={styles.methodFees}>
                  Frais: {method.fees}%
                </ThemedText>
                <ThemedText style={styles.methodLimits}>
                  {method.minAmount} - {method.maxAmount} FCFA
                </ThemedText>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Payment Form */}
        {selectedMethod && (
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Détails du paiement
            </ThemedText>

            {/* Amount Input */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Montant (FCFA)</ThemedText>
              <View style={styles.inputContainer}>
                <ThemedText style={styles.currencySymbol}>FCFA</ThemedText>
                <View style={styles.input}>
                  <ThemedText
                    style={styles.amountInput}
                    onPress={() => {
                      // In a real app, show a number picker
                      setAmount('10000');
                    }}
                  >
                    {amount || 'Entrez le montant'}
                  </ThemedText>
                </View>
              </View>
            </View>

            {/* Phone Number Input */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Numéro de téléphone</ThemedText>
              <View style={styles.inputContainer}>
                <ThemedText style={styles.phonePrefix}>+221</ThemedText>
                <View style={styles.input}>
                  <ThemedText
                    style={styles.phoneInput}
                    onPress={() => {
                      // In a real app, show a phone input
                      setPhoneNumber('771234567');
                    }}
                  >
                    {phoneNumber || 'Entrez le numéro'}
                  </ThemedText>
                </View>
              </View>
            </View>

            {/* Summary */}
            {amount && (
              <View style={styles.summary}>
                <View style={styles.summaryRow}>
                  <ThemedText style={styles.summaryLabel}>Montant</ThemedText>
                  <ThemedText style={styles.summaryValue}>{amount} FCFA</ThemedText>
                </View>

                <View style={styles.summaryRow}>
                  <ThemedText style={styles.summaryLabel}>Frais</ThemedText>
                  <ThemedText style={styles.summaryValue}>
                    {Math.round(
                      (parseFloat(amount) *
                        (PAYMENT_METHODS.find((m) => m.id === selectedMethod)?.fees || 0)) /
                        100
                    )}{' '}
                    FCFA
                  </ThemedText>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryRow}>
                  <ThemedText type="defaultSemiBold" style={styles.summaryLabel}>
                    Total
                  </ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.summaryTotal}>
                    {calculateTotal()} FCFA
                  </ThemedText>
                </View>
              </View>
            )}

            {/* Pay Button */}
            <Pressable
              style={[styles.payButton, loading && styles.payButtonDisabled]}
              onPress={handlePayment}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.payButtonText}>Payer maintenant</ThemedText>
              )}
            </Pressable>
          </View>
        )}

        {/* Transaction History */}
        {transactionHistory.length > 0 && (
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Historique des transactions
            </ThemedText>

            {transactionHistory.map((transaction) => (
              <View key={transaction.id} style={styles.transactionCard}>
                <View style={styles.transactionHeader}>
                  <ThemedText type="defaultSemiBold">
                    {PAYMENT_METHODS.find((m) => m.id === transaction.method)?.name}
                  </ThemedText>
                  <ThemedText
                    style={[
                      styles.transactionStatus,
                      transaction.status === 'SUCCESS' && styles.statusSuccess,
                    ]}
                  >
                    {transaction.status}
                  </ThemedText>
                </View>

                <View style={styles.transactionDetails}>
                  <ThemedText style={styles.transactionAmount}>
                    {transaction.amount} FCFA
                  </ThemedText>
                  <ThemedText style={styles.transactionTime}>
                    {transaction.timestamp}
                  </ThemedText>
                </View>

                <View style={styles.transactionFooter}>
                  <ThemedText style={styles.transactionId}>
                    ID: {transaction.id}
                  </ThemedText>
                  <ThemedText style={styles.transactionFees}>
                    Frais: {transaction.fees} FCFA
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 18,
  },
  methodCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#eee',
  },
  methodCardSelected: {
    borderColor: '#2ECC71',
    backgroundColor: '#f0fdf4',
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  methodIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  methodInfo: {
    flex: 1,
  },
  methodDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  methodCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodCheckboxSelected: {
    borderColor: '#2ECC71',
    backgroundColor: '#2ECC71',
  },
  checkmark: {
    color: '#fff',
    fontWeight: 'bold',
  },
  methodFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  methodFees: {
    fontSize: 12,
    color: '#999',
  },
  methodLimits: {
    fontSize: 12,
    color: '#999',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    paddingHorizontal: 12,
  },
  currencySymbol: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    marginRight: 8,
  },
  phonePrefix: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  amountInput: {
    fontSize: 16,
    color: '#333',
  },
  phoneInput: {
    fontSize: 16,
    color: '#333',
  },
  summary: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 8,
  },
  summaryTotal: {
    fontSize: 16,
    color: '#2ECC71',
  },
  payButton: {
    backgroundColor: '#2ECC71',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  transactionCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3B30',
  },
  statusSuccess: {
    color: '#2ECC71',
  },
  transactionDetails: {
    marginBottom: 8,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  transactionTime: {
    fontSize: 12,
    color: '#999',
  },
  transactionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  transactionId: {
    fontSize: 11,
    color: '#999',
  },
  transactionFees: {
    fontSize: 11,
    color: '#999',
  },
});
