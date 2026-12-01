const uzSources = {
  murals: ["Encyclopaedia Iranica · Росписи Афрасиаба", "https://www.iranicaonline.org/articles/afrasiab-ii-wall-paintings-2/"],
  art: ["Encyclopaedia Iranica · Согдийское искусство", "https://www.iranicaonline.org/articles/sogdiana-vi-sogdian-art/"],
  scripts: ["Смитсоновский институт · Согдийский язык и письмо", "https://sogdians.si.edu/sidebars/sogdian-language/"],
  sogd: ["Encyclopaedia Iranica · История и археология Согдианы", "https://www.iranicaonline.org/articles/sogdiana-iii-history-and-archaeology/"],
  conquest: ["Encyclopaedia Iranica · Арабские завоевания в VII–VIII веках", "https://www.iranicaonline.org/articles/arab-ii/"],
  umayyads: ["Encyclopaedia Iranica · Хорасан при Омейядах", "https://www.iranicaonline.org/articles/khorasan-iv-the-arab-conquest-and-omayyad-period/"],
  abbasids: ["ЮНЕСКО · Центральная Азия при Омейядах и ранних Аббасидах", "https://unesdoc.unesco.org/in/rest/annotationSVC/DownloadWatermarkedAttachment/attach_import_ee5bd446-a11d-4a1a-b6ac-64b945c80037?_=111664engo.pdf#page=27"],
  muslim: ["Encyclopaedia Iranica · Абу Муслим", "https://www.iranicaonline.org/articles/abu-moslem-abd-al-rahman-b/"],
  muqanna: ["Encyclopaedia Iranica · Муканна", "https://www.iranicaonline.org/articles/moqanna/"],
  volume4: ["ЮНЕСКО · История цивилизаций Центральной Азии, т. IV, ч. 1", "https://unesdoc.unesco.org/ark:/48223/pf0000111664"],
  tahirids: ["Encyclopaedia Iranica · Хорасан при Тахиридах и Саманидах", "https://www.iranicaonline.org/articles/khorasan-vi-history-in-the-taherid-and-samanid-periods/"],
  ismail: ["Encyclopaedia Iranica · Исмаил Самани", "https://www.iranicaonline.org/articles/esmail-b-ahmad-b-asad-samani/"],
  coin: ["Метрополитен-музей · Саманидский дирхам из Бухары", "https://www.metmuseum.org/art/collection/search/457133"],
  bukhara: ["ЮНЕСКО · Исторический центр Бухары", "https://whc.unesco.org/en/list/602/"],
  fergana: ["Encyclopaedia Iranica · Фергана в исламский период", "https://www.iranicaonline.org/articles/fargana-ii-in-the-islamic-period/"],
  samarkand: ["Encyclopaedia Iranica · История и археология Самарканда", "https://www.iranicaonline.org/articles/samarqand-i/"],
  juvayni: ["Encyclopaedia Iranica · Ата-Малик Джувейни", "https://www.iranicaonline.org/articles/jovayni-ala-al-din/"],
  manuscript: ["Эдинбургский университет · Рукопись «Сборника летописей»", "https://archives.collections.ed.ac.uk/repositories/2/archival_objects/145535"],
  jaghmini: ["Encyclopaedia Iranica · Махмуд Чагмини", "https://www.iranicaonline.org/articles/jagmini-mahmud/"],
  ibnBattuta: ["Калифорнийский университет в Беркли · Путешествие Ибн Баттуты", "https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/lands-golden-horde-chagatai-1332-1333"],
  mongolBukhara: ["Encyclopaedia Iranica · Бухара после монгольского нашествия", "https://www.iranicaonline.org/articles/bukhara-iii/"],
  tusi: ["Encyclopaedia Iranica · Насир ад-Дин Туси и астрономия", "https://www.iranicaonline.org/articles/tusi-nasir-al-din-mathematician-astronomer/"],
  chagatai: ["Encyclopaedia Iranica · Династия Чагатаидов", "https://www.iranicaonline.org/articles/chaghatay-dynasty/"],
  temur: ["Encyclopaedia Iranica · Центральная Азия при монголах и Темуридах", "https://www.iranicaonline.org/articles/central-asia-v/"],
  court: ["Encyclopaedia Iranica · Двор при Темуридах", "https://www.iranicaonline.org/articles/courts-and-courtiers-v/"],
  manz: ["Беатрис Форбс Манц · Темур и Темуриды, Cambridge University Press", "https://www.cambridge.org/core/books/abs/nomads-in-the-middle-east/after-the-mongols-timurids-turkmen-and-ottomans/99200F087589A885D5323FCED1ACBF6A"],
  empire: ["Беатрис Форбс Манц · The Rise and Rule of Tamerlane", "https://books.google.com/books?id=1Nzh_9DZ5DYC"],
  border: ["Беатрис Форбс Манц · Статья «Tīmūr», Encyclopaedia of Islam", "https://isamveri.org/pdfdkm/19/DKM190956.pdf"],
  heritage: ["ЮНЕСКО · Самарканд на перекрёстке культур", "https://whc.unesco.org/en/list/603/"]
};

