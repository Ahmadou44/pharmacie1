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

// Mock user data
const USER_DATA = {
  name: "Amadou Diallo",
  email: "amadou.diallo@example.com",
  phone: "+221 77 123 45 67",
  avatar: "AD",
  joinDate: "2024-01-15",
  addresses: [
    {
      id: "1",
      label: "Domicile",
      address: "Sacré-Cœur, Dakar",
      isDefault: true,
    },
    {
      id: "2",
      label: "Bureau",
      address: "Plateau, Dakar",
      isDefault: false,
    },
  ],
  paymentMethods: [
    {
      id: "1",
      type: "wave",
      number: "+221 77 123 45 67",
      isDefault: true,
    },
    {
      id: "2",
      type: "orange",
      number: "+221 77 987 65 43",
      isDefault: false,
    },
  ],
};

const SETTINGS_ITEMS = [
  {
    id: "notifications",
    title: "Notifications",
    icon: "bell.fill",
    value: true,
  },
  {
    id: "location",
    title: "Localisation",
    icon: "location.fill",
    value: true,
  },
  {
    id: "darkmode",
    title: "Mode sombre",
    icon: "gearshape.fill",
    value: false,
  },
];

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = Colors[colorScheme ?? "light"];

  const [settings, setSettings] = useState<Record<string, boolean>>(
    SETTINGS_ITEMS.reduce((acc, item) => ({ ...acc, [item.id]: item.value }), {})
  );

  const handleLogout = () => {
    alert("Vous avez été déconnecté");
    router.push("/(tabs)");
  };

  const toggleSetting = (id: string) => {
    setSettings({ ...settings, [id]: !(settings[id] || false) });
  };

  const renderAddressItem = ({ item }: { item: any }) => (
    <View
      style={[
        styles.addressItem,
        {
          backgroundColor: colors.background,
          borderColor: item.isDefault ? colors.tint : colors.icon,
          borderWidth: item.isDefault ? 2 : 1,
        },
      ]}
    >
      <View style={styles.addressInfo}>
        <ThemedText type="defaultSemiBold" style={styles.addressLabel}>
          {item.label}
        </ThemedText>
        <ThemedText type="default" style={styles.addressText}>
          {item.address}
        </ThemedText>
      </View>
      {item.isDefault && (
        <View
          style={[
            styles.defaultBadge,
            { backgroundColor: colors.tint + "20" },
          ]}
        >
          <ThemedText
            type="default"
            style={[styles.defaultText, { color: colors.tint }]}
          >
            Par défaut
          </ThemedText>
        </View>
      )}
    </View>
  );

  const renderPaymentItem = ({ item }: { item: any }) => (
    <View
      style={[
        styles.paymentItem,
        {
          backgroundColor: colors.background,
          borderColor: item.isDefault ? colors.tint : colors.icon,
          borderWidth: item.isDefault ? 2 : 1,
        },
      ]}
    >
      <View style={styles.paymentInfo}>
        <ThemedText type="defaultSemiBold" style={styles.paymentType}>
          {item.type === "wave"
            ? "Wave"
            : item.type === "orange"
              ? "Orange Money"
              : "Free Money"}
        </ThemedText>
        <ThemedText type="default" style={styles.paymentNumber}>
          {item.number}
        </ThemedText>
      </View>
      {item.isDefault && (
        <View
          style={[
            styles.defaultBadge,
            { backgroundColor: colors.tint + "20" },
          ]}
        >
          <ThemedText
            type="default"
            style={[styles.defaultText, { color: colors.tint }]}
          >
            Par défaut
          </ThemedText>
        </View>
      )}
    </View>
  );

  const renderSettingItem = ({ item }: { item: any }) => (
    <View
      style={[
        styles.settingItem,
        {
          backgroundColor: colors.background,
          borderColor: colors.icon,
        },
      ]}
    >
      <View style={styles.settingInfo}>
        <IconSymbol name={item.icon as any} size={20} color={colors.tint} />
        <ThemedText type="default" style={styles.settingTitle}>
          {item.title}
        </ThemedText>
      </View>
              <Pressable
                onPress={() => toggleSetting(item.id)}
                style={({ pressed }) => [
                  styles.toggleButton,
                  {
                    backgroundColor: (settings[item.id] || false) ? colors.tint : colors.icon,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.toggleCircle,
                    {
                      transform: [
                        {
                          translateX: (settings[item.id] || false) ? 20 : 0,
                        },
                      ],
                    },
                  ]}
                />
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
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title" style={styles.headerTitle}>
            Mon profil
          </ThemedText>
        </View>

        {/* User Card */}
        <View
          style={[
            styles.userCard,
            {
              backgroundColor: colors.tint + "10",
              borderColor: colors.tint,
            },
          ]}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.tint },
            ]}
          >
            <ThemedText type="title" style={styles.avatarText}>
              {USER_DATA.avatar}
            </ThemedText>
          </View>

          <View style={styles.userInfo}>
            <ThemedText type="defaultSemiBold" style={styles.userName}>
              {USER_DATA.name}
            </ThemedText>
            <ThemedText type="default" style={styles.userEmail}>
              {USER_DATA.email}
            </ThemedText>
            <ThemedText type="default" style={styles.userPhone}>
              {USER_DATA.phone}
            </ThemedText>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.editButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <IconSymbol name="gearshape.fill" size={20} color={colors.tint} />
          </Pressable>
        </View>

        {/* Addresses Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Mes adresses
            </ThemedText>
            <Pressable
              style={({ pressed }) => [
                styles.addButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <IconSymbol name="plus" size={20} color={colors.tint} />
            </Pressable>
          </View>

          <FlatList
            data={USER_DATA.addresses}
            keyExtractor={(item) => item.id}
            renderItem={renderAddressItem}
            scrollEnabled={false}
            contentContainerStyle={styles.itemsList}
          />
        </View>

        {/* Payment Methods Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Moyens de paiement
            </ThemedText>
            <Pressable
              style={({ pressed }) => [
                styles.addButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <IconSymbol name="plus" size={20} color={colors.tint} />
            </Pressable>
          </View>

          <FlatList
            data={USER_DATA.paymentMethods}
            keyExtractor={(item) => item.id}
            renderItem={renderPaymentItem}
            scrollEnabled={false}
            contentContainerStyle={styles.itemsList}
          />
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Paramètres
          </ThemedText>

          <FlatList
            data={SETTINGS_ITEMS}
            keyExtractor={(item) => item.id}
            renderItem={renderSettingItem}
            scrollEnabled={false}
            contentContainerStyle={styles.itemsList}
          />
        </View>

        {/* Help & Support */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Aide & Support
          </ThemedText>

          <Pressable
            style={({ pressed }) => [
              styles.helpItem,
              {
                backgroundColor: colors.background,
                borderColor: colors.icon,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <IconSymbol name="bell.fill" size={20} color={colors.tint} />
            <ThemedText type="default" style={styles.helpTitle}>
              Centre d'aide
            </ThemedText>
            <IconSymbol name="chevron.right" size={20} color={colors.icon} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.helpItem,
              {
                backgroundColor: colors.background,
                borderColor: colors.icon,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <IconSymbol name="paperplane.fill" size={20} color={colors.tint} />
            <ThemedText type="default" style={styles.helpTitle}>
              Nous contacter
            </ThemedText>
            <IconSymbol name="chevron.right" size={20} color={colors.icon} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.helpItem,
              {
                backgroundColor: colors.background,
                borderColor: colors.icon,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <IconSymbol name="gearshape.fill" size={20} color={colors.tint} />
            <ThemedText type="default" style={styles.helpTitle}>
              À propos de l'app
            </ThemedText>
            <IconSymbol name="chevron.right" size={20} color={colors.icon} />
          </Pressable>
        </View>

        {/* Logout Button */}
        <View style={styles.section}>
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <ThemedText type="defaultSemiBold" style={styles.logoutText}>
              Se déconnecter
            </ThemedText>
          </Pressable>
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
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 24,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 12,
  },
  editButton: {
    padding: 8,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
  },
  addButton: {
    padding: 8,
  },
  itemsList: {
    gap: 12,
  },
  addressItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  addressInfo: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 14,
    marginBottom: 2,
  },
  addressText: {
    fontSize: 12,
  },
  paymentItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentType: {
    fontSize: 14,
    marginBottom: 2,
  },
  paymentNumber: {
    fontSize: 12,
  },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  defaultText: {
    fontSize: 11,
    fontWeight: "500",
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  settingTitle: {
    fontSize: 14,
  },
  toggleButton: {
    width: 50,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  helpItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  helpTitle: {
    flex: 1,
    fontSize: 14,
  },
  logoutButton: {
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E74C3C",
    minHeight: 50,
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
});
