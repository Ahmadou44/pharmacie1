import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Mock prescription detail data
const PRESCRIPTION_DETAIL = {
  id: "1",
  fileName: "Ordonnance_2024_12_15.pdf",
  uploadDate: "2024-12-15",
  status: "validated",
  doctor: "Dr. Seck",
  clinic: "Clinique Générale Dakar",
  medicines: [
    {
      id: "1",
      name: "Paracétamol",
      dosage: "500mg",
      form: "Comprimé",
      quantity: 20,
      duration: "5 jours",
      frequency: "3 fois par jour",
    },
    {
      id: "2",
      name: "Ibuprofène",
      dosage: "400mg",
      form: "Comprimé",
      quantity: 10,
      duration: "3 jours",
      frequency: "2 fois par jour",
    },
  ],
  notes: "À prendre avec de la nourriture. Éviter l'alcool pendant le traitement.",
};

export default function PrescriptionDetailScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors[colorScheme ?? "light"];

  const handleOrderMedicine = (medicine: typeof PRESCRIPTION_DETAIL.medicines[0]) => {
    router.push({
      pathname: "/pharmacy-detail" as any,
      params: {
        medicineName: medicine.name,
      },
    });
  };

  const handleDownload = () => {
    alert("Téléchargement de l'ordonnance en cours...");
  };

  const handleShare = () => {
    alert("Partage de l'ordonnance en cours...");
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
          Détail de l'ordonnance
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* File Info */}
        <View style={styles.fileSection}>
          <View style={styles.fileHeader}>
            <View
              style={[
                styles.fileIcon,
                { backgroundColor: colors.tint + "20" },
              ]}
            >
              <IconSymbol name="doc.text" size={32} color={colors.tint} />
            </View>

            <View style={styles.fileInfo}>
              <ThemedText type="defaultSemiBold" style={styles.fileName}>
                {PRESCRIPTION_DETAIL.fileName}
              </ThemedText>
              <ThemedText type="default" style={styles.uploadDate}>
                Téléchargée le {PRESCRIPTION_DETAIL.uploadDate}
              </ThemedText>
            </View>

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
                Validée
              </ThemedText>
            </View>
          </View>

          <View style={styles.fileActions}>
            <Pressable
              onPress={handleDownload}
              style={({ pressed }) => [
                styles.actionButton,
                {
                  backgroundColor: colors.tint,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <IconSymbol name="paperplane.fill" size={18} color="#FFFFFF" />
              <ThemedText type="default" style={styles.actionButtonText}>
                Télécharger
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={handleShare}
              style={({ pressed }) => [
                styles.actionButton,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.tint,
                  borderWidth: 1,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <IconSymbol name="paperplane.fill" size={18} color={colors.tint} />
              <ThemedText
                type="default"
                style={[styles.actionButtonText, { color: colors.tint }]}
              >
                Partager
              </ThemedText>
            </Pressable>
          </View>
        </View>

        {/* Doctor Info */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Prescripteur
          </ThemedText>

          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.icon,
              },
            ]}
          >
            <View style={styles.infoRow}>
              <IconSymbol name="person.fill" size={18} color={colors.tint} />
              <View style={styles.infoContent}>
                <ThemedText type="default" style={styles.infoLabel}>
                  Médecin
                </ThemedText>
                <ThemedText type="defaultSemiBold" style={styles.infoValue}>
                  {PRESCRIPTION_DETAIL.doctor}
                </ThemedText>
              </View>
            </View>

            <View
              style={[
                styles.infoRow,
                {
                  borderTopWidth: 1,
                  borderTopColor: colors.icon,
                  paddingTop: 12,
                  marginTop: 12,
                },
              ]}
            >
              <IconSymbol name="gearshape.fill" size={18} color={colors.tint} />
              <View style={styles.infoContent}>
                <ThemedText type="default" style={styles.infoLabel}>
                  Établissement
                </ThemedText>
                <ThemedText type="defaultSemiBold" style={styles.infoValue}>
                  {PRESCRIPTION_DETAIL.clinic}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Medicines */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Médicaments prescrits
          </ThemedText>

          {PRESCRIPTION_DETAIL.medicines.map((medicine) => (
            <View
              key={medicine.id}
              style={[
                styles.medicineCard,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.icon,
                },
              ]}
            >
              <View style={styles.medicineHeader}>
                <View style={styles.medicineInfo}>
                  <ThemedText type="defaultSemiBold" style={styles.medicineName}>
                    {medicine.name}
                  </ThemedText>
                  <ThemedText type="default" style={styles.medicineDetails}>
                    {medicine.dosage} - {medicine.form}
                  </ThemedText>
                </View>
                <Pressable
                  onPress={() => handleOrderMedicine(medicine)}
                  style={({ pressed }) => [
                    styles.orderButton,
                    {
                      backgroundColor: colors.tint,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <IconSymbol name="plus" size={16} color="#FFFFFF" />
                </Pressable>
              </View>

              <View style={styles.medicineDetails2}>
                <View style={styles.detailRow}>
                  <ThemedText type="default" style={styles.detailLabel}>
                    Quantité
                  </ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                    {medicine.quantity}
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText type="default" style={styles.detailLabel}>
                    Durée
                  </ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                    {medicine.duration}
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText type="default" style={styles.detailLabel}>
                    Fréquence
                  </ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                    {medicine.frequency}
                  </ThemedText>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Notes */}
        {PRESCRIPTION_DETAIL.notes && (
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Notes du médecin
            </ThemedText>

            <View
              style={[
                styles.notesCard,
                {
                  backgroundColor: colors.tint + "10",
                  borderColor: colors.tint,
                },
              ]}
            >
              <IconSymbol name="gearshape.fill" size={18} color={colors.tint} />
              <ThemedText type="default" style={styles.notesText}>
                {PRESCRIPTION_DETAIL.notes}
              </ThemedText>
            </View>
          </View>
        )}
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
  fileSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  fileHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  fileIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    marginBottom: 2,
  },
  uploadDate: {
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "500",
  },
  fileActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 13,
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
  infoCard: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
  },
  medicineCard: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  medicineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  medicineInfo: {
    flex: 1,
  },
  medicineName: {
    fontSize: 14,
    marginBottom: 2,
  },
  medicineDetails: {
    fontSize: 12,
  },
  orderButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  medicineDetails2: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailLabel: {
    fontSize: 12,
  },
  detailValue: {
    fontSize: 12,
  },
  notesCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  notesText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
});
