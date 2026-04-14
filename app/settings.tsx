// app/settings.tsx — Settings screen (pushed from home gear icon)
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LanguagePairDisplay } from '@/components/LanguagePairDisplay';
import { Toast } from '@/components/Toast';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/hooks/useToast';
import { getDatabase } from '@/db/database';
import { settingsStyles as styles } from '@/screens/SettingsScreenStyles';
import { strings } from '@/constants/strings';
import { colors } from '@/constants/design';

export default function SettingsScreen() {
  const router = useRouter();
  const { sourceConfig, targetConfig, setLanguagePair } = useLanguage();
  const { toast, showToast, hideToast } = useToast();

  const handleSwap = async () => {
    try {
      await setLanguagePair(targetConfig.code, sourceConfig.code);
    } catch {
      showToast(strings.failedToSaveLanguage, 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{strings.settings}</Text>
      </View>

      <Text style={styles.sectionLabel}>{strings.languagePair}</Text>
      <LanguagePairDisplay
        sourceConfig={sourceConfig}
        targetConfig={targetConfig}
        onSwap={handleSwap}
      />

      <Text style={styles.sectionLabel}>{strings.changeLanguage}</Text>
      <View style={styles.card}>
        <Pressable
          style={styles.row}
          onPress={() => router.push('/settings/language')}
        >
          <Text style={styles.rowFlag}>{sourceConfig.flag}</Text>
          <Text style={styles.rowLabel}>{strings.learningFrom}</Text>
          <Text style={styles.rowValue}>{sourceConfig.name}</Text>
          <Text style={styles.rowArrow}>{'\u203A'}</Text>
        </Pressable>
        <Pressable
          style={[styles.row, styles.rowBorder]}
          onPress={() => router.push('/settings/language')}
        >
          <Text style={styles.rowFlag}>{targetConfig.flag}</Text>
          <Text style={styles.rowLabel}>{strings.translatingTo}</Text>
          <Text style={styles.rowValue}>{targetConfig.name}</Text>
          <Text style={styles.rowArrow}>{'\u203A'}</Text>
        </Pressable>
      </View>
      <Pressable
        style={[styles.row, { marginTop: 32, borderRadius: 12, backgroundColor: 'rgba(255,0,0,0.08)', borderWidth: 1, borderColor: 'rgba(255,0,0,0.2)' }]}
        onPress={async () => {
          try {
            const db = await getDatabase();
            await db.runAsync("DELETE FROM settings WHERE key = 'onboarding_complete'");
            showToast('Onboarding reset. Restart the app.', 'success');
          } catch {
            showToast('Failed to reset', 'error');
          }
        }}
      >
        <Text style={[styles.rowLabel, { color: colors.error }]}>Reset Onboarding</Text>
      </Pressable>
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onDismiss={hideToast}
      />
    </SafeAreaView>
  );
}
