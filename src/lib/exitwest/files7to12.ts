import type { LanguageLessonSeed } from '@/lib/languageTemplates';

/**
 * Exitwest Free Course — American English File Starter (3rd Edition)
 * Complete Student's Book + Workbook curriculum data for Files 7 through 12
 * (18 sections: 12 lessons, 3 Practical English Episodes, 3 Review & Checks).
 */
export const EXITWEST_AEF_STARTER_FILES_7_TO_12: LanguageLessonSeed[] = [
  /* ================================================================
     FILE 7: FREE TIME & MOVIES
     ================================================================ */
  {
    title: '7A — Have a nice weekend!',
    phase: 'File 7: Free Time & Movies',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Word order in questions (be vs. simple present).\n" +
      "• With be: (Question word +) be + subject -> Are you free on Sunday? / Where is Amelia?\n" +
      "• With other verbs: (Question word +) do/does + subject + base verb -> Do you play sports? / What does he do on weekends?\n" +
      "• Remember: Never put do/does and be together in the same simple present question!\n\n" +
      "نکته فارسی: در سؤالات با فعل بودن (am/is/are)، خود فعل پیش از فاعل می‌آید، اما در سؤالات با سایر افعال اصلی در زمان حال ساده از کمکی do یا does پیش از فاعل استفاده می‌کنیم.",
    readingPassage:
      'Most people do the same thing every weekend! According to a recent survey, millions of adults wake up late on Saturday, drink coffee, and watch shows or meet friends at a cafe. However, Amelia loves active weekends. On Saturday mornings, she plays tennis with her cousin, and on Sunday afternoons she hikes in the hills or goes to the beach when the weather is warm. "I relax best when I stay outside," Amelia laughs.',
    vocabItems: [
      {
        word: 'play sports',
        meaning: 'take part in athletic games like soccer or tennis / ورزش کردن',
        example: 'Do you play sports on Saturday mornings?',
        collocations: ['play team sports', 'play outdoor sports'],
        emoji: '⚽',
        level: 'A1',
      },
      {
        word: 'go out',
        meaning: 'leave your home to go to a restaurant, cafe, or event / بیرون رفتن (برای تفریح)',
        example: 'We rarely go out on weeknights; we prefer Friday evenings.',
        collocations: ['go out for dinner', 'go out with friends'],
        emoji: '🌆',
        level: 'A1',
      },
      {
        word: 'hike',
        meaning: 'walk a long distance in mountains or nature / کوهپیمایی یا طبیعت‌گردی کردن',
        example: 'Amelia and her brother often hike in the mountains.',
        collocations: ['go for a hike', 'hike in the hills'],
        emoji: '🥾',
        level: 'A1',
      },
      {
        word: 'relax',
        meaning: 'rest and stop feeling stressed or busy / استراحت کردن، آرام شدن',
        example: 'After a busy week at the office, I just want to relax.',
        collocations: ['relax at home', 'time to relax'],
        emoji: '🛋️',
        level: 'A1',
      },
      {
        word: 'meet friends',
        meaning: 'get together with people you know / با دوستان قرار گذاشتن',
        example: 'Where do you usually meet friends on the weekend?',
        collocations: ['meet friends for coffee', 'meet old friends'],
        emoji: '☕',
        level: 'A1',
      },
      {
        word: 'stay at home',
        meaning: 'not go out; remain inside your house / در خانه ماندن',
        example: 'When it rains, we stay at home and cook soup.',
        collocations: ['stay at home on Sunday', 'prefer to stay at home'],
        emoji: '🏡',
        level: 'A1',
      },
      {
        word: 'go to the beach',
        meaning: 'visit the sandy shore next to the ocean or lake / به ساحل رفتن',
        example: 'In August, thousands of families go to the beach.',
        collocations: ['go to the beach in summer', 'relax at the beach'],
        emoji: '🏖️',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_7a_1',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Put the words in the right question order: "do / what / weekend / you / on / do / the / ?" -> "___?"',
        answer: 'What do you do on the weekend',
        acceptedAnswers: ['What do you do on the weekend', 'what do you do on the weekend'],
        explanation:
          'Question word (What) + auxiliary (do) + subject (you) + base verb (do). — ترتیب درست: کلمه پرسشی + کمکی do + فاعل + فعل اصلی.',
      },
      {
        id: 'wb_7a_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the grammatically correct question:',
        options: [
          'Why is Sam tired today?',
          'Why does Sam is tired today?',
          'Why Sam is tired today?',
          'Does Sam is tired today?',
        ],
        answer: 'Why is Sam tired today?',
        explanation:
          'Never combine "does" with "is"; simply move "is" before the subject. — هرگز does و is را هم‌زمان در یک سؤال به کار نبرید.',
      },
      {
        id: 'wb_7a_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the weekend phrase: "I do not go out tonight; I want to ___ at home."',
        answer: 'stay',
        acceptedAnswers: ['stay'],
        explanation:
          'We say "stay at home" (meaning remain inside your house). — برای «در خانه ماندن» از فعل stay استفاده می‌کنیم: stay at home.',
      },
      {
        id: 'wb_7a_4',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with one word: "How often ___ your sister go to the gym?"',
        answer: 'does',
        acceptedAnswers: ['does'],
        explanation:
          '"Your sister" = she (third-person singular) with main verb "go", so use "does". — برای سوم شخص مفرد با فعل اصلی، از کمکی does استفاده می‌کنیم.',
      },
      {
        id: 'wb_7a_5',
        section: 'Words & Phrases',
        type: 'multiple_choice',
        prompt: 'A friend says "Have a nice weekend!" What is the natural reply?',
        options: [
          'Thanks! You too.',
          'Yes, I do.',
          'Nice to meet you.',
          "It's on Monday.",
        ],
        answer: 'Thanks! You too.',
        explanation:
          '"Thanks! You too." wishes the other person a good weekend in return. — در پاسخ به آرزوی آخر هفته خوب می‌گوییم: Thanks! You too.',
      },
      {
        id: 'wb_7a_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which word starts with the /h/ sound (NOT silent h)?',
        options: ['hike', 'hour', 'honest', 'honor'],
        answer: 'hike',
        explanation:
          'In "hour", "honest", and "honor", the initial h is silent; in "hike", /h/ is clearly pronounced. — حرف h در hike تلفظ می‌شود ولی در hour و honest صامت است.',
      },
    ],
  },

  {
    title: '7B — Lights, camera, action!',
    phase: 'File 7: Free Time & Movies',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Imperatives & Object pronouns.\n" +
      "• Imperatives (commands/instructions): Wait here! / Be quiet! / Don't look at the camera! (never add a subject pronoun or -s).\n" +
      "• Object pronouns (after verbs or prepositions): I -> me | you -> you | he -> him | she -> her | it -> it | we -> us | they -> them.\n" +
      "• Examples: Wait for me! / I love this movie—watch it tonight! / Call them at five.\n\n" +
      "نکته فارسی: برای امر کردن مثبت از شکل ساده فعل در ابتدای جمله (Open!) و برای نهی از Don't پیش از فعل (Don't talk!) استفاده می‌کنیم. ضمایر مفعولی بعد از فعل یا حرف اضافه می‌آیند.",
    readingPassage:
      'On Studio Stage 3, the director claps his hands. "Quiet, everyone! Stand behind the yellow line, and don\'t look at the camera!" Scarlett steps forward beside Sam. "Sam, look at her—speak slowly and clearly!" Sam nods nervously. "Action!" shouts the director. Sam delivers his line, drops his coffee cup by mistake, and laughs. "Cut!" yells the director. "That\'s great energy—let\'s film it one more time!"',
    vocabItems: [
      {
        word: 'action movie',
        meaning: 'fast-paced film with chases, fights, and stunts / فیلم اکشن',
        example: 'They love watching an exciting action movie on Friday night.',
        collocations: ['action star', 'action scene'],
        emoji: '💥',
        level: 'A1',
      },
      {
        word: 'animated movie',
        meaning: 'film made with drawings or computer graphics / فیلم انیمیشن، پویانمایی',
        example: 'The new animated movie is funny for both kids and adults.',
        collocations: ['3D animated movie', 'watch an animated film'],
        emoji: '🎨',
        level: 'A1',
      },
      {
        word: 'comedy',
        meaning: 'funny movie or show designed to make people laugh / فیلم کمدی',
        example: 'Let’s pick a light comedy tonight instead of something sad.',
        collocations: ['romantic comedy', 'comedy show'],
        emoji: '😂',
        level: 'A1',
      },
      {
        word: 'drama',
        meaning: 'serious movie or play about real human emotions / فیلم درام',
        example: 'That historical drama won two awards last year.',
        collocations: ['family drama', 'crime drama'],
        emoji: '🎭',
        level: 'A1',
      },
      {
        word: 'horror',
        meaning: 'scary movie designed to frighten viewers / فیلم ترسناک',
        example: "I never watch horror movies alone at night!",
        collocations: ['horror movie', 'horror story'],
        emoji: '👻',
        level: 'A1',
      },
      {
        word: 'science fiction',
        meaning: 'story about future technology, space, or time travel / علمی-تخیلی',
        example: 'Do you enjoy science fiction movies about Mars?',
        collocations: ['science fiction novel', 'sci-fi fan'],
        emoji: '🚀',
        level: 'A1',
      },
      {
        word: 'western',
        meaning: 'movie set in the 19th-century American West / فیلم وسترن',
        example: 'My grandfather watches classic westerns every Sunday.',
        collocations: ['classic western', 'cowboy western'],
        emoji: '🤠',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_7b_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Replace the underlined noun with an object pronoun: "Where are my keys? I cannot find ___."',
        answer: 'them',
        acceptedAnswers: ['them'],
        explanation:
          '"My keys" is plural, so use the object pronoun "them". — چون keys جمع است، ضمیر مفعولی مناسب them می‌باشد.',
      },
      {
        id: 'wb_7b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right object pronoun: "She is a great actor. Do you know ___?"',
        options: ['her', 'she', 'him', 'us'],
        answer: 'her',
        explanation:
          'After a verb ("know"), replace "she" with the object pronoun "her". — بعد از فعل، ضمیر مفعولی به کار می‌رود (her نه she).',
      },
      {
        id: 'wb_7b_3',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write a negative imperative: "Talk during the movie!" -> "___ during the movie!"',
        answer: "Don't talk",
        acceptedAnswers: ["Don't talk", 'Do not talk', "don't talk"],
        explanation:
          "Use Don't + base verb to tell someone NOT to do something. — برای ساخت نهی (دستور منفی) از Don't پیش از شکل ساده فعل استفاده می‌کنیم.",
      },
      {
        id: 'wb_7b_4',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Name the movie genre: "A funny movie that makes you laugh a lot is a ___."',
        answer: 'comedy',
        acceptedAnswers: ['comedy'],
        explanation:
          'A funny film is called a "comedy". — فیلم خنده‌دار را comedy می‌نامند.',
      },
      {
        id: 'wb_7b_5',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Complete: "We are lost! Please wait for ___ by the entrance."',
        options: ['us', 'we', 'our', 'they'],
        answer: 'us',
        explanation:
          'After prepositions like "for", "with", "to", or "at", use object pronouns ("wait for us"). — بعد از حروف اضافه مانند for از ضمیر مفعولی us استفاده می‌کنیم.',
      },
      {
        id: 'wb_7b_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which word has the same vowel sound /ɪ/ as "him" and "it"?',
        options: ['film', 'she', 'me', 'key'],
        answer: 'film',
        explanation:
          '"him", "it", and "film" share the short /ɪ/ vowel, while "she", "me", and "key" have long /iː/. — واژه film صدای کوتاه /ɪ/ دارد مانند him و it.',
      },
    ],
  },

  {
    title: "Episode 4 · Practical English — What's the date?",
    phase: 'File 7: Free Time & Movies',
    difficulty: 'easy',
    estimatedMinutes: 30,
    grammarSummary:
      "Months, Ordinal Numbers & Saying the Date.\n" +
      "• Ordinal numbers: 1st (first), 2nd (second), 3rd (third), 4th (fourth), 5th (fifth), 12th (twelfth), 20th (twentieth), 21st (twenty-first), 31st (thirty-first).\n" +
      "• Saying dates in US English: Write \"May 4\" or \"05/04\", say \"May fourth\" (month first, then ordinal!). In UK English: \"the fourth of May\" (04/05).\n" +
      "• Prepositions: \"in May\" (month alone) vs \"on May fourth\" (exact date).\n\n" +
      "نکته فارسی: در انگلیسی آمریکایی ابتدا ماه و سپس عدد ترتیبی گفته می‌شود (May fourth). برای ماه تنها از حرف اضافه in و برای تاریخ دقیق روز از حرف اضافه on استفاده می‌کنیم.",
    readingPassage:
      'Maya calls her brother Kian on the phone. "Hello, Kian? It\'s Maya." "Hi, Maya! Hold on a second—let me turn down the TV. Okay, what\'s up?" "Wait, what\'s the date today?" "Today is Thursday, November nineteenth." "Oh good! Mom\'s birthday is on November twenty-third, right? Let\'s buy her concert tickets for Friday night!" "That\'s a great idea—call me back at seven."',
    vocabItems: [
      {
        word: 'date',
        meaning: 'a specific numbered day of a month and year / تاریخ روز',
        example: "What's the date of our final English exam?",
        collocations: ["what's the date", 'birth date'],
        emoji: '📆',
        level: 'A1',
      },
      {
        word: 'birthday',
        meaning: 'the annual date on which a person was born / روز تولد',
        example: 'My father’s birthday is on March twenty-first.',
        collocations: ['happy birthday', 'birthday gift'],
        emoji: '🎂',
        level: 'A1',
      },
      {
        word: 'January',
        meaning: 'the first month of the calendar year / ژانویه (ماه اول میلادی)',
        example: 'New Year’s Day is on January first.',
        collocations: ['in January', 'early January'],
        emoji: '❄️',
        level: 'A1',
      },
      {
        word: 'February',
        meaning: 'the second and shortest month of the year / فوریه',
        example: 'February usually has twenty-eight days.',
        collocations: ['in February', 'February 14th'],
        emoji: '📅',
        level: 'A1',
      },
      {
        word: 'third',
        meaning: 'ordinal number for 3 (3rd) / سوم',
        example: 'Our apartment is on the third floor.',
        collocations: ['May third', 'third time'],
        emoji: '🥉',
        level: 'A1',
      },
      {
        word: 'twelfth',
        meaning: 'ordinal number for 12 (12th) / دوازدهم',
        example: 'Notice the spelling: twelve drops -ve and adds -fth -> twelfth.',
        collocations: ['the twelfth of June', 'twelfth floor'],
        emoji: '🗓️',
        level: 'A1',
      },
      {
        word: 'thirty-first',
        meaning: 'ordinal number for 31 (31st) / سی‌ویکم',
        example: 'December thirty-first is the last day of the year.',
        collocations: ['October thirty-first', 'the thirty-first'],
        emoji: '🎉',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_pe4_1',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Complete with in or on: "My sister’s birthday is ___ July."',
        answer: 'in',
        acceptedAnswers: ['in'],
        explanation:
          'Use "in" for a month without a specific day ("in July", "in October"). — پیش از نام ماه به تنهایی حرف اضافه in می‌آید.',
      },
      {
        id: 'wb_pe4_2',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Complete with in or on: "The English course starts ___ September 15th."',
        answer: 'on',
        acceptedAnswers: ['on'],
        explanation:
          'Use "on" for a specific date or day ("on September 15th"). — پیش از تاریخ دقیق روز و ماه از on استفاده می‌کنیم.',
      },
      {
        id: 'wb_pe4_3',
        section: 'Vocabulary',
        type: 'transform',
        prompt: 'Write the ordinal word for "12th": ___',
        answer: 'twelfth',
        acceptedAnswers: ['twelfth'],
        explanation:
          'Twelve becomes "twelfth" (v changes to f before -th). — شکل ترتیبی عدد ۱۲ با تبدیل ve به f به صورت twelfth نوشته می‌شود.',
      },
      {
        id: 'wb_pe4_4',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'In US English, how do you normally say the date "04/10" (April 10)?',
        options: ['April tenth', 'ten April', 'April ten', 'the tenth April of'],
        answer: 'April tenth',
        explanation:
          'Americans say the month followed by the ordinal number: "April tenth" (UK: "the tenth of April"). — در انگلیسی آمریکایی تاریخ به صورت «ماه + عدد ترتیبی» خوانده می‌شود.',
      },
      {
        id: 'wb_pe4_5',
        section: 'Words & Phrases',
        type: 'multiple_choice',
        prompt: 'On the phone, what does "Just a second" mean?',
        options: [
          'Wait briefly, please.',
          'You dialed the wrong number.',
          'Call tomorrow morning.',
          'This is the second floor.',
        ],
        answer: 'Wait briefly, please.',
        explanation:
          '"Just a second" (or "Hold on") politely asks the caller to wait for a moment. — عبارت Just a second به معنای «یک لحظه صبر کنید» است.',
      },
      {
        id: 'wb_pe4_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which month has the main stress on the SECOND syllable?',
        options: ['December', 'August', 'January', 'April'],
        answer: 'December',
        explanation:
          'De-CEM-ber is stressed on the second syllable, while JA-nuary, A-pril, and AU-gust stress the first. — در ماه December تکیه تلفظ روی بخش دوم است.',
      },
    ],
  },

  /* ================================================================
     FILE 8: RULES & HOBBIES
     ================================================================ */
  {
    title: '8A — Can I park here?',
    phase: 'File 8: Rules & Hobbies',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "can / can't (permission, possibility & ability).\n" +
      "• Same form for EVERY subject (no -s on he/she/it!): She can swim. / He can't drive.\n" +
      "• Always use the base verb WITHOUT \"to\": Can I park here? (NOT Can I to park?).\n" +
      "• Meaning 1 (Permission): Can we take photos in the museum? — No, you can't.\n" +
      "• Meaning 2 (Ability/Possibility): You can change money at the desk. / I can speak two languages.\n\n" +
      "نکته فارسی: فعل کمکی can برای همه ضمایر یکسان است و هیچ‌وقت s سوم‌شخص یا to نمی‌گیرد. حالت منفی آن can't (یا cannot) است.",
    readingPassage:
      'Driving laws change from country to country! In some cities, you can turn right on a red light after stopping, but in other countries you can\'t. Meanwhile, Anna is taking her first driving lessons in Portland. Her instructor watches carefully: "You can\'t park in front of that yellow curb, Anna—look at the sign! Let\'s drive slowly to the corner, turn left, and practice parallel parking on a quiet street."',
    vocabItems: [
      {
        word: 'park',
        meaning: 'stop and leave a vehicle in a space for a time / پارک کردن خودرو',
        example: 'Excuse me, can I park in front of the bank?',
        collocations: ['park a car', 'parking spot'],
        emoji: '🅿️',
        level: 'A1',
      },
      {
        word: 'swim',
        meaning: 'move your body through water using arms and legs / شنا کردن',
        example: 'You can’t swim at that beach when the red flag is up.',
        collocations: ['swim in the ocean', 'learn to swim'],
        emoji: '🏊',
        level: 'A1',
      },
      {
        word: 'pay by credit card',
        meaning: 'use a bank card instead of cash to buy something / با کارت بانکی پرداخت کردن',
        example: 'Can we pay by credit card at this small bakery?',
        collocations: ['pay by card', 'pay in cash'],
        emoji: '💳',
        level: 'A1',
      },
      {
        word: 'use the internet',
        meaning: 'go online on a phone or computer / از اینترنت استفاده کردن',
        example: 'Guests can use the internet free of charge in the lobby.',
        collocations: ['free Wi-Fi', 'use the internet'],
        emoji: '🌐',
        level: 'A1',
      },
      {
        word: 'take photos',
        meaning: 'capture pictures with a camera or phone / عکس گرفتن',
        example: 'Look at the sign—visitors can’t take photos inside.',
        collocations: ['take photos of', 'no photos allowed'],
        emoji: '📸',
        level: 'A1',
      },
      {
        word: 'change money',
        meaning: 'exchange one currency (e.g. euros to dollars) / پول خرد کردن یا تبدیل ارز',
        example: 'Where can I change money near the train station?',
        collocations: ['change dollars', 'currency exchange'],
        emoji: '💱',
        level: 'A1',
      },
      {
        word: 'drive fast',
        meaning: 'operate a car at high speed / تند رانندگی کردن',
        example: 'You can’t drive fast near schools—the limit is 25 mph.',
        collocations: ['drive carefully', 'speed limit'],
        emoji: '🚗',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_8a_1',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the sentence with ZERO grammar errors:',
        options: [
          'He can speak Japanese very well.',
          'He cans speak Japanese very well.',
          'He can to speak Japanese very well.',
          'Does he can speak Japanese?',
        ],
        answer: 'He can speak Japanese very well.',
        explanation:
          'Modal "can" never adds -s, never takes "to", and does not use "do/does" in questions. — فعل can نه s می‌گیرد، نه to می‌پذیرد و نه با do/does سؤالی می‌شود.',
      },
      {
        id: 'wb_8a_2',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Look at the museum rule "NO CAMERAS": "You ___ take photos here."',
        answer: "can't",
        acceptedAnswers: ["can't", 'cannot', "can’t"],
        explanation:
          "Use can't / cannot for things that are not permitted. — برای کارهای غیرمجاز از can't یا cannot استفاده می‌کنیم.",
      },
      {
        id: 'wb_8a_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the phrase: "Excuse me, can I ___ by credit card?"',
        answer: 'pay',
        acceptedAnswers: ['pay'],
        explanation:
          'The natural collocation is "pay by credit card" (or "pay with a credit card"). — اصطلاح رایج برای پرداخت کارتی pay by credit card است.',
      },
      {
        id: 'wb_8a_4',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Make a question: "We can sit by the window." -> "___ by the window?"',
        answer: 'Can we sit',
        acceptedAnswers: ['Can we sit', 'can we sit'],
        explanation:
          'Invert "can" and the subject "we" to form a question. — برای سؤالی کردن جای can و فاعل را عوض می‌کنیم.',
      },
      {
        id: 'wb_8a_5',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'Where do you usually see a sign that says "You can’t use your cell phone"?',
        options: ['inside an airplane during takeoff', 'at a bus stop', 'in a supermarket', 'at a park'],
        answer: 'inside an airplane during takeoff',
        explanation:
          'Airlines ask passengers to switch phones to airplane mode during takeoff and landing. — در هواپیما هنگام برخاستن، استفاده از تلفن همراه ممنوع است.',
      },
      {
        id: 'wb_8a_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'In normal affirmative sentences like "I can swim", how is "can" usually pronounced?',
        options: ['weak and short /kən/', 'long and stressed /kæn/', 'with silent n', 'like cane /keɪn/'],
        answer: 'weak and short /kən/',
        explanation:
          'Positive "can" inside a sentence is unstressed /kən/, while negative "can\'t" is clear and stressed /kænt/. — در جمله مثبت، تلفظ can کوتاه و بی‌تکیه است ولی can\'t با تکیه قوی خوانده می‌شود.',
      },
    ],
  },

  {
    title: '8B — I love cooking',
    phase: 'File 8: Rules & Hobbies',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "like / love / hate + verb + -ing.\n" +
      "• Pattern: Use a gerund (verb + -ing) after love, like, don't like, hate -> I love cooking. / She hates waiting.\n" +
      "• Spelling Rule 1: Most verbs add -ing -> cook -> cooking, travel -> traveling (US).\n" +
      "• Spelling Rule 2: Drop final silent -e + -ing -> make -> making, drive -> driving.\n" +
      "• Spelling Rule 3: One-syllable consonant-vowel-consonant (CVC) doubles final consonant -> swim -> swimming, run -> running, shop -> shopping.\n\n" +
      "نکته فارسی: بعد از افعال علاقه و تنفر (love, like, hate) فعل دوم با -ing می‌آید. در افعال تک‌سیلابی مثل swim حرف آخر پیش از ing دو بار تکرار می‌شود (swimming) و e ساکت آخر کلمه حذف می‌گردد (making).",
    readingPassage:
      'What do you like doing alone, and what do you prefer doing with friends? An online lifestyle poll asked three thousand readers! Many people love cooking dinner alone with music playing, doing morning yoga, or going for a quiet bike ride. On the other hand, almost everyone likes eating out at lively restaurants, camping in national parks, and traveling with close friends—only buying clothes in crowded malls got mixed reviews!',
    vocabItems: [
      {
        word: 'cooking',
        meaning: 'preparing meals and dishes in a kitchen / آشپزی کردن',
        example: 'I love cooking fresh pasta on Sunday evenings.',
        collocations: ['love cooking', 'home cooking'],
        emoji: '👨‍🍳',
        level: 'A1',
      },
      {
        word: 'camping',
        meaning: 'staying overnight outdoors in a tent / کمپینگ، چادر زدن در طبیعت',
        example: 'Do they enjoy camping near the lake in summer?',
        collocations: ['go camping', 'camping trip'],
        emoji: '⛺',
        level: 'A1',
      },
      {
        word: 'bike riding',
        meaning: 'cycling on a bicycle for exercise or fun / دوچرخه‌سواری',
        example: 'Bike riding along the river path is really relaxing.',
        collocations: ['go bike riding', 'morning bike ride'],
        emoji: '🚴',
        level: 'A1',
      },
      {
        word: 'buying clothes',
        meaning: 'shopping for shirts, jackets, or dresses / خرید لباس',
        example: 'My brother hates buying clothes at crowded stores.',
        collocations: ['buying clothes online', 'clothes shop'],
        emoji: '🛍️',
        level: 'A1',
      },
      {
        word: 'doing yoga',
        meaning: 'practicing stretching poses and breathing exercises / انجام یوگا',
        example: 'Doing yoga for fifteen minutes helps me focus.',
        collocations: ['morning yoga', 'yoga class'],
        emoji: '🧘',
        level: 'A1',
      },
      {
        word: 'eating out',
        meaning: 'having a meal at a restaurant instead of home / بیرون غذا خوردن',
        example: 'We like eating out at Thai restaurants on Fridays.',
        collocations: ['love eating out', 'eating out together'],
        emoji: '🍽️',
        level: 'A1',
      },
      {
        word: 'traveling',
        meaning: 'going on trips to different cities or countries / سفر کردن',
        example: 'She loves traveling by train across Europe.',
        collocations: ['love traveling', 'traveling alone'],
        emoji: '🧳',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_8b_1',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the -ing form of "swim": ___',
        answer: 'swimming',
        acceptedAnswers: ['swimming'],
        explanation:
          'One-syllable CVC verb (s-w-i-m) doubles the final m before -ing -> swimming. — در فعل تک‌هجایی مختوم به صامت+مصوت+صامت حرف آخر تکرار می‌شود.',
      },
      {
        id: 'wb_8b_2',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the -ing form of "drive": ___',
        answer: 'driving',
        acceptedAnswers: ['driving'],
        explanation:
          'Drop the final silent -e before adding -ing: drive -> driving. — حرف e ساکت انتهای فعل پیش از افزودن ing حذف می‌شود.',
      },
      {
        id: 'wb_8b_3',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Complete the sentence: "Sara really loves ___ to podcasts while she walks."',
        options: ['listening', 'listen', 'to listening', 'listens'],
        answer: 'listening',
        explanation:
          'Use verb + -ing after "love", "like", and "hate". — پس از افعال love و like و hate فعل به شکل ingدار می‌آید.',
      },
      {
        id: 'wb_8b_4',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the hobby: "My dad hates cooking, so he prefers ___ out at cafes."',
        answer: 'eating',
        acceptedAnswers: ['eating'],
        explanation:
          '"Eating out" means dining in a restaurant instead of cooking at home. — عبارت eating out یعنی غذا خوردن در رستوران.',
      },
      {
        id: 'wb_8b_5',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Choose the right verb: "I enjoy ___ yoga before breakfast." (making / doing / playing)',
        answer: 'doing',
        acceptedAnswers: ['doing'],
        explanation:
          'Individual exercises and martial arts use "do": doing yoga, doing pilates. — برای ورزش‌های انفرادی بدون توپ از فعل do استفاده می‌کنیم.',
      },
      {
        id: 'wb_8b_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'What is the final consonant sound in "cooking", "camping", and "sing"?',
        options: ['/ŋ/ (nasal ng)', '/n/ + hard /g/', '/n/', '/k/'],
        answer: '/ŋ/ (nasal ng)',
        explanation:
          'Final -ng forms a single nasal sound /ŋ/ without pronouncing a hard /g/ at the end. — ترکیب ng در انتهای کلمات یک صدای تو دماغی /ŋ/ است و g جداگانه تلفظ نمی‌شود.',
      },
    ],
  },

  {
    title: 'Review & Check 7&8 — Philadelphia & Mixed Check',
    phase: 'File 8: Rules & Hobbies',
    difficulty: 'medium',
    estimatedMinutes: 35,
    grammarSummary:
      "Review of Files 7 & 8:\n" +
      "• Question order with be vs simple present (do/does).\n" +
      "• Imperatives (Sit down! / Don't run!) & Object pronouns (me, you, him, her, it, us, them).\n" +
      "• Dates & ordinal numbers (March 3rd, December 25th).\n" +
      "• Modal can / can't (ability & rules) and like / love / hate + verb + -ing.\n\n" +
      "نکته فارسی: در این بخش مرور مطمئن شوید بین ضمایر فاعلی/مفعولی، ساختار سؤالات با can (بدون do) و املای افعال ingدار خطایی ندارید.",
    readingPassage:
      'Come to Philadelphia for an unforgettable weekend! First, visit the historic Reading Terminal Market, where you can try fresh sandwiches, hot pretzels, and local baked goods. Next, walk up the famous stone steps of the Philadelphia Museum of Art—don\'t forget to take photos from the top! If you love watching professional sports, you can catch a basketball, baseball, or hockey game with friendly local fans all year round.',
    vocabItems: [
      {
        word: 'market',
        meaning: 'indoor or outdoor place where vendors sell fresh food and goods / بازار',
        example: 'At Reading Terminal Market, we love trying different foods.',
        collocations: ['food market', 'farmers market'],
        emoji: '🧺',
        level: 'A1',
      },
      {
        word: 'museum',
        meaning: 'building displaying art, history, or science objects / موزه',
        example: 'Can you enter the museum after five o’clock?',
        collocations: ['art museum', 'visit a museum'],
        emoji: '🏛️',
        level: 'A1',
      },
      {
        word: 'ticket',
        meaning: 'printed or digital pass giving entry to an event or museum / بلیط',
        example: 'Book your museum tickets online before you go.',
        collocations: ['buy a ticket', 'game ticket'],
        emoji: '🎫',
        level: 'A1',
      },
      {
        word: 'crowded',
        meaning: 'full of very many people / شلوغ، پرجمعیت',
        example: 'The market gets crowded around lunchtime on Saturdays.',
        collocations: ['crowded street', 'get crowded'],
        emoji: '🧑‍🤝‍🧑',
        level: 'A1',
      },
      {
        word: 'delicious',
        meaning: 'having a very pleasant taste / خوشمزه، لذیذ',
        example: 'The warm apple pastries there are delicious!',
        collocations: ['delicious food', 'taste delicious'],
        emoji: '🥐',
        level: 'A1',
      },
      {
        word: 'sport',
        meaning: 'organized physical game or athletic activity / ورزش',
        example: 'Basketball is a super popular sport in Philadelphia.',
        collocations: ['professional sport', 'watch sports'],
        emoji: '🏀',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_78r_1',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Choose the right option: "Look at those tourists—can you help ___?"',
        options: ['them', 'they', 'their', 'us'],
        answer: 'them',
        explanation:
          '"Those tourists" = plural object -> "them". — برای مفعول جمع «آن گردشگران» از ضمیر them استفاده می‌کنیم.',
      },
      {
        id: 'wb_78r_2',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete with one word: "My son hates ___ (get) up early on cold mornings."',
        answer: 'getting',
        acceptedAnswers: ['getting'],
        explanation:
          'After "hates", use -ing AND double the final t in get -> getting. — بعد از hate فعل ingدار می‌آید و در get حرف t دو بار نوشته می‌شود.',
      },
      {
        id: 'wb_78r_3',
        section: 'Review',
        type: 'transform',
        prompt: 'Fix the word order: "Can speak Amir Italian?" -> "___?"',
        answer: 'Can Amir speak Italian',
        acceptedAnswers: ['Can Amir speak Italian', 'can Amir speak Italian'],
        explanation:
          'Word order with can: Can + subject (Amir) + base verb (speak). — ترتیب سؤال با can: ابتدا Can، سپس فاعل و بعد شکل ساده فعل.',
      },
      {
        id: 'wb_78r_4',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete the date: "Today is June ___ (30th)." Write the ordinal word:',
        answer: 'thirtieth',
        acceptedAnswers: ['thirtieth'],
        explanation:
          'Thirty changes -y to -ieth -> thirtieth. — برای ساخت عدد ترتیبی ۳۰ (thirty)، حرف y به ieth تبدیل می‌شود: thirtieth.',
      },
      {
        id: 'wb_78r_5',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Which imperative politely warns someone not to make noise?',
        options: ["Please don't shout!", "Don't to shout!", 'No shouting you!', 'Please not shout!'],
        answer: "Please don't shout!",
        explanation:
          "Use \"Please don't + base verb\" for polite negative requests. — برای خواهش منفی مودبانه از Please don't + فعل ساده استفاده می‌کنیم.",
      },
      {
        id: 'wb_78r_6',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Which activity pairs naturally with "go"?',
        options: ['camping', 'yoga', 'tennis', 'homework'],
        answer: 'camping',
        explanation:
          'We say "go camping", "do yoga", "play tennis", and "do homework". — فعالیت‌هایی مثل camping و swimming با فعل go همراه می‌شوند.',
      },
    ],
  },

  /* ================================================================
     FILE 9: NOW & AROUND TOWN
     ================================================================ */
  {
    title: "9A — Everything's fine!",
    phase: 'File 9: Now & Around Town',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Present continuous: am / is / are + verb + -ing.\n" +
      "• Use for actions happening RIGHT NOW or around this moment.\n" +
      "• Positive (+): I'm packing. / She's waiting for a taxi. / They're arriving.\n" +
      "• Negative (-): I'm not sleeping. / He isn't working today. / We aren't staying here.\n" +
      "• Question (?): What are you doing? — I'm cooking dinner. / Is it raining? — Yes, it is.\n\n" +
      "نکته فارسی: حال استمراری (am/is/are + فعل ingدار) برای کارهایی به کار می‌رود که دقیقاً همین لحظه در حال انجام هستند. برای سؤالی کردن جای am/is/are و فاعل را عوض می‌کنیم.",
    readingPassage:
      'Amy is on a business trip in Cancun, Mexico, sitting on her hotel balcony. She calls her husband, Tony, back home. "Hi, Tony! I just arrived at the hotel—everything\'s fine here. What are you doing right now?" "Hey, Amy! I\'m making tacos in the kitchen, and the kids are doing their homework." "Are you sure everything is okay?" "Totally! Oh wait—the dog is eating my sandwich on the sofa! Gotta go—call you later!"',
    vocabItems: [
      {
        word: 'stay in a hotel',
        meaning: 'sleep and live temporarily at a hotel while traveling / در هتل اقامت داشتن',
        example: 'They are staying in a quiet hotel near the beach.',
        collocations: ['stay in a boutique hotel', 'stay for two nights'],
        emoji: '🏨',
        level: 'A1',
      },
      {
        word: 'book tickets',
        meaning: 'reserve plane, train, or concert seats in advance / رزرو یا خرید بلیط',
        example: 'I am booking our train tickets on my phone right now.',
        collocations: ['book flight tickets', 'book online'],
        emoji: '🎟️',
        level: 'A1',
      },
      {
        word: 'pack a suitcase',
        meaning: 'put clothes and items into travel bags before a trip / چمدان بستن',
        example: 'Are you packing your suitcase tonight or tomorrow morning?',
        collocations: ['pack a bag', 'pack light'],
        emoji: '🧳',
        level: 'A1',
      },
      {
        word: 'rent a car',
        meaning: 'pay to borrow a vehicle for a short trip / خودرو اجاره کردن',
        example: 'When we land at the airport, we are renting a small car.',
        collocations: ['rent a car for a week', 'car rental'],
        emoji: '🚙',
        level: 'A1',
      },
      {
        word: 'wait for a flight',
        meaning: 'stay at the airport gate until boarding starts / منتظر پرواز ماندن',
        example: 'We are sitting at Gate 12, waiting for our flight to Toronto.',
        collocations: ['wait at the gate', 'flight delay'],
        emoji: '🛫',
        level: 'A1',
      },
      {
        word: 'arrive at a hotel',
        meaning: 'reach a hotel after a journey / به هتل رسیدن',
        example: 'What time are the guests arriving at the hotel?',
        collocations: ['arrive at the airport', 'arrive on time'],
        emoji: '🛎️',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_9a_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete in present continuous: "Shh! The baby ___ (sleep) right now."',
        answer: 'is sleeping',
        acceptedAnswers: ['is sleeping', "'s sleeping"],
        explanation:
          'Use is + verb-ing for an action happening at the moment ("right now"). — برای عملی که همین الآن در جریان است از is + فعل ingدار استفاده می‌کنیم.',
      },
      {
        id: 'wb_9a_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Pick the correct question for an action happening now:',
        options: [
          'What are your parents doing?',
          'What do your parents doing?',
          'Where your parents are going?',
          'Are your parents do dinner?',
        ],
        answer: 'What are your parents doing?',
        explanation:
          'Present continuous question: Wh-word + are + subject + verb-ing. — در سؤال حال استمراری همیشه کمکی am/is/are همراه فعل ingدار می‌آید، نه do.',
      },
      {
        id: 'wb_9a_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the travel verb: "Don\'t forget to ___ your suitcase tonight; our flight is at 6 a.m."',
        answer: 'pack',
        acceptedAnswers: ['pack'],
        explanation:
          'We say "pack a suitcase" (or pack a bag) before a trip. — پیش از سفر برای جمع کردن چمدان از فعل pack استفاده می‌کنیم.',
      },
      {
        id: 'wb_9a_4',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Make it negative: "He is watching the news." -> "He ___ watching the news."',
        answer: "isn't",
        acceptedAnswers: ["isn't", 'is not'],
        explanation:
          "Negative present continuous uses isn't / is not before the -ing verb. — شکل منفی حال استمراری با isn't یا aren't ساخته می‌شود.",
      },
      {
        id: 'wb_9a_5',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the preposition: "We arrive ___ the hotel at midnight." (to / at / on)',
        answer: 'at',
        acceptedAnswers: ['at'],
        explanation:
          'Say "arrive at" a building/airport/station (and "arrive in" a city/country; never arrive to). — با اماکن خاص از arrive at و با شهر/کشور از arrive in استفاده می‌شود (هرگز arrive to نگویید).',
      },
      {
        id: 'wb_9a_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which present continuous verb has the /ʊ/ vowel sound like "book"?',
        options: ['looking', 'waiting', 'packing', 'calling'],
        answer: 'looking',
        explanation:
          'Both "book" and "look/looking" share the short /ʊ/ sound. — کلمات book و looking صدای مصوت کوتاه /ʊ/ دارند.',
      },
    ],
  },

  {
    title: '9B — Working undercover',
    phase: 'File 9: Now & Around Town',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Present continuous vs. Simple present.\n" +
      "• Simple present -> Habits, facts & routines (always, usually, every day, on Mondays): David usually wears a suit.\n" +
      "• Present continuous -> Temporary actions happening now / today / this week: Today he's wearing jeans and a T-shirt!\n" +
      "• Key signal check: Every morning I drink tea, but this morning I'm drinking coffee.\n\n" +
      "نکته فارسی: برای کارهای همیشگی و تکراری (every day, usually) از حال ساده، و برای کارهای موقتی امروز و همین لحظه (today, right now, this week) از حال استمراری استفاده می‌کنیم.",
    readingPassage:
      'In the popular TV show Undercover Boss, company CEOs leave their offices for a week and work alongside frontline staff. Usually, director David Clarke wears an expensive gray suit and sits in board meetings. This week, however, he is working undercover in one of his own restaurants! Today he\'s wearing dark jeans, black sneakers, and a simple apron while cleaning tables. Meanwhile, university intern Neah says she usually studies economics, but this month she is learning real customer service on the floor.',
    vocabItems: [
      {
        word: 'suit',
        meaning: 'formal matching jacket and pants worn for business / کت و شلوار رسمی',
        example: 'He usually wears a dark blue suit to client meetings.',
        collocations: ['wear a suit', 'business suit'],
        emoji: '🤵',
        level: 'A1',
      },
      {
        word: 'jeans',
        meaning: 'casual pants made of sturdy blue or black denim / شلوار جین',
        example: 'On casual Fridays, everyone wears jeans and sneakers.',
        collocations: ['a pair of jeans', 'blue jeans'],
        emoji: '👖',
        level: 'A1',
      },
      {
        word: 'jacket',
        meaning: 'short coat worn on the upper body / ژاکت، کت اسپرت یا کاپشن سبک',
        example: 'Take a warm jacket—it gets windy after sunset.',
        collocations: ['leather jacket', 'zip up a jacket'],
        emoji: '🧥',
        level: 'A1',
      },
      {
        word: 'sweater',
        meaning: 'knitted long-sleeved top worn for warmth / پلیور، ژاکت بافتنی',
        example: 'She is wearing a comfortable green sweater today.',
        collocations: ['wool sweater', 'put on a sweater'],
        emoji: '🧶',
        level: 'A1',
      },
      {
        word: 'coat',
        meaning: 'long warm outer garment worn over clothes outdoors / پالتو، کت بلند',
        example: 'Put on your winter coat before you walk outside.',
        collocations: ['winter coat', 'raincoat'],
        emoji: '🧥',
        level: 'A1',
      },
      {
        word: 'skirt',
        meaning: 'garment hanging from the waist around the legs / دامن',
        example: 'She usually wears a black skirt and white blouse at work.',
        collocations: ['long skirt', 'wear a skirt'],
        emoji: '👗',
        level: 'A1',
      },
      {
        word: 'sneakers',
        meaning: 'comfortable athletic shoes with rubber soles / کفش کتانی، اسنیکرز',
        example: 'My old white sneakers are great for walking all day.',
        collocations: ['a pair of sneakers', 'running sneakers'],
        emoji: '👟',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_9b_1',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right form: "Be quiet! Look—our teacher ___ into the room right now."',
        options: ['is walking', 'walks', 'walk', 'walking'],
        answer: 'is walking',
        explanation:
          '"Look!" and "right now" signal an action in progress -> present continuous. — وجود Look و right now نشان‌دهنده کار در حال وقوع در لحظه است.',
      },
      {
        id: 'wb_9b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right form: "My manager always ___ by subway to work."',
        options: ['goes', 'is going', 'go', 'going'],
        answer: 'goes',
        explanation:
          '"Always" shows a regular habit -> simple present (goes). — قید تکرار always عادت همیشگی را بیان می‌کند و با حال ساده می‌آید.',
      },
      {
        id: 'wb_9b_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'In American English, sports shoes / trainers are called ___.',
        answer: 'sneakers',
        acceptedAnswers: ['sneakers'],
        explanation:
          'US English uses "sneakers" (UK: "trainers"). — در انگلیسی آمریکایی به کفش ورزشی sneakers می‌گویند.',
      },
      {
        id: 'wb_9b_4',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete: "Usually Sara wears glasses, but today she ___ (not wear) them."',
        answer: "isn't wearing",
        acceptedAnswers: ["isn't wearing", 'is not wearing'],
        explanation:
          'Temporary contrast for "today" takes present continuous negative -> isn\'t wearing. — تقابل «معمولاً» با «امروز» نیازمند حال استمراری منفی است.',
      },
      {
        id: 'wb_9b_5',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'Which clothing item is ALWAYS plural in English ("These ___ are too tight")?',
        options: ['jeans', 'sweater', 'coat', 'shirt'],
        answer: 'jeans',
        explanation:
          'Clothes with two legs (jeans, pants, shorts) are plural -> "These jeans are...". — پوشاک دوپاچه‌ای مانند jeans و pants همیشه جمع هستند.',
      },
      {
        id: 'wb_9b_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which clothing word sounds the same vowel as "suit" and "shoes"?',
        options: ['boots', 'coat', 'shirt', 'hat'],
        answer: 'boots',
        explanation:
          '"suit", "shoes", and "boots" share the /uː/ sound. — کلمات suit، shoes و boots صدای کشیده /uː/ دارند.',
      },
    ],
  },

  {
    title: 'Episode 5 · Practical English — Would you like to come?',
    phase: 'File 9: Now & Around Town',
    difficulty: 'easy',
    estimatedMinutes: 30,
    grammarSummary:
      "Inviting & Offering: Would you like...?\n" +
      "• Offering a thing: Would you like + a/an/some + noun? -> Would you like a coffee? / Would you like some water?\n" +
      "• Inviting to do something: Would you like + to + base verb? -> Would you like to come to a jazz concert?\n" +
      "• Answering politely: Yes, I'd love to! (= I would love to) | Yes, please. / No, thank you. | I'd love to, but I'm busy on Friday.\n\n" +
      "نکته فارسی: برای تعارف چیزها از «Would you like + اسم؟» و برای دعوت به انجام کاری از «Would you like to + فعل ساده؟» استفاده می‌کنیم. هرگز «to» را در دعوت به انجام کار فراموش نکنید.",
    readingPassage:
      'Subject: Friday Night Jazz Concert!\nHi Rob, would you like to come to a jazz concert with me and Jenny on Friday evening? It starts at 8:00 p.m. at the Downtown Theater, and I have an extra ticket. Before the show, we\'d like to grab dinner nearby. Let me know!\n— Best, Daniel\n\nReply: Hi Daniel! Thanks so much for the invitation! I\'d love to go with you guys. Let\'s meet outside the theater at 6:30!',
    vocabItems: [
      {
        word: 'invite',
        meaning: 'ask someone politely to come to a place or event / دعوت کردن',
        example: 'Let’s invite our neighbors for tea on Sunday.',
        collocations: ['invite a friend', 'invite someone to dinner'],
        emoji: '✉️',
        level: 'A1',
      },
      {
        word: 'invitation',
        meaning: 'spoken or written request asking someone to join / دعوت‌نامه، دعوت',
        example: 'Thank you very much for your kind invitation!',
        collocations: ['accept an invitation', 'email invitation'],
        emoji: '💌',
        level: 'A1',
      },
      {
        word: 'concert',
        meaning: 'live performance of music for an audience / کنسرت',
        example: 'Would you like to go to an outdoor concert tonight?',
        collocations: ['rock concert', 'concert ticket'],
        emoji: '🎻',
        level: 'A1',
      },
      {
        word: 'free',
        meaning: 'not busy; available at a particular time / آزاد، وقت آزاد داشتن',
        example: 'Are you free this Thursday evening after six?',
        collocations: ['free time', 'be free tonight'],
        emoji: '🗓️',
        level: 'A1',
      },
      {
        word: 'maybe',
        meaning: 'perhaps; possibly / شاید',
        example: "I can't make it tonight—maybe another day!",
        collocations: ['maybe next week', 'maybe later'],
        emoji: '🤔',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_pe5_1',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Invite a friend to dinner: "Would you like ___ come to dinner on Saturday?"',
        answer: 'to',
        acceptedAnswers: ['to'],
        explanation:
          'Before a verb ("come"), use "Would you like to + base verb". — پیش از فعل اصلی در جمله دعوتی همیشه to قرار می‌گیرد: Would you like to come...?',
      },
      {
        id: 'wb_pe5_2',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'Which is the best polite reply to accept an invitation?',
        options: [
          "Yes, I'd love to!",
          'Yes, I like.',
          'Yes, I am.',
          'I want it.',
        ],
        answer: "Yes, I'd love to!",
        explanation:
          "\"Yes, I'd love to!\" is warm, natural, and polite when accepting an invitation. — برای پذیرفتن مودبانه دعوت، جمله Yes, I'd love to! عالی است.",
      },
      {
        id: 'wb_pe5_3',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'Compare general likes vs. a polite request right now at a cafe:',
        options: [
          "I'd like an iced coffee, please.",
          'I like an iced coffee, please.',
          "I'd liking an iced coffee, please.",
          'Would you liking a coffee?',
        ],
        answer: "I'd like an iced coffee, please.",
        explanation:
          "\"I'd like\" (= I would like) means \"I want politely now\", whereas \"I like\" talks about general preference. — برای سفارش یا درخواست مودبانه در لحظه از I'd like استفاده می‌کنیم.",
      },
      {
        id: 'wb_pe5_4',
        section: 'Words & Phrases',
        type: 'fill_blank',
        prompt: 'Decline politely with an excuse: "I’m sorry, I can\'t. I’m ___ on Friday." (busy / free / ready)',
        answer: 'busy',
        acceptedAnswers: ['busy'],
        explanation:
          'Use "I\'m busy" when you have other plans and cannot accept. — هنگام رد کردن دعوت به دلیل مشغله می‌گوییم I\'m busy.',
      },
      {
        id: 'wb_pe5_5',
        section: 'Practical English',
        type: 'transform',
        prompt: 'Offer tea to a guest: "you / like / cup / would / a / of tea / ?" -> "___?"',
        answer: 'Would you like a cup of tea',
        acceptedAnswers: ['Would you like a cup of tea', 'would you like a cup of tea'],
        explanation:
          'Do not put "to" before a noun phrase ("a cup of tea"): "Would you like a cup of tea?". — وقتی بلافاصله اسم می‌آید نیازی به to نیست.',
      },
      {
        id: 'wb_pe5_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'In "Would you like...", how do "would + you" often sound together in fast speech?',
        options: ['/ˈwʊdʒuː/ (linked d+y)', '/wʊld juː/ with hard silent d', '/waɪ juː/', 'like wood-you with a pause'],
        answer: '/ˈwʊdʒuː/ (linked d+y)',
        explanation:
          'In natural speech, "d" + "y" blend smoothly into a /dʒ/ sound (/ˈwʊdʒə laɪk/). — در گفتار روان، d انتهای would و y ابتدای you به صدای «ج» پیوند می‌خورند.',
      },
    ],
  },

  /* ================================================================
     FILE 10: PLACES & PAST MOMENTS
     ================================================================ */
  {
    title: '10A — A room with a view',
    phase: 'File 10: Places & Past Moments',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "there is / there are + some / any; prepositions of place (in, on, under).\n" +
      "• Singular: There's a spa. / There isn't an elevator. / Is there a gym? — Yes, there is.\n" +
      "• Plural (+): There are some great restaurants. (use \"some\" in positive plural sentences).\n" +
      "• Plural (- / ?): There aren't any TVs. / Are there any parking spaces? (use \"any\" in negative & question plural sentences).\n" +
      "• Prepositions: in the bag (inside), on the bed (surface), under the chair (below).\n\n" +
      "نکته فارسی: برای وجود داشتن در مفرد از There's a و در جمع از There are some استفاده می‌کنیم. در جملات جمع منفی و سؤالی به جای some از any بهره می‌بریم.",
    readingPassage:
      'Looking for a relaxing weekend getaway? Visit Vermont and book a stay at Hotel Vermont in Burlington! It is a warm, modern hotel with beautiful views of Lake Champlain. Inside the hotel, there\'s a cozy lobby fireplace, a fitness studio, and an organic restaurant, and there are some free bicycles you can borrow to explore the lakeside path. There isn\'t a noisy nightclub on site, and in the rooms you will find extra pillows on the bed, slippers under the desk, and local honey in a welcome basket!',
    vocabItems: [
      {
        word: 'elevator',
        meaning: 'moving cabin carrying people up and down between floors / آسانسور',
        example: 'Take the elevator to the fourth floor; Room 405 is on the right.',
        collocations: ['take the elevator', 'elevator button'],
        emoji: '🛗',
        level: 'A1',
      },
      {
        word: 'reception',
        meaning: 'front desk area where hotel guests check in / پذیرش هتل',
        example: 'Is there Wi-Fi password information at reception?',
        collocations: ['hotel reception', 'reception desk'],
        emoji: '🛎️',
        level: 'A1',
      },
      {
        word: 'gift shop',
        meaning: 'small hotel or museum store selling postcards and souvenirs / فروشگاه هدایا',
        example: 'There’s a small gift shop next to the lobby.',
        collocations: ['museum gift shop', 'hotel gift shop'],
        emoji: '🎁',
        level: 'A1',
      },
      {
        word: 'parking lot',
        meaning: 'outdoor or garage area designed for parking cars / پارکینگ',
        example: 'There’s a free parking lot behind the hotel.',
        collocations: ['free parking lot', 'full parking lot'],
        emoji: '🅿️',
        level: 'A1',
      },
      {
        word: 'spa',
        meaning: 'health & relaxation center with sauna, pool, or massage / اسپا، مرکز ماساژ و آرامش',
        example: 'Is there a spa with a sauna in Hotel Vermont?',
        collocations: ['hotel spa', 'spa treatment'],
        emoji: '🧖',
        level: 'A1',
      },
      {
        word: 'yard',
        meaning: 'grassy outdoor area next to or behind a house or inn / حیاط، باغچه',
        example: 'There are three wooden tables in the back yard.',
        collocations: ['back yard', 'sit in the yard'],
        emoji: '🌿',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_10a_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with some or any: "Are there ___ extra towels in the bathroom?"',
        answer: 'any',
        acceptedAnswers: ['any'],
        explanation:
          'Use "any" in plural questions and negatives. — در جملات جمع سؤالی و منفی به جای some از any استفاده می‌کنیم.',
      },
      {
        id: 'wb_10a_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right sentence about two cozy cafes nearby:',
        options: [
          'There are some great cafes on Main Street.',
          'There is some great cafes on Main Street.',
          'There are a great cafes on Main Street.',
          'There are any great cafes on Main Street.',
        ],
        answer: 'There are some great cafes on Main Street.',
        explanation:
          'Use "There are some..." for positive plural nouns. — برای اسم جمع در جمله مثبت از There are some استفاده می‌کنیم.',
      },
      {
        id: 'wb_10a_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the preposition: "My suitcase is ___ the bed, out of sight." (on / in / under)',
        answer: 'under',
        acceptedAnswers: ['under'],
        explanation:
          'If something is below the bed and out of sight, it is "under" the bed. — برای زیر تخت بودن از حرف اضافه under استفاده می‌کنیم.',
      },
      {
        id: 'wb_10a_4',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'In American English, a "lift" in a tall hotel is called an:',
        options: ['elevator', 'reception', 'balcony', 'pillow'],
        answer: 'elevator',
        explanation:
          'US English uses "elevator" (UK: "lift"). — در انگلیسی آمریکایی به آسانسور elevator می‌گویند.',
      },
      {
        id: 'wb_10a_5',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the negative: "There is a swimming pool." -> "There ___ a swimming pool."',
        answer: "isn't",
        acceptedAnswers: ["isn't", 'is not'],
        explanation:
          "Singular negative of There is a... is \"There isn't a...\". — حالت منفی مفرد برابر با There isn't است.",
      },
      {
        id: 'wb_10a_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which pair sounds the SAME?',
        options: ["there's / theirs", "there's / they're", 'here / hair', 'chair / cheer'],
        answer: "there's / theirs",
        explanation:
          "\"there's\" and \"theirs\" (/ðɛrz/) are homophones, while \"there's\" vs \"they're\" have different endings. — تلفظ there's و theirs کاملاً یکسان است.",
      },
    ],
  },

  {
    title: '10B — Where were you?',
    phase: 'File 10: Places & Past Moments',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Simple past of be: was / were.\n" +
      "• I, he, she, it -> was / wasn't (= was not): I was at home last night. / She wasn't happy.\n" +
      "• we, you, they -> were / weren't (= were not): We were in Montreal. / They weren't at the meeting.\n" +
      "• Questions: Was he there? — Yes, he was. / Where were you at 9:00 p.m.?\n" +
      "• Prepositions with places: at home/work/school | in bed/the kitchen/my car | on a bus/train/plane.\n\n" +
      "نکته فارسی: شکل گذشته am و is برابر با was (منفی wasn't) و شکل گذشته are برابر با were (منفی weren't) است. به حروف اضافه دقت کنید: at home/work، in bed/car و on a bus/train.",
    readingPassage:
      'After an office theft at nine o\'clock last night, Detective Grant interviews two neighbors. First, she asks Jason Brown, "Where were you between eight and ten p.m.?" "I wasn\'t near the building!" says Jason. "I was at home in the kitchen cooking pasta, and by nine thirty I was in bed." Next, she questions Walter Miller: "Were you at work late?" "No, Detective—my wife and I were on a train back from Boston until ten thirty. Ask the ticket conductor!"',
    vocabItems: [
      {
        word: 'at home',
        meaning: 'inside your own house or apartment / در خانه',
        example: 'Were you at home at eight o’clock last night?',
        collocations: ['stay at home', 'be at home'],
        emoji: '🏠',
        level: 'A1',
      },
      {
        word: 'at work',
        meaning: 'at your job or workplace / سر کار، در محل کار',
        example: 'She was still at work at seven p.m. yesterday.',
        collocations: ['busy at work', 'be at work'],
        emoji: '💼',
        level: 'A1',
      },
      {
        word: 'in bed',
        meaning: 'lying under covers sleeping or resting / در رختخواب',
        example: 'Why were you already in bed at eight thirty?',
        collocations: ['stay in bed', 'breakfast in bed'],
        emoji: '🛏️',
        level: 'A1',
      },
      {
        word: 'in the kitchen',
        meaning: 'inside the room where food is cooked / در آشپزخانه',
        example: 'Jason was in the kitchen washing dishes.',
        collocations: ['in the kitchen', 'kitchen table'],
        emoji: '🍳',
        level: 'A1',
      },
      {
        word: 'on a bus',
        meaning: 'riding inside a public bus / سوار بر اتوبوس',
        example: 'Sorry I missed your call—I was on a crowded bus.',
        collocations: ['get on a bus', 'ride on a bus'],
        emoji: '🚌',
        level: 'A1',
      },
      {
        word: 'on a plane',
        meaning: 'traveling in an aircraft / در هواپیما',
        example: 'At midnight, they were on a plane over the Atlantic.',
        collocations: ['get on a plane', 'sleep on a plane'],
        emoji: '✈️',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_10b_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with was or were: "Where ___ you yesterday afternoon?"',
        answer: 'were',
        acceptedAnswers: ['were'],
        explanation:
          'Subject "you" ALWAYS uses "were" (or "weren\'t"), even for one person. — ضمیر you همیشه چه مفرد و چه جمع با were همراه می‌شود.',
      },
      {
        id: 'wb_10b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right short answer: A: "Was Maria at school on Friday?" B: "No, ___."',
        options: ["she wasn't", "she weren't", "she isn't", "she didn't"],
        answer: "she wasn't",
        explanation:
          "Question starts with \"Was Maria...?\", so reply \"No, she wasn't.\". — سؤال با Was شروع شده و پاسخ کوتاه منفی با wasn't داده می‌شود.",
      },
      {
        id: 'wb_10b_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete with in, on, or at: "I couldn’t answer my phone because I was ___ a train."',
        answer: 'on',
        acceptedAnswers: ['on'],
        explanation:
          'Public transit (bus, train, plane) uses "on": on a train, on a bus, on a plane (whereas "car" uses "in"). — برای وسایل حمل‌ونقل عمومی مانند قطار و اتوبوس و هواپیما از on استفاده می‌شود.',
      },
      {
        id: 'wb_10b_4',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete with in, on, or at: "Grandpa wasn’t at the cafe; he was ___ bed asleep."',
        answer: 'in',
        acceptedAnswers: ['in'],
        explanation:
          'The fixed expression is "in bed" (without "the"). — عبارت ثابت برای در رختخواب بودن، in bed (بدون the) است.',
      },
      {
        id: 'wb_10b_5',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Rewrite in the past: "They are not ready." -> "They ___ ready yesterday."',
        answer: "weren't",
        acceptedAnswers: ["weren't", 'were not'],
        explanation:
          "Past of \"are not\" is \"weren't\" / \"were not\". — شکل گذشته are not برابر با weren't یا were not است.",
      },
      {
        id: 'wb_10b_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'How are "were" and "where" different in standard American pronunciation?',
        options: [
          '"were" rhymes with "her" /wɜːr/; "where" rhymes with "chair" /wɛr/',
          'They sound identical',
          '"where" starts with /h/',
          '"were" rhymes with "here"',
        ],
        answer: '"were" rhymes with "her" /wɜːr/; "where" rhymes with "chair" /wɛr/',
        explanation:
          'Do not confuse "were" /wɜːr/ with question word "where" /wɛr/. — تلفظ were شبیه her است در حالی که where مانند chair خوانده می‌شود.',
      },
    ],
  },

  {
    title: 'Review & Check 9&10 — New Orleans & Mixed Check',
    phase: 'File 10: Places & Past Moments',
    difficulty: 'medium',
    estimatedMinutes: 35,
    grammarSummary:
      "Review of Files 9 & 10:\n" +
      "• Present continuous (+ / - / ?) for actions now vs Simple present for habits.\n" +
      "• Inviting & offering: Would you like + noun / to + verb?\n" +
      "• there's a / there are some / there aren't any & prepositions (in, on, under).\n" +
      "• Simple past of be: was / wasn't / were / weren't & in / on / at.\n\n" +
      "نکته فارسی: دقت کنید between حال استمراری برای همین لحظه، حال ساده برای عادت‌ها، و was/were برای زمان گذشته تمایزی شفاف برقرار کنید.",
    readingPassage:
      "Check out Jenna & Max's weekend tweets from New Orleans!\n9:15 a.m. (@Jenna): \"Morning! Right now Max and I are riding the old green streetcar down St. Charles Avenue. There are some gorgeous historic houses along the street!\"\n2:30 p.m. (@Max): \"Where were we an hour ago? We were in the French Quarter eating warm beignets! Right now a brass jazz band is playing live outside our cafe—there aren't any empty tables on the sidewalk!\"",
    vocabItems: [
      {
        word: 'jazz',
        meaning: 'expressive style of music born in New Orleans with brass and rhythm / موسیقی جاز',
        example: 'Street musicians are playing classic jazz right outside.',
        collocations: ['jazz band', 'live jazz'],
        emoji: '🎷',
        level: 'A1',
      },
      {
        word: 'balcony',
        meaning: 'raised outdoor platform on an upper floor of a building / بالکن',
        example: 'There are iron balconies all across the French Quarter.',
        collocations: ['hotel balcony', 'stand on the balcony'],
        emoji: '🏛️',
        level: 'A1',
      },
      {
        word: 'streetcar',
        meaning: 'electric rail car running along city streets / تراموا، واگن برقی شهری',
        example: 'Jenna and Max are riding on a historic green streetcar.',
        collocations: ['ride the streetcar', 'streetcar line'],
        emoji: '🚋',
        level: 'A1',
      },
      {
        word: 'parade',
        meaning: 'festive public walk with bands and costumes / رژه، کارناوال خیابانی',
        example: 'There was a colorful music parade yesterday afternoon.',
        collocations: ['street parade', 'watch a parade'],
        emoji: '🎺',
        level: 'A1',
      },
      {
        word: 'neighborhood',
        meaning: 'a distinct section or community area inside a city / محله',
        example: 'Is the hotel in a quiet neighborhood near the park?',
        collocations: ['friendly neighborhood', 'quiet neighborhood'],
        emoji: '🏘️',
        level: 'A1',
      },
      {
        word: 'weekend',
        meaning: 'Saturday and Sunday (days off work/school) / آخر هفته',
        example: 'How was your weekend in New Orleans?',
        collocations: ['on the weekend', 'weekend getaway'],
        emoji: '✨',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_910r_1',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Choose the right sentence:',
        options: [
          'Usually I drink tea, but right now I am drinking coffee.',
          'Usually I am drinking tea, but right now I drink coffee.',
          'Usually I drink tea, but right now I drink coffee.',
          'Usually I drinking tea, but today I am drink coffee.',
        ],
        answer: 'Usually I drink tea, but right now I am drinking coffee.',
        explanation:
          'Habit ("usually") -> simple present; action now ("right now") -> present continuous. — برای عادت از حال ساده و برای عمل همین لحظه از حال استمراری استفاده می‌شود.',
      },
      {
        id: 'wb_910r_2',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete with there, they, were, or are: "___ weren\'t any taxis outside the station at 2 a.m."',
        answer: 'There',
        acceptedAnswers: ['There', 'there'],
        explanation:
          'Use "There were / There weren\'t" (past of there are) to talk about existence in the past. — گذشته There are برابر با There were و منفی آن There weren\'t است.',
      },
      {
        id: 'wb_910r_3',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Invite politely: "Would you ___ to see a movie tonight?"',
        answer: 'like',
        acceptedAnswers: ['like'],
        explanation:
          'Use "Would you like to..." for polite invitations. — ساختار دعوت مودبانه همواره با Would you like to شروع می‌شود.',
      },
      {
        id: 'wb_910r_4',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Where were your glasses? "They were ___ my coat pocket."',
        options: ['in', 'on', 'under', 'at'],
        answer: 'in',
        explanation:
          'Inside a pocket or bag uses the preposition "in". — برای داخل جیب یا کیف از حرف اضافه in استفاده می‌کنیم.',
      },
      {
        id: 'wb_910r_5',
        section: 'Review',
        type: 'transform',
        prompt: 'Turn into a past question: "Is she at home?" -> "___ at home last night?"',
        answer: 'Was she',
        acceptedAnswers: ['Was she', 'was she'],
        explanation:
          'Change "Is she" to past "Was she". — شکل گذشته سؤال Is she برابر با Was she است.',
      },
      {
        id: 'wb_910r_6',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Which combination of prepositions is 100% correct?',
        options: [
          'at work · in my car · on a plane',
          'in work · on my car · in a plane',
          'on work · at my car · at a plane',
          'at work · on a car · in a bus',
        ],
        answer: 'at work · in my car · on a plane',
        explanation:
          'Memorize: at work/home/school, in a car, on a bus/train/plane. — ترکیب استاندارد: at work، in a car، و on a plane.',
      },
    ],
  },

  /* ================================================================
     FILE 11: PAST STORIES & DIRECTIONS
     ================================================================ */
  {
    title: '11A — A new life in the US',
    phase: 'File 11: Past Stories & Directions',
    difficulty: 'medium',
    estimatedMinutes: 40,
    grammarSummary:
      "Simple past: regular verbs (+, -, ?).\n" +
      "• Spelling (+) : add -ed (visit -> visited), -d after -e (decide -> decided), drop -y + -ied after consonant (study -> studied), double CVC (stop -> stopped).\n" +
      "• Negative (-): Use didn't + BASE VERB (no -ed!) -> We didn't rent an apartment right away.\n" +
      "• Question (?): Did + subject + BASE VERB? -> Did they miss home? — Yes, they did. / No, they didn't.\n\n" +
      "نکته فارسی: افعال باقاعده در گذشته مثبت -ed یا -d می‌گیرند، اما در جمله منفی و سؤالی پس از didn't و Did شکل ساده فعل بدون ed به کار می‌رود.",
    readingPassage:
      'Two years ago, Dominic and Miriam decided to move from London to Durham, North Carolina, for a new engineering job. At first, they missed their friends and favorite bakeries, and Miriam didn\'t know anyone in town. Soon, however, their neighbors invited them to a weekend barbecue and offered helpful tips about local parks and grocery stores. Dominic booked an online tour of the city, rented a small house with a porch, and visited the library every Saturday. Before long, Durham felt like home!',
    vocabItems: [
      {
        word: 'decide',
        meaning: 'make a choice after thinking about options / تصمیم گرفتن',
        example: 'Dominic and Miriam decided to move to North Carolina.',
        collocations: ['decide to move', 'make a decision'],
        emoji: '🧭',
        level: 'A1',
      },
      {
        word: 'invite',
        meaning: 'ask someone to join an event or visit your home / دعوت کردن',
        example: 'Their new neighbors invited them for dinner last Friday.',
        collocations: ['invite over', 'invite to a party'],
        emoji: '🤝',
        level: 'A1',
      },
      {
        word: 'miss',
        meaning: 'feel sad because someone or a place is far away / دلتنگ شدن (یا از دست دادن)',
        example: 'She missed her sister a lot during her first month abroad.',
        collocations: ['miss home', 'miss a flight'],
        emoji: '💭',
        level: 'A1',
      },
      {
        word: 'offer',
        meaning: 'ask if someone wants help or something / پیشنهاد دادن، تعارف کردن',
        example: 'He offered to drive us from the airport.',
        collocations: ['offer help', 'job offer'],
        emoji: '🤲',
        level: 'A1',
      },
      {
        word: 'pick',
        meaning: 'choose carefully or collect someone / انتخاب کردن (یا دنبال کسی رفتن با pick up)',
        example: 'They picked a quiet street near an elementary school.',
        collocations: ['pick a color', 'pick someone up'],
        emoji: '📌',
        level: 'A1',
      },
      {
        word: 'return',
        meaning: 'come back to a place or give something back / بازگشتن، پس دادن',
        example: 'When did you return from your summer trip?',
        collocations: ['return home', 'return a book'],
        emoji: '↩️',
        level: 'A1',
      },
      {
        word: 'visit',
        meaning: 'go to see a person or famous place for a short time / بازدید کردن، ملاقات کردن',
        example: 'Last spring, Miriam’s parents visited them for two weeks.',
        collocations: ['visit family', 'visit a museum'],
        emoji: '🧳',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_11a_1',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the simple past of "decide": ___',
        answer: 'decided',
        acceptedAnswers: ['decided'],
        explanation:
          'Verbs ending in -e simply add -d: decide -> decided. — افعالی که خودشان به e ختم می‌شوند فقط d می‌گیرند.',
      },
      {
        id: 'wb_11a_2',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the simple past of "study": ___',
        answer: 'studied',
        acceptedAnswers: ['studied'],
        explanation:
          'Consonant + y drops the y and adds -ied: study -> studied. — اگر قبل از y حرف بی‌صدا باشد، y به ied تبدیل می‌شود.',
      },
      {
        id: 'wb_11a_3',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right negative past sentence:',
        options: [
          "We didn't book a hotel near the airport.",
          "We didn't booked a hotel near the airport.",
          "We not booked a hotel near the airport.",
          "We weren't book a hotel near the airport.",
        ],
        answer: "We didn't book a hotel near the airport.",
        explanation:
          "After \"didn't\", always use the base verb without -ed! — بعد از didn't همیشه شکل ساده فعل بدون ed می‌آید.",
      },
      {
        id: 'wb_11a_4',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete the past question: "___ Miriam miss her friends in London?" — "Yes, she did."',
        answer: 'Did',
        acceptedAnswers: ['Did', 'did'],
        explanation:
          'Use "Did + subject + base verb" for past yes/no questions with main verbs. — برای سؤالی کردن گذشته افعال اصلی از Did در ابتدای جمله استفاده می‌کنیم.',
      },
      {
        id: 'wb_11a_5',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Choose the past verb: "Nobody came to the door, so we ___ home after ten minutes." (returned / booked / invited)',
        answer: 'returned',
        acceptedAnswers: ['returned'],
        explanation:
          '"Returned home" means went back home. — فعل returned به معنی «بازگشتن» است.',
      },
      {
        id: 'wb_11a_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'In which regular past verb is "-ed" pronounced as an EXTRA syllable /ɪd/?',
        options: ['visited', 'booked', 'missed', 'arrived'],
        answer: 'visited',
        explanation:
          'Only verbs ending in /t/ or /d/ sounds (like visit, decide, start, rent) pronounce -ed as an extra syllable /ɪd/. — تنها پس از صداهای t و d، پسوند ed به شکل یک بخش اضافه (/ɪd/) تلفظ می‌شود.',
      },
    ],
  },

  {
    title: '11B — How was your day?',
    phase: 'File 11: Past Stories & Directions',
    difficulty: 'medium',
    estimatedMinutes: 40,
    grammarSummary:
      "Simple past: irregular verbs (get, go, have, do).\n" +
      "• High-frequency irregulars: get -> got | go -> went | have -> had | do -> did.\n" +
      "• Positive (+): I got up at six, had coffee, did my work, and went to the gym.\n" +
      "• Negative (-) & Questions (?): STILL use didn't + base / Did + subject + base!\n" +
      "  -> I didn't go to work. (NOT didn't went!) | Did you have a good day? — Yes, I did.\n\n" +
      "نکته فارسی: افعال بی‌قاعده شکل گذشته مخصوص به خود دارند (get->got، go->went، have->had، do->did)، اما در جمله منفی و سؤالی با didn't و Did دوباره به شکل ساده خود برمی‌گردند!",
    readingPassage:
      'What did ordinary people around the world do on a single shared day—July 24th? Inspired by the global documentary project Life in a Day, thousands of contributors filmed twenty-four hours of everyday life! A student in Seoul got up before sunrise and went straight to the library; a baker in Cairo had sweet mint tea and baked hundreds of loaves; and two sisters in Lisbon did their homework together before riding bikes by the sea.',
    vocabItems: [
      {
        word: 'get up',
        meaning: 'leave bed after waking (past: got up) / بیدار شدن و بلند شدن',
        example: 'Yesterday I got up at six thirty to catch an early train.',
        collocations: ['got up early', 'got up late'],
        emoji: '⏰',
        level: 'A1',
      },
      {
        word: 'go shopping',
        meaning: 'visit stores to buy items (past: went shopping) / به خرید رفتن',
        example: 'On Saturday afternoon, we went shopping for winter coats.',
        collocations: ['went grocery shopping', 'go shopping together'],
        emoji: '🛒',
        level: 'A1',
      },
      {
        word: 'have a good time',
        meaning: 'enjoy yourself during an experience (past: had a good time) / خوش گذراندن',
        example: 'Did the children have a good time at the science museum?',
        collocations: ['had a great time', 'have fun'],
        emoji: '🥳',
        level: 'A1',
      },
      {
        word: 'have dinner',
        meaning: 'eat the evening meal (past: had dinner) / شام خوردن',
        example: 'They had dinner at a cozy Turkish restaurant downtown.',
        collocations: ['had dinner together', 'have lunch'],
        emoji: '🍽️',
        level: 'A1',
      },
      {
        word: 'do homework',
        meaning: 'complete school assignments at home (past: did homework) / انجام تکلیف درسی',
        example: 'He did his English homework right after dinner.',
        collocations: ['did all the homework', 'finish homework'],
        emoji: '📝',
        level: 'A1',
      },
      {
        word: 'do housework',
        meaning: 'clean, wash, and organize your home (past: did housework) / انجام کارهای خانه',
        example: 'We did housework all Sunday morning before relaxing.',
        collocations: ['do the dishes', 'weekend housework'],
        emoji: '🧹',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_11b_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Write the past tense of "go": "Last Sunday we ___ to the mountains."',
        answer: 'went',
        acceptedAnswers: ['went'],
        explanation:
          'The irregular past simple of "go" is "went". — گذشته بی‌قاعده فعل go کلمه went است.',
      },
      {
        id: 'wb_11b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the sentence with ZERO mistakes:',
        options: [
          "They didn't have breakfast before leaving.",
          "They didn't had breakfast before leaving.",
          'Did they went to the beach?',
          'She got upped at seven o’clock.',
        ],
        answer: "They didn't have breakfast before leaving.",
        explanation:
          "Use \"didn't\" + base verb (\"have\"), and \"Did they go...?\". — پس از didn't همیشه شکل ساده فعل (have، go) می‌آید نه گذشته آن.",
      },
      {
        id: 'wb_11b_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Choose get, go, have, or do in the past: "Sara ___ a wonderful time in Vienna!"',
        answer: 'had',
        acceptedAnswers: ['had'],
        explanation:
          'Expression is "have a good/wonderful time" -> past: "had". — برای عبارت «خوش گذشتن» از had استفاده می‌کنیم: had a wonderful time.',
      },
      {
        id: 'wb_11b_4',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Choose get, go, have, or do in the past: "My brother ___ his math homework on the bus."',
        answer: 'did',
        acceptedAnswers: ['did'],
        explanation:
          'Expression is "do homework" -> past: "did homework". — برای انجام تکلیف از do/did استفاده می‌شود.',
      },
      {
        id: 'wb_11b_5',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Ask about yesterday: "You got up late." -> "___ late yesterday?"',
        answer: 'Did you get up',
        acceptedAnswers: ['Did you get up', 'did you get up'],
        explanation:
          'Convert "got" back to base "get" after "Did you...?". — در پرسش با Did، شکل گذشته got دوباره به صورت ساده get درمی‌آید.',
      },
      {
        id: 'wb_11b_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which past verb rhymes with "hot" and "not"?',
        options: ['got', 'went', 'did', 'had'],
        answer: 'got',
        explanation:
          '"got" /ɡɑːt/ shares the vowel sound of "hot" and "not" in American English. — فعل got با hot و not هم‌قافیه است.',
      },
    ],
  },

  {
    title: 'Episode 6 · Practical English — Is there a bank near here?',
    phase: 'File 11: Past Stories & Directions',
    difficulty: 'easy',
    estimatedMinutes: 30,
    grammarSummary:
      "Asking for & Giving Directions.\n" +
      "• Asking: Excuse me, is there an ATM near here? / How do I get to the subway station?\n" +
      "• Giving directions: Go straight ahead. / Turn left at the traffic lights. / Turn right on Pine Street. / It's on the left (on the right).\n" +
      "• Location prepositions: next to, across from (UK: opposite), between A and B, on the corner (of).\n" +
      "• US vs UK: ATM (cash machine) | across from (opposite) | drugstore/pharmacy (chemist's).\n\n" +
      "نکته فارسی: برای آدرس دادن در خیابان از افعال امری استفاده می‌کنیم: Go straight ahead (مستقیم برو)، Turn left/right (بپیچ چپ/راست). عبارت across from در انگلیسی آمریکایی یعنی روبرو (معادل opposite در بریتانیایی).",
    readingPassage:
      'A traveler steps out of Hotel Cedar and walks up to a flower shop. "Excuse me, is there an ATM near here?" "Yes, there is one right on Oak Street," says the shopkeeper. "Go straight ahead past the bakery, then turn right at the traffic lights. Walk one block, and the bank is on the corner, across from the pharmacy—between the post office and a coffee shop. You can\'t miss it!"',
    vocabItems: [
      {
        word: 'turn right',
        meaning: 'change direction 90 degrees toward your right side / به راست پیچیدن',
        example: 'Turn right at the second traffic light onto Main Street.',
        collocations: ['turn right on', 'turn right at the corner'],
        emoji: '➡️',
        level: 'A1',
      },
      {
        word: 'turn left',
        meaning: 'change direction 90 degrees toward your left side / به چپ پیچیدن',
        example: 'Go out of the station and turn left.',
        collocations: ['turn left at the intersection', 'on your left'],
        emoji: '⬅️',
        level: 'A1',
      },
      {
        word: 'go straight ahead',
        meaning: 'continue walking or driving forward without turning / مستقیم جلو رفتن',
        example: 'Go straight ahead for two blocks until you see the park.',
        collocations: ['go straight ahead past', 'keep straight'],
        emoji: '⬆️',
        level: 'A1',
      },
      {
        word: 'across from',
        meaning: 'directly facing on the other side of a street (UK: opposite) / روبروی',
        example: 'The museum is across from the central train station.',
        collocations: ['across from the bank', 'right across from'],
        emoji: '↔️',
        level: 'A1',
      },
      {
        word: 'between',
        meaning: 'in the space separating two buildings or things / بینِ (دو چیز)',
        example: 'The ATM is between the bookstore and the pharmacy.',
        collocations: ['between A and B', 'right between'],
        emoji: '🏢',
        level: 'A1',
      },
      {
        word: 'on the corner',
        meaning: 'located at the point where two streets meet / سر نبش',
        example: 'There is an Italian cafe on the corner of First Avenue.',
        collocations: ['on the corner of', 'around the corner'],
        emoji: '📍',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_pe6_1',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Complete the direction: "Go ___ ahead past the supermarket, then turn left."',
        answer: 'straight',
        acceptedAnswers: ['straight'],
        explanation:
          'We say "Go straight ahead" (never "Go direct"). — برای گفتن «مستقیم جلو بروید» از Go straight ahead استفاده می‌کنیم.',
      },
      {
        id: 'wb_pe6_2',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'The bakery is on one side of Oak Street, and the bank faces it on the other side. The bank is ___ the bakery.',
        options: ['across from', 'between', 'under', 'straight'],
        answer: 'across from',
        explanation:
          '"Across from" (US) / "opposite" (UK) means facing something on the other side of a street. — across from به معنای «روبروی» در سوی دیگر خیابان است.',
      },
      {
        id: 'wb_pe6_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'In American English, a "cash machine" is called an ___. (write the 3 capital letters)',
        answer: 'ATM',
        acceptedAnswers: ['ATM', 'atm'],
        explanation:
          'Automated Teller Machine = ATM in US English (cash machine / cashpoint in UK). — دستگاه خودپرداز در انگلیسی آمریکایی ATM نام دارد.',
      },
      {
        id: 'wb_pe6_4',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'Complete: "The coffee shop is ___ the bank and the post office."',
        options: ['between', 'next', 'corner', 'across'],
        answer: 'between',
        explanation:
          'When something sits in the middle of two places ("A and B"), use "between". — وقتی مکانی میان دو ساختمان باشد از between استفاده می‌کنیم.',
      },
      {
        id: 'wb_pe6_5',
        section: 'Words & Phrases',
        type: 'fill_blank',
        prompt: 'Finish this helpful reassurance when giving directions: "You can\'t ___ it!" (see / miss / turn)',
        answer: 'miss',
        acceptedAnswers: ['miss'],
        explanation:
          '"You can\'t miss it!" means "It is very easy to find". — عبارت You can\'t miss it! یعنی «حتماً پیدایش می‌کنید، بسیار سرراست است».',
      },
      {
        id: 'wb_pe6_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which two words are silent-gh words with the /eɪ/ vowel sound?',
        options: ['straight, neighbor', 'right, light', 'street, between', 'corner, left'],
        answer: 'straight, neighbor',
        explanation:
          'Both "straight" (/streɪt/) and "neighbor" have silent gh and the /eɪ/ vowel (while right/light have /aɪ/). — در straight و neighbor حروف gh صامت‌اند و صدای /eɪ/ شنیده می‌شود.',
      },
    ],
  },

  /* ================================================================
     FILE 12: STORIES & PAST REVIEW
     ================================================================ */
  {
    title: '12A — Strangers on a train',
    phase: 'File 12: Stories & Past Review',
    difficulty: 'medium',
    estimatedMinutes: 40,
    grammarSummary:
      "Simple past: regular & irregular verbs in stories.\n" +
      "• Key irregular verbs to memorize together:\n" +
      "  buy -> bought | leave -> left | say -> said | see -> saw\n" +
      "  send -> sent | sit -> sat | tell -> told | write -> wrote\n" +
      "• Notice say vs tell: Say something (He said hello) vs Tell SOMEONE something (She told me the news).\n\n" +
      "نکته فارسی: در داستان‌گویی گذشته، به افعال بی‌قاعده کلیدی مثل bought (خرید)، left (ترک کرد)، said (گفت)، saw (دید)، sent (فرستاد)، sat (نشست)، told (به کسی گفت) و wrote (نوشت) دقت کنید.",
    readingPassage:
      'When the evening train left Paddington Station, David was tired and didn\'t notice the empty seat beside him. Two minutes later, a young woman named Olivia saw the free seat, sat down next to him, and opened a novel. At a quiet stop, David bought two bottles of water from the snack cart and offered one to Olivia. They talked all the way to Oxford! Before Olivia left the train, she wrote her phone number on his ticket and said, "Send me a text tomorrow!" That night, David sent her a message—and told his best friend he met someone unforgettable on a train.',
    vocabItems: [
      {
        word: 'buy',
        meaning: 'pay money to get something (past: bought) / خریدن',
        example: 'David bought two bottles of water on the train.',
        collocations: ['bought a ticket', 'bought online'],
        emoji: '🛍️',
        level: 'A1',
      },
      {
        word: 'leave',
        meaning: 'go away from a place or station (past: left) / ترک کردن، حرکت کردن',
        example: 'Our train left Paddington Station at exactly 7:20.',
        collocations: ['left early', 'left home'],
        emoji: '🚉',
        level: 'A1',
      },
      {
        word: 'say',
        meaning: 'speak words (past: said) / گفتن',
        example: 'She smiled and said, "Is this seat free?"',
        collocations: ['said hello', 'said goodbye'],
        emoji: '💬',
        level: 'A1',
      },
      {
        word: 'see',
        meaning: 'notice with your eyes (past: saw) / دیدن',
        example: 'I saw an old college friend on the subway yesterday.',
        collocations: ['saw a movie', 'saw someone'],
        emoji: '👀',
        level: 'A1',
      },
      {
        word: 'send',
        meaning: 'deliver a message, email, or package (past: sent) / فرستادن',
        example: 'He sent Olivia a text message later that evening.',
        collocations: ['sent an email', 'sent a text'],
        emoji: '📨',
        level: 'A1',
      },
      {
        word: 'sit',
        meaning: 'rest your weight on a chair or seat (past: sat) / نشستن',
        example: 'Olivia sat down by the window and started reading.',
        collocations: ['sat down', 'sat next to'],
        emoji: '💺',
        level: 'A1',
      },
      {
        word: 'tell',
        meaning: 'give information directly to a person (past: told) / تعریف کردن، به کسی گفتن',
        example: 'David told his best friend about the train ride.',
        collocations: ['told me', 'told a story'],
        emoji: '🗣️',
        level: 'A1',
      },
      {
        word: 'write',
        meaning: 'put letters or words onto paper or screen (past: wrote) / نوشتن',
        example: 'She wrote her name and number on the back of the ticket.',
        collocations: ['wrote an email', 'wrote down'],
        emoji: '✍️',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_12a_1',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the irregular past simple of "buy": ___',
        answer: 'bought',
        acceptedAnswers: ['bought'],
        explanation:
          'buy -> bought (do not confuse with brought from bring!). — گذشته فعل buy کلمه bought است.',
      },
      {
        id: 'wb_12a_2',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the irregular past simple of "leave": ___',
        answer: 'left',
        acceptedAnswers: ['left'],
        explanation:
          'leave -> left ("The train left ten minutes ago."). — گذشته فعل leave برابر با left است.',
      },
      {
        id: 'wb_12a_3',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the natural verb: "Sara ___ me a really funny story yesterday."',
        options: ['told', 'said', 'spoke', 'wrote'],
        answer: 'told',
        explanation:
          'Use "told + person" ("told me a story"), whereas "said" does not take a person directly without "to". — بعد از told مستقیماً شخص می‌آید (told me)، اما با said نیاز به حرف اضافه to است.',
      },
      {
        id: 'wb_12a_4',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with the past tense of "write": "He ___ three postcards on vacation."',
        answer: 'wrote',
        acceptedAnswers: ['wrote'],
        explanation:
          'write -> wrote (simple past). — شکل گذشته ساده فعل write برابر با wrote است.',
      },
      {
        id: 'wb_12a_5',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with the past tense of "see": "Did you see Alex? — Yes, I ___ him outside!"',
        answer: 'saw',
        acceptedAnswers: ['saw'],
        explanation:
          'Use base "see" after "Did you", and irregular past "saw" in positive statements. — در پاسخ مثبت از گذشته بی‌قاعده saw استفاده می‌کنیم.',
      },
      {
        id: 'wb_12a_6',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'How is the irregular past verb "said" pronounced?',
        options: ['/sɛd/ (rhymes with red)', '/seɪd/ (rhymes with paid)', '/sɪd/', '/sæd/'],
        answer: '/sɛd/ (rhymes with red)',
        explanation:
          'Despite its spelling, "said" sounds like "bed" and "red" (/sɛd/). — واژه said برخلاف املایش شبیه red و bed تلفظ می‌شود.',
      },
    ],
  },

  {
    title: '12B — Review the past',
    phase: 'File 12: Stories & Past Review',
    difficulty: 'medium',
    estimatedMinutes: 35,
    grammarSummary:
      "Full Simple Past Review (was/were vs. regular & irregular verbs).\n" +
      "• State/Location/Adjectives -> use was / wasn't / were / weren't (NEVER use did with was/were!).\n" +
      "  Example: Was the concert good? — Yes, it was! / Were you tired?\n" +
      "• Actions -> use V-ed / V2 (+) and didn't + V1 (-) and Did + S + V1 (?): Did they come? — No, they didn't.\n" +
      "• Past time markers: yesterday morning, last night / last week, two days ago, in 2023.\n\n" +
      "نکته فارسی: برای حالات، مکان و صفت‌ها در گذشته از was/were و برای کارها و کنش‌ها از افعال باقاعده و بی‌قاعده (و did/didn't در سؤال و منفی) استفاده می‌کنیم.",
    readingPassage:
      'Think back to one year ago today! When I started studying English, I was shy and nervous in class. I didn\'t understand fast conversations, and I wrote every new word in a tiny notebook. Yesterday, however, I met two visitors from Vancouver outside a coffee shop! We talked for twenty minutes about food, work, and weekend plans. When they left, I didn\'t feel anxious at all—I finally felt proud of how far I came.',
    vocabItems: [
      {
        word: 'yesterday',
        meaning: 'on the day directly before today / دیروز',
        example: 'Where did you go yesterday afternoon?',
        collocations: ['yesterday morning', 'yesterday evening'],
        emoji: '📅',
        level: 'A1',
      },
      {
        word: 'last night',
        meaning: 'during the evening or night of yesterday / دیشب',
        example: 'We stayed home and watched a comedy last night.',
        collocations: ['last night', 'last weekend'],
        emoji: '🌙',
        level: 'A1',
      },
      {
        word: 'ago',
        meaning: 'used after a time length to show how far in the past / پیش، قبل',
        example: 'They moved to Toronto three years ago.',
        collocations: ['two days ago', 'a week ago'],
        emoji: '⏳',
        level: 'A1',
      },
      {
        word: 'meet',
        meaning: 'come together or see someone for the first time (past: met) / ملاقات کردن',
        example: 'Where did you and your partner first meet? — We met at college.',
        collocations: ['met last year', 'met at a cafe'],
        emoji: '🤝',
        level: 'A1',
      },
      {
        word: 'take',
        meaning: 'carry, use transport, or capture a photo (past: took) / بردن، گرفتن، سوار شدن',
        example: 'Yesterday we took the 8:00 a.m. train instead of driving.',
        collocations: ['took a photo', 'took the bus'],
        emoji: '📷',
        level: 'A1',
      },
      {
        word: 'come',
        meaning: 'move toward the speaker or arrive (past: came) / آمدن',
        example: 'All of my cousins came to my birthday dinner last month.',
        collocations: ['came home', 'came early'],
        emoji: '🏃',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_12b_1',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right past question:',
        options: [
          'Did you enjoy the trip, and was the weather nice?',
          'Were you enjoy the trip, and did the weather was nice?',
          'Did you enjoyed the trip, and was the weather nice?',
          'Was you enjoy the trip?',
        ],
        answer: 'Did you enjoy the trip, and was the weather nice?',
        explanation:
          'Action verb "enjoy" uses Did + base verb; adjective "nice" uses Was + subject. — فعل عملی enjoy با Did و صفت nice با فعل بودن Was سؤالی می‌شود.',
      },
      {
        id: 'wb_12b_2',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the time expression: "My flight landed two hours ___." (never use "before" alone here)',
        answer: 'ago',
        acceptedAnswers: ['ago'],
        explanation:
          'Put "ago" AFTER a length of time ("two hours ago", "five years ago"). — کلمه ago همیشه بعد از مدت زمان قرار می‌گیرد.',
      },
      {
        id: 'wb_12b_3',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the irregular past simple of "take": ___',
        answer: 'took',
        acceptedAnswers: ['took'],
        explanation:
          'take -> took ("I took three photos of the bridge."). — گذشته بی‌قاعده فعل take برابر با took است.',
      },
      {
        id: 'wb_12b_4',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Fix the common mistake: "Yesterday night I watched a film." -> "___ night I watched a film."',
        answer: 'Last',
        acceptedAnswers: ['Last', 'last'],
        explanation:
          'Say "last night" (NOT "yesterday night"), while morning/afternoon/evening can use "yesterday". — به جای yesterday night همیشه می‌گوییم last night.',
      },
      {
        id: 'wb_12b_5',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Pick the sentence with correct irregular past forms:',
        options: [
          'They came early, met our teacher, and sent the report.',
          'They comed early, meeted our teacher, and sended the report.',
          'They came early, metted our teacher, and sent the report.',
          'They come early, met our teacher, and sended the report.',
        ],
        answer: 'They came early, met our teacher, and sent the report.',
        explanation:
          'come -> came, meet -> met, send -> sent (all irregular!). — هر سه فعل come، meet و send بی‌قاعده‌اند: came، met و sent.',
      },
      {
        id: 'wb_12b_6',
        section: 'Words & Phrases',
        type: 'multiple_choice',
        prompt: 'Which past sentence is the most natural way to ask someone about their day?',
        options: [
          'How was your day?',
          'How did your day?',
          'What was you do today?',
          'Was you had a good day?',
        ],
        answer: 'How was your day?',
        explanation:
          '"How was your day?" is the classic, friendly way to ask someone about their day. — جمله متداول و صمیمی برای پرسیدن حال و هوای روز کسی How was your day? است.',
      },
    ],
  },

  {
    title: 'Review & Check 11&12 — A Unique Culture & Final Check',
    phase: 'File 12: Stories & Past Review',
    difficulty: 'medium',
    estimatedMinutes: 40,
    grammarSummary:
      "Final Starter Review (Files 11 & 12 Consolidation):\n" +
      "• Regular simple past (-ed / -d / -ied) vs High-frequency irregular verbs (went, had, got, did, bought, left, said, saw, sent, sat, told, wrote, took, met, came).\n" +
      "• Negative past (didn't + base verb) and Questions (Did + subject + base verb).\n" +
      "• Simple past of be (was/were) & Directions / Prepositions of place (across from, between, on the corner, go straight ahead).\n\n" +
      "نکته فارسی: تبریک! با پایان فایل ۱۲، تمام دستور زبان پایه سطح Starter کتاب American English File شامل زمان حال ساده، حال استمراری، فعل can، there is/are و زمان گذشته ساده را تکمیل کردید.",
    readingPassage:
      'A Unique Culture — When university student Delaney Morgan decided to spend a semester studying in Amman, Jordan, she wasn\'t sure what daily life would feel like. From her very first evening, local families welcomed her with warm hospitality, offered strong cardamom coffee, and invited her to share long meals. Every morning she walked straight down her neighborhood street, turned left at a busy bakery across from a bookstore, and practiced new phrases with neighbors. When she returned home months later, Delaney told her classmates that Jordan gave her lifelong friendships and real confidence in another language.',
    vocabItems: [
      {
        word: 'culture',
        meaning: 'customs, traditions, language, and daily arts of a society / فرهنگ',
        example: 'Studying abroad helped Delaney appreciate a unique culture.',
        collocations: ['local culture', 'learn about a culture'],
        emoji: '🌍',
        level: 'A1',
      },
      {
        word: 'hospitality',
        meaning: 'warm, generous welcome given to guests and travelers / مهمان‌نوازی',
        example: 'Visitors always remember Jordanian tea and hospitality.',
        collocations: ['warm hospitality', 'famous hospitality'],
        emoji: '🫖',
        level: 'A1',
      },
      {
        word: 'university',
        meaning: 'higher-education school where students earn degrees / دانشگاه',
        example: 'She attended university classes four mornings a week.',
        collocations: ['university student', 'go to university'],
        emoji: '🎓',
        level: 'A1',
      },
      {
        word: 'tradition',
        meaning: 'custom or belief passed down through generations / سنت، رسم',
        example: 'Sharing sweet mint tea with guests is a lovely tradition.',
        collocations: ['family tradition', 'local tradition'],
        emoji: '🏺',
        level: 'A1',
      },
      {
        word: 'adventure',
        meaning: 'exciting, unusual trip or new experience / ماجراجویی، تجربه تازه',
        example: 'Moving to another city alone felt like a big adventure!',
        collocations: ['great adventure', 'travel adventure'],
        emoji: '🗺️',
        level: 'A1',
      },
      {
        word: 'fluent',
        meaning: 'able to speak a language smoothly and easily / روان، مسلط به زبان',
        example: 'Daily practice with neighbors made her much more confident and fluent.',
        collocations: ['become fluent', 'fluent English'],
        emoji: '🎙️',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_1112r_1',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Complete Delaney’s story: "When she ___ in Amman, people welcomed her warmly."',
        options: ['arrived', 'arrives', 'was arrive', 'didn’t arrived'],
        answer: 'arrived',
        explanation:
          'Completed past action -> regular simple past "arrived". — برای رویداد کامل‌شده در گذشته از فعل باقاعده arrived استفاده می‌کنیم.',
      },
      {
        id: 'wb_1112r_2',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete with one past verb: "She ___ (send) twenty photos to her family last weekend."',
        answer: 'sent',
        acceptedAnswers: ['sent'],
        explanation:
          'Irregular past of "send" is "sent". — شکل گذشته فعل send برابر با sent است.',
      },
      {
        id: 'wb_1112r_3',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Fix the incorrect question: "Did you saw the Roman theater in Amman?"',
        options: [
          'Did you see the Roman theater in Amman?',
          'Were you see the Roman theater in Amman?',
          'Did you seen the Roman theater in Amman?',
          'Do you saw the Roman theater in Amman?',
        ],
        answer: 'Did you see the Roman theater in Amman?',
        explanation:
          'After "Did you", ALWAYS use the base form ("see"), never "saw". — بعد از Did همیشه شکل ساده فعل (see) می‌آید نه saw.',
      },
      {
        id: 'wb_1112r_4',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete the direction: "The library is ___ from the pharmacy, on the other side of the street."',
        answer: 'across',
        acceptedAnswers: ['across'],
        explanation:
          'US English uses "across from" for opposite side of the street. — ترکیب درست برای «روبروی» در سوی دیگر خیابان across from است.',
      },
      {
        id: 'wb_1112r_5',
        section: 'Review',
        type: 'transform',
        prompt: 'Change to a negative statement: "They bought bus tickets." -> "They ___ bus tickets."',
        answer: "didn't buy",
        acceptedAnswers: ["didn't buy", 'did not buy'],
        explanation:
          "Use \"didn't\" + base form \"buy\" (convert \"bought\" back to \"buy\"). — در منفی گذشته از didn't به همراه شکل ساده فعل buy استفاده می‌کنیم.",
      },
      {
        id: 'wb_1112r_6',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Which set of 4 verbs contains ONLY irregular past forms?',
        options: [
          'went · saw · told · wrote',
          'decided · visited · offered · returned',
          'missed · invited · had · sat',
          'booked · rented · left · said',
        ],
        answer: 'went · saw · told · wrote',
        explanation:
          'All four verbs (go->went, see->saw, tell->told, write->wrote) are irregular! — هر چهار فعل went، saw، told و wrote بی‌قاعده‌اند.',
      },
    ],
  },
];
