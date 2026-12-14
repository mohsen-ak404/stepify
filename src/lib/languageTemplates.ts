import { EXITWEST_AEF_STARTER_BOOK } from '@/lib/exitwest';
import { generateId } from '@/lib/utils';
import type {
  Difficulty,
  LanguageMeta,
  RoadmapCategory,
  TaskItem,
  VocabItem,
  WorkbookExercise,
} from '@/types/stepify';

export interface LanguageLessonSeed {
  title: string;
  phase: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  grammarSummary: string;
  readingPassage: string;
  vocabItems: Array<Omit<VocabItem, 'id' | 'mastered'>>;
  workbookExercises?: WorkbookExercise[];
  lessonUrl?: string;
}

export interface LanguageBookTemplate {
  id: string;
  name: string;
  color: string;
  languageMeta: LanguageMeta;
  lessons: LanguageLessonSeed[];
}

export const LANGUAGE_STARTER_BOOKS: LanguageBookTemplate[] = [
  {
    id: 'lang_de_a1_starter',
    name: 'German Starter — A1',
    color: '#F59E0B',
    languageMeta: {
      targetLanguage: 'de',
      level: 'A1',
      bookTitle: 'German Starter — A1',
      description:
        'Essential German A1 nouns with der/die/das articles, café conversations, and everyday travel survival.',
    },
    lessons: [
      {
        title: 'Everyday Objects at Home',
        phase: 'Chapter 1: Everyday Objects',
        difficulty: 'easy',
        estimatedMinutes: 20,
        grammarSummary:
          'German nouns always carry a grammatical gender: der (masculine), die (feminine), or das (neuter), and every noun is capitalized. Pair the article with the noun from day one: "der Tisch" (nominative) changes to "den Tisch" as a direct object (accusative), whereas "die" and "das" stay unchanged.',
        readingPassage:
          'Mein Zimmer ist klein, aber sehr hell. Am Fenster steht ein großer Tisch mit einer Lampe. Auf dem Tisch liegt mein Buch, und mein Schlüssel liegt neben der Tür.',
        vocabItems: [
          {
            word: 'Tisch',
            article: 'der',
            meaning: 'میز / table, desk',
            example: 'Das Buch liegt auf dem Tisch.',
            collocations: ['auf dem Tisch', 'am Tisch sitzen'],
            emoji: '🪑',
            level: 'A1',
          },
          {
            word: 'Buch',
            article: 'das',
            meaning: 'کتاب / book',
            example: 'Ich lese jeden Abend ein deutsches Buch.',
            collocations: ['ein Buch lesen', 'ein Buch aufschlagen'],
            emoji: '📖',
            level: 'A1',
          },
          {
            word: 'Lampe',
            article: 'die',
            meaning: 'چراغ، آباژور / lamp',
            example: 'Die Lampe macht das Zimmer warm und gemütlich.',
            collocations: ['die Lampe anmachen', 'unter der Lampe'],
            emoji: '💡',
            level: 'A1',
          },
          {
            word: 'Schlüssel',
            article: 'der',
            meaning: 'کلید / key',
            example: 'Wo ist mein Schlüssel für die Wohnung?',
            collocations: ['den Schlüssel suchen', 'Schlüssel vergessen'],
            emoji: '🔑',
            level: 'A1',
          },
          {
            word: 'Fenster',
            article: 'das',
            meaning: 'پنجره / window',
            example: 'Bitte mach das Fenster auf, es ist warm.',
            collocations: ['das Fenster öffnen', 'am Fenster stehen'],
            emoji: '🪟',
            level: 'A1',
          },
        ],
      },
      {
        title: 'Ordering Food & Café Basics',
        phase: 'Chapter 2: Food & Café',
        difficulty: 'easy',
        estimatedMinutes: 25,
        grammarSummary:
          'Use "Ich möchte..." ("I would like...") for polite café and bakery orders. After verbs like "haben", "nehmen", and "trinken", masculine articles change from "der/ein" to "den/einen" (e.g., "Ich nehme einen Kaffee").',
        readingPassage:
          'Guten Morgen! Ich möchte bitte einen Kaffee mit Milch und ein frisches Brot. Zum Mittagessen nehme ich auch einen Apfel und stilles Wasser. Entschuldigung, die Rechnung bitte!',
        vocabItems: [
          {
            word: 'Kaffee',
            article: 'der',
            meaning: 'قهوه / coffee',
            example: 'Ich trinke morgens gern einen schwarzen Kaffee.',
            collocations: ['einen Kaffee bestellen', 'schwarzer Kaffee'],
            emoji: '☕',
            level: 'A1',
          },
          {
            word: 'Wasser',
            article: 'das',
            meaning: 'آب / water',
            example: 'Ein Glas Wasser ohne Kohlensäure, bitte.',
            collocations: ['stilles Wasser', 'ein Glas Wasser'],
            emoji: '💧',
            level: 'A1',
          },
          {
            word: 'Brot',
            article: 'das',
            meaning: 'نان / bread',
            example: 'Das Brot aus dieser Bäckerei schmeckt wunderbar.',
            collocations: ['frisches Brot', 'Brot mit Butter'],
            emoji: '🍞',
            level: 'A1',
          },
          {
            word: 'Milch',
            article: 'die',
            meaning: 'شیر / milk',
            example: 'Möchten Sie Milch und Zucker in den Kaffee?',
            collocations: ['kalte Milch', 'Kaffee mit Milch'],
            emoji: '🥛',
            level: 'A1',
          },
          {
            word: 'Apfel',
            article: 'der',
            meaning: 'سیب / apple',
            example: 'Ein roter Apfel ist ein gesunder Snack.',
            collocations: ['einen Apfel essen', 'grüner Apfel'],
            emoji: '🍎',
            level: 'A1',
          },
          {
            word: 'Rechnung',
            article: 'die',
            meaning: 'صورتحساب / bill, check',
            example: 'Entschuldigung, können wir die Rechnung bekommen?',
            collocations: ['die Rechnung bitte', 'die Rechnung bezahlen'],
            emoji: '🧾',
            level: 'A1',
          },
        ],
      },
      {
        title: 'Stations, Tickets & Directions',
        phase: 'Chapter 3: Travel & City',
        difficulty: 'medium',
        estimatedMinutes: 25,
        grammarSummary:
          'Ask location questions with "Wo ist...?" (static place) and direction with "Wohin fährt...?" (movement). Prepositions "zum" (zu + dem) and "zur" (zu + der) connect destinations: "zum Bahnhof", "zur Straße".',
        readingPassage:
          'Ich gehe schnell zum Bahnhof, weil mein Zug um neun Uhr abfährt. Am Automat kaufe ich eine Fahrkarte und suche den Ausgang zur Hauptstraße. Mein Hotel ist direkt neben dem Park.',
        vocabItems: [
          {
            word: 'Bahnhof',
            article: 'der',
            meaning: 'ایستگاه قطار / train station',
            example: 'Der Bahnhof ist zehn Minuten zu Fuß entfernt.',
            collocations: ['zum Bahnhof gehen', 'am Bahnhof warten'],
            emoji: '🚉',
            level: 'A1',
          },
          {
            word: 'Zug',
            article: 'der',
            meaning: 'قطار / train',
            example: 'Der Zug nach Berlin fährt von Gleis vier ab.',
            collocations: ['den Zug nehmen', 'in den Zug einsteigen'],
            emoji: '🚆',
            level: 'A1',
          },
          {
            word: 'Fahrkarte',
            article: 'die',
            meaning: 'بلیط سفر / transit ticket',
            example: 'Vergiss nicht, eine Fahrkarte am Automat zu kaufen.',
            collocations: ['eine Fahrkarte kaufen', 'Fahrkarte entwerten'],
            emoji: '🎫',
            level: 'A1',
          },
          {
            word: 'Straße',
            article: 'die',
            meaning: 'خیابان / street, road',
            example: 'Gehen Sie diese Straße geradeaus weiter.',
            collocations: ['über die Straße gehen', 'ruhige Straße'],
            emoji: '🛣️',
            level: 'A1',
          },
          {
            word: 'Hotel',
            article: 'das',
            meaning: 'هتل / hotel',
            example: 'Das Hotel liegt direkt im Zentrum der Stadt.',
            collocations: ['ein Zimmer im Hotel', 'im Hotel übernachten'],
            emoji: '🏨',
            level: 'A1',
          },
          {
            word: 'Ausgang',
            article: 'der',
            meaning: 'خروجی / exit',
            example: 'Der Ausgang zur U-Bahn ist auf der linken Seite.',
            collocations: ['zum Ausgang gehen', 'Notausgang'],
            emoji: '🚪',
            level: 'A1',
          },
        ],
      },
    ],
  },
  {
    id: 'lang_en_core_a2',
    name: 'English Core — A1 to B1',
    color: '#10B981',
    languageMeta: {
      targetLanguage: 'en',
      level: 'A2',
      bookTitle: 'English Core — A1 to B1',
      description:
        'Practical everyday English building fluency in routines, conversations, errands, and natural expressions.',
    },
    lessons: [
      {
        title: 'Daily Routines & Habits',
        phase: 'Chapter 1: Everyday Life',
        difficulty: 'easy',
        estimatedMinutes: 20,
        grammarSummary:
          'Use the Present Simple with frequency adverbs ("usually", "rarely", "every morning") for habits and schedules. Frequency adverbs go before main verbs ("I usually commute") but after "be" ("I am always on time").',
        readingPassage:
          'Every weekday morning, Sara wakes up at seven and brews a mug of coffee before checking her schedule. She tries to commute early so she has fifteen quiet minutes to organize her top priorities.',
        vocabItems: [
          {
            word: 'routine',
            meaning: 'روال روزانه / regular daily pattern',
            example: 'Keeping a morning routine helps me stay calm and focused.',
            collocations: ['daily routine', 'stick to a routine'],
            emoji: '🗓️',
            level: 'A2',
          },
          {
            word: 'commute',
            meaning: 'رفت‌وآمد به محل کار / travel between home and work',
            example: 'Her morning commute takes twenty minutes by subway.',
            collocations: ['daily commute', 'commute to work'],
            emoji: '🚇',
            level: 'B1',
          },
          {
            word: 'errand',
            meaning: 'کار بیرون از خانه، خرید روزمره / short daily task outside',
            example: 'I need to run a quick errand at the bank before lunch.',
            collocations: ['run an errand', 'catch up on errands'],
            emoji: '🛍️',
            level: 'B1',
          },
          {
            word: 'priority',
            meaning: 'اولویت / something most important first',
            example: 'Finishing the study notes is my top priority today.',
            collocations: ['top priority', 'set priorities'],
            emoji: '🎯',
            level: 'B1',
          },
          {
            word: 'unwind',
            meaning: 'رفع خستگی کردن، آرام شدن / relax after work',
            example: 'After work, he likes to unwind with music and tea.',
            collocations: ['time to unwind', 'unwind after work'],
            emoji: '🍵',
            level: 'B1',
          },
        ],
      },
      {
        title: 'Natural Conversation & Follow-Ups',
        phase: 'Chapter 2: Social & Work Communication',
        difficulty: 'medium',
        estimatedMinutes: 25,
        grammarSummary:
          'Use polite modals ("Could we...", "Would you mind...") and clear time markers ("by Friday", "sometime next week") to sound cooperative without sounding demanding.',
        readingPassage:
          'During coffee break, Liam asked if they could catch up on project feedback. Maya appreciated how clearly he explained his point of view and promised to follow up by Friday afternoon.',
        vocabItems: [
          {
            word: 'catch up',
            meaning: 'گپ زدن و از حال هم باخبر شدن / reconnect & exchange updates',
            example: "Let's grab coffee this weekend and catch up.",
            collocations: ['catch up with friends', 'catch up on emails'],
            emoji: '💬',
            level: 'A2',
          },
          {
            word: 'follow up',
            meaning: 'پیگیری کردن / check back after an earlier step',
            example: 'I will follow up with an email tomorrow morning.',
            collocations: ['follow up on', 'quick follow-up'],
            emoji: '📩',
            level: 'B1',
          },
          {
            word: 'figure out',
            meaning: 'سر درآوردن، راه‌حل پیدا کردن / understand or solve',
            example: 'It took a few tries to figure out the train schedule.',
            collocations: ['figure out how to', 'figure things out'],
            emoji: '🧩',
            level: 'A2',
          },
          {
            word: 'appreciate',
            meaning: 'قدردانی کردن، درک کردن / feel grateful for',
            example: 'I really appreciate your patience while I explain.',
            collocations: ['really appreciate', 'appreciate the feedback'],
            emoji: '🙏',
            level: 'A2',
          },
          {
            word: 'clarify',
            meaning: 'شفاف‌سازی کردن / make something clearer',
            example: 'Could you clarify what time the workshop starts?',
            collocations: ['clarify a question', 'happy to clarify'],
            emoji: '🔍',
            level: 'B1',
          },
        ],
      },
    ],
  },
  {
    id: 'lang_en_devs_b2',
    name: 'English for Developers',
    color: '#6366F1',
    languageMeta: {
      targetLanguage: 'en',
      level: 'B2',
      bookTitle: 'English for Developers',
      description:
        'High-signal engineering English for reading technical RFCs, writing constructive PR reviews, and leading standups.',
    },
    lessons: [
      {
        title: 'Code Reviews & Pull Requests',
        phase: 'Chapter 1: Team Engineering Communication',
        difficulty: 'medium',
        estimatedMinutes: 25,
        grammarSummary:
          'Effective code review feedback separates the code from the author. Frame suggestions with collaborative phrasing ("Consider extracting...", "Nit:", "What happens if...") instead of blunt imperatives.',
        readingPassage:
          'This pull request cleans up our database adapter and eliminates a subtle race condition during hydration. Left one minor nit on naming, otherwise looks good to merge once tests are green.',
        vocabItems: [
          {
            word: 'refactor',
            meaning: 'بازآرایی کد بدون تغییر رفتار / restructure code cleanly',
            example: 'Let us refactor the validation logic into a shared helper.',
            collocations: ['incremental refactor', 'refactor into a helper'],
            emoji: '🛠️',
            level: 'B2',
          },
          {
            word: 'edge case',
            meaning: 'حالت مرزی یا غیرمعمول / unusual boundary condition',
            example: 'Empty arrays are an edge case we should unit test.',
            collocations: ['handle edge cases', 'cover an edge case'],
            emoji: '📐',
            level: 'B2',
          },
          {
            word: 'idempotent',
            meaning: 'تکرارپذیر بدون اثر جانبی اضافه / safe to repeat with same outcome',
            example: 'Make the retry endpoint idempotent so duplicate clicks are harmless.',
            collocations: ['idempotent operation', 'idempotent API'],
            emoji: '🔁',
            level: 'C1',
          },
          {
            word: 'nitpick (nit)',
            meaning: 'ایراد جزئی سبکی / tiny non-blocking review comment',
            example: 'Nit: rename this variable for consistency with the schema.',
            collocations: ['non-blocking nit', 'minor nit'],
            emoji: '🪶',
            level: 'B2',
          },
          {
            word: 'regression',
            meaning: 'بازگشت باگ یا افت عملکرد / bug breaking working behavior',
            example: 'Adding integration tests caught a regression before release.',
            collocations: ['prevent regressions', 'performance regression'],
            emoji: '🐛',
            level: 'B2',
          },
        ],
      },
      {
        title: 'Architecture & Technical Docs',
        phase: 'Chapter 2: RFCs & System Design',
        difficulty: 'hard',
        estimatedMinutes: 30,
        grammarSummary:
          'Technical proposals weigh pros and cons clearly using contrast connectors ("While X increases throughput, it introduces..."). State latency, throughput, and failure modes explicitly.',
        readingPassage:
          'Caching read queries at the edge reduces database bottleneck pressure significantly, though teams must carefully evaluate stale-data trade-offs before increasing the TTL window.',
        vocabItems: [
          {
            word: 'trade-off',
            meaning: 'مبادله یا بده‌بستان فنی / balance between two competing qualities',
            example: 'Every caching layer involves a freshness vs. speed trade-off.',
            collocations: ['architecture trade-off', 'weigh the trade-offs'],
            emoji: '⚖️',
            level: 'B2',
          },
          {
            word: 'bottleneck',
            meaning: 'گلوگاه عملکردی / point slowing down the whole system',
            example: 'Profiling revealed that serial image decoding was our main bottleneck.',
            collocations: ['eliminate a bottleneck', 'performance bottleneck'],
            emoji: '⏳',
            level: 'B2',
          },
          {
            word: 'latency',
            meaning: 'تاخیر پاسخگویی / delay before data transfer or response',
            example: 'Moving reads closer to users cut tail latency by 40 percent.',
            collocations: ['tail latency', 'reduce latency'],
            emoji: '⚡',
            level: 'B2',
          },
          {
            word: 'resilient',
            meaning: 'تاب‌آور در برابر خطا / able to recover smoothly from faults',
            example: 'A resilient queue retries failed jobs with exponential backoff.',
            collocations: ['fault-resilient system', 'resilient architecture'],
            emoji: '🛡️',
            level: 'B2',
          },
          {
            word: 'deprecate',
            meaning: 'منسوخ اعلام کردن تدریجی / mark feature for future removal',
            example: 'We plan to deprecate the v1 endpoint after Q3.',
            collocations: ['deprecate an API', 'deprecated method'],
            emoji: '📦',
            level: 'B2',
          },
        ],
      },
    ],
  },
  {
    id: 'lang_en_ielts_b2',
    name: 'Academic & IELTS Essentials',
    color: '#06B6D4',
    languageMeta: {
      targetLanguage: 'en',
      level: 'B2',
      bookTitle: 'Academic & IELTS Essentials',
      description:
        'High-frequency academic verbs, hedging phrases, and structured essay connectors for IELTS & academic writing.',
    },
    lessons: [
      {
        title: 'Analytical Verbs & Hedging',
        phase: 'Chapter 1: Academic Precision',
        difficulty: 'medium',
        estimatedMinutes: 25,
        grammarSummary:
          'Academic essays avoid sweeping absolutes ("always proves") in favor of measured verbs ("indicates", "mitigates", "correlates with") paired with evidence clauses.',
        readingPassage:
          'Recent urban mobility studies indicate that expanding protected cycling lanes correlates with fewer traffic injuries and substantially mitigates downtown air pollution over a five-year horizon.',
        vocabItems: [
          {
            word: 'mitigate',
            meaning: 'کاهش دادن شدت اثر منفی / make less severe or harmful',
            example: 'Public transit subsidies help mitigate urban congestion.',
            collocations: ['mitigate risk', 'mitigate the impact of'],
            emoji: '🌿',
            level: 'B2',
          },
          {
            word: 'indicate',
            meaning: 'نشان دادن، دلالت داشتن / point to as evidence or trend',
            example: 'Survey results indicate a strong shift toward remote learning.',
            collocations: ['data indicates', 'findings clearly indicate'],
            emoji: '📊',
            level: 'B2',
          },
          {
            word: 'exacerbate',
            meaning: 'تشدید کردن مشکل / make an existing problem worse',
            example: 'Unplanned housing growth can exacerbate water shortages.',
            collocations: ['exacerbate inequalities', 'further exacerbate'],
            emoji: '📈',
            level: 'C1',
          },
          {
            word: 'feasible',
            meaning: 'عملی، امکان‌پذیر / practical and achievable',
            example: 'Solar microgrids provide an economically feasible option.',
            collocations: ['economically feasible', 'feasible alternative'],
            emoji: '✅',
            level: 'B2',
          },
          {
            word: 'ubiquitous',
            meaning: 'همه‌گیر، موجود در همه جا / found almost everywhere',
            example: 'Smartphones have become ubiquitous in modern classrooms.',
            collocations: ['become ubiquitous', 'ubiquitous presence'],
            emoji: '🌐',
            level: 'C1',
          },
        ],
      },
      {
        title: 'Cohesion & Essay Transitions',
        phase: 'Chapter 2: Argument Structure',
        difficulty: 'medium',
        estimatedMinutes: 25,
        grammarSummary:
          'Contrastive transitions ("Nevertheless", "Conversely", "Albeit") connect topic sentences smoothly. Avoid stacking too many formal adverbs in one paragraph; vary clause structures instead.',
        readingPassage:
          'Automation undeniably increases industrial productivity; nevertheless, displaced workers require targeted retraining programs. Conversely, regions that invest early in lifelong education often see higher wage stability.',
        vocabItems: [
          {
            word: 'nevertheless',
            meaning: 'با وجود این، با این حال / in spite of what was stated',
            example: 'The timeline was tight; nevertheless, the researchers met every goal.',
            collocations: ['nevertheless, it remains', 'remain relevant nevertheless'],
            emoji: '🔗',
            level: 'B2',
          },
          {
            word: 'conversely',
            meaning: 'برعکس، از سوی دیگر / introducing an opposite perspective',
            example: 'Urban centers gained jobs; conversely, rural districts shrank.',
            collocations: ['conversely, when', 'argue conversely'],
            emoji: '🔄',
            level: 'B2',
          },
          {
            word: 'substantial',
            meaning: 'چشمگیر، قابل توجه / large in amount or importance',
            example: 'Bilingual education yields substantial cognitive benefits.',
            collocations: ['substantial evidence', 'substantial increase'],
            emoji: '🧱',
            level: 'B2',
          },
          {
            word: 'compelling',
            meaning: 'قانع‌کننده، متقاعدکننده / convincing and well-supported',
            example: 'She presented a compelling argument backed by census figures.',
            collocations: ['compelling evidence', 'compelling reason'],
            emoji: '💡',
            level: 'B2',
          },
          {
            word: 'corroborate',
            meaning: 'تایید و پشتیبانی کردن با سند / confirm with supporting data',
            example: 'Two independent trials corroborate the initial hypothesis.',
            collocations: ['corroborate findings', 'corroborate a claim'],
            emoji: '📑',
            level: 'C1',
          },
        ],
      },
    ],
  },
  EXITWEST_AEF_STARTER_BOOK,
];

