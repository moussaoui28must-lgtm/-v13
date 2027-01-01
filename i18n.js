/* Arabic <-> English live localization engine for Dar Mani */
(function(){
  const LANG_KEY = 'lamma.lang';
  const origText = new WeakMap();
  const origAttrs = new WeakMap();
  let observer = null;
  let translating = false;

  function getLang(){
    try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
  }
  function isEn(){ return getLang() === 'en'; }

  const DICT = {
    // Brand & Gate
    'دار ماني': 'Dar Mani',
    'دار ماني V14 — ساحة التحدّي': 'Dar Mani — Challenge Arena',
    'ساحة التحديات': 'Challenge Arena',
    'ساحة الكؤوس': 'Cup Arena',
    'صالة التحدّي المحلية': 'Local Challenge Lounge',
    '✦ ساحة التحدّي الملكية ✦': '✦ Royal Challenge Arena ✦',
    'اللعب فردي': 'Solo Play',
    'اللعب ثنائي': 'Duo Play',
    'اللعب الجماعي (4 لاعبين)': 'Multiplayer (4 Players)',
    'لعب فردي': 'Solo Play',
    'لعب ثنائي': 'Duo Play',
    'لعب جماعي': 'Multiplayer',
    'إعدادات الدخول': 'Entry Settings',
    'إعادة اللعبة': 'Reset Game',
    'تخطي المقدمة': 'Skip Intro',

    // Top Nav
    'الرئيسية': 'Home',
    'المتجر': 'Shop',
    'الكؤوس': 'Cups',
    'الإنجازات': 'Achievements',
    'المهام': 'Missions',
    'الإعدادات': 'Settings',
    'إيقاف مؤقت': 'Pause',
    'استئناف': 'Resume',
    'خروج': 'Exit',
    'إغلاق': 'Close',
    'رجوع': 'Back',
    'تم': 'Done',
    'حفظ': 'Save',
    'إلغاء': 'Cancel',
    'تأكيد': 'Confirm',
    'إيقاف الصوت': 'Mute Sound',
    'تشغيل الصوت': 'Unmute Sound',
    'الصوت': 'Sound',
    'تشغيل': 'On',
    'إيقاف': 'Off',

    // Exit & Reset Modals
    'هل أنت متأكد من إنهاء الجلسة؟': 'Are you sure you want to exit?',
    'سيتم إغلاق اللعبة الحالية والعودة إلى القائمة.': 'The current game will close and return to the menu.',
    'إعادة اللعبة إلى الصفر؟': 'Reset the entire game?',
    'سيتم حذف كل التقدم والعملات والكؤوس والإنجازات والمهام والأسماء وتخصيصات الأزرار في الأوضاع الثلاثة (الفردي والثنائي والجماعي) نهائياً.': 'All progress, coins, cups, achievements, missions, names, and key/touch layouts across all 3 modes will be permanently cleared.',
    'نعم، إعادة اللعبة': 'Yes, Reset Everything',

    // Settings
    'الإعدادات وطريقة اللعب': 'Settings & Gameplay',
    'اللغة': 'Language',
    'لغة اللعبة': 'Game Language',
    'العربية': 'العربية',
    'المؤثرات الصوتية': 'Sound Effects',
    'أصوات اللعب والنتائج': 'Gameplay and result sounds',
    'موسيقى الخلفية': 'Background Music',
    'موسيقى هادئة أثناء اللعب': 'Calm music while playing',
    'مستوى الموسيقى': 'Music Volume',
    'الاهتزاز': 'Vibration',
    'على الأجهزة التي تدعمه': 'On supported devices',
    'الخلفية': 'Background',
    'الرسومات والحركة في الساحة': 'Arena visuals and motion',
    'وضع الشاشة': 'Screen Mode',
    'تلقائي': 'Auto',
    'حسب الجهاز': 'Matches device',
    'وجهاً لوجه': 'Face to Face',
    '1 و3 مقابل 2 و4': '1 & 3 vs 2 & 4',
    'جنباً إلى جنب': 'Side by Side',
    'يمين ويسار': 'Left and Right',
    'في وضع وجهاً لوجه يدور نصف الشاشة العلوي ليقرأه اللاعب المقابل.': 'In face-to-face mode, the top half rotates for the opposite player.',
    'تخصيص أزرار التحكم (اللمس)': 'Customize Touch Controls',
    'تخصيص أماكن التحكم': 'Customize Positions',
    'إرجاع الافتراضي': 'Reset Default',
    'في اللعب الفردي يمكنك تحريك العصا وزر الاندفاع في أي مكان على الشاشة دون حدود.': 'In Solo mode, you can drag the joystick and dash button anywhere on screen.',
    'تنقسم الشاشة إلى نصفين: النصف الأول للاعب 1 والنصف الثاني للاعب 2.': 'The screen splits into two halves: half 1 for Player 1 and half 2 for Player 2.',
    'تنقسم الشاشة إلى 4 أرباع متساوية: ربع خاص بكل لاعب.': 'The screen splits into 4 equal quarters: one per player.',
    'تخصيص أزرار لوحة المفاتيح': 'Customize Keyboard Controls',
    'تغيير أزرار الكيبورد': 'Edit Keybinds',
    'الافتراضي: اللاعب 1 (WASD + Space) · اللاعب 2 (الأسهم + Enter) · اللاعب 3 (IJKL + U) · اللاعب 4 (TFGH + R).': 'Default: P1 (WASD + Space) · P2 (Arrows + Enter) · P3 (IJKL + U) · P4 (TFGH + R).',

    // Home & Library
    'لعب فردي · لاعب واحد': 'Solo · 1 Player',
    'لعب ثنائي · لاعبان': 'Duo · 2 Players',
    'لعب جماعي · 4 لاعبين': 'Multiplayer · 4 Players',
    'اختر كأسك': 'Choose Your Cup',
    'اختر كأساً أو لعبة مباشرة للاعبين.': 'Pick a cup or jump straight into a game for 2 players.',
    'اختر كأساً أو لعبة مباشرة لـ 4 لاعبين.': 'Pick a cup or jump straight into a game for 4 players.',
    'كؤوس المنافسة': 'Competition Cups',
    'كل كأس يجمع ألعاباً مختلفة للاعبين.': 'Each cup mixes different games for 2 players.',
    'كل كأس يجمع ألعاباً مختلفة لـ 4 لاعبين.': 'Each cup mixes different games for 4 players.',
    'مكتبة الألعاب': 'Game Library',
    'اختر لعبتك وابدأ اللعب فوراً.': 'Pick a game and start playing right away.',
    'أو اختر لعبة منفردة للعب مباشرة.': 'Or pick any single game to play immediately.',
    'لعبة مستقلة': 'Standalone Game',
    'حصرية للّعب الفردي': 'Solo Exclusive',
    'لعبة ذاكرة ومنافسة': 'Memory Duel',
    'الكل': 'All',
    'سرعة': 'Speed',
    'ذاكرة': 'Memory',
    'أرقام': 'Numbers',
    'تركيز': 'Focus',
    'مهارة': 'Skill',
    'ألغاز': 'Puzzles',
    'ألعاب التحدي': 'Arena Games',
    'ألعاب الساحة': 'Arena Games',
    'اللعب الفردي': 'Solo Play',
    'اللعب الثنائي': 'Duo Play',
    'اللعب الجماعي': 'Multiplayer',

    // Standalone Banners & New Games
    'شطرنج تاج الأفق': 'Horizon Crown Chess',
    'ضد الكمبيوتر': 'vs Computer',
    'مع صديق على نفس الجهاز': 'With a friend on the same device',
    'لودو النجوم': 'Star Ludo',
    'لعب فردي ضد الروبوتات': 'Solo vs Bots',
    'لاعبان · دون روبوت': '2 Players · No Bots',
    '4 لاعبين · دون روبوت': '4 Players · No Bots',
    'إكس أو (X و O)': 'Tic-Tac-Toe (X & O)',
    'ضد الكمبيوتر · مرنة مع تبديل الرموز': 'vs Computer · Switch marks anytime',
    'مع صديق · دون روبوت': 'With a friend · No Bots',
    '2048 الملكي': 'Royal 2048',
    'لعب فردي · ادمج الأرقام وحقّق أعلى نتيجة': 'Solo · Merge tiles and beat your best score',
    'ادمج الأرقام ووصل إلى 2048': 'Merge tiles and reach 2048',
    'كاسر البلورات': 'Crystal Breaker',
    'لعب فردي · حطّم كل البلورات واجمع الهدايا': 'Solo · Break every crystal and catch power-ups',
    'أركيد سريع مع هدايا ومستويات': 'Fast arcade brick-breaker with power-ups',
    'ذاكرة الأزواج': 'Memory Pairs',
    'اقلب البطاقات واجمع أكبر عدد من الأزواج': 'Flip cards and collect the most pairs',

    // 10 Core Games + Descriptions
    'نبض السرعة': 'Speed Pulse',
    'اضغط بسرعة والتقط فترات المضاعفة المفاجئة.': 'Tap fast and catch the sudden multiplier bursts.',
    'ذاكرة المربعات': 'Tile Memory',
    'احفظ المربعات المضيئة ثم اخترها.': 'Memorize the lit tiles and select them.',
    'حساب خاطف': 'Quick Math',
    'حل المسائل واختر الإجابة الصحيحة.': 'Solve the equations and pick the right answer.',
    'رتّب الأرقام': 'Order Numbers',
    'المس الأرقام من 1 إلى 9 بالترتيب.': 'Tap the numbers from 1 to 9 in order.',
    'لون وحرف': 'Color & Word',
    'اختر لون الحبر وتجاهل معنى الكلمة.': 'Pick the ink color and ignore the word meaning.',
    'إشارة الانتباه': 'Focus Signal',
    'انتظر الإشارة الخضراء واضغط فوراً.': 'Wait for the green signal and tap instantly.',
    'دقّة التوقيت': 'Timing Precision',
    'أوقف المؤشر قرب منتصف المنطقة الخضراء.': 'Stop the marker near the center of the green zone.',
    'متاهة الأوبسيديان': 'Obsidian Maze',
    'حرّك كرتك في متاهات تتجدد باستمرار.': 'Steer your orb through ever-changing mazes.',
    'بناء الجواهر': 'Gem Builder',
    'اجمع قطع الجواهر للوصول إلى المجموع المطلوب.': 'Combine gems to reach the target total.',
    'ورشة الفسيفساء': 'Mosaic Workshop',
    'أعد ترتيب قطع الفسيفساء لتطابق لوحة الفنان.': 'Rearrange the mosaic tiles to match the artwork.',

    // Cups + Descriptions
    'كأس الفجر': 'Dawn Cup',
    'خمس مباريات لبداية سريعة.': 'Five matches for a quick start.',
    'كأس المنشور': 'Prism Cup',
    'ثماني مباريات بتحديات متنوعة.': 'Eight matches with varied challenges.',
    'كأس المدار': 'Orbit Cup',
    'اثنتا عشرة مباراة لعشاق المنافسة.': 'Twelve matches for true competitors.',
    'الكأس السماوي': 'Celestial Cup',
    'ست عشرة مباراة بتنوع واسع.': 'Sixteen matches with wide variety.',
    'كأس الأفق': 'Horizon Cup',
    'المغامرة الكاملة عبر كل الألعاب.': 'The full adventure across every game.',

    // Arena Games + Descriptions
    'دفع الجزيرة': 'Island Push',
    'ادفع خصومك خارج الجزيرة الطافية قبل أن تنكمش!': 'Push rivals off the floating island before it shrinks!',
    'سارق التاج': 'Crown Steal',
    'احتفظ بالتاج أطول وقت واسرق تاج غيرك بلمسة!': 'Hold the crown longest and steal it with a touch!',
    'حرب الألوان': 'Color War',
    'لوّن أكبر مساحة من الأرضية واطمس ألوان خصومك.': 'Paint the largest area and cover your rivals\' colors.',
    'الأرضية المنهارة': 'Falling Floor',
    'البلاطات تسقط تحت قدميك — اقفز وابقَ واقفاً!': 'Tiles drop beneath your feet — jump and stay up!',
    'مطر النيازك': 'Meteor Rain',
    'تفادَ النيازك المتساقطة وابقَ آخر الناجين.': 'Dodge falling meteors and be the last one standing.',
    'كرة الرؤوس': 'Head Soccer',
    'مباراة كرة قدم مجنونة بالقفز والتسديد.': 'Fast head-to-head jumping soccer match.',
    'معركة المنصات': 'Platform Brawl',
    'الكمهم لتطير بعيداً — كلما زاد الضرر زادت قوة الضربة!': 'Punch rivals away — more damage means bigger knockback!',
    'سباق الأسطح': 'Rooftop Run',
    'اركض واقفز وانحنِ لتتجاوز العوائق وتصل أولاً.': 'Run, jump, and duck obstacles to finish first.',
    'ومضة السيف': 'Sword Flash',
    'انتظر الإشارة ثم اضغط قبل الجميع — لا تتسرّع!': 'Wait for the signal and strike first — don\'t jump the gun!',
    'شدّ الحبل': 'Tug of War',
    'اضغط زرّك بأسرع ما تستطيع وأسقط الفريق الآخر.': 'Tap as fast as you can and pull the other team down.',
    'منطقة النصر': 'Victory Zone',
    'قف داخل الدائرة المضيئة وحدك لتجمع النقاط.': 'Stand inside the glowing ring alone to score points.',
    'صيد النجوم': 'Star Catch',
    'اجمع النجوم والعملات وتجنّب القنابل.': 'Collect stars and coins while dodging bombs.',
    'لودو كلاسيكية لحتى 4 لاعبين بقوانينها الأصلية.': 'Classic Ludo for up to 4 players with full rules.',
    'الشطرنج الملكي': 'Royal Chess',
    'شطرنج بقوانينه الأصلية الكاملة ضد الحاسوب أو صديق.': 'Full-rule chess vs computer or a friend.',
    'مدينة النيون': 'Neon City',
    'أضواء المدينة الليلية': 'Night city lights',
    'غروب السينث': 'Synth Sunset',
    'شمس مخطّطة وطريق متوهّج': 'Striped sun and glowing road',
    'بركان الحمم': 'Lava Volcano',
    'جمر يتطاير وجبال نارية': 'Flying embers and fiery peaks',
    'شفق الجليد': 'Ice Aurora',
    'شفق قطبي وثلج ناعم': 'Polar aurora and soft snow',
    'محطة الفضاء': 'Space Station',
    'نجوم وكواكب وسدم': 'Stars, planets, and nebulae',

    // X&O / 2048 / Breaker / Memory Pairs
    'تعادل': 'Draw',
    'جولة جديدة': 'New Round',
    'تبديل الأماكن (O ↔ X)': 'Swap Sides (O ↔ X)',
    'تبديل الأماكن (X ↔ O)': 'Swap Sides (X ↔ O)',
    'ابدأ اللعب': 'Start Game',
    'سهل': 'Easy',
    'متوسط': 'Medium',
    'صعب': 'Hard',
    'خبير': 'Expert',
    'مستوى الصعوبة': 'Difficulty',
    'اختر رمزك': 'Choose Your Mark',
    'الكمبيوتر': 'Computer',
    'فاز الكمبيوتر!': 'Computer Wins!',
    'انتهت بالتعادل!': 'It\'s a Draw!',
    'النقاط': 'Score',
    'النتيجة': 'Score',
    'الأفضل': 'Best',
    'تراجع': 'Undo',
    'لعبة جديدة': 'New Game',
    'متابعة اللعب': 'Keep Playing',
    'وصلت إلى 2048!': 'You reached 2048!',
    'انتهت الحركات!': 'No more moves!',
    'استخدم الأسهم أو WASD أو السحب للدمج': 'Use Arrows, WASD, or swipe to merge',
    'المرحلة': 'Level',
    'المستوى': 'Level',
    'الأرواح': 'Lives',
    'اضغط Space أو انقر للإطلاق': 'Press Space or tap to launch',
    'انتهت اللعبة!': 'Game Over!',
    'إعادة اللعب': 'Play Again',
    'الأزواج': 'Pairs',
    'الدور': 'Turn',
    'متبقية': 'left',
    'انتهت الجولة!': 'Round Over!',
    'ابدأ المباراة': 'Start Match',
    'المطابقة تحتفظ بالدور!': 'A match keeps your turn!',

    // Setup / Play / Results
    'بدء اللعبة': 'Start Game',
    'ابدأ': 'Start',
    'اسم اللاعب': 'Player Name',
    'اسم اللاعب الأول': 'Player 1 Name',
    'عدد اللاعبين': 'Players',
    'اللاعبون البشر على هذا الجهاز': 'Human Players Here',
    'مستوى الذكاء الاصطناعي': 'AI Difficulty',
    'انتظر': 'Wait',
    'اضغط الآن!': 'TAP NOW!',
    'اضغط عند الأخضر': 'Tap on Green',
    'مبكّر جداً!': 'Too Early!',
    'فوز': 'Win',
    'خسارة': 'Loss',
    'تخطي القرعة': 'Skip Draw',
    'اختر مباريات الكأس': 'Choose Cup Games',
    'محددة · اضغط للإلغاء': 'Selected · Tap to remove',
    'اضغط للإضافة': 'Tap to add',
    'وقت اللعب': 'Time',
    'جولة': 'Round',
    'مستمر': 'Endless',
    'أو مستمر': 'or Endless',
    'المركز الأول': '1st Place',
    'المركز الثاني': '2nd Place',
    'استئناف المباراة': 'Resume Match',
    'مباراة جديدة': 'New Match',
    'وضع اللعبة': 'Game Mode',
    'ضد الروبوت': 'vs Bot',
    'تبديل': 'Switch',
    'مسح': 'Clear',
    'تحديث': 'Refresh',
    'موافق': 'OK',
    'نعم': 'Yes',
    'لا': 'No',
    'الشاشة كاملة (حركة حرّة)': 'Full Screen (Free Move)',
    'النصف الأيمن': 'Right Half',
    'النصف الأيسر': 'Left Half',
    'أسفل يمين': 'Bottom Right',
    'أسفل يسار': 'Bottom Left',
    'أعلى يمين': 'Top Right',
    'أعلى يسار': 'Top Left',
    'روبوت': 'Bot',
    'بشر': 'Human'
  };

  const PATTERNS = [
    [/^لاعب\s*(\d+)$/, (_, n) => 'Player ' + n],
    [/^اللاعب\s*(\d+)$/, (_, n) => 'Player ' + n],
    [/^دور لاعب\s*(\d+)\s*(\([XO]\))?$/, (_, n, m) => `Player ${n}${m ? ' ' + m : ''}'s Turn`],
    [/^فاز لاعب\s*(\d+)!?\s*(\([XO]\))?$/, (_, n, m) => `Player ${n}${m ? ' ' + m : ''} Wins!`],
    [/^فاز\s+(.+)!$/, (_, n) => `${n} Wins!`],
    [/^الجولة\s*(\d+)$/, (_, n) => `Round ${n}`],
    [/^المستوى\s*(\d+)$/, (_, n) => `Level ${n}`],
    [/^المرحلة\s*(\d+)$/, (_, n) => `Level ${n}`],
    [/^وقت اللعب\s*(\d+)\s*ثانية$/, (_, n) => `Time: ${n}s`],
    [/^(\d+)\s*ثانية$/, (_, n) => `${n}s`],
    [/^(\d+)\s*جولات$/, (_, n) => `${n} rounds`],
    [/^(\d+)\s*لعبة$/, (_, n) => `${n} games`],
    [/^(\d+)\s*ألعاب$/, (_, n) => `${n} games`],
    [/^2\s*\/\s*3\s*\/\s*4\s*لاعبين$/, () => '2 / 3 / 4 Players'],
    [/^2\s*\/\s*4\s*لاعبين$/, () => '2 / 4 Players'],
    [/^4\s*لاعبين$/, () => '4 Players'],
    [/^لاعبان$/, () => '2 Players'],
    [/^لاعب واحد$/, () => '1 Player'],
    [/^النقاط:\s*(\d+)$/, (_, n) => `Score: ${n}`],
    [/^الأفضل:\s*(\d+)$/, (_, n) => `Best: ${n}`],
    [/^انتهت الحركات!\s*نتيجتك:\s*(.+)$/, (_, s) => `No more moves! Score: ${s}`],
    [/^🎉 مبروك! وصلت إلى 2048!$/, () => '🎉 Congrats! You reached 2048!'],
    [/^الأزواج:\s*(\d+)\s*\/\s*(\d+)$/, (_, a, b) => `Pairs: ${a} / ${b}`],
    [/^(\d+)\s*نقطة$/, (_, n) => `${n} pts`],
    [/^([+-]?\d+)\s*خطأ$/, (_, n) => `${n} mistake`]
  ];

  function translateString(raw){
    if(!raw || !/[\u0600-\u06FF]/.test(raw)) return raw;
    const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const lead = m[1], core = m[2], trail = m[3];
    if(DICT[core]) return lead + DICT[core] + trail;
    for(const [re, fn] of PATTERNS){
      if(re.test(core)) return lead + core.replace(re, fn) + trail;
    }
    let out = core;
    for(const [ar, en] of [
      ['دار ماني','Dar Mani'],
      ['لاعب 1','Player 1'],['لاعب 2','Player 2'],['لاعب 3','Player 3'],['لاعب 4','Player 4'],
      ['دون روبوت','No Bots'],['ضد الكمبيوتر','vs Computer'],['مع صديق','With a friend'],
      ['لعب فردي','Solo'],['لعب ثنائي','Duo'],['لعب جماعي','Multi'],
      ['تشغيل','On'],['إيقاف','Off'],
      ['إعادة اللعبة','Reset Game'],['لعبة جديدة','New Game'],['جولة جديدة','New Round'],
      ['مكتبة الألعاب','Game Library'],['الإعدادات','Settings'],['المتجر','Shop'],
      ['الرئيسية','Home'],['الكؤوس','Cups'],['الإنجازات','Achievements'],['المهام','Missions'],
      ['ثانية','s'],['نقاط','pts'],['الجولة','Round'],['المستوى','Level'],
      ['خروج','Exit'],['إغلاق','Close'],['تم','Done'],['تراجع','Undo']
    ]){
      if(out.includes(ar)) out = out.split(ar).join(en);
    }
    return lead + out + trail;
  }

  function syncDevBadge(){
    const en = isEn();
    const nextLbl = en ? 'Developer:' : 'المطور:';
    const nextNm = en ? 'Abdallah moussaoui' : 'عبد الله موساوي';
    document.querySelectorAll('.gate-dev-badge').forEach(el => {
      const lbl = el.querySelector('.dev-label');
      const nm = el.querySelector('.dev-name');
      if(lbl && lbl.textContent !== nextLbl) lbl.textContent = nextLbl;
      if(nm && nm.textContent !== nextNm) nm.textContent = nextNm;
    });
  }

  function processTextNode(node){
    if(!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if(!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') return;
    if(parent.closest('[data-no-i18n="1"]')) return;
    if(isEn()){
      if(!origText.has(node)) origText.set(node, node.nodeValue);
      const src = origText.get(node);
      const tr = translateString(src);
      if(node.nodeValue !== tr) node.nodeValue = tr;
    } else if(origText.has(node)){
      const orig = origText.get(node);
      if(node.nodeValue !== orig) node.nodeValue = orig;
    }
  }

  function processAttrs(el){
    if(!el || el.nodeType !== 1 || el.closest('[data-no-i18n="1"]')) return;
    const attrs = ['placeholder','title','aria-label'];
    if(isEn()){
      let map = origAttrs.get(el);
      if(!map){ map = {}; origAttrs.set(el, map); }
      for(const a of attrs){
        if(el.hasAttribute(a)){
          if(!(a in map)) map[a] = el.getAttribute(a);
          const tr = translateString(map[a]);
          if(el.getAttribute(a) !== tr) el.setAttribute(a, tr);
        }
      }
    } else if(origAttrs.has(el)){
      const map = origAttrs.get(el);
      for(const a of Object.keys(map)){
        if(el.getAttribute(a) !== map[a]) el.setAttribute(a, map[a]);
      }
    }
  }

  function applyTree(root){
    if(translating || !root) return;
    translating = true;
    try {
      const lang = getLang();
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
      document.title = lang === 'en' ? 'Dar Mani — Challenge Arena' : 'دار ماني — ساحة التحدّي';
      if(root.nodeType === 3){ processTextNode(root); syncDevBadge(); return; }
      if(root.nodeType === 1) processAttrs(root);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let n;
      while((n = walker.nextNode())){
        if(n.nodeType === 3) processTextNode(n);
        else processAttrs(n);
      }
      syncDevBadge();
    } finally {
      translating = false;
    }
  }

  function setLang(lang){
    const next = lang === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(LANG_KEY, next); } catch {}
    syncDevBadge();
    applyTree(document.body);
    try {
      if(typeof view !== 'undefined' && view === 'gate' && typeof renderGate === 'function') renderGate();
      else if(typeof view !== 'undefined' && view === 'home' && typeof renderHome === 'function') renderHome();
      if(typeof modalType !== 'undefined' && modalType === 'settings' && typeof showSettings === 'function') showSettings();
    } catch {}
    syncDevBadge();
    applyTree(document.body);
  }

  function startObserver(){
    if(observer || !document.body) return;
    observer = new MutationObserver(muts => {
      if(translating) return;
      if(!isEn()) return;
      translating = true;
      try {
        for(const m of muts){
          if(m.type === 'characterData') processTextNode(m.target);
          else if(m.type === 'childList'){
            m.addedNodes.forEach(node => {
              if(node.nodeType === 3) processTextNode(node);
              else if(node.nodeType === 1){
                processAttrs(node);
                const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
                let n;
                while((n = walker.nextNode())){
                  if(n.nodeType === 3) processTextNode(n);
                  else processAttrs(n);
                }
              }
            });
          }
        }
        syncDevBadge();
      } finally {
        translating = false;
      }
    });
    observer.observe(document.body, { childList:true, subtree:true, characterData:true });
  }

  window.getLang = getLang;
  window.setLang = setLang;
  window.isEn = isEn;
  window.syncDevBadge = syncDevBadge;
  window.tStr = s => isEn() ? translateString(s) : s;
  window.applyI18n = () => applyTree(document.body);

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', () => { startObserver(); applyTree(document.body); });
  } else {
    startObserver();
    applyTree(document.body);
  }
})();
