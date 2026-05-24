import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Topic, WordCard, defaultTopics, createCard, createTopic } from '@/services/mockData';

const STORAGE_KEY = 'flashlingo_topics';

interface AppContextType {
  topics: Topic[];
  addTopic: (name: string, description: string) => void;
  deleteTopic: (topicId: string) => void;
  toggleMemorized: (topicId: string, cardId: string) => void;
  addCardsToTopic: (topicId: string, cards: { foreign: string; translation: string }[]) => void;
  resetTopicProgress: (topicId: string) => void;
  getUnmemorizedCards: (topicId: string) => WordCard[];
  getMemorizedCards: () => { topic: Topic; cards: WordCard[] }[];
  getTotalStats: () => { total: number; memorized: number; topics: number };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((data) => {
      if (data) {
        try {
          setTopics(JSON.parse(data));
        } catch {
          setTopics(defaultTopics);
        }
      } else {
        setTopics(defaultTopics);
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
    }
  }, [topics, loaded]);

  const addTopic = useCallback((name: string, description: string) => {
    const colorIndex = Math.floor(Math.random() * 10);
    const newTopic = createTopic(name, description, colorIndex, []);
    setTopics((prev) => [...prev, newTopic]);
  }, []);

  const deleteTopic = useCallback((topicId: string) => {
    setTopics((prev) => prev.filter((t) => t.id !== topicId));
  }, []);

  const toggleMemorized = useCallback((topicId: string, cardId: string) => {
    setTopics((prev) =>
      prev.map((topic) => {
        if (topic.id !== topicId) return topic;
        return {
          ...topic,
          cards: topic.cards.map((card) =>
            card.id === cardId ? { ...card, memorized: !card.memorized } : card
          ),
        };
      })
    );
  }, []);

  const addCardsToTopic = useCallback(
    (topicId: string, cards: { foreign: string; translation: string }[]) => {
      setTopics((prev) =>
        prev.map((topic) => {
          if (topic.id !== topicId) return topic;
          const newCards = cards.map((c) => createCard(c.foreign, c.translation));
          return { ...topic, cards: [...topic.cards, ...newCards] };
        })
      );
    },
    []
  );

  const resetTopicProgress = useCallback((topicId: string) => {
    setTopics((prev) =>
      prev.map((topic) => {
        if (topic.id !== topicId) return topic;
        return {
          ...topic,
          cards: topic.cards.map((card) => ({ ...card, memorized: false })),
        };
      })
    );
  }, []);

  const getUnmemorizedCards = useCallback(
    (topicId: string): WordCard[] => {
      const topic = topics.find((t) => t.id === topicId);
      if (!topic) return [];
      return topic.cards.filter((c) => !c.memorized);
    },
    [topics]
  );

  const getMemorizedCards = useCallback((): { topic: Topic; cards: WordCard[] }[] => {
    return topics
      .map((topic) => ({
        topic,
        cards: topic.cards.filter((c) => c.memorized),
      }))
      .filter((group) => group.cards.length > 0);
  }, [topics]);

  const getTotalStats = useCallback((): { total: number; memorized: number; topics: number } => {
    let total = 0;
    let memorized = 0;
    topics.forEach((t) => {
      total += t.cards.length;
      memorized += t.cards.filter((c) => c.memorized).length;
    });
    return { total, memorized, topics: topics.length };
  }, [topics]);

  return (
    <AppContext.Provider
      value={{
        topics,
        addTopic,
        deleteTopic,
        toggleMemorized,
        addCardsToTopic,
        resetTopicProgress,
        getUnmemorizedCards,
        getMemorizedCards,
        getTotalStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