const uzImages = {
  timuridFrontispiece: {
    file: "source-timurid-frontispiece.jpg",
    label: "Фронтиспис «Языка птиц». Текст 1487 года, орнамент около 1600 года. Метрополитен-музей, 63.210.1.",
    source: ["Метрополитен-музей · Open Access", "https://www.metmuseum.org/art/collection/search/455250"]
  },
  timuridFolio: {
    file: "source-timurid-folio.jpg",
    label: "Лист 44r «Языка птиц», 1487 год. Метрополитен-музей, 63.210.44.",
    source: ["Метрополитен-музей · Open Access", "https://www.metmuseum.org/art/collection/search/451731"]
  },
  rosetta: {
    file: "source-rosetta.jpg",
    label: "Розеттский камень, Британский музей. Архивная фотография, автор неизвестен.",
    source: ["Wikimedia Commons · общественное достояние", "https://commons.wikimedia.org/wiki/File:Rosetta_Stone_BW.jpeg"]
  },
  narmer: {
    file: "source-narmer.jpg",
    label: "Палетка Нармера, обе стороны. Египетский музей, Каир.",
    source: ["Wikimedia Commons · общественное достояние", "https://commons.wikimedia.org/wiki/File:Narmer_Palette.jpg"]
  },
  ani: {
    file: "source-ani.jpg",
    label: "Фрагмент папируса Ани. Сцена взвешивания сердца.",
    source: ["Wikimedia Commons · общественное достояние", "https://commons.wikimedia.org/wiki/File:Weighing_of_the_heart3.jpg"]
  },
  hammurabi: {
    file: "source-hammurabi.jpg",
    label: "Верхняя часть стелы Хаммурапи, Лувр. Архивная фотография, автор неизвестен.",
    source: ["Wikimedia Commons · общественное достояние", "https://commons.wikimedia.org/wiki/File:Code_of_Hammurabi_104.jpg"]
  },
  tablet: {
    file: "source-tablet.jpg",
    label: "Шумерская табличка с учётом солода и ячменной крупы. Метрополитен-музей, 1988.433.3.",
    source: ["Метрополитен-музей · Open Access", "https://www.metmuseum.org/art/collection/search/327385"]
  },
  oracle: {
    file: "source-oracle.jpg",
    label: "Гадательная кость эпохи Шан. Метрополитен-музей, 67.43.16.",
    source: ["Метрополитен-музей · Open Access", "https://www.metmuseum.org/art/collection/search/60696"]
  },
  afrasiab: {
    file: "uz-afrasiab.webp",
    label: "Западная стена Зала послов, Афрасиаб, середина VII века. Фото Торстена Греве.",
    source: ["Wikimedia Commons · Public Domain Mark", "https://commons.wikimedia.org/wiki/File:Afrasiab._West_wall_of_the_Hall_of_the_Ambassadors._Mid_7th_century_CE.jpg"]
  },
  samanid: {
    file: "uz-samanid.webp",
    label: "Мавзолей Саманидов, Бухара. Современное фото Бернара Ганьона (Bgag).",
    source: ["Wikimedia Commons · CC0 1.0", "https://commons.wikimedia.org/wiki/File:Samanid_Mausoleum,_Bukhara.jpg"]
  },
  samanidDirhamFront: {
    file: "source-samanid-dirham-a.jpg",
    label: "Дирхам Нуха ибн Мансура, Бухара, конец X века. Метрополитен-музей, 39.40.127.61.",
    source: ["Метрополитен-музей · Open Access", "https://www.metmuseum.org/art/collection/search/457133"]
  },
  samanidDirhamBack: {
    file: "source-samanid-dirham-b.jpg",
    label: "Другая сторона того же бухарского дирхама. Метрополитен-музей, 39.40.127.61.",
    source: ["Метрополитен-музей · Open Access", "https://www.metmuseum.org/art/collection/search/457133"]
  },
  gurEmir: {
    file: "uz-gur-emir.webp",
    label: "Гур-Эмир, Самарканд. Современное фото Adam Jones.",
    source: ["Wikimedia Commons · CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Night_View_of_Gur-e-Amir_Mausoleum_-_Samarkand_-_Uzbekistan_(7488500022).jpg"]
  }
};

