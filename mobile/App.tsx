import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  getLiveGibberlinkSamples,
  translateGibberlink,
  type TranslationResult,
} from "./src/services/gibberlinkTranslator";

type TranslationHistoryItem = {
  id: string;
  source: string;
  result: TranslationResult;
};

const MAX_HISTORY_ITEMS = 6;
const LIVE_TICK_MS = 1400;

export default function App() {
  const liveSamples = useMemo(() => getLiveGibberlinkSamples(), []);
  const [gibberlinkText, setGibberlinkText] = useState("");
  const [liveMode, setLiveMode] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);

  const liveIndexRef = useRef(0);
  const lastCapturedSourceRef = useRef("");

  const translation = useMemo(() => translateGibberlink(gibberlinkText), [gibberlinkText]);

  useEffect(() => {
    if (!liveMode) {
      return;
    }

    const interval = setInterval(() => {
      const nextSample = liveSamples[liveIndexRef.current % liveSamples.length];
      liveIndexRef.current += 1;
      setGibberlinkText((previous) => (previous ? `${previous} ${nextSample}` : nextSample));
    }, LIVE_TICK_MS);

    return () => clearInterval(interval);
  }, [liveMode, liveSamples]);

  useEffect(() => {
    const source = gibberlinkText.trim();
    if (!source || source === lastCapturedSourceRef.current) {
      return;
    }

    lastCapturedSourceRef.current = source;
    setHistory((previous) => {
      const newItem: TranslationHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        source,
        result: translation,
      };
      return [newItem, ...previous].slice(0, MAX_HISTORY_ITEMS);
    });
  }, [gibberlinkText, translation]);

  const insertSample = () => {
    const nextSample = liveSamples[liveIndexRef.current % liveSamples.length];
    liveIndexRef.current += 1;
    setGibberlinkText(nextSample);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Gibberlink Live Translator</Text>
        <Text style={styles.subtitle}>Real-time Gibberlink to English for iOS and Android</Text>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Incoming Gibberlink</Text>
            <View style={[styles.badge, translation.confidence >= 65 ? styles.badgeGood : styles.badgeWarn]}>
              <Text style={styles.badgeText}>Confidence {translation.confidence}%</Text>
            </View>
          </View>
          <TextInput
            style={styles.input}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Type or stream gibberlink text..."
            placeholderTextColor="#7f93ad"
            value={gibberlinkText}
            onChangeText={setGibberlinkText}
          />
          <View style={styles.actionsRow}>
            <Pressable style={styles.buttonSecondary} onPress={() => setGibberlinkText("")}>
              <Text style={styles.buttonSecondaryLabel}>Clear</Text>
            </Pressable>
            <Pressable style={styles.buttonSecondary} onPress={insertSample}>
              <Text style={styles.buttonSecondaryLabel}>Sample</Text>
            </Pressable>
            <Pressable
              style={[styles.buttonPrimary, liveMode ? styles.buttonDanger : null]}
              onPress={() => setLiveMode((previous) => !previous)}
            >
              <Text style={styles.buttonPrimaryLabel}>{liveMode ? "Stop Live Mode" : "Start Live Mode"}</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>English Translation</Text>
          <Text style={styles.outputText}>
            {translation.english || "Your translated English text appears here in real time."}
          </Text>
          <Text style={styles.metaText}>
            Unknown words are bracketed so users can quickly spot uncertain tokens.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Recent Translations</Text>
          {history.length === 0 ? (
            <Text style={styles.metaText}>No translations yet.</Text>
          ) : (
            history.map((item) => (
              <View key={item.id} style={styles.historyItem}>
                <Text style={styles.historySource}>{item.source}</Text>
                <Text style={styles.historyArrow}>{"->"}</Text>
                <Text style={styles.historyTarget}>{item.result.english || "-"}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#071120",
  },
  content: {
    padding: 16,
    gap: 14,
  },
  title: {
    color: "#f4f8ff",
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    color: "#b9c8df",
    fontSize: 14,
    marginTop: -2,
  },
  card: {
    backgroundColor: "#12233b",
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: "#223d63",
  },
  sectionTitle: {
    color: "#e8f0ff",
    fontSize: 16,
    fontWeight: "600",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeGood: {
    backgroundColor: "#1f7a4f",
  },
  badgeWarn: {
    backgroundColor: "#956b1f",
  },
  badgeText: {
    color: "#fdfcfb",
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    minHeight: 120,
    color: "#f4f8ff",
    borderWidth: 1,
    borderColor: "#385a88",
    borderRadius: 10,
    padding: 12,
    textAlignVertical: "top",
    backgroundColor: "#0f1d31",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  buttonPrimary: {
    backgroundColor: "#3a6eea",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
  },
  buttonDanger: {
    backgroundColor: "#cb4a4a",
  },
  buttonPrimaryLabel: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 13,
  },
  buttonSecondary: {
    backgroundColor: "#233752",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
  },
  buttonSecondaryLabel: {
    color: "#d6e3ff",
    fontWeight: "600",
    fontSize: 13,
  },
  outputText: {
    color: "#f4f8ff",
    fontSize: 22,
    fontWeight: "500",
    lineHeight: 31,
  },
  metaText: {
    color: "#adc0dc",
    fontSize: 12,
  },
  historyItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#203652",
    gap: 2,
  },
  historySource: {
    color: "#a6bbdc",
    fontSize: 12,
  },
  historyArrow: {
    color: "#618bc7",
    fontSize: 12,
  },
  historyTarget: {
    color: "#eef3ff",
    fontSize: 13,
    fontWeight: "500",
  },
});
