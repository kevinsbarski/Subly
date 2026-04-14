// app/(tabs)/index.tsx — Home screen: S3 Mini Nebula centered design
import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Platform, KeyboardAvoidingView, ActivityIndicator, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScanCircle } from '@/components/ScanCircle';
import { StatsRow } from '@/components/StatsRow';
import { WordSearchBar } from '@/components/WordSearchBar';
import { WordCard } from '@/components/WordCard';
import { BottomSheet } from '@/components/BottomSheet';
import { Toast } from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import { useEditMode } from '@/hooks/useEditMode';
import { useHomeLookup } from '@/hooks/useHomeLookup';
import { useRecentScreenshots } from '@/hooks/useRecentScreenshots';
import { pickImage, takePhoto, PickResult } from '@/services/imagePicker';
import { extractText } from '@/services/ocrService';
import { saveScreenshot } from '@/services/screenshotService';
import { homeScreenStyles as styles } from '@/screens/HomeScreenStyles';
import { colors } from '@/constants/design';
import { strings } from '@/constants/strings';

export default function HomeScreen() {
  const router = useRouter();
  const { toast, showToast, hideToast } = useToast();
  const { screenshots, statusCounts, error: loadError, refresh } = useRecentScreenshots();
  const [processing, setProcessing] = useState(false);
  const edit = useEditMode(refresh, showToast);
  const lookup = useHomeLookup(showToast, refresh);

  const processImage = async (getImage: () => Promise<PickResult | null>) => {
    setProcessing(true);
    try {
      const picked = await getImage();
      if (!picked) { setProcessing(false); return; }
      const ocrResult = await extractText(picked.base64);
      if (ocrResult.error) { showToast(ocrResult.error, 'error'); setProcessing(false); return; }
      if (!ocrResult.text) { showToast(strings.noSubtitleDetected, 'error'); setProcessing(false); return; }
      const shot = await saveScreenshot(ocrResult.text, picked.uri);
      refresh();
      router.push({ pathname: '/ocr-result', params: { text: ocrResult.text, screenshotId: shot.id } });
    } catch (e) {
      showToast(e instanceof Error ? e.message : strings.failedToProcessImage, 'error');
    } finally {
      setProcessing(false);
    }
  };
  const handlePick = () => processImage(pickImage);
  const handleCamera = () => processImage(takePhoto);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={{ alignItems: 'flex-end', paddingVertical: 4 }}>
        <Pressable onPress={() => router.push('/settings')} hitSlop={8}>
          <Ionicons name="settings-outline" size={22} color={colors.primary} />
        </Pressable>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        onStartShouldSetResponder={() => { Keyboard.dismiss(); return false; }}>
        <View style={styles.contentCenter}>
          <ScanCircle onGallery={handlePick} onCamera={handleCamera} processing={processing} />
          <StatsRow
            saved={statusCounts.saved}
            mastered={statusCounts.mastered}
            learning={statusCounts.learning}
          />
          <WordSearchBar
            value={lookup.query}
            onChangeText={lookup.setQuery}
            onSubmit={lookup.submit}
            loading={lookup.isLoading}
          />
        </View>
      </KeyboardAvoidingView>

      <View style={styles.bottomSection}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.sectionTitle}>{strings.recent}</Text>
          {screenshots.length > 0 && (
            <Pressable onPress={edit.editMode ? edit.exitEdit : edit.enterEdit}>
              <Text style={[styles.editLink, { color: edit.editMode ? colors.primary : colors.error }]}>
                {edit.editMode ? strings.done : strings.edit}
              </Text>
            </Pressable>
          )}
        </View>
        {loadError ? (
          <Text style={styles.emptyText}>{loadError}</Text>
        ) : screenshots.length === 0 ? (
          <Text style={styles.emptyText}>{strings.emptyScreenshots}</Text>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {screenshots.map((s) => {
                const selected = edit.selectedIds.has(s.id);
                return (
                  <Pressable key={s.id}
                    style={[styles.screenshotCard, edit.editMode && selected && styles.selectedCard]}
                    onPress={edit.editMode ? () => edit.toggleSelect(s.id) : () => router.push({
                      pathname: '/ocr-result', params: { text: s.raw_text, screenshotId: s.id },
                    })}
                    renderToHardwareTextureAndroid={Platform.OS === 'android'}
                  >
                    {edit.editMode && (
                      <View style={[styles.selectCircle, {
                        borderColor: selected ? colors.primary : colors.glassBorder,
                        backgroundColor: selected ? colors.primary : 'transparent',
                      }]}>
                        {selected && <Text style={styles.selectCheck}>{'check'}</Text>}
                      </View>
                    )}
                    <Text style={[styles.screenshotText, edit.editMode && { paddingTop: 22 }]} numberOfLines={3}>
                      {s.raw_text}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            {edit.editMode && (
              <View style={styles.editBar}>
                <Pressable style={[styles.editBtn, { backgroundColor: colors.errorBgSubtle }]}
                  onPress={edit.deleteSelected} disabled={edit.selectedIds.size === 0}>
                  <Text style={[styles.editBtnLabel, { color: colors.error, opacity: edit.selectedIds.size === 0 ? 0.4 : 1 }]}>
                    {strings.deleteCount(edit.selectedIds.size)}
                  </Text>
                </Pressable>
                <Pressable style={[styles.editBtn, { backgroundColor: colors.primaryBgSubtle }]}
                  onPress={() => edit.selectAll(screenshots.map((s) => s.id))}>
                  <Text style={[styles.editBtnLabel, { color: colors.primary }]}>{strings.selectAll}</Text>
                </Pressable>
              </View>
            )}
          </>
        )}
      </View>

      <BottomSheet visible={lookup.sheetVisible} onDismiss={lookup.dismiss}>
        {lookup.isLoading && <View style={styles.lookupLoading}><ActivityIndicator color={colors.primary} /></View>}
        {lookup.wordResult && <WordCard word={lookup.submittedWord} wordTarget={lookup.wordResult.word_target}
          definition={lookup.wordResult.definition} translation={lookup.wordResult.translation}
          examples={lookup.wordResult.examples} showActions onSave={lookup.handleSave} onSkip={lookup.dismiss} />}
      </BottomSheet>
      <Toast message={toast.message} type={toast.type} visible={toast.visible}
        onDismiss={hideToast} />
    </SafeAreaView>
  );
}
