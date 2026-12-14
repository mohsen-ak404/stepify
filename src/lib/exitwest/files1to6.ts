import type { LanguageLessonSeed } from '@/lib/languageTemplates';

/**
 * Exitwest Free Course — American English File Starter (3rd Edition)
 * Complete Student's Book + Workbook curriculum data for Files 1 through 6
 * (18 sections: 12 lessons, 3 Practical English Episodes, 3 Review & Checks).
 */
export const EXITWEST_AEF_STARTER_FILES_1_TO_6: LanguageLessonSeed[] = [
  /* ================================================================
     FILE 1: HELLO!
     ================================================================ */
  {
    title: '1A — A cappuccino, please',
    phase: 'File 1: Hello!',
    difficulty: 'easy',
    estimatedMinutes: 30,
    grammarSummary:
      "Verb be (singular): I and you.\n" +
      "• Positive (+): I'm (= I am) Sara. / You're (= You are) in Room 2.\n" +
      "• Negative (-): I'm not Alex. / You aren't (= are not) late.\n" +
      "• Question (?): Am I in Class A? — Yes, you are. / Are you Tom? — No, I'm not.\n\n" +
      "نکته فارسی: فعل بودن (be) برای I به شکل am (مخفف I'm) و برای you به شکل are (مخفف You're) استفاده می‌شود. در مکالمه و کتاب کار، حالت مخفف رایج‌تر است.",
    readingPassage:
      'Hello! I am Mina, and today is Monday. I walk into a small cafe near the station. "Good morning! A cappuccino, please," I say to the barista. He smiles and asks, "Are you Lisa?" "No, I\'m not Lisa. I\'m Mina. M-I-N-A." He writes my cup number: 7. "Okay, Mina. You\'re number seven. Have a nice day!" "Thanks, goodbye! See you on Wednesday."',
    vocabItems: [
      {
        word: 'hello',
        meaning: 'greeting used when meeting someone / سلام',
        example: 'Hello! Are you the new student in Room 4?',
        collocations: ['say hello', 'hello again'],
        emoji: '👋',
        level: 'A1',
      },
      {
        word: 'goodbye',
        meaning: 'said when leaving someone / خداحافظ',
        example: 'Goodbye! See you tomorrow at ten.',
        collocations: ['say goodbye', 'wave goodbye'],
        emoji: '🚶',
        level: 'A1',
      },
      {
        word: 'coffee',
        meaning: 'hot dark drink made from roasted beans / قهوه',
        example: 'A medium coffee with milk, please.',
        collocations: ['cup of coffee', 'black coffee'],
        emoji: '☕',
        level: 'A1',
      },
      {
        word: 'Monday',
        meaning: 'the first workday of the week / دوشنبه',
        example: 'Our English class starts on Monday morning.',
        collocations: ['on Monday', 'Monday morning'],
        emoji: '📅',
        level: 'A1',
      },
      {
        word: 'please',
        meaning: 'polite word used when asking for something / لطفاً',
        example: 'Two teas and a croissant, please.',
        collocations: ['yes, please', 'excuse me, please'],
        emoji: '🙏',
        level: 'A1',
      },
      {
        word: 'sorry',
        meaning: 'said to apologize or show regret / ببخشید، متأسفم',
        example: 'Sorry, I am late for class today.',
        collocations: ['be sorry', "I'm sorry"],
        emoji: '🙇',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_1a_1',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Rewrite using a contraction: "I am in Room 3." -> "___ in Room 3."',
        answer: "I'm",
        acceptedAnswers: ["I'm", 'I’m'],
        explanation:
          "Use the contraction I'm for I am in everyday speaking and writing. — در انگلیسی روزمره به جای I am از شکل مخفف I'm استفاده می‌کنیم.",
      },
      {
        id: 'wb_1a_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Complete the dialogue: A: "Are you Hannah?" B: "No, ___."',
        options: ["I'm not", 'I not', "you aren't", 'am not'],
        answer: "I'm not",
        explanation:
          "Negative short answer for Are you...? is No, I'm not (never No, I amn't). — پاسخ کوتاه منفی به Are you همیشه No, I'm not است.",
      },
      {
        id: 'wb_1a_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Write the missing day: Sunday, ___, Tuesday, Wednesday.',
        answer: 'Monday',
        acceptedAnswers: ['Monday', 'monday'],
        explanation:
          'Monday comes between Sunday and Tuesday. Note that days of the week always start with a capital letter. — روزهای هفته در انگلیسی همیشه با حرف بزرگ شروع می‌شوند.',
      },
      {
        id: 'wb_1a_4',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which word has the same vowel sound /i/ as "tea" and "three"?',
        options: ['please', 'ten', 'hi', 'bye'],
        answer: 'please',
        explanation:
          'tea, three, and please share the long /iː/ vowel sound. — واژه‌های tea، three و please صدای کشیده /iː/ دارند.',
      },
      {
        id: 'wb_1a_5',
        section: 'Words & Phrases',
        type: 'fill_blank',
        prompt: 'Complete the polite phrase: "___ to meet you!" — "Nice to meet you, too."',
        answer: 'Nice',
        acceptedAnswers: ['Nice', 'nice'],
        explanation:
          '"Nice to meet you" is the standard greeting when you meet someone for the first time. — عبارت Nice to meet you در اولین آشنایی به کار می‌رود.',
      },
    ],
  },

  {
    title: '1B — World music',
    phase: 'File 1: Hello!',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Verb be (singular): he, she, it.\n" +
      "• Positive (+): He's from Brazil. / She's in Toronto. / It's from Japan.\n" +
      "• Negative (-): He isn't (= is not) from Spain. / It isn't good.\n" +
      "• Question (?): Is she from Turkey? — Yes, she is. / Where's he from? — He's from Mexico.\n\n" +
      "نکته فارسی: برای ضمایر مفرد he (او مذکر)، she (او مؤنث) و it (اشیا/کشور/غذا) از فعل is استفاده می‌کنیم. دقت کنید نام کشورها همیشه با حرف بزرگ نوشته می‌شود.",
    readingPassage:
      'Welcome to the International Music Festival! Carlos is a guitar player. Where is he from? He is from Mexico. Next to him is Yuna, a violin player. She is not from China; she is from South Korea. Look at that small drum on the table. Where is it from? It is from Peru! Music brings people from fifteen countries together in one room.',
    vocabItems: [
      {
        word: 'country',
        meaning: 'a nation with its own government / کشور',
        example: 'Where are you from? Which country?',
        collocations: ['home country', 'neighboring country'],
        emoji: '🌍',
        level: 'A1',
      },
      {
        word: 'music',
        meaning: 'arranged sounds played or sung / موسیقی',
        example: 'I listen to world music every evening.',
        collocations: ['listen to music', 'live music'],
        emoji: '🎵',
        level: 'A1',
      },
      {
        word: 'Brazil',
        meaning: 'largest country in South America / برزیل',
        example: 'Rio de Janeiro is a famous city in Brazil.',
        collocations: ['from Brazil', 'in Brazil'],
        emoji: '🇧🇷',
        level: 'A1',
      },
      {
        word: 'Japan',
        meaning: 'island nation in East Asia / ژاپن',
        example: 'Sushi and ramen are popular foods from Japan.',
        collocations: ['from Japan', 'made in Japan'],
        emoji: '🇯🇵',
        level: 'A1',
      },
      {
        word: 'Mexico',
        meaning: 'North American country south of the US / مکزیک',
        example: 'He is from Guadalajara, a big city in Mexico.',
        collocations: ['from Mexico', 'Mexico City'],
        emoji: '🇲🇽',
        level: 'A1',
      },
      {
        word: 'guitar',
        meaning: 'musical instrument with six strings / گیتار',
        example: 'She plays the acoustic guitar very well.',
        collocations: ['play the guitar', 'electric guitar'],
        emoji: '🎸',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_1b_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with is, he, she, or it: "Where ___ Adele from? — ___ is from England." (fill the second gap)',
        answer: 'She',
        acceptedAnswers: ['She', 'she'],
        explanation:
          'Use "she" for a woman/female singer like Adele. — برای اشاره به شخص مؤنث از ضمیر She استفاده می‌کنیم.',
      },
      {
        id: 'wb_1b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the correct negative sentence about Paris:',
        options: [
          "It isn't in Germany.",
          "It aren't in Germany.",
          "He isn't in Germany.",
          'It not in Germany.',
        ],
        answer: "It isn't in Germany.",
        explanation:
          "Use \"It isn't\" (is not) for a city or place. — برای شهر یا مکان از ضمیر it و فعل منفی isn't استفاده می‌شود.",
      },
      {
        id: 'wb_1b_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Write the number as a word: 11 = eleven, 12 = twelve, 15 = ___.',
        answer: 'fifteen',
        acceptedAnswers: ['fifteen'],
        explanation:
          'Be careful with spelling: fifteen has one f and double e (not fiveteen). — املای عدد ۱۵ fifteen است، نه fiveteen.',
      },
      {
        id: 'wb_1b_4',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Make a question: "He is from Spain." -> "___ from Spain?"',
        answer: 'Is he',
        acceptedAnswers: ['Is he', 'is he'],
        explanation:
          'Invert "he" and "is" to ask a yes/no question: Is he from Spain? — برای ساخت سؤال بله/خیر جای فعل is و فاعل he را عوض می‌کنیم.',
      },
      {
        id: 'wb_1b_5',
        section: 'Words & Phrases',
        type: 'multiple_choice',
        prompt: 'What is the right answer to "Where is Carlos from?"',
        options: [
          "He's from Mexico.",
          "I'm from Mexico.",
          "It's in Tuesday.",
          'Yes, he is.',
        ],
        answer: "He's from Mexico.",
        explanation:
          '"Where... from?" asks about origin/country, so answer with a country, not Yes/No. — سؤال Where از کشور یا مبدأ می‌پرسد و پاسخ آن با بله/خیر نیست.',
      },
    ],
  },

  {
    title: 'Practical English 1 — How do you spell it?',
    phase: 'File 1: Hello!',
    difficulty: 'easy',
    estimatedMinutes: 25,
    grammarSummary:
      "Checking into a hotel & Classroom language.\n" +
      "• Hotel expressions: I have a reservation. / How do you spell your last name? / What's your room number?\n" +
      "• Classroom expressions: Open your books. / Look at the board. / How do you say that in English? / Can you repeat that, please?\n\n" +
      "نکته فارسی: برای هجی کردن نام خانوادگی در هتل یا کلاس از عبارت How do you spell it? استفاده می‌کنیم. حرف «A» با صدای /eɪ/ و حرف «E» با صدای /iː/ خوانده می‌شود.",
    readingPassage:
      'At the hotel reception desk in Boston, a traveler smiles at the receptionist. "Good evening. I have a reservation. My name is Nadia Rahimi." "Welcome, Ms. Rahimi. How do you spell your last name, please?" "R-A-H-I-M-I." "Thank you. Can I see your passport, please? Great. Sign here. You\'re in Room 304 on the third floor. Here\'s your key card. Enjoy your stay!"',
    vocabItems: [
      {
        word: 'reservation',
        meaning: 'an arrangement to hold a hotel room or table / رزرو',
        example: 'Good afternoon, I have a reservation under Aliabadi.',
        collocations: ['have a reservation', 'make a reservation'],
        emoji: '🛎️',
        level: 'A1',
      },
      {
        word: 'passport',
        meaning: 'official document for international travel / گذرنامه، پاسپورت',
        example: 'Please show your passport at the check-in desk.',
        collocations: ['valid passport', 'passport number'],
        emoji: '🛂',
        level: 'A1',
      },
      {
        word: 'spell',
        meaning: 'write or say the letters of a word in order / هجی کردن',
        example: 'Excuse me, how do you spell your first name?',
        collocations: ['spell your name', 'spell correctly'],
        emoji: '🔤',
        level: 'A1',
      },
      {
        word: 'room',
        meaning: 'a separate space inside a hotel or building / اتاق',
        example: 'Your room is on the second floor, Room 212.',
        collocations: ['hotel room', 'single room'],
        emoji: '🚪',
        level: 'A1',
      },
      {
        word: 'repeat',
        meaning: 'say or do something one more time / تکرار کردن',
        example: "Sorry, I didn't hear you. Can you repeat that, please?",
        collocations: ['repeat after me', 'repeat the question'],
        emoji: '🔁',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_pe1_1',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'At the hotel: "I ___ a reservation for two nights."',
        answer: 'have',
        acceptedAnswers: ['have'],
        explanation:
          'In English we say "I have a reservation" (not I am a reservation). — برای گفتن «رزرو دارم» از فعل have استفاده می‌کنیم.',
      },
      {
        id: 'wb_pe1_2',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'Which question asks someone to say each letter of their name?',
        options: [
          'How do you spell it?',
          'What time is it?',
          'Where are you from?',
          'What day is it?',
        ],
        answer: 'How do you spell it?',
        explanation:
          '"How do you spell it?" asks for the letters of a word or name. — عبارت How do you spell it? برای پرسیدن حروف و املای یک کلمه به کار می‌رود.',
      },
      {
        id: 'wb_pe1_3',
        section: 'Words & Phrases',
        type: 'fill_blank',
        prompt: 'Classroom English: "___ at page 12, please." (Open / Look / Sit)',
        answer: 'Look',
        acceptedAnswers: ['Look', 'look'],
        explanation:
          'We say "Open your book" without "at", and "Look at page 12" with "at". — با حرف اضافه at از Look استفاده می‌کنیم: Look at page 12.',
      },
      {
        id: 'wb_pe1_4',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which letter does NOT rhyme with B, C, D, E, G, P?',
        options: ['F', 'T', 'V', 'Z'],
        answer: 'F',
        explanation:
          'T, V, and Z (in US English /ziː/) have the /iː/ sound; F has the /ɛ/ sound like "egg". — حرف F صدای /ɛf/ دارد و با گروه /iː/ هم‌قافیه نیست.',
      },
      {
        id: 'wb_pe1_5',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'What does a receptionist say when handing you your room key?',
        options: [
          'Enjoy your stay.',
          'Excuse me, repeat.',
          'Open your books.',
          'See you on Monday.',
        ],
        answer: 'Enjoy your stay.',
        explanation:
          '"Enjoy your stay!" is a polite welcome phrase in hotels. — در هتل هنگام تحویل کلید، جمله مودبانه Enjoy your stay گفته می‌شود.',
      },
    ],
  },

  /* ================================================================
     FILE 2: PEOPLE & PLACES
     ================================================================ */
  {
    title: '2A — Are you on vacation?',
    phase: 'File 2: People & Places',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Verb be (plural): we, you, they.\n" +
      "• Positive (+): We're (= We are) from Canada. / They're (= They are) tourists.\n" +
      "• Negative (-): We aren't (= are not) American. / They aren't here on business.\n" +
      "• Question (?): Are you on vacation? — Yes, we are. / Are they from Italy? — No, they aren't.\n\n" +
      "نکته فارسی: ملیت‌ها در انگلیسی (مثل Iranian, Turkish, Japanese) همیشه با حرف بزرگ شروع می‌شوند و پس از فعل بودن بدون «a/an» به کار می‌روند: She is Brazilian.",
    readingPassage:
      'Emma and Lucas are at Miami Airport. They are not American; they are from Switzerland, so they are Swiss. "Are you here on business?" asks the officer at passport control. "No, we aren\'t," Emma says happily. "We are on vacation for two weeks!" Next to them are two friends from Tokyo. They are Japanese, and they are very excited to see the ocean.',
    vocabItems: [
      {
        word: 'vacation',
        meaning: 'a period of time spent traveling or resting / تعطیلات، مسافرت تفریحی',
        example: 'Are you in Istanbul on vacation or on business?',
        collocations: ['on vacation', 'summer vacation'],
        emoji: '🏖️',
        level: 'A1',
      },
      {
        word: 'business',
        meaning: 'work related to buying, selling, or an office job / کار، سفر کاری',
        example: 'My manager is in Berlin on business this week.',
        collocations: ['on business', 'business trip'],
        emoji: '💼',
        level: 'A1',
      },
      {
        word: 'tourist',
        meaning: 'a person visiting a place for fun / گردشگر، توریست',
        example: 'Many tourists visit the museum in July.',
        collocations: ['foreign tourist', 'tourist attraction'],
        emoji: '📸',
        level: 'A1',
      },
      {
        word: 'nationality',
        meaning: 'being a citizen of a particular country / ملیت',
        example: 'Write your full name and nationality on the form.',
        collocations: ['dual nationality', 'ask nationality'],
        emoji: '🪪',
        level: 'A1',
      },
      {
        word: 'airport',
        meaning: 'place where airplanes land and take off / فرودگاه',
        example: 'We are at the airport two hours before our flight.',
        collocations: ['international airport', 'at the airport'],
        emoji: '✈️',
        level: 'A1',
      },
      {
        word: 'excited',
        meaning: 'feeling very happy and enthusiastic / هیجان‌زده',
        example: 'The students are excited about the weekend trip.',
        collocations: ['be excited about', 'very excited'],
        emoji: '🤩',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_2a_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with we, they, are, or aren\'t: "Ken and Mei are from China. ___ aren\'t from Korea."',
        answer: 'They',
        acceptedAnswers: ['They', 'they'],
        explanation:
          'Use "They" to refer to two or more other people (Ken and Mei). — برای اشاره به دو نفر دیگر از ضمیر They استفاده می‌کنیم.',
      },
      {
        id: 'wb_2a_2',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Write the nationality: "Tom is from England. He is ___."',
        answer: 'English',
        acceptedAnswers: ['English', 'British'],
        explanation:
          'People from England are English (and British). Remember the capital E! — ملیت اهل انگلستان English است و همیشه با حرف بزرگ نوشته می‌شود.',
      },
      {
        id: 'wb_2a_3',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right short answer: A: "Are you and your sister students?" B: "___."',
        options: ['Yes, we are.', "Yes, we're.", 'Yes, they are.', 'Yes, I am.'],
        answer: 'Yes, we are.',
        explanation:
          "Never contract affirmative short answers: say \"Yes, we are\" (NOT \"Yes, we're\"). — در پاسخ کوتاه مثبت هرگز مخفف به کار نمی‌رود.",
      },
      {
        id: 'wb_2a_4',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'Which number is spelled correctly for 40?',
        options: ['forty', 'fourty', 'fourteen', 'fourty-zero'],
        answer: 'forty',
        explanation:
          '4 is "four" and 14 is "fourteen", but 40 drops the u: "forty". — عدد ۴۰ در انگلیسی بدون حرف u نوشته می‌شود: forty.',
      },
      {
        id: 'wb_2a_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which word starts with the /tʃ/ sound (as in "teacher")?',
        options: ['Chinese', 'Swiss', 'Spanish', 'German'],
        answer: 'Chinese',
        explanation:
          'Ch in "Chinese" makes the /tʃ/ sound, while Germ- starts with /dʒ/. — حرف ch در Chinese صدای «چ» (/tʃ/) می‌دهد.',
      },
    ],
  },

  {
    title: "2B — That's my bus!",
    phase: 'File 2: People & Places',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Wh- and How questions with be.\n" +
      "• Who is he? (person) | What is your email? (thing) | Where are they? (place)\n" +
      "• When is the concert? (time/day) | How are you? (manner/health) | How old are you? (age)\n" +
      "• Word order: Question word + be + subject (e.g., What's your phone number? / How old is your sister?)\n\n" +
      "نکته فارسی: برای پرسیدن سن در انگلیسی از «How old are you?» استفاده می‌کنیم و در پاسخ هم از فعل be بهره می‌بریم: «I'm 24.» (نه I have 24!).",
    readingPassage:
      'At the campus information desk, Daniel wants a student bus pass. "What is your full name?" the clerk asks. "Daniel Ortiz." "How old are you, Daniel?" "I\'m twenty-one." "What is your address and email?" "My address is 48 Oak Street, and my email is daniel.ortiz@mail.com." Just then, Daniel looks through the glass door. "Oh no! What time is it? Look at the street—that\'s my bus! Thank you, see you tomorrow!"',
    vocabItems: [
      {
        word: 'address',
        meaning: 'the number, street, and city where you live / نشانی، آدرس',
        example: 'What is your home address and zip code?',
        collocations: ['home address', 'email address'],
        emoji: '🏠',
        level: 'A1',
      },
      {
        word: 'cell phone',
        meaning: 'portable telephone you carry with you / تلفن همراه، موبایل',
        example: 'Can you give me your cell phone number?',
        collocations: ['cell phone number', 'charge your cell phone'],
        emoji: '📱',
        level: 'A1',
      },
      {
        word: 'email',
        meaning: 'electronic message sent over the internet / ایمیل',
        example: 'In email addresses, "@" is pronounced "at" and "." is "dot".',
        collocations: ['send an email', 'email address'],
        emoji: '📧',
        level: 'A1',
      },
      {
        word: 'bus',
        meaning: 'large public vehicle carrying passengers / اتوبوس',
        example: 'Hurry up! That is our bus at the corner.',
        collocations: ['bus stop', 'catch the bus'],
        emoji: '🚌',
        level: 'A1',
      },
      {
        word: 'student',
        meaning: 'someone studying at a school or university / دانش‌آموز، دانشجو',
        example: 'Are you an English student at this college?',
        collocations: ['college student', 'student card'],
        emoji: '🎓',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_2b_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete the question: "___ is your brother?" — "He is eighteen."',
        answer: 'How old',
        acceptedAnswers: ['How old', 'how old'],
        explanation:
          'Use "How old" + is/are to ask about age. — برای پرسیدن سن از ترکیب How old استفاده می‌کنیم.',
      },
      {
        id: 'wb_2b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Which question is grammatically correct?',
        options: [
          "What's your email address?",
          "What your email address is?",
          'How is your email address?',
          'Who is your email address?',
        ],
        answer: "What's your email address?",
        explanation:
          "Use \"What's\" (What is) before the subject \"your email address\". — در سؤال با کلمه پرسشی، فعل is بلافاصله بعد از What می‌آید.",
      },
      {
        id: 'wb_2b_3',
        section: 'Words & Phrases',
        type: 'fill_blank',
        prompt: 'How do you read the symbol "." in "sara.k@web.org"? Write the word: ___',
        answer: 'dot',
        acceptedAnswers: ['dot'],
        explanation:
          'In web and email addresses, "." is read as "dot" (not point or period). — در آدرس‌های اینترنتی و ایمیل، نقطه به صورت dot خوانده می‌شود.',
      },
      {
        id: 'wb_2b_4',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Match the question to the answer "She is at the library.":',
        options: [
          'Where is Clara?',
          'Who is Clara?',
          'When is the class?',
          'How old is Clara?',
        ],
        answer: 'Where is Clara?',
        explanation:
          '"At the library" is a place, so the question word is "Where". — چون پاسخ مکان را نشان می‌دهد، کلمه پرسشی Where صحیح است.',
      },
      {
        id: 'wb_2b_5',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'In American English, a mobile phone is called a ___ phone.',
        answer: 'cell',
        acceptedAnswers: ['cell'],
        explanation:
          'American English uses "cell phone", while British English often uses "mobile phone". — در انگلیسی آمریکایی به موبایل cell phone می‌گویند.',
      },
    ],
  },

  {
    title: '1&2 Review & Check — File 1–2 Consolidation',
    phase: 'File 2: People & Places',
    difficulty: 'easy',
    estimatedMinutes: 30,
    grammarSummary:
      "Review of Files 1 & 2:\n" +
      "• Verb be in all forms: I'm / you're / he's / she's / it's / we're / they're (+, -, ?).\n" +
      "• Countries & nationalities (Brazil/Brazilian, Japan/Japanese, Turkey/Turkish, Peru/Peruvian).\n" +
      "• Numbers 0–100, days of the week, hotel check-in, and Wh- questions (Who, What, Where, When, How old).\n\n" +
      "نکته فارسی: در این مرور مطمئن شوید بین کشور (Spain) و ملیت (Spanish) و بین ضمایر مفرد و جمع فعل be تفاوت را کاملاً مسلط هستید.",
    readingPassage:
      'Meet our new study group! Marco and Sofia are from Rome, so they are Italian. Marco is twenty-five and Sofia is twenty-three. Their friend Kenji is from Osaka, Japan. He is Japanese and he is an architecture student. Where is their class? It is in Building B, Room 108, on Tuesdays and Thursdays. What is their group email? study.friends@campus.edu!',
    vocabItems: [
      {
        word: 'Italian',
        meaning: 'from or connected to Italy / ایتالیایی',
        example: 'Marco and Sofia are Italian; they live near Rome.',
        collocations: ['Italian food', 'Italian language'],
        emoji: '🇮🇹',
        level: 'A1',
      },
      {
        word: 'Japanese',
        meaning: 'from or connected to Japan / ژاپنی',
        example: 'Kenji is Japanese, and he speaks English too.',
        collocations: ['Japanese culture', 'speak Japanese'],
        emoji: '🏯',
        level: 'A1',
      },
      {
        word: 'Tuesday',
        meaning: 'day after Monday / سه‌شنبه',
        example: 'The pronunciation workshop is on Tuesday afternoon.',
        collocations: ['on Tuesday', 'every Tuesday'],
        emoji: '🗓️',
        level: 'A1',
      },
      {
        word: 'eighty',
        meaning: 'the number 80 / هشتاد',
        example: 'My grandfather is eighty years old today.',
        collocations: ['eighty years old', 'eighty percent'],
        emoji: '🔢',
        level: 'A1',
      },
      {
        word: 'married',
        meaning: 'having a husband or wife / متأهل',
        example: 'Are they married or single?',
        collocations: ['be married', 'get married'],
        emoji: '💍',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_12r_1',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Choose the correct option: "A: Are Anna and Tom here today? B: No, ___ in London."',
        options: ["they're", "we're", "he's", 'they is'],
        answer: "they're",
        explanation:
          "Anna and Tom = they, so use \"they're\" (they are). — برای دو نفر (Anna and Tom) ضمیر جمع they و فعل are به کار می‌رود.",
      },
      {
        id: 'wb_12r_2',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete with one word: "How ___ are you?" — "I am twenty-nine."',
        answer: 'old',
        acceptedAnswers: ['old'],
        explanation:
          'Age questions always follow "How old + be + subject?". — برای پرسیدن سن از ترکیب How old استفاده می‌کنیم.',
      },
      {
        id: 'wb_12r_3',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Pick the sentence with ZERO mistakes:',
        options: [
          "She isn't Mexican; she's Peruvian.",
          "She no is Mexico; she is Peru.",
          "She aren't Mexican; she's Peru.",
          'Is she Mexican? Yes, she’s.',
        ],
        answer: "She isn't Mexican; she's Peruvian.",
        explanation:
          "Use \"isn't\" with \"she\" and nationalities (Mexican, Peruvian) rather than country names without \"from\". — پس از فعل بودن بدون from از ملیت استفاده می‌کنیم.",
      },
      {
        id: 'wb_12r_4',
        section: 'Review',
        type: 'transform',
        prompt: 'Change into a negative sentence: "We are on business." -> "We ___ on business."',
        answer: "aren't",
        acceptedAnswers: ["aren't", 'are not'],
        explanation:
          "The negative plural form is \"aren't\" or \"are not\". — شکل منفی are برابر با aren't یا are not است.",
      },
      {
        id: 'wb_12r_5',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Which word does NOT belong in the group?',
        options: ['Sunday', 'French', 'Korean', 'Turkish'],
        answer: 'Sunday',
        explanation:
          'French, Korean, and Turkish are nationalities, while Sunday is a day of the week. — Sunday روز هفته است و بقیه ملیت هستند.',
      },
    ],
  },

  /* ================================================================
     FILE 3: EVERYDAY THINGS & SOUVENIRS
     ================================================================ */
  {
    title: '3A — Where are my keys?',
    phase: 'File 3: Everyday Things & Souvenirs',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Singular & plural nouns; a / an.\n" +
      "• Use a + consonant sound (a key, a laptop) and an + vowel sound (an umbrella, an ID card).\n" +
      "• Regular plurals: add -s (keys, bags); add -es after -ch, -sh, -s, -x (watches, glasses, brushes); consonant + y -> -ies (dictionaries, cities).\n" +
      "• Wait: never use a/an with plural nouns! Say \"three notebooks\", NOT \"a three notebooks\".\n\n" +
      "نکته فارسی: برای اسامی مفرد از a (پیش از صدای صامت) و an (پیش از صدای مصوت a,e,i,o,u) استفاده می‌کنیم. جمع اسامی با -s، -es یا -ies ساخته می‌شود و جمع‌ها هیچ‌گاه a/an نمی‌گیرند.",
    readingPassage:
      'Every morning before work, Leo checks his desk for five small things. First, he picks up his wallet and his ID card. Next to his laptop are two notebooks and a black pen. "Wait—where are my keys and my sunglasses?" he asks himself. He opens his backpack. Inside, there is an umbrella, a charger, and three coins, and finally—under his sweater—are his house keys!',
    vocabItems: [
      {
        word: 'key',
        meaning: 'small metal object used to unlock a door or car / کلید',
        example: 'Where are my apartment keys? Are they on the table?',
        collocations: ['car keys', 'house key'],
        emoji: '🔑',
        level: 'A1',
      },
      {
        word: 'umbrella',
        meaning: 'folding cover held in your hand against rain / چتر',
        example: 'Take an umbrella; the sky looks dark today.',
        collocations: ['open an umbrella', 'bring an umbrella'],
        emoji: '☂️',
        level: 'A1',
      },
      {
        word: 'wallet',
        meaning: 'small folding case for cash and bank cards / کیف پول',
        example: 'My driver’s license and cash are inside my wallet.',
        collocations: ['leather wallet', 'lose a wallet'],
        emoji: '👛',
        level: 'A1',
      },
      {
        word: 'glasses',
        meaning: 'pair of lenses worn over the eyes to see better / عینک',
        example: 'I cannot read small letters without my glasses.',
        collocations: ['reading glasses', 'a pair of glasses'],
        emoji: '👓',
        level: 'A1',
      },
      {
        word: 'charger',
        meaning: 'device used to refill a phone or laptop battery / شارژر',
        example: 'Do you have a USB charger in your bag?',
        collocations: ['phone charger', 'portable charger'],
        emoji: '🔌',
        level: 'A1',
      },
      {
        word: 'dictionary',
        meaning: 'book or app giving meanings of words / فرهنگ لغت، دیکشنری',
        example: 'Keep a good English dictionary on your phone.',
        collocations: ['bilingual dictionary', 'look up in a dictionary'],
        emoji: '📖',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_3a_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with a or an: "There is ___ ID card on the chair."',
        answer: 'an',
        acceptedAnswers: ['an'],
        explanation:
          '"ID" starts with the vowel sound /aɪ/, so use "an" (an ID card). — حرف I با صدای مصوت /aɪ/ شروع می‌شود، پس پیش از آن an می‌آید.',
      },
      {
        id: 'wb_3a_2',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the plural form of "watch" (wristwatch): ___',
        answer: 'watches',
        acceptedAnswers: ['watches'],
        explanation:
          'Nouns ending in -ch, -sh, -s, or -x take -es in the plural: watch -> watches. — اسامی مختوم به ch هنگام جمع بستن es می‌گیرند.',
      },
      {
        id: 'wb_3a_3',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Write the plural form of "country": ___',
        answer: 'countries',
        acceptedAnswers: ['countries'],
        explanation:
          'When a noun ends in consonant + y, drop y and add -ies: country -> countries. — اگر قبل از y حرف بی‌صدا باشد، y به ies تبدیل می‌شود.',
      },
      {
        id: 'wb_3a_4',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'Which object is ALWAYS plural in English ("Where are my ___?")?',
        options: ['glasses', 'umbrella', 'wallet', 'passport'],
        answer: 'glasses',
        explanation:
          'Things with two joined parts like glasses, sunglasses, and scissors take plural verbs: "Where are my glasses?". — کلماتی مانند glasses و sunglasses همیشه جمع محسوب می‌شوند.',
      },
      {
        id: 'wb_3a_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which plural noun adds an extra syllable /ɪz/ at the end?',
        options: ['watches', 'keys', 'books', 'bags'],
        answer: 'watches',
        explanation:
          '-es after /tʃ/, /ʃ/, /s/, /z/ is pronounced as an extra syllable /ɪz/ (wat-ches). — جمع واژگانی مانند watch با یک بخش اضافه (/ɪz/) تلفظ می‌شود.',
      },
    ],
  },

  {
    title: '3B — Souvenirs',
    phase: 'File 3: Everyday Things & Souvenirs',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Demonstratives: this / that / these / those.\n" +
      "• Near (here): this (singular) / these (plural) -> This mug is $8. / These postcards are cute.\n" +
      "• Far (over there): that (singular) / those (plural) -> What is that? / How much are those hats?\n" +
      "• Asking price: How much is this T-shirt? — It's $15. / How much are those magnets? — They're $12.\n\n" +
      "نکته فارسی: برای اشیای نزدیک از this (مفرد) و these (جمع)، و برای اشیای دور از that (مفرد) و those (جمع) استفاده می‌کنیم. برای پرسیدن قیمت مفرد می‌گوییم How much is...? و برای جمع How much are...?",
    readingPassage:
      'Hana is inside a small souvenir shop near Central Park. She holds up a snow globe. "Excuse me, how much is this snow globe?" "That snow globe is twelve dollars," says the salesperson. Hana points across the counter at some baseball caps. "And how much are those caps over there?" "Those are fifteen dollars each, or two for twenty-five." Hana smiles and puts two caps and three postcards in her basket.',
    vocabItems: [
      {
        word: 'souvenir',
        meaning: 'something bought to remember a trip or place / سوغاتی، یادگاری',
        example: 'I bought small souvenirs for my family in New York.',
        collocations: ['souvenir shop', 'buy a souvenir'],
        emoji: '🗽',
        level: 'A1',
      },
      {
        word: 'T-shirt',
        meaning: 'short-sleeved casual cotton top / تی‌شرت',
        example: 'This white T-shirt says "I Love NY" on the front.',
        collocations: ['cotton T-shirt', 'wear a T-shirt'],
        emoji: '👕',
        level: 'A1',
      },
      {
        word: 'mug',
        meaning: 'large heavy cup with a handle for hot drinks / ماگ، لیوان دسته‌دار',
        example: 'That ceramic mug is ten dollars.',
        collocations: ['coffee mug', 'souvenir mug'],
        emoji: '🍺',
        level: 'A1',
      },
      {
        word: 'postcard',
        meaning: 'card with a picture sent by mail without an envelope / کارت‌پستال',
        example: 'These postcards show bridges and city skylines.',
        collocations: ['send a postcard', 'picture postcard'],
        emoji: '🖼️',
        level: 'A1',
      },
      {
        word: 'cap',
        meaning: 'soft hat with a curved front brim / کلاه نقاب‌دار',
        example: 'Are those blue baseball caps on sale?',
        collocations: ['baseball cap', 'wear a cap'],
        emoji: '🧢',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_3b_1',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Pointing to one keychain far away on a shelf: "What is ___?"',
        options: ['that', 'this', 'those', 'these'],
        answer: 'that',
        explanation:
          'Use "that" for one thing (singular) that is far from you. — برای یک شیء مفرد و دور از دسترس از that استفاده می‌شود.',
      },
      {
        id: 'wb_3b_2',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Holding three postcards in your hand: "___ postcards are nice."',
        answer: 'These',
        acceptedAnswers: ['These', 'these'],
        explanation:
          'Use "these" for plural things near you (in your hand). — برای اشیای جمع و نزدیک از these استفاده می‌کنیم.',
      },
      {
        id: 'wb_3b_3',
        section: 'Words & Phrases',
        type: 'fill_blank',
        prompt: 'Ask the price of two mugs: "How ___ are those mugs?"',
        answer: 'much',
        acceptedAnswers: ['much'],
        explanation:
          'Always use "How much...?" to ask for a price (never How many for price). — برای پرسیدن قیمت همیشه از How much استفاده می‌کنیم.',
      },
      {
        id: 'wb_3b_4',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the right answer to "How much are those sunglasses?":',
        options: [
          "They're $25.",
          "It's $25.",
          'This is $25.',
          'Yes, they are.',
        ],
        answer: "They're $25.",
        explanation:
          "Because \"sunglasses\" is plural, answer with \"They're...\" rather than \"It's...\". — چون sunglasses جمع است، پاسخ با They're شروع می‌شود.",
      },
      {
        id: 'wb_3b_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'In "this", "that", "these", and "those", how is the initial "th" pronounced?',
        options: ['voiced /ð/ (like mother)', 'voiceless /θ/ (like think)', '/t/', '/d/'],
        answer: 'voiced /ð/ (like mother)',
        explanation:
          'All four demonstratives start with the voiced /ð/ sound (your throat vibrates). — هر چهار ضمیر اشاره با صدای واک‌دار /ð/ تلفظ می‌شوند.',
      },
    ],
  },

  {
    title: 'Practical English 2 — Is that a latte?',
    phase: 'File 3: Everyday Things & Souvenirs',
    difficulty: 'easy',
    estimatedMinutes: 30,
    grammarSummary:
      "Ordering at a cafe / Understanding prices.\n" +
      "• Ordering: Can I have an espresso, please? / For here or to go? / Regular or large? / Anything else?\n" +
      "• Prices in USD: $2.50 = two dollars and fifty cents (or \"two fifty\"); 75¢ = seventy-five cents.\n" +
      "• Useful replies: Here you go. / Thanks, keep the change.\n\n" +
      "نکته فارسی: در کافه و رستوران برای سفارش مودبانه از «Can I have...?» یا «... please» استفاده کنید. سؤال «For here or to go?» یعنی همین‌جا میل می‌کنید یا بیرون‌بر؟",
    readingPassage:
      'It is Friday afternoon, and Sam stops at Corner Bean Cafe. "Hi! Can I have a latte and a chocolate brownie, please?" "Sure. Regular or large?" "Large, please." "For here or to go?" "For here, thanks." The barista taps the screen. "Anything else?" "No, that\'s all. How much is it?" "That\'s six dollars and seventy-five cents." Sam hands over a ten-dollar bill. "Here you are." "Thank you—your change is three twenty-five. Have a seat!"',
    vocabItems: [
      {
        word: 'price',
        meaning: 'the amount of money needed to buy something / قیمت',
        example: 'Look at the menu board to check the price.',
        collocations: ['good price', 'half price'],
        emoji: '🏷️',
        level: 'A1',
      },
      {
        word: 'dollar',
        meaning: 'the basic unit of money in the US, Canada, and Australia / دلار',
        example: 'A sandwich and juice cost eight dollars.',
        collocations: ['ten dollars', 'US dollar'],
        emoji: '💵',
        level: 'A1',
      },
      {
        word: 'cent',
        meaning: '1/100th of a dollar / سنت (یک‌صدم دلار)',
        example: 'That cookie is ninety-five cents.',
        collocations: ['fifty cents', 'five-cent coin'],
        emoji: '🪙',
        level: 'A1',
      },
      {
        word: 'receipt',
        meaning: 'small paper showing what you paid for / رسید خرید',
        example: 'Would you like your receipt in the bag?',
        collocations: ['keep the receipt', 'ask for a receipt'],
        emoji: '🧾',
        level: 'A1',
      },
      {
        word: 'change',
        meaning: 'money returned when you pay more than the price / پول خرد، بقیه پول',
        example: 'Here is your two dollars change.',
        collocations: ['small change', 'keep the change'],
        emoji: '💰',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_pe2_1',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Order politely at a coffee shop: "___ I have a small iced tea, please?"',
        answer: 'Can',
        acceptedAnswers: ['Can', 'Could', 'May'],
        explanation:
          '"Can I have..., please?" is the most common polite way to order food or drinks. — برای سفارش مودبانه از Can I have..., please? استفاده می‌کنیم.',
      },
      {
        id: 'wb_pe2_2',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'The cashier asks "For here or to go?" You want to walk outside with your coffee. You say:',
        options: ['To go, please.', 'Large, please.', "Yes, I'm not.", 'Here is my passport.'],
        answer: 'To go, please.',
        explanation:
          '"To go" means you will take the food/drink outside instead of eating at a table. — عبارت To go یعنی سفارش را بیرون می‌برید (بیرون‌بر).',
      },
      {
        id: 'wb_pe2_3',
        section: 'Words & Phrases',
        type: 'multiple_choice',
        prompt: 'How do Americans usually say "$4.50" aloud?',
        options: ['four fifty', 'four dollars fifty pence', 'forty-five zero', 'four and a half dollar'],
        answer: 'four fifty',
        explanation:
          'Prices are often shortened in conversation to dollars + cents: "$4.50" -> "four fifty". — در مکالمه، قیمت‌ها معمولاً کوتاه و بدون واژه dollars/cents خوانده می‌شوند.',
      },
      {
        id: 'wb_pe2_4',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Cashier checking if you want more items: "___ else?" — "No, thanks."',
        answer: 'Anything',
        acceptedAnswers: ['Anything', 'anything'],
        explanation:
          '"Anything else?" means "Do you want to order anything more?". — عبارت Anything else? یعنی «چیز دیگری هم میل دارید؟».',
      },
      {
        id: 'wb_pe2_5',
        section: 'Words & Phrases',
        type: 'multiple_choice',
        prompt: 'You say "___" when handing money to a cashier:',
        options: ['Here you are.', 'How do you spell it?', "That's fine, I'm late.", 'Excuse, please.'],
        answer: 'Here you are.',
        explanation:
          '"Here you are" (or "Here you go") is said when giving something to someone. — هنگام دادن پول یا چیزی به دیگری از Here you are استفاده می‌شود.',
      },
    ],
  },

  /* ================================================================
     FILE 4: FAMILY & FAVORITES
     ================================================================ */
  {
    title: '4A — Meet the family',
    phase: 'File 4: Family & Favorites',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Possessive adjectives & possessive 's.\n" +
      "• Possessive adjectives: I -> my, you -> your, he -> his, she -> her, it -> its, we -> our, they -> their.\n" +
      "• Careful: Don't confuse its (possessive) with it's (it is), or their with they're.\n" +
      "• Possessive 's: Use 's after a person for family/things -> \"Maria's brother\", \"my mother's car\".\n\n" +
      "نکته فارسی: صفات ملکی (my, your, his, her, our, their) همیشه پیش از اسم می‌آیند و با جمع شدن اسم، خود صفت ملکی جمع نمی‌شود. «'s» بعد از اسم فرد، مالکیت یا نسبت خانوادگی را نشان می‌دهد.",
    readingPassage:
      "This is a photo of my family on Sunday afternoon. That tall man in the blue shirt is my father, Hassan, and the woman next to him is his wife, my mother, Parisa. My sister's name is Darya. She is a dentist, and her husband, Reza, is a high school teacher. Our children—my niece Nika and nephew Arash—are playing with their grandfather's dog in the yard.",
    vocabItems: [
      {
        word: 'family',
        meaning: 'parents, children, and close relatives / خانواده',
        example: 'We have a big family dinner every Friday.',
        collocations: ['family member', 'big family'],
        emoji: '👨‍👩‍👧‍👦',
        level: 'A1',
      },
      {
        word: 'husband',
        meaning: 'the man someone is married to / همسر (مرد)، شوهر',
        example: 'Sara and her husband live near downtown.',
        collocations: ['husband and wife', 'my sister’s husband'],
        emoji: '🤵',
        level: 'A1',
      },
      {
        word: 'wife',
        meaning: 'the woman someone is married to / همسر (زن)',
        example: 'His wife works at the city hospital.',
        collocations: ['husband and wife', 'his wife'],
        emoji: '👰',
        level: 'A1',
      },
      {
        word: 'children',
        meaning: 'irregular plural of child (sons and daughters) / فرزندان، بچه‌ها',
        example: 'Do they have two children or three?',
        collocations: ['young children', 'have children'],
        emoji: '🧒',
        level: 'A1',
      },
      {
        word: 'brother',
        meaning: 'a male sibling / برادر',
        example: 'My older brother studies engineering in Munich.',
        collocations: ['older brother', 'younger brother'],
        emoji: '🧑',
        level: 'A1',
      },
      {
        word: 'friend',
        meaning: 'a person you know well and like / دوست',
        example: "Ali's best friend is from Shiraz.",
        collocations: ['best friend', 'close friend'],
        emoji: '🤝',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_4a_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with a possessive adjective: "She is my cousin. ___ name is Elena."',
        answer: 'Her',
        acceptedAnswers: ['Her', 'her'],
        explanation:
          'Use "Her" when the owner is a woman/girl (she -> her). — برای مالکیت فرد مؤنث از صفت ملکی Her استفاده می‌شود.',
      },
      {
        id: 'wb_4a_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Which sentence correctly says that the car belongs to Tim?',
        options: ["It is Tim's car.", 'It is the car Tim.', "It is Tim car's.", 'It is Tims car.'],
        answer: "It is Tim's car.",
        explanation:
          "Put 's directly after the owner's name before the noun: Tim's car. — علامت مالکیت 's بعد از اسم مالک قرار می‌گیرد.",
      },
      {
        id: 'wb_4a_3',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with their or our: "We live in Seattle. ___ apartment is very small."',
        answer: 'Our',
        acceptedAnswers: ['Our', 'our'],
        explanation:
          'For "we", the possessive adjective is "our". — صفت ملکی متناظر با فاعل we کلمه Our است.',
      },
      {
        id: 'wb_4a_4',
        section: 'Vocabulary',
        type: 'transform',
        prompt: 'Write the irregular plural of "child": ___',
        answer: 'children',
        acceptedAnswers: ['children'],
        explanation:
          'Never say "childs"! The irregular plural of child is "children". — جمع کلمه child بی‌قاعده است و children می‌شود.',
      },
      {
        id: 'wb_4a_5',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'Your mother and father together are your:',
        options: ['parents', 'cousins', 'sisters', 'husbands'],
        answer: 'parents',
        explanation:
          'Mother + father = parents. — پدر و مادر با هم parents نامیده می‌شوند.',
      },
    ],
  },

  {
    title: '4B — The perfect car',
    phase: 'File 4: Family & Favorites',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Adjectives & modifiers (very / really).\n" +
      "• Adjectives go BEFORE a noun (a fast car, NOT a car fast) and after be (the car is fast).\n" +
      "• Adjectives NEVER take plural -s: two blue cars (NOT two blues cars).\n" +
      "• Modifiers very / really make an adjective stronger: That phone is very expensive.\n\n" +
      "نکته فارسی: بر خلاف فارسی، در انگلیسی صفت قبل از اسم می‌آید (a red car = یک ماشین قرمز) و هرگز «s» جمع نمی‌گیرد.",
    readingPassage:
      'Maya wants to buy her first car, so she visits a dealership with her dad. First, she looks at a big black SUV. "It\'s very nice, and it has five seats, but it is really expensive and slow," Maya says. Next, the salesperson shows them an old green sedan, which is very cheap. Finally, Maya sees a small silver hatchback. It is safe, clean, and fast—the perfect car for city driving!',
    vocabItems: [
      {
        word: 'expensive',
        meaning: 'costing a lot of money / گران',
        example: 'Hotels in downtown Zurich are very expensive.',
        collocations: ['very expensive', 'expensive watch'],
        emoji: '💎',
        level: 'A1',
      },
      {
        word: 'cheap',
        meaning: 'costing little money / ارزان',
        example: 'Bus tickets are much cheaper than taxis—they are really cheap!',
        collocations: ['cheap flight', 'cheap restaurant'],
        emoji: '🪙',
        level: 'A1',
      },
      {
        word: 'fast',
        meaning: 'moving or happening quickly / سریع، تند',
        example: 'The high-speed train to Osaka is very fast.',
        collocations: ['fast car', 'fast internet'],
        emoji: '🏎️',
        level: 'A1',
      },
      {
        word: 'slow',
        meaning: 'moving at a low speed; opposite of fast / آهسته، کند',
        example: 'Traffic on Monday morning is always slow.',
        collocations: ['slow train', 'slow connection'],
        emoji: '🐢',
        level: 'A1',
      },
      {
        word: 'new',
        meaning: 'recently made, bought, or started / نو، جدید',
        example: 'Look at Amir’s new blue jacket!',
        collocations: ['brand new', 'new phone'],
        emoji: '✨',
        level: 'A1',
      },
      {
        word: 'favorite',
        meaning: 'liked more than all others / مورد علاقه',
        example: 'What is your favorite color—green or black?',
        collocations: ['favorite color', 'favorite food'],
        emoji: '⭐',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_4b_1',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Put the words in the correct order:',
        options: [
          'They are very small houses.',
          'They are houses very small.',
          'They are very smalls houses.',
          'They is very small houses.',
        ],
        answer: 'They are very small houses.',
        explanation:
          'Put very + adjective before the noun, and never add -s to adjectives. — قید very و صفت پیش از اسم می‌آیند و صفت جمع بسته نمی‌شود.',
      },
      {
        id: 'wb_4b_2',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Write the opposite of "expensive": ___',
        answer: 'cheap',
        acceptedAnswers: ['cheap', 'inexpensive'],
        explanation:
          'The standard A1 opposite of expensive is "cheap". — متضاد رایج کلمه expensive، واژه cheap است.',
      },
      {
        id: 'wb_4b_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Write the opposite of "old" (for objects/cars): ___',
        answer: 'new',
        acceptedAnswers: ['new'],
        explanation:
          'For things, the opposite of old is "new" (for people, it is "young"). — برای اشیا متضاد old کلمه new و برای افراد young است.',
      },
      {
        id: 'wb_4b_4',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Combine into one phrase: "a bag / yellow / big" -> "a big ___"',
        answer: 'yellow bag',
        acceptedAnswers: ['yellow bag'],
        explanation:
          'Size adjectives (big, small) normally come before color adjectives (yellow, red): a big yellow bag. — صفت اندازه معمولاً پیش از صفت رنگ می‌آید.',
      },
      {
        id: 'wb_4b_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which color has the /ɑːr/ (ar) sound like "car"?',
        options: ['dark', 'gray', 'white', 'green'],
        answer: 'dark',
        explanation:
          'Both "car" and "dark" contain the /ɑːr/ vowel+r sound. — کلمات car و dark هر دو صدای /ɑːr/ دارند.',
      },
    ],
  },

  {
    title: '3&4 Review & Check — File 3–4 Consolidation',
    phase: 'File 4: Family & Favorites',
    difficulty: 'easy',
    estimatedMinutes: 30,
    grammarSummary:
      "Review of Files 3 & 4:\n" +
      "• a/an and plural spelling (-s, -es, -ies, irregular: children, men, women, people).\n" +
      "• this/that/these/those & cafe prices.\n" +
      "• Possessive adjectives (my, your, his, her, our, their) and 's.\n" +
      "• Adjective order & invariable adjectives (no plural -s).\n\n" +
      "نکته فارسی: به جمع‌های بی‌قاعده مانند men، women، children و people دقت کنید که علامت s نمی‌گیرند.",
    readingPassage:
      "Meet Nadia's family and their favorite things! Nadia is a photographer, so her black camera is her most important item. In her work bag, there are two lenses, a small notebook, and an orange water bottle. Her husband, Sam, is a chef, and his favorite possession is a set of Japanese knives. Their two children love soccer; those white balls by the back door belong to them.",
    vocabItems: [
      {
        word: 'person',
        meaning: 'an individual human being (plural: people) / شخص، فرد',
        example: 'She is a very kind person.',
        collocations: ['kind person', 'in person'],
        emoji: '🧑',
        level: 'A1',
      },
      {
        word: 'people',
        meaning: 'irregular plural of person / مردم، افراد',
        example: 'Four people are waiting inside the cafe.',
        collocations: ['many people', 'young people'],
        emoji: '👥',
        level: 'A1',
      },
      {
        word: 'camera',
        meaning: 'device used for taking photos / دوربین عکاسی',
        example: 'Whose digital camera is that on the desk?',
        collocations: ['digital camera', 'camera lens'],
        emoji: '📷',
        level: 'A1',
      },
      {
        word: 'same',
        meaning: 'identical, not different / یکسان، همان',
        example: 'We have the exact same phone charger!',
        collocations: ['the same', 'at the same time'],
        emoji: '♊',
        level: 'A1',
      },
      {
        word: 'short',
        meaning: 'not tall or not long / کوتاه',
        example: 'She has short dark hair and green eyes.',
        collocations: ['short hair', 'short story'],
        emoji: '📏',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_34r_1',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Choose the correct sentence:',
        options: [
          'Who are those women over there?',
          'Who are that womans over there?',
          'Who is those women over there?',
          'Who are these woman over there?',
        ],
        answer: 'Who are those women over there?',
        explanation:
          '"Women" is the irregular plural of "woman", so use plural "are" and "those". — شکل جمع woman کلمه women است و با فعل جمع می‌آید.',
      },
      {
        id: 'wb_34r_2',
        section: 'Review',
        type: 'fill_blank',
        prompt: "Complete with 's, his, her, or their: \"Look at Mark and ___ new red bike!\"",
        answer: 'his',
        acceptedAnswers: ['his'],
        explanation:
          'Mark is male, so use "his". — چون Mark اسم مرد است، از صفت ملکی his استفاده می‌کنیم.',
      },
      {
        id: 'wb_34r_3',
        section: 'Review',
        type: 'transform',
        prompt: 'Fix the mistake: "My brother has two news phones." -> "My brother has two ___."',
        answer: 'new phones',
        acceptedAnswers: ['new phones'],
        explanation:
          'Never add -s to adjectives in English: say "two new phones". — صفت در انگلیسی هیچ‌وقت s جمع نمی‌گیرد.',
      },
      {
        id: 'wb_34r_4',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete with a or an: "My father is ___ engineer."',
        answer: 'an',
        acceptedAnswers: ['an'],
        explanation:
          '"Engineer" begins with a vowel sound /ɛ/, so use "an". — کلمه engineer با صدای مصوت شروع می‌شود، پس an می‌گیرد.',
      },
      {
        id: 'wb_34r_5',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Complete: "A: How much is that green mug? B: ___"',
        options: ["It's $9.50.", "They're $9.50.", 'These are $9.50.', "Yes, I'm nine."],
        answer: "It's $9.50.",
        explanation:
          "Use \"It's\" for one singular mug. — برای یک ماگ مفرد، پاسخ را با It's شروع می‌کنیم.",
      },
    ],
  },

  /* ================================================================
     FILE 5: LIFE & ROUTINES
     ================================================================ */
  {
    title: '5A — A big breakfast?',
    phase: 'File 5: Life & Routines',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Simple present (+) and (-): I, you, we, they.\n" +
      "• Positive (+): Use the base verb -> I eat fruit. / We drink coffee every morning.\n" +
      "• Negative (-): Use don't (= do not) + base verb -> I don't eat meat. / They don't drink soda.\n" +
      "• Note: Always put food/drink meals naturally: \"have breakfast\", \"have lunch\", \"have dinner\".\n\n" +
      "نکته فارسی: برای بیان عادت‌ها و کارهای روزمره با ضمایر I، you، we، they از شکل ساده فعل استفاده می‌کنیم و برای منفی کردن از don't پیش از فعل کمک می‌گیریم.",
    readingPassage:
      "What do people eat for breakfast around the world? In our house, we usually have a simple breakfast on weekdays. I drink black tea and eat toast with butter and cheese. My parents don't eat toast; they have eggs, fresh tomatoes, and flatbread. On Sundays, however, we have a big family breakfast with fruit, yogurt, and orange juice. We don't drink coffee at night—only in the morning!",
    vocabItems: [
      {
        word: 'breakfast',
        meaning: 'the first meal of the day in the morning / صبحانه',
        example: 'We usually have breakfast at 7:30 before school.',
        collocations: ['have breakfast', 'big breakfast'],
        emoji: '🍳',
        level: 'A1',
      },
      {
        word: 'bread',
        meaning: 'baked food made from flour and water / نان',
        example: 'Do you want brown bread or white toast?',
        collocations: ['slice of bread', 'fresh bread'],
        emoji: '🍞',
        level: 'A1',
      },
      {
        word: 'fruit',
        meaning: 'sweet food from plants like apples or oranges / میوه',
        example: 'I eat fresh fruit and yogurt every afternoon.',
        collocations: ['fresh fruit', 'fruit juice'],
        emoji: '🍎',
        level: 'A1',
      },
      {
        word: 'vegetables',
        meaning: 'plants eaten as food, like carrots or spinach / سبزیجات',
        example: 'They cook rice with chicken and steamed vegetables.',
        collocations: ['green vegetables', 'fresh vegetables'],
        emoji: '🥗',
        level: 'A1',
      },
      {
        word: 'sugar',
        meaning: 'sweet white substance added to tea or desserts / شکر، قند',
        example: "I don't put sugar in my tea.",
        collocations: ['brown sugar', 'without sugar'],
        emoji: '🧂',
        level: 'A1',
      },
      {
        word: 'butter',
        meaning: 'yellow dairy spread made from cream / کره',
        example: 'Would you like butter and honey on your toast?',
        collocations: ['bread and butter', 'melt butter'],
        emoji: '🧈',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_5a_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Make it negative: "I eat fish." -> "I ___ eat fish."',
        answer: "don't",
        acceptedAnswers: ["don't", 'do not'],
        explanation:
          "Use don't (= do not) + base verb for negative simple present with I/you/we/they. — برای منفی کردن حال ساده با I/you/we/they از don't استفاده می‌کنیم.",
      },
      {
        id: 'wb_5a_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the natural sentence:',
        options: [
          "We don't have lunch at 12:00.",
          "We aren't have lunch at 12:00.",
          "We no have lunch at 12:00.",
          "We doesn't have lunch at 12:00.",
        ],
        answer: "We don't have lunch at 12:00.",
        explanation:
          "Action verbs like \"have\" use \"don't\" in the negative, never \"aren't\". — با افعال اصلی مثل have برای منفی کردن از don't استفاده می‌شود نه aren't.",
      },
      {
        id: 'wb_5a_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the verb: "___ a cup of green tea." (eat / drink / read)',
        answer: 'drink',
        acceptedAnswers: ['drink', 'have'],
        explanation:
          'We say "drink tea" (or "have tea"). — برای نوشیدنی‌ها از drink یا have استفاده می‌کنیم.',
      },
      {
        id: 'wb_5a_4',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'Which word is a drink, NOT solid food?',
        options: ['juice', 'cheese', 'toast', 'rice'],
        answer: 'juice',
        explanation:
          'Juice is a liquid drink made from fruit. — آب‌میوه (juice) یک نوشیدنی است.',
      },
      {
        id: 'wb_5a_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which word has the same /dʒ/ sound as "orange" and "juice"?',
        options: ['vegetable', 'yogurt', 'sugar', 'egg'],
        answer: 'vegetable',
        explanation:
          'The "g" in "vegetable" (/ˈvedʒtəbəl/) sounds like "j" in juice. — حرف g در کلمه vegetable صدای /dʒ/ («ج») دارد.',
      },
    ],
  },

  {
    title: '5B — A very long flight',
    phase: 'File 5: Life & Routines',
    difficulty: 'easy',
    estimatedMinutes: 35,
    grammarSummary:
      "Simple present (?): I, you, we, they.\n" +
      "• Yes/No questions: Do you live in an apartment? — Yes, I do. / No, I don't.\n" +
      "• Do they speak Spanish? — Yes, they do. / No, they don't.\n" +
      "• Wh- questions: Where do you work? / What languages do they speak?\n\n" +
      "نکته فارسی: برای ساخت سؤال با افعال اصلی در حال ساده (برای I/you/we/they) فعل کمکی Do را در ابتدای جمله قرار می‌دهیم و در پاسخ کوتاه هم از Yes, I do / No, I don't استفاده می‌کنیم.",
    readingPassage:
      "On a ten-hour flight from London to San Francisco, Nadia talks to the passenger in seat 14B, an architect named Luis. \"Do you live in California?\" she asks. \"No, I don't. I live in Vancouver, Canada, but I work in Seattle sometimes.\" \"Do you speak French?\" \"No, I don't, I speak Spanish and English. What about you? Do you have family in the US?\" \"Yes, I do! My brother and his kids live near Stanford.\"",
    vocabItems: [
      {
        word: 'live',
        meaning: 'have your home in a particular city or country / زندگی کردن',
        example: 'Do you live in a house or an apartment?',
        collocations: ['live in a city', 'live with family'],
        emoji: '🏡',
        level: 'A1',
      },
      {
        word: 'work',
        meaning: 'do a job to earn money / کار کردن',
        example: 'We work in a software company near the river.',
        collocations: ['work in an office', 'work from home'],
        emoji: '💻',
        level: 'A1',
      },
      {
        word: 'speak',
        meaning: 'be able to talk in a language / صحبت کردن',
        example: 'How many languages do your parents speak?',
        collocations: ['speak English', 'speak clearly'],
        emoji: '🗣️',
        level: 'A1',
      },
      {
        word: 'study',
        meaning: 'learn about a subject by reading or taking classes / مطالعه کردن، درس خواندن',
        example: 'I study English vocabulary for twenty minutes every day.',
        collocations: ['study hard', 'study abroad'],
        emoji: '📚',
        level: 'A1',
      },
      {
        word: 'want',
        meaning: 'wish to have or do something / خواستن',
        example: 'Do you want some water during the flight?',
        collocations: ['want to go', 'want coffee'],
        emoji: '💭',
        level: 'A1',
      },
      {
        word: 'flight',
        meaning: 'a journey made by airplane / پرواز',
        example: 'Our flight from Istanbul to Toronto takes eleven hours.',
        collocations: ['long flight', 'book a flight'],
        emoji: '🛫',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_5b_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete the question: "___ you work in a bank?" — "No, I work in a school."',
        answer: 'Do',
        acceptedAnswers: ['Do', 'do'],
        explanation:
          'Start simple present yes/no questions for you/they/we with "Do". — پرسش‌های حال ساده با فعل اصلی و فاعل you با Do شروع می‌شوند.',
      },
      {
        id: 'wb_5b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the correct short answer: A: "Do your friends study computer science?" B: "Yes, ___."',
        options: ['they do', 'they are', 'they study', 'do they'],
        answer: 'they do',
        explanation:
          'Questions starting with "Do they...?" use short answers "Yes, they do." / "No, they don\'t.". — پاسخ کوتاه به سؤالات با Do با همان فعل کمکی do/don\'t داده می‌شود.',
      },
      {
        id: 'wb_5b_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Choose the right verb phrase: "I ___ two cats and a small dog." (have / speak / listen)',
        answer: 'have',
        acceptedAnswers: ['have'],
        explanation:
          'Use "have" for pets and possessions. — برای داشتن حیوان خانگی یا اشیا از فعل have استفاده می‌کنیم.',
      },
      {
        id: 'wb_5b_4',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Put in order: "do / live / where / you / ?" -> "___?"',
        answer: 'Where do you live',
        acceptedAnswers: ['Where do you live', 'where do you live'],
        explanation:
          'Word order for Wh- questions: Question word + do + subject + base verb. — ترتیب درست: کلمه پرسشی + do + فاعل + شکل ساده فعل.',
      },
      {
        id: 'wb_5b_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which two words both have the /w/ sound at the beginning?',
        options: ['work, want', 'who, whose', 'write, wrong', 'one, honest'],
        answer: 'work, want',
        explanation:
          '"who" starts with /h/ and "write" starts with /r/ (silent w), while "work" and "want" clearly pronounce /w/. — در work و want صدای /w/ تلفظ می‌شود.',
      },
    ],
  },

  {
    title: 'Practical English 3 — What time is it?',
    phase: 'File 5: Life & Routines',
    difficulty: 'easy',
    estimatedMinutes: 25,
    grammarSummary:
      "Telling the time.\n" +
      "• Asking the time: What time is it? / Excuse me, do you have the time?\n" +
      "• Saying the time: It's 3:00 (three o'clock) | 3:15 (three fifteen / a quarter after three) | 3:30 (three thirty / half past three) | 3:45 (three forty-five / a quarter to four).\n" +
      "• Preposition of time: Use \"at\" with clock times -> The movie starts at 8:15.\n\n" +
      "نکته فارسی: در انگلیسی آمریکایی بیان دیجیتال زمان بسیار رایج است (مثلاً 8:45 = eight forty-five یا quarter to nine). پیش از ساعت همیشه از حرف اضافه at استفاده کنید.",
    readingPassage:
      'It is Saturday morning, and Omar checks his watch at the train station. "Excuse me, what time is it? My phone battery is dead." A woman smiles and answers, "It is a quarter to ten—nine forty-five." "Oh, thank you! What time is the express train to Boston?" "Look at the screen: it leaves at ten fifteen from Platform 4. You have half an hour to grab a coffee!"',
    vocabItems: [
      {
        word: 'clock',
        meaning: 'device on a wall or desk that shows the time / ساعت دیواری یا رومیزی',
        example: 'Look at the station clock; it is half past two.',
        collocations: ['wall clock', 'alarm clock'],
        emoji: '🕰️',
        level: 'A1',
      },
      {
        word: 'watch',
        meaning: 'small timepiece worn on your wrist / ساعت مچی',
        example: 'Is your watch fast or slow?',
        collocations: ['wristwatch', 'check your watch'],
        emoji: '⌚',
        level: 'A1',
      },
      {
        word: 'quarter',
        meaning: 'fifteen minutes (one-fourth of an hour) / ربع (پانزده دقیقه)',
        example: 'Our online meeting begins at a quarter after nine.',
        collocations: ['quarter after', 'quarter to'],
        emoji: '🕒',
        level: 'A1',
      },
      {
        word: 'half',
        meaning: 'thirty minutes (half an hour) / نیم، سی دقیقه',
        example: 'We have half an hour before the museum opens.',
        collocations: ['half past', 'half an hour'],
        emoji: '🕧',
        level: 'A1',
      },
      {
        word: 'early',
        meaning: 'before the expected or usual time / زود، سر وقت یا زودتر',
        example: 'She always arrives ten minutes early for work.',
        collocations: ['arrive early', 'early morning'],
        emoji: '🌅',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_pe3_1',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Write the preposition: "Our English class starts ___ 6:30 p.m."',
        answer: 'at',
        acceptedAnswers: ['at'],
        explanation:
          'Always use "at" before specific clock times (at 6:30, at noon, at midnight). — پیش از ساعت دقیق همیشه حرف اضافه at به کار می‌رود.',
      },
      {
        id: 'wb_pe3_2',
        section: 'Practical English',
        type: 'multiple_choice',
        prompt: 'Another natural way to say "7:45" is:',
        options: ['a quarter to eight', 'a quarter after seven', 'half past seven', 'seven fifty-five'],
        answer: 'a quarter to eight',
        explanation:
          '7:45 is 15 minutes before 8:00, which is "a quarter to eight" (or seven forty-five). — ساعت ۷:۴۵ برابر با یک ربع به هشت (a quarter to eight) است.',
      },
      {
        id: 'wb_pe3_3',
        section: 'Practical English',
        type: 'fill_blank',
        prompt: 'Write 10:00 in words: "It is ten ___."',
        answer: "o'clock",
        acceptedAnswers: ["o'clock", 'o’clock'],
        explanation:
          "Use o'clock only for exact hours (:00), never with minutes like 10:15 o'clock. — واژه o'clock فقط برای ساعت کامل بدون دقیقه استفاده می‌شود.",
      },
      {
        id: 'wb_pe3_4',
        section: 'Words & Phrases',
        type: 'multiple_choice',
        prompt: 'You want to ask a stranger for the time politely. What do you say?',
        options: [
          'Excuse me, what time is it?',
          'How much time is it?',
          'Tell me your watch!',
          'When hour is it?',
        ],
        answer: 'Excuse me, what time is it?',
        explanation:
          'Always start with "Excuse me" when politely interrupting someone, then ask "What time is it?". — برای پرسیدن ساعت از فرد غریبه با Excuse me شروع می‌کنیم.',
      },
      {
        id: 'wb_pe3_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'How many syllables are in the word "quarter"?',
        options: ['2 (quar-ter)', '1 (quart)', '3 (qu-ar-ter)', '4'],
        answer: '2 (quar-ter)',
        explanation:
          '"quarter" /ˈkwɔːrtər/ has two syllables with stress on the first syllable. — کلمه quarter دو بخشی است و تکیه روی بخش اول است.',
      },
    ],
  },

  /* ================================================================
     FILE 6: WORK & DAILY SCHEDULE
     ================================================================ */
  {
    title: '6A — A school reunion',
    phase: 'File 6: Work & Daily Schedule',
    difficulty: 'easy',
    estimatedMinutes: 40,
    grammarSummary:
      "Simple present: he, she, it.\n" +
      "• Positive (+): Add -s / -es / -ies to the verb -> He works in a hospital. / She teaches math. / It flies fast.\n" +
      "• Irregular: have -> has, do -> does, go -> goes.\n" +
      "• Negative (-): doesn't + base verb (NO -s on the main verb!) -> She doesn't work on Fridays.\n" +
      "• Question (?): Does he work outside? — Yes, he does. / Where does she live?\n\n" +
      "نکته فارسی: با فاعل‌های سوم شخص مفرد (he/she/it) در جمله مثبت فعل s یا es می‌گیرد، اما در جمله منفی و سؤالی با doesn't و Does دیگر به فعل اصلی s اضافه نمی‌کنیم.",
    readingPassage:
      'Ten years after graduation, three old classmates meet for dinner in Chicago. "What does your sister Laleh do now?" asks Mina. "She\'s a pediatric nurse," answers Navid. "She works at Children\'s Hospital, and she wears a blue uniform. She loves her job, though she doesn\'t like night shifts!" Mina laughs and points to their friend Danial across the table: "Danial is a chef in an Italian restaurant—he makes amazing pasta, but he never cooks on Mondays!"',
    vocabItems: [
      {
        word: 'teacher',
        meaning: 'person whose job is teaching in a school / معلم، مدرس',
        example: 'My aunt is a high school biology teacher.',
        collocations: ['school teacher', 'English teacher'],
        emoji: '👩‍🏫',
        level: 'A1',
      },
      {
        word: 'nurse',
        meaning: 'trained medical worker who cares for patients / پرستار',
        example: 'She works as a nurse in a busy clinic.',
        collocations: ['hospital nurse', 'night shift nurse'],
        emoji: '👩‍⚕️',
        level: 'A1',
      },
      {
        word: 'lawyer',
        meaning: 'person who advises people about the law / وکیل',
        example: 'Does her husband work as a lawyer in Tehran?',
        collocations: ['defense lawyer', 'hire a lawyer'],
        emoji: '⚖️',
        level: 'A1',
      },
      {
        word: 'waiter',
        meaning: 'person who serves food to customers at tables / گارسون',
        example: 'He works part-time as a waiter on weekends.',
        collocations: ['friendly waiter', 'ask the waiter'],
        emoji: '🍽️',
        level: 'A1',
      },
      {
        word: 'office',
        meaning: 'room or building where desk jobs are done / دفتر کار، اداره',
        example: 'Farhad drives to his office at eight thirty.',
        collocations: ['work in an office', 'home office'],
        emoji: '🏢',
        level: 'A1',
      },
      {
        word: 'factory',
        meaning: 'building where goods are made by machines / کارخانه',
        example: 'Over two hundred engineers work at that factory.',
        collocations: ['car factory', 'factory worker'],
        emoji: '🏭',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_6a_1',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Complete with the correct form of "have": "My brother ___ a great job at a hospital."',
        answer: 'has',
        acceptedAnswers: ['has'],
        explanation:
          'Third-person singular of "have" is irregular: "has" (NOT haves). — شکل سوم‌شخص مفرد فعل have به جای haves، واژه has است.',
      },
      {
        id: 'wb_6a_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the grammatically correct negative sentence:',
        options: [
          "She doesn't work on Saturdays.",
          "She doesn't works on Saturdays.",
          "She don't work on Saturdays.",
          "She isn't work on Saturdays.",
        ],
        answer: "She doesn't work on Saturdays.",
        explanation:
          "After \"doesn't\", always use the base verb without -s. — پس از doesn't همیشه شکل ساده فعل بدون s می‌آید.",
      },
      {
        id: 'wb_6a_3',
        section: 'Grammar',
        type: 'transform',
        prompt: 'Make a question: "He speaks German." -> "___ German?"',
        answer: 'Does he speak',
        acceptedAnswers: ['Does he speak', 'does he speak'],
        explanation:
          'Use Does + subject + base verb (drop the -s from speaks!). — در سؤال سوم‌شخص مفرد با Does، حرف s از فعل اصلی حذف می‌شود.',
      },
      {
        id: 'wb_6a_4',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Name the job: "A person who cooks food professionally in a restaurant is a ___."',
        answer: 'chef',
        acceptedAnswers: ['chef', 'cook'],
        explanation:
          'A trained restaurant cook is called a "chef". — سرآشپز یا آشپز حرفه‌ای رستوران chef نامیده می‌شود.',
      },
      {
        id: 'wb_6a_5',
        section: 'Pronunciation',
        type: 'multiple_choice',
        prompt: 'Which third-person verb ends with the extra syllable /ɪz/?',
        options: ['teaches', 'lives', 'works', 'speaks'],
        answer: 'teaches',
        explanation:
          'Verbs ending in /tʃ/, /ʃ/, /s/, /z/ like teach, wash, watch take -es pronounced /ɪz/. — افعالی که با ch تمام می‌شوند مانند teach، در سوم شخص یک بخش اضافه (/ɪz/) دارند.',
      },
    ],
  },

  {
    title: '6B — Good morning, goodnight',
    phase: 'File 6: Work & Daily Schedule',
    difficulty: 'easy',
    estimatedMinutes: 40,
    grammarSummary:
      "Adverbs of frequency & daily routine.\n" +
      "• Adverbs: always (100%) > usually > often > sometimes > never (0%).\n" +
      "• Position Rule 1: BEFORE main verbs -> I usually wake up at 6:30. / She never drinks soda.\n" +
      "• Position Rule 2: AFTER the verb be -> He is always on time. / They are never late.\n\n" +
      "نکته فارسی: قیدهای تکرار (always, usually, often, sometimes, never) قبل از افعال اصلی (I always get up...) و بعد از فعل بودن am/is/are قرار می‌گیرند (She is always busy).",
    readingPassage:
      'Dr. Elena Ramos has a busy but healthy daily routine. On weekdays, she always wakes up at 6:00 a.m. and goes for a short run. After she takes a shower, she usually has coffee and oatmeal for breakfast. She is never late for work at the clinic. In the evening, she finishes at 5:30, cooks dinner, and sometimes watches a documentary. She always goes to bed before 10:30 p.m.',
    vocabItems: [
      {
        word: 'wake up',
        meaning: 'stop sleeping and open your eyes / بیدار شدن',
        example: 'I usually wake up at six thirty without an alarm.',
        collocations: ['wake up early', 'wake up late'],
        emoji: '⏰',
        level: 'A1',
      },
      {
        word: 'get up',
        meaning: 'get out of bed after waking up / از رختخواب بلند شدن',
        example: 'On weekends, we get up around nine o’clock.',
        collocations: ['get up early', 'get up at 7:00'],
        emoji: '🛏️',
        level: 'A1',
      },
      {
        word: 'take a shower',
        meaning: 'wash your body under running water / دوش گرفتن',
        example: 'He takes a cold shower after his morning workout.',
        collocations: ['take a quick shower', 'morning shower'],
        emoji: '🚿',
        level: 'A1',
      },
      {
        word: 'go to work',
        meaning: 'travel from home to your workplace / سر کار رفتن',
        example: 'Most people go to work by subway or bus.',
        collocations: ['go to work early', 'leave for work'],
        emoji: '🚇',
        level: 'A1',
      },
      {
        word: 'always',
        meaning: 'at all times; 100% of the time / همیشه',
        example: 'She always checks her calendar before bed.',
        collocations: ['always on time', 'almost always'],
        emoji: '💯',
        level: 'A1',
      },
      {
        word: 'never',
        meaning: 'at no time; 0% of the time / هرگز',
        example: 'I never check work emails during dinner.',
        collocations: ['never late', 'almost never'],
        emoji: '🚫',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_6b_1',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Choose the sentence with the right adverb position:',
        options: [
          'I usually have breakfast at 7:30.',
          'I have usually breakfast at 7:30.',
          'Usually I have at 7:30 breakfast.',
          'I have breakfast usually 7:30.',
        ],
        answer: 'I usually have breakfast at 7:30.',
        explanation:
          'Put adverbs of frequency (usually, always, never) BEFORE main verbs like "have". — قید تکرار پیش از فعل اصلی جمله قرار می‌گیرد.',
      },
      {
        id: 'wb_6b_2',
        section: 'Grammar',
        type: 'multiple_choice',
        prompt: 'Where does "always" go with the verb be?',
        options: [
          'My train is always on time.',
          'My train always is on time.',
          'Always my train is on time.',
          'My train is on time always.',
        ],
        answer: 'My train is always on time.',
        explanation:
          'Put adverbs of frequency AFTER the verb be (am / is / are). — با افعال بودن (am/is/are)، قید تکرار بعد از فعل قرار می‌گیرد.',
      },
      {
        id: 'wb_6b_3',
        section: 'Vocabulary',
        type: 'fill_blank',
        prompt: 'Complete the routine verb: "I ___ a shower before breakfast." (do / take / go)',
        answer: 'take',
        acceptedAnswers: ['take', 'have'],
        explanation:
          'In American English, we say "take a shower" (or in British English, "have a shower"). — در انگلیسی آمریکایی از take a shower استفاده می‌شود.',
      },
      {
        id: 'wb_6b_4',
        section: 'Grammar',
        type: 'fill_blank',
        prompt: 'Never use two negatives! Fix "He doesn\'t never drink milk." -> "He ___ drinks milk."',
        answer: 'never',
        acceptedAnswers: ['never'],
        explanation:
          '"never" is already negative, so use a positive verb with it: "He never drinks milk.". — چون never خودش بار منفی دارد، فعل جمله مثبت می‌ماند.',
      },
      {
        id: 'wb_6b_5',
        section: 'Vocabulary',
        type: 'multiple_choice',
        prompt: 'What is the opposite of "early"?',
        options: ['late', 'usually', 'fast', 'often'],
        answer: 'late',
        explanation:
          'Opposite of arriving early is arriving "late". — متضاد زود (early) دیر (late) است.',
      },
    ],
  },

  {
    title: '5&6 Review & Check — File 5–6 Consolidation',
    phase: 'File 6: Work & Daily Schedule',
    difficulty: 'medium',
    estimatedMinutes: 35,
    grammarSummary:
      "Review of Files 5 & 6:\n" +
      "• Simple present across all subjects (+ / - / ?): Do you...? vs Does he/she...? | don't vs doesn't.\n" +
      "• Spelling of -s/-es/-ies and irregular forms (goes, does, has).\n" +
      "• Food & drinks, common verb phrases, telling the time, jobs, and adverbs of frequency.\n\n" +
      "نکته فارسی: در پایان فایل ۶ باید تفاوت جمله با Do/don't (برای I, you, we, they) و Does/doesn't (برای he, she, it) را کاملاً تسلط داشته باشید.",
    readingPassage:
      'What does a typical Saturday look like for Nima and Tara? Nima works as a software developer from Monday to Friday, so he never sets an alarm on Saturday! He wakes up at nine, takes a shower, and makes Persian tea and eggs. Tara is a journalist; she often writes articles in a quiet cafe from ten to one. In the afternoon, they usually meet friends at the park or go shopping for dinner.',
    vocabItems: [
      {
        word: 'journalist',
        meaning: 'person who writes news or articles for media / روزنامه‌نگار',
        example: 'She works as a journalist for an international website.',
        collocations: ['freelance journalist', 'sports journalist'],
        emoji: '📰',
        level: 'A1',
      },
      {
        word: 'sometimes',
        meaning: 'on some occasions, not always (~30–50%) / گاهی اوقات',
        example: 'Sometimes we order sushi on Friday evenings.',
        collocations: ['sometimes work', 'sometimes stay home'],
        emoji: '🌓',
        level: 'A1',
      },
      {
        word: 'usually',
        meaning: 'most of the time (~80%) / معمولاً',
        example: 'Where do you usually study in the evening?',
        collocations: ['usually go', 'usually eat'],
        emoji: '🔁',
        level: 'A1',
      },
      {
        word: 'go home',
        meaning: 'return to your house after work or school / به خانه رفتن',
        example: 'What time do you finish work and go home?',
        collocations: ['go home early', 'walk home'],
        emoji: '🚶‍♂️',
        level: 'A1',
      },
      {
        word: 'dinner',
        meaning: 'main evening meal of the day / شام',
        example: 'They always eat dinner together at seven thirty.',
        collocations: ['cook dinner', 'have dinner'],
        emoji: '🍝',
        level: 'A1',
      },
    ],
    workbookExercises: [
      {
        id: 'wb_56r_1',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Choose the right question: "___ your mother work at the university?"',
        options: ['Does', 'Do', 'Is', 'Are'],
        answer: 'Does',
        explanation:
          '"Your mother" = she (3rd person singular) + main verb "work" -> use "Does". — فاعل «your mother» سوم شخص مفرد است و با فعل اصلی work از Does استفاده می‌کند.',
      },
      {
        id: 'wb_56r_2',
        section: 'Review',
        type: 'fill_blank',
        prompt: 'Complete with the right verb form: "Sara ___ (go) to bed at 11:00 p.m."',
        answer: 'goes',
        acceptedAnswers: ['goes'],
        explanation:
          'Third-person singular of "go" adds -es: "goes". — فعل go برای سوم شخص مفرد به شکل goes نوشته می‌شود.',
      },
      {
        id: 'wb_56r_3',
        section: 'Review',
        type: 'transform',
        prompt: 'Complete the negative reply: "Does Tom like coffee?" -> "No, he ___."',
        answer: "doesn't",
        acceptedAnswers: ["doesn't", 'does not'],
        explanation:
          'Negative short answer to Does he...? is "No, he doesn\'t.". — پاسخ کوتاه منفی به Does he...? برابر با No, he doesn\'t است.',
      },
      {
        id: 'wb_56r_4',
        section: 'Review',
        type: 'multiple_choice',
        prompt: 'Which time matches "a quarter after five"?',
        options: ['5:15', '5:45', '4:45', '5:30'],
        answer: '5:15',
        explanation:
          'A quarter = 15 minutes; after five = 5:15. — یک ربع بعد از پنج می‌شود ساعت ۵:۱۵.',
      },
      {
        id: 'wb_56r_5',
        section: 'Review',
        type: 'transform',
        prompt: 'Rewrite inserting "never": "They are tired in the morning." -> "They ___ in the morning."',
        answer: 'are never tired',
        acceptedAnswers: ['are never tired'],
        explanation:
          'Place adverbs of frequency AFTER am/is/are: "They are never tired...". — قید never بعد از فعل are قرار می‌گیرد.',
      },
    ],
  },
];
