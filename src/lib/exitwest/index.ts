import { EXITWEST_AEF_STARTER_FILES_1_TO_6 } from '@/lib/exitwest/files1to6';
import { EXITWEST_AEF_STARTER_FILES_7_TO_12 } from '@/lib/exitwest/files7to12';
import type { LanguageBookTemplate } from '@/lib/languageTemplates';

/**
 * Exitwest Free Course Track — American English File Starter (3rd Edition)
 * Combines Student's Book lessons, Practical English episodes, Review & Checks,
 * and interactive Workbook drills across Files 1–12 (36 sections).
 */
export const EXITWEST_AEF_STARTER_BOOK: LanguageBookTemplate = {
  id: 'exitwest_aef_starter',
  name: 'American English File Starter (3rd Ed.)',
  color: '#D4D4D8',
  languageMeta: {
    targetLanguage: 'en',
    level: 'A1',
    bookTitle: "American English File Starter (3rd Ed.) — Student's Book + Workbook",
    partnerTag: 'Exitwest Free Course',
    description:
      "Complete Exitwest Free Course track covering Student's Book + Workbook across all 12 Files (36 sections) with bilingual grammar, reading passages, vocabulary, and interactive drills.",
  },
  lessons: [
    ...EXITWEST_AEF_STARTER_FILES_1_TO_6,
    ...EXITWEST_AEF_STARTER_FILES_7_TO_12,
  ],
};

export { EXITWEST_AEF_STARTER_FILES_1_TO_6, EXITWEST_AEF_STARTER_FILES_7_TO_12 };
