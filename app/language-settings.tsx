import { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Language = 'fr' | 'en';

interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
}

const LANGUAGES: LanguageOption[] = [
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
  },
];

export default function LanguageSettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('fr');
  const [loading, setLoading] = useState(true);

  // Load saved language preference
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const saved = await AsyncStorage.getItem('app_language');
        if (saved) {
          setSelectedLanguage(saved as Language);
        }
      } catch (error) {
        console.error('Load language error:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLanguage();
  }, []);

  const handleLanguageSelect = async (language: Language) => {
    try {
      setSelectedLanguage(language);
      await AsyncStorage.setItem('app_language', language);
      
      // Emit event to update app language globally
      // In production, use a context or state management solution
      console.log(`Language changed to: ${language}`);
    } catch (error) {
      console.error('Save language error:', error);
    }
  };

  const handleConfirm = () => {
    router.back();
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Chargement...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title">Langue</ThemedText>
          <ThemedText style={styles.subtitle}>
            Sélectionnez votre langue préférée
          </ThemedText>
        </View>

        {/* Language options */}
        <View style={styles.languageList}>
          {LANGUAGES.map((language) => (
            <Pressable
              key={language.code}
              style={[
                styles.languageOption,
                selectedLanguage === language.code && styles.languageOptionSelected,
              ]}
              onPress={() => handleLanguageSelect(language.code)}
            >
              <View style={styles.languageContent}>
                <ThemedText style={styles.flag}>{language.flag}</ThemedText>
                <View style={styles.languageInfo}>
                  <ThemedText type="defaultSemiBold" style={styles.languageName}>
                    {language.nativeName}
                  </ThemedText>
                  <ThemedText style={styles.languageEnglish}>
                    {language.name}
                  </ThemedText>
                </View>
              </View>

              {/* Checkmark */}
              {selectedLanguage === language.code && (
                <View style={styles.checkmark}>
                  <ThemedText style={styles.checkmarkText}>✓</ThemedText>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        {/* Info section */}
        <View style={styles.infoSection}>
          <ThemedText type="subtitle">À propos</ThemedText>
          <ThemedText style={styles.infoText}>
            Votre préférence de langue sera sauvegardée et appliquée à toute l'application.
          </ThemedText>
        </View>
      </ScrollView>

      {/* Confirm button */}
      <Pressable style={styles.confirmButton} onPress={handleConfirm}>
        <ThemedText style={styles.confirmButtonText}>Confirmer</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  content: {
    flex: 1,
  },
  header: {
    marginBottom: 24,
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  languageList: {
    gap: 12,
    marginBottom: 24,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#eee',
    borderRadius: 12,
    backgroundColor: '#f9f9f9',
  },
  languageOptionSelected: {
    borderColor: '#2ECC71',
    backgroundColor: '#f0fdf4',
  },
  languageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  flag: {
    fontSize: 32,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    marginBottom: 4,
  },
  languageEnglish: {
    fontSize: 12,
    color: '#999',
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2ECC71',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  infoSection: {
    backgroundColor: '#f0fdf4',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
  confirmButton: {
    backgroundColor: '#2ECC71',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
