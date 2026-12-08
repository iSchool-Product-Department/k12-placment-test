export type Lang = 'en' | 'ar'
export type Band = 'kids' | 'teen' | 'pro'
export const bandOf = (age: number | null): Band => (!age || age <= 9 ? 'kids' : age <= 13 ? 'teen' : 'pro')

const en = {
  hero: { kids: 'Let’s find your class!', teen: 'Let’s find your class', pro: 'Find your class' },
  sub: {
    kids: 'A few short games. There is no pass or fail.',
    teen: 'About 10 minutes. The questions change to match you.',
    pro: 'About 10 minutes. The questions adapt to your answers, so take your time.',
  },
  age: 'How old are you?', years: 'years old', name: 'Your name', namePh: 'Type your name',
  gender: 'Gender', girl: 'Female', boy: 'Male',
  // Last screen persona (PRD 10): a strength, never a hint of the result. [girl, boy] wording; English is the same for both.
  thinkLike: ['You think like a', 'You think like a'] as [string, string],
  persona: {
    builder: [['Builder', 'Builder'], ['You put steps in order and make things happen.', 'You put steps in order and make things happen.']],
    'puzzle-solver': [['Puzzle Solver', 'Puzzle Solver'], ['You spot patterns and work out what comes next.', 'You spot patterns and work out what comes next.']],
    'game-maker': [['Game Maker', 'Game Maker'], ['You think in levels, scores and repeats.', 'You think in levels, scores and repeats.']],
    'app-designer': [['App Designer', 'App Designer'], ['You think about the people who tap the buttons.', 'You think about the people who tap the buttons.']],
    'code-wizard': [['Code Wizard', 'Code Wizard'], ['You make code remember things and use them again.', 'You make code remember things and use them again.']],
    'ai-trainer': [['AI Trainer', 'AI Trainer'], ['You teach machines to learn.', 'You teach machines to learn.']],
    'cyber-guardian': [['Cyber Guardian', 'Cyber Guardian'], ['You keep yourself and others safe online.', 'You keep yourself and others safe online.']],
  } as Record<string, [[string, string], [string, string]]>,
  cheersGirl: ['Nice work', 'Keep going', 'Good thinking', 'You’ve got this', 'Great focus', 'Well done'],
  start: 'Let’s go', practice: 'Practice', practiceNote: 'Just for practice. It does not count.', begin: 'Start the test',
  next: 'Next', listen: 'Listen', pause: 'Pause', listenOn: 'Resume', again: 'Start again', typeHere: 'Type your answer', clear: 'Clear', tapOrder: 'Drag the cards into the right order, or tap them in order.', blockOrder: 'Snap the blocks into the program. Drag them, or tap a block to add it.', codeOrder: 'Drag the lines up or down to fix the program, or tap a line and then where it goes.',
  sortHint: 'Drag each card into a box, or tap a card and then a box.', matchHint: 'Drag from a dot to its partner, or tap a card and then its partner.',
  tapHint: 'Tap a card, then tap where it goes.',
  questionOf: (n: number, total: number) => `Question ${n} of about ${total}`,
  cheers: ['Nice work', 'Keep going', 'Good thinking', 'You’ve got this', 'Great focus', 'Well done'],
  // Students never see the result (grade, level or score): the team contacts them with it.
  congrats: 'Congratulations!', contact: 'Our team will contact you soon.', newStudent: 'New student',
  welcomeBack: (name: string) => `Welcome back, ${name}`, resumeNote: 'Pick up where you stopped.', resume: 'Continue',
  pq: {
    kids: ['Put the apple in the basket.', ['Apple', 'Ball', 'Star']],
    teen: ['What comes next? 3, 6, 9, 12, ?', ['15', '14', '18']],
    pro: ['All bloops are razzies, and all razzies are lazzies. Are all bloops lazzies?', ['Yes', 'No', 'Not enough information']],
  } as Record<Band, [string, string[]]>,
}
const ar: typeof en = {
  hero: { kids: 'هيا نجد صفّك!', teen: 'هيا نجد صفّك', pro: 'اعرف صفّك' },
  sub: {
    kids: 'بعض الألعاب القصيرة. لا يوجد نجاح أو رسوب.',
    teen: 'حوالي 10 دقائق. الأسئلة تتغيّر لتناسبك.',
    pro: 'حوالي 10 دقائق. الأسئلة تتكيّف مع إجاباتك، فخذ وقتك.',
  },
  age: 'كم عمرك؟', years: 'سنة', name: 'اسمك', namePh: 'اكتب اسمك',
  gender: 'الجنس', girl: 'أنثى', boy: 'ذكر',
  thinkLike: ['أنتِ تفكّرين مثل', 'أنت تفكّر مثل'],
  persona: {
    builder: [['بنّاءة', 'بنّاء'], ['ترتّبين الخطوات وتجعلين الأشياء تحدث.', 'ترتّب الخطوات وتجعل الأشياء تحدث.']],
    'puzzle-solver': [['حلّالة ألغاز', 'حلّال ألغاز'], ['تلاحظين الأنماط وتعرفين ما الذي يأتي بعدها.', 'تلاحظ الأنماط وتعرف ما الذي يأتي بعدها.']],
    'game-maker': [['صانعة ألعاب', 'صانع ألعاب'], ['تفكّرين في المراحل والنقاط والتكرار.', 'تفكّر في المراحل والنقاط والتكرار.']],
    'app-designer': [['مصمّمة تطبيقات', 'مصمّم تطبيقات'], ['تفكّرين في الناس الذين يضغطون على الأزرار.', 'تفكّر في الناس الذين يضغطون على الأزرار.']],
    'code-wizard': [['ساحرة برمجة', 'ساحر برمجة'], ['تجعلين الكود يتذكّر الأشياء ويستخدمها من جديد.', 'تجعل الكود يتذكّر الأشياء ويستخدمها من جديد.']],
    'ai-trainer': [['مدرّبة ذكاء اصطناعي', 'مدرّب ذكاء اصطناعي'], ['تعلّمين الآلات كيف تتعلّم.', 'تعلّم الآلات كيف تتعلّم.']],
    'cyber-guardian': [['حارسة أمن رقمي', 'حارس أمن رقمي'], ['تحمين نفسكِ والآخرين على الإنترنت.', 'تحمي نفسك والآخرين على الإنترنت.']],
  },
  cheersGirl: ['عمل رائع', 'واصلي', 'تفكير جميل', 'أنتِ قادرة', 'تركيز رائع', 'أحسنتِ'],
  start: 'هيا بنا', practice: 'تدريب', practiceNote: 'للتدريب فقط ولا يُحتسب.', begin: 'ابدأ الاختبار',
  next: 'التالي', listen: 'استمع', pause: 'إيقاف مؤقت', listenOn: 'متابعة', again: 'من البداية', typeHere: 'اكتب إجابتك', clear: 'مسح', tapOrder: 'اسحب البطاقات إلى الترتيب الصحيح، أو اضغط عليها بالترتيب.', blockOrder: 'ركّب الكتل في البرنامج. اسحبها، أو اضغط على كتلة لإضافتها.', codeOrder: 'اسحب الأسطر لأعلى أو لأسفل لإصلاح البرنامج، أو اضغط على سطر ثم على مكانه.',
  sortHint: 'اسحب كل بطاقة إلى صندوق، أو اضغط على البطاقة ثم على الصندوق.', matchHint: 'اسحب من النقطة إلى ما يناسبها، أو اضغط على بطاقة ثم على ما يناسبها.',
  tapHint: 'اضغط على بطاقة، ثم اضغط على مكانها.',
  questionOf: (n: number, total: number) => `السؤال ${n} من حوالي ${total}`,
  cheers: ['عمل رائع', 'واصل', 'تفكير جميل', 'أنت قادر', 'تركيز رائع', 'أحسنت'],
  congrats: 'مبروك!', contact: 'سيتواصل معك فريقنا قريبًا.', newStudent: 'طالب جديد',
  welcomeBack: (name: string) => `أهلًا بعودتك يا ${name}`, resumeNote: 'أكمل من حيث توقفت.', resume: 'أكمل',
  pq: {
    kids: ['ضع التفاحة في السلة.', ['تفاحة', 'كرة', 'نجمة']],
    teen: ['ما الرقم التالي؟ 3، 6، 9، 12، ؟', ['15', '14', '18']],
    pro: ['كل البلوبز رازيز، وكل الرازيز لازيز. هل كل البلوبز لازيز؟', ['نعم', 'لا', 'المعلومات غير كافية']],
  },
}
export const T = { en, ar }

export const STRAND_AR: Record<string, string> = {
  'Logic & patterns': 'المنطق والأنماط', 'Digital basics': 'المهارات الرقمية', 'Sequencing & algorithms': 'الخوارزميات والترتيب',
  Events: 'الأحداث', Loops: 'الحلقات', 'Conditionals & logic': 'الشروط', 'Variables & data': 'المتغيرات والبيانات',
  Functions: 'الدوال', 'Debugging & tracing': 'اكتشاف الأخطاء', AI: 'الذكاء الاصطناعي', 'Apps & UI': 'التطبيقات والواجهات',
  Games: 'الألعاب', 'Web, security & data': 'الويب والأمن والبيانات',
}
