export type TranslationToken = {
  source: string;
  english: string;
  matched: boolean;
};

export type TranslationResult = {
  english: string;
  confidence: number;
  tokens: TranslationToken[];
};

const PHRASE_DICTIONARY: Record<string, string> = {
  "blip blop zazz": "hello world team",
  "grib narf plonk": "we need support now",
  "wazza floom drak?": "are you available now?",
  "snorf tikka blim": "please send the update",
  "drizz nox parp": "the task is complete",
};

const TOKEN_DICTIONARY: Record<string, string> = {
  blip: "hello",
  blop: "world",
  zazz: "team",
  grib: "we",
  narf: "need",
  plonk: "support",
  wazza: "are",
  floom: "you",
  drak: "available",
  snorf: "please",
  tikka: "send",
  blim: "update",
  drizz: "task",
  nox: "is",
  parp: "complete",
  klorp: "urgent",
  vree: "message",
  zippa: "thank",
  mork: "you",
  frand: "friend",
  sprok: "system",
  glint: "running",
  whirr: "stable",
};

const LIVE_GIBBERLINK_SAMPLES = [
  "blip blop zazz",
  "snorf tikka blim",
  "grib narf plonk klorp",
  "wazza floom drak?",
  "sprok glint whirr",
  "drizz nox parp",
  "zippa mork frand",
];

const stripEdgePunctuation = (token: string): { core: string; prefix: string; suffix: string } => {
  const prefixMatch = token.match(/^[^a-zA-Z0-9]+/);
  const suffixMatch = token.match(/[^a-zA-Z0-9]+$/);

  const prefix = prefixMatch?.[0] ?? "";
  const suffix = suffixMatch?.[0] ?? "";
  const core = token.slice(prefix.length, token.length - suffix.length);

  return { core, prefix, suffix };
};

const normalizeToken = (token: string): string =>
  token
    .toLowerCase()
    .replace(/(.)\1{2,}/g, "$1$1")
    .replace(/zz/g, "z");

const translateToken = (rawToken: string): TranslationToken => {
  const { core, prefix, suffix } = stripEdgePunctuation(rawToken);
  const normalized = normalizeToken(core);

  if (!core) {
    return {
      source: rawToken,
      english: rawToken,
      matched: true,
    };
  }

  const exact = TOKEN_DICTIONARY[core.toLowerCase()] ?? TOKEN_DICTIONARY[normalized];
  if (exact) {
    return {
      source: rawToken,
      english: `${prefix}${exact}${suffix}`,
      matched: true,
    };
  }

  return {
    source: rawToken,
    english: `${prefix}[${core.toLowerCase()}]${suffix}`,
    matched: false,
  };
};

export const getLiveGibberlinkSamples = (): string[] => [...LIVE_GIBBERLINK_SAMPLES];

export const translateGibberlink = (input: string): TranslationResult => {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      english: "",
      confidence: 0,
      tokens: [],
    };
  }

  const phraseTranslation = PHRASE_DICTIONARY[trimmed.toLowerCase()];
  if (phraseTranslation) {
    return {
      english: phraseTranslation,
      confidence: 100,
      tokens: trimmed.split(/\s+/).map((token) => ({
        source: token,
        english: token,
        matched: true,
      })),
    };
  }

  const parts = trimmed.split(/\s+/);
  const tokens = parts.map(translateToken);

  const meaningfulTokens = tokens.filter((token) => token.source.replace(/[^a-zA-Z0-9]/g, ""));
  const matchedCount = meaningfulTokens.filter((token) => token.matched).length;
  const confidence = meaningfulTokens.length === 0 ? 0 : Math.round((matchedCount / meaningfulTokens.length) * 100);

  return {
    english: tokens.map((token) => token.english).join(" "),
    confidence,
    tokens,
  };
};
