import { useRouter } from "expo-router";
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

// Mock prescriptions data
const MOCK_PRESCRIPTIONS = [
  {
    id: "1",
    fileName: "Ordonnance_2024_12_15.pdf",
    uploadDate: "2024-12-15",
    status: "validated",
    doctor: "Dr. Seck",
    medicines: ["Paracétamol 500mg", "Ibuprofène 400mg"],
  },
  {
    id: "2",
    fileName: "Ordonnance_2024_12_10.jpg",
    uploadDate: "2024-12-10",
    status: "pending",
    doctor: "Dr. Ndiaye",
    medicines: ["Amoxicilline 500mg"],
  },
  {
    id: "3",
    fileName: "Ordonnance_2024_12_01.pdf",
    uploadDate: "2024-12-01",
    status: "validated",
    doctor: "Dr. Diallo",
    medicines: ["Vitamine C 1000mg", "Zinc"],
  },
];

export default function PrescriptionsScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = Colors[colorScheme ?? "light"];

  const [prescriptions, setPrescriptions] = useState(MOCK_PRESCRIPTIONS);

  const handleUpload = () => {
    alert("Fonctionnalité d'upload - Sélectionnez une photo ou un fichier");
  };

  const handleCapture = () => {
    alert("Fonctionnalité de capture - Ouvrir la caméra");
  };

  const handleDeletePrescription = (id: string) => {
    setPrescriptions(prescriptions.filter((p) => p.id !== id));
  };

  const handleViewPrescription = (prescription: typeof MOCK_PRESCRIPTIONS[0]) => {
    router.push({
      pathname: "/prescription-detail" as any,
      params: {
        id: prescription.id,
        fileName: prescription.fileName,
      },
    });
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "En attente";
      case "validated":
        return "Validée";
      case "rejected":
        return "Rejetée";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#FFC107";
      case "validated":
        return colors.tint;
      case "rejected":
        return "#E74C3C";
      default:
        return colors.icon;
    }
  };

  const renderPrescriptionCard = ({ item }: { item: typeof MOCK_PRESCRIPTIONS[0] }) => {
    const statusColor = getStatusColor(item.status);

    return (
      <Pressable
        onPress={() => handleViewPrescription(item)}
        style={({ pressed }) => [
          styles.prescriptionCard,
          {
            backgroundColor: colors.background,
            borderColor: colors.icon,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.fileInfo}>
            <IconSymbol
              name="doc.text"
              size={24}
              color={statusColor}
            />
            <View style={styles.fileDetails}>
              <ThemedText type="defaultSemiBold" style={styles.fileName}>
                {item.fileName}
              </ThemedText>
              <ThemedText type="default" style={styles.uploadDate}>
                {item.uploadDate}
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + "20" },
            ]}
          >
            <ThemedText
              type="default"
              style={[styles.statusText, { color: statusColor }]}
            >
              {getStatusLabel(item.status)}
            </ThemedText>
          </View>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.doctorRow}>
            <IconSymbol name="person.fill" size={16} color={colors.icon} />
            <ThemedText type="default" style={styles.doctorName}>
              {item.doctor}
            </ThemedText>
          </View>

          <View style={styles.medicinesRow}>
            <IconSymbol name="bag.fill" size={16} color={colors.icon} />
            <ThemedText type="default" style={styles.medicinesText}>
              {item.medicines.length} médicament(s)
            </ThemedText>
          </View>
        </View>

        <View style={styles.cardActions}>
          <Pressable
            onPress={() => handleViewPrescription(item)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: colors.tint + "20",
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <ThemedText
              type="default"
              style={[styles.actionText, { color: colors.tint }]}
            >
              Voir
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => handleDeletePrescription(item.id)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: "#E74C3C20",
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <ThemedText
              type="default"
              style={[styles.actionText, { color: "#E74C3C" }]}
            >
              Supprimer
            </ThemedText>
          </Pressable>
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
          Mes ordonnances
        </ThemedText>
      </View>

      {/* Upload Section */}
      <View style={styles.uploadSection}>
        <ThemedText type="subtitle" style={styles.uploadTitle}>
          Ajouter une ordonnance
        </ThemedText>

        <View style={styles.uploadButtons}>
          <Pressable
            onPress={handleCapture}
            style={({ pressed }) => [
              styles.uploadButton,
              {
                backgroundColor: colors.tint,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <IconSymbol name="gearshape.fill" size={20} color="#FFFFFF" />
            <ThemedText type="defaultSemiBold" style={styles.uploadButtonText}>
              Prendre une photo
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={handleUpload}
            style={({ pressed }) => [
              styles.uploadButton,
              {
                backgroundColor: colors.background,
                borderColor: colors.tint,
                borderWidth: 2,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <IconSymbol name="paperplane.fill" size={20} color={colors.tint} />
            <ThemedText
              type="defaultSemiBold"
              style={[styles.uploadButtonText, { color: colors.tint }]}
            >
              Importer un fichier
            </ThemedText>
          </Pressable>
        </View>
      </View>

      {/* Prescriptions List */}
      {prescriptions.length > 0 ? (
        <FlatList
          data={prescriptions}
          keyExtractor={(item) => item.id}
          renderItem={renderPrescriptionCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <IconSymbol name="doc.text" size={48} color={colors.icon} />
          <ThemedText type="subtitle" style={styles.emptyText}>
            Aucune ordonnance
          </ThemedText>
          <ThemedText type="default" style={styles.emptySubtext}>
            Ajoutez une ordonnance pour commencer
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
  uploadSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  uploadTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  uploadButtons: {
    gap: 12,
  },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    minHeight: 48,
  },
  uploadButtonText: {
    fontSize: 15,
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 16,
  },
  prescriptionCard: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  fileInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
    gap: 8,
  },
  fileDetails: {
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
  cardContent: {
    gap: 8,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  doctorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  doctorName: {
    fontSize: 13,
  },
  medicinesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  medicinesText: {
    fontSize: 13,
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  actionText: {
    fontSize: 13,
    fontWeight: "500",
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