const uzLessonData = {
  7: [
    {
      id: "uz-samanids", year: "IX–X вв.", place: "Бухара · Мавераннахр · Хорасан",
      title: "Саманиды",
      description: "Исмаил Самани, столица в Бухаре и свидетельства эпохи.",
      quiz: [
        ["Какой город стал столицей при Исмаиле Самани?", ["Мерв", "Самарканд", "Бухара"], 2, "Исмаил сделал Бухару столицей после объединения Мавераннахра под своей властью."],
        ["Какой поэт связан с двором Саманидов?", ["Рудаки", "Алишер Навои", "Низам ад-Дин Шами"], 0, "Рудаки — один из ранних классиков новоперсидской поэзии."],
        ["Кто занял Бухару в 999 году?", ["Тахириды", "Караханиды", "Аббасиды"], 1, "Захват Бухары Караханидами положил конец прежнему государству Саманидов."]
      ]
    }
  ]
};

const uzPaintings = { "uz-samanids": ["samanid-bukhara", "samanid-silver"] };

uzLessonData[7] = extendUz7Catalog(uzLessonData[7], uzPaintings);
uzLessonData[8] = buildUz8Catalog(uzPaintings);
const uz7FinalLessons = uzLessonData[7].filter(lesson => lesson.quarter && !lesson.review);
uzFinal[7] = uz7ExamTasks(uz7FinalGroup, uz7FinalExamples.map(id => uz7FinalLessons.find(lesson => lesson.id === "uz-" + id)));

// Каждой теме — обложка и вторая картина. Картины сцен выбраны в uz-course.js и uz-story.js.
// key — ключ списка уроков («7», «8» для Узбекистана; «w6», «w7» для всемирной истории), grade — номер класса.
const uzPaintingsAll = { ...uzPaintings, ...worldPaintings };
const uzCourses = Object.fromEntries([
  ...Object.entries(uzLessonData).map(([key, lessons]) => [key, "uz", lessons]),
  ...Object.entries(worldLessonData).map(([key, lessons]) => [key, "world", lessons])
].map(([key, subject, lessons]) => [
  key,
  lessons.map(lesson => ({ ...lesson, key, subject, grade: key.replace("w", ""), cover: uzPaintingsAll[lesson.id][0] }))
]));

// «Проверь себя»: по четвертям в 8 классе, по курсу в остальных классах.
const uzReviews = Object.fromEntries(Object.entries(uzCourses).map(([key, lessons]) => {
  const { subject, grade } = lessons[0];
  if (key === "8") {
    return [key, uz8QuarterPlan.map(({ quarter }) => {
      const scope = lessons.filter(lesson => lesson.quarter === quarter && !lesson.review && uz8Topics[lesson.id.slice(3)]);
      const tasks = uz8ExamTasks(uz8QuarterReviews[quarter]);
      return {
        id: `uz-review-8-${quarter}`, title: "Проверь себя", hours: `${quarter} четверть`,
        key, subject, grade, quarter, year: `${quarter} четверть`, review: true, final: true,
        examScope: `по всем темам ${quarter}-й четверти`, lessons: scope,
        cover: scope.at(-1).cover, tasks, quiz: tasks.filter(task => task.type !== "open")
      };
    })];
  }
  const tasks = uzFinal[key];
  const scope = subject === "uz" ? lessons.filter(lesson => !lesson.review) : lessons;
  return [key, [{
    id: `uz-final-${key}`, title: "Проверь себя", hours: subject === "uz" ? "итог 2–4 четвертей" : "итог курса", key, subject, grade, year: `${grade} класс`, review: true, final: true,
    examScope: subject === "uz" ? "по темам 2–4 четвертей" : `по всему курсу ${grade} класса`,
    scenes: [], lessons: scope, cover: scope.at(-1).cover, tasks, quiz: tasks.filter(task => task.type !== "open")
  }]];
}));

function quarterReviewAfter(chapter) {
  return uzReviews[chapter.key].find(review => review.quarter && review.lessons.at(-1) === chapter);
}

const uzLessonSequence = Object.fromEntries(Object.entries(uzCourses).map(([key, lessons]) => [
  key, lessons.flatMap(lesson => {
    const review = quarterReviewAfter(lesson);
    return review ? [lesson, review] : [lesson];
  })
]));
const uzChapters = Object.keys(uzCourses).flatMap(key => [
  ...uzLessonSequence[key], ...uzReviews[key].filter(review => !review.quarter)
]);
