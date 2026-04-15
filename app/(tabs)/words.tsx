// app/(tabs)/words.tsx — My Words screen with Words/Phrases tabs
import React, { useState, useCallback } from 'react';
import { View, FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TabSwitcher } from '@/components/TabSwitcher';
import { WordListItem } from '@/components/WordListItem';
import { PhraseListItem } from '@/components/PhraseListItem';
import { WordCard } from '@/components/WordCard';
import { PhraseCard } from '@/components/PhraseCard';
import { BottomSheet } from '@/components/BottomSheet';
import { ActionMenu } from '@/components/ActionMenu';
import { Toast } from '@/components/Toast';
import { useWords } from '@/hooks/useWords';
import { usePhrases } from '@/hooks/usePhrases';
import { useToast } from '@/hooks/useToast';
import { SOURCE_LANG, TARGET_LANG } from '@/constants/languagePair';
import type { Word, Phrase } from '@/types/database';
import { wordsScreenStyles as styles } from '@/screens/WordsScreenStyles';
import { strings } from '@/constants/strings';

const TABS = ['Words', 'Phrases'];

export default function WordsScreen() {
  const [activeTab, setActiveTab] = useState(0);
  const { words, isLoading: wordsLoading, error: wordsError, refresh: refreshWords, deleteWord, updateStatus } = useWords(SOURCE_LANG, TARGET_LANG);
  const { phrases, isLoading: phrasesLoading, error: phrasesError, refresh: refreshPhrases, deletePhrase } = usePhrases(SOURCE_LANG, TARGET_LANG);
  const { toast, showToast, hideToast } = useToast();
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [selectedPhrase, setSelectedPhrase] = useState<Phrase | null>(null);
  const [actionTarget, setActionTarget] = useState<{ type: 'word'; item: Word } | { type: 'phrase'; item: Phrase } | null>(null);

  useFocusEffect(useCallback(() => { refreshWords(); refreshPhrases(); }, [refreshWords, refreshPhrases]));

  const handleWordActions = useCallback((word: Word) => {
    return [
      { label: strings.markAsLearning, onPress: async () => {
        try { await updateStatus(word.id, 'learning'); showToast(strings.markedAsLearning); }
        catch { showToast(strings.failedToUpdateStatus, 'error'); }
      } },
      { label: strings.markAsMastered, onPress: async () => {
        try { await updateStatus(word.id, 'mastered'); showToast(strings.markedAsMastered); }
        catch { showToast(strings.failedToUpdateStatus, 'error'); }
      } },
      { label: strings.delete, onPress: async () => {
        try { await deleteWord(word.id); showToast(strings.wordDeleted); }
        catch { showToast(strings.failedToDeleteWord, 'error'); }
      }, destructive: true },
    ];
  }, [updateStatus, deleteWord, showToast]);

  const handlePhraseActions = useCallback((phrase: Phrase) => {
    return [
      { label: strings.delete, onPress: async () => {
        try { await deletePhrase(phrase.id); showToast(strings.phraseDeleted); }
        catch { showToast(strings.failedToDeletePhrase, 'error'); }
      }, destructive: true },
    ];
  }, [deletePhrase, showToast]);

  const parseExamples = (json: string): string[] => {
    try { const parsed = JSON.parse(json); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
  };

  const renderSeparator = () => <View style={styles.separator} />;

  const renderEmpty = (msg: string, error: string | null) => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>{error ? `Failed to load. ${error}` : msg}</Text>
    </View>
  );

  const openWord = (item: Word) => { setSelectedWord(item); setSelectedPhrase(null); setActionTarget(null); };
  const openPhrase = (item: Phrase) => { setSelectedPhrase(item); setSelectedWord(null); setActionTarget(null); };
  const openWordAction = (item: Word) => { setActionTarget({ type: 'word', item }); setSelectedWord(null); setSelectedPhrase(null); };
  const openPhraseAction = (item: Phrase) => { setActionTarget({ type: 'phrase', item }); setSelectedWord(null); setSelectedPhrase(null); };

  return (
    <ScreenContainer>
      <Text style={styles.title}>{strings.myWords}</Text>
      <TabSwitcher tabs={TABS} activeIndex={activeTab} onTabChange={setActiveTab} />
      {activeTab === 0 ? (
        <FlatList
          data={words}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <WordListItem word={item} onPress={() => openWord(item)} onLongPress={() => openWordAction(item)} />
          )}
          ItemSeparatorComponent={renderSeparator}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty(strings.emptyWords, wordsError)}
          onRefresh={refreshWords}
          refreshing={wordsLoading}
        />
      ) : (
        <FlatList
          data={phrases}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PhraseListItem phrase={item} onPress={() => openPhrase(item)} onLongPress={() => openPhraseAction(item)} />
          )}
          ItemSeparatorComponent={renderSeparator}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty(strings.emptyPhrases, phrasesError)}
          onRefresh={refreshPhrases}
          refreshing={phrasesLoading}
        />
      )}
      <BottomSheet visible={!!selectedWord} onDismiss={() => setSelectedWord(null)}>
        {selectedWord && (
          <WordCard word={selectedWord.word} wordTarget={selectedWord.word_target} definition={selectedWord.definition} translation={selectedWord.translation} examples={parseExamples(selectedWord.examples)} status={selectedWord.status} onClose={() => setSelectedWord(null)} />
        )}
      </BottomSheet>
      <BottomSheet visible={!!selectedPhrase} onDismiss={() => setSelectedPhrase(null)}>
        {selectedPhrase && (
          <PhraseCard originalText={selectedPhrase.original_text} translation={selectedPhrase.translation} contextNote={selectedPhrase.context_note ?? ''} onClose={() => setSelectedPhrase(null)} />
        )}
      </BottomSheet>
      <ActionMenu
        visible={!!actionTarget}
        onDismiss={() => setActionTarget(null)}
        actions={actionTarget?.type === 'word' ? handleWordActions(actionTarget.item) : actionTarget?.type === 'phrase' ? handlePhraseActions(actionTarget.item) : []}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onDismiss={hideToast} />
    </ScreenContainer>
  );
}