export { EXITWEST_AEF_STARTER_BOOK };

/**
 * Instantiates a validated, Dexie-ready `RoadmapCategory` from an offline language book template.
 */
export function instantiateLanguageBookFromTemplate(
  template: LanguageBookTemplate
): RoadmapCategory {
  const now = Date.now();
  const tasks: TaskItem[] = template.lessons.map((lesson, idx) => ({
    id: generateId('task'),
    title: lesson.title,
    phase: lesson.phase,
    completed: false,
    status: 'pending',
    priority: 'medium',
    difficulty: lesson.difficulty,
    estimatedMinutes: lesson.estimatedMinutes,
    note: lesson.grammarSummary,
    url: '',
    description: lesson.grammarSummary,
    subtasks: [],
    prerequisiteIds: [],
    resources: [],
    completedAt: null,
    reviewIntervalDays: null,
    reviewDueAt: null,
    createdAt: now + idx,
    grammarSummary: lesson.grammarSummary,
    readingPassage: lesson.readingPassage,
    lessonUrl: lesson.lessonUrl,
    workbookExercises: lesson.workbookExercises?.map((ex) => ({
      ...ex,
      options: ex.options ? [...ex.options] : undefined,
      acceptedAnswers: ex.acceptedAnswers ? [...ex.acceptedAnswers] : undefined,
    })),
    vocabItems: lesson.vocabItems.map((v) => ({
      ...v,
      id: generateId('voc'),
      mastered: false,
    })),
  }));

  return {
    id: generateId('cat'),
    name: template.name,
    color: template.color,
    description: template.languageMeta.description,
    category: 'Languages',
    viewMode: 'roadmap',
    collapsedPhases: [],
    tasks,
    createdAt: now,
    updatedAt: now,
    workspaceType: 'language',
    languageMeta: { ...template.languageMeta },
  };
}
