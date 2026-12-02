// Дополнение к «Династиям»: достроенные деревья и новые роды. Расположение людей считает автоматика (dynAutoLayout):
// поколение — по связям родитель → ребёнок и браку, а порядок в ряду — по родителям.
// Ряд узла: [id, имя, годы, кем был, поколение, позиция, личность из ленты]; ряд связи: [тип, от, к, подпись].
// Все связи и годы сверены по Британнике, Википедии и справочникам; спорные годы подписаны «ок.».

const N = (id, name, years, role, person) => [id, name, years, role, null, null, person];
const dynFind = id => dynasties.find(d => d.id === id);
// Дополнить существующий род: узлы, связи и список женщин; раскладка пересчитывается автоматически.
function dynExtend(id, { nodes = [], edges = [], fem = [], drop = [] }) {
  const d = dynFind(id);
  d.edges = d.edges.filter(e => !drop.some(([t, a, b]) => e[0] === t && e[1] === a && e[2] === b));
  d.nodes.push(...nodes);
  d.edges.push(...edges);
  fem.forEach(f => dynastyWomen.add(`${id}:${f}`));
  d.auto = true;
}
function dynReplace(id, props, fem = []) {
  Object.assign(dynFind(id), props, { auto: true });
  fem.forEach(f => dynastyWomen.add(`${id}:${f}`));
}
function dynAdd(dyn, fem = []) {
  dynasties.push({ ...dyn, auto: true });
  fem.forEach(f => dynastyWomen.add(`${dyn.id}:${f}`));
}

// ——— Новые рода ———
dynAdd({ id: "pharaohs", name: "Фараоны Нового царства", years: "XVI–XII вв. до н. э.", lesson: null,
  text: "Эпоха расцвета Египта: Хатшепсут и Тутмос III, «еретик» Эхнатон и Нефертити, юный Тутанхамон, долгое правление Рамсеса II.",
  nodes: [
    N("thutmose1", "Тутмос I", "правил ок. 1506–1493 до н. э.", "фараон, расширил державу до Евфрата"),
    N("ahmose", "Яхмес", "XVI в. до н. э.", "великая царская жена, мать Хатшепсут"),
    N("thutmose2", "Тутмос II", "правил ок. 1493–1479 до н. э.", "фараон, муж Хатшепсут"),
    N("hatshepsut", "Хатшепсут", "ок. 1507–1458 до н. э.", "женщина-фараон", "hatshepsut"),
    N("neferure", "Нефрура", "XV в. до н. э.", "дочь Хатшепсут и Тутмоса II"),
    N("thutmose3", "Тутмос III", "правил ок. 1479–1425 до н. э.", "великий завоеватель"),
    N("amenhotep2", "Аменхотеп II", "XV в. до н. э.", "сын Тутмоса III"),
    N("thutmose4", "Тутмос IV", "XV–XIV вв. до н. э.", "сын Аменхотепа II"),
    N("amenhotep3", "Аменхотеп III", "правил ок. 1391–1353 до н. э.", "фараон эпохи расцвета"),
    N("tiye", "Тия", "ок. 1398–1338 до н. э.", "великая царская жена Аменхотепа III"),
    N("akhenaten", "Эхнатон (Аменхотеп IV)", "правил ок. 1353–1336 до н. э.", "ввёл культ единого бога Атона"),
    N("nefertiti", "Нефертити", "ок. 1370–1330 до н. э.", "великая царская жена Эхнатона", "nefertiti"),
    N("tutankhamun", "Тутанхамон", "правил ок. 1332–1323 до н. э.", "юный фараон; гробница найдена в 1922 году"),
    N("ankhesenamun", "Анхесенамон", "XIV в. до н. э.", "дочь Эхнатона и Нефертити, жена Тутанхамона"),
    N("ay", "Эйе", "XIV в. до н. э.", "вельможа, преемник Тутанхамона"),
    N("horemheb", "Хоремхеб", "XIV в. до н. э.", "полководец, затем фараон"),
    N("ramesses1", "Рамсес I", "XIV в. до н. э.", "основатель XIX династии"),
    N("seti1", "Сети I", "правил ок. 1290–1279 до н. э.", "сын Рамсеса I"),
    N("ramesses2", "Рамсес II Великий", "правил ок. 1279–1213 до н. э.", "фараон, правивший 66 лет", "ramesses-ii"),
    N("nefertari", "Нефертари", "XIII в. до н. э.", "любимая жена Рамсеса II")
  ],
  edges: [
    ["child", "thutmose1", "hatshepsut"], ["child", "ahmose", "hatshepsut"], ["marriage", "thutmose1", "ahmose"], ["child", "thutmose1", "thutmose2"],
    ["marriage", "thutmose2", "hatshepsut", "брак единокровных брата и сестры"], ["child", "thutmose2", "neferure"], ["child", "hatshepsut", "neferure"],
    ["child", "thutmose2", "thutmose3"], ["link", "hatshepsut", "thutmose3", "соправитель Хатшепсут; её изображения позднее стёрли — причины историки обсуждают"],
    ["child", "thutmose3", "amenhotep2"], ["child", "amenhotep2", "thutmose4"], ["child", "thutmose4", "amenhotep3"], ["marriage", "amenhotep3", "tiye"],
    ["child", "amenhotep3", "akhenaten"], ["child", "tiye", "akhenaten"], ["marriage", "akhenaten", "nefertiti"],
    ["child", "akhenaten", "tutankhamun"], ["child", "akhenaten", "ankhesenamun"], ["child", "nefertiti", "ankhesenamun"],
    ["marriage", "tutankhamun", "ankhesenamun", "брак сводных брата и сестры"],
    ["link", "tutankhamun", "ay", "после смерти юного фараона власть перешла к Эйе"], ["link", "ay", "horemheb", "затем престол занял полководец Хоремхеб"],
    ["link", "horemheb", "ramesses1", "Хоремхеб назвал преемником Рамсеса I — так началась XIX династия"],
    ["child", "ramesses1", "seti1"], ["child", "seti1", "ramesses2"], ["marriage", "ramesses2", "nefertari"]
  ] }, ["ahmose", "hatshepsut", "neferure", "tiye", "nefertiti", "ankhesenamun", "nefertari"]);

dynAdd({ id: "tang", name: "Тан", years: "618–907", lesson: null,
  text: "Золотой век Китая со столицей Чанъань. При Тан пришёл с запада буддизм, процветал Шёлковый путь, а в 751 году китайцы сражались с арабами у реки Талас.",
  nodes: [
    N("liyuan", "Ли Юань (Гаоцзу)", "566–635", "основатель династии Тан"),
    N("lijiancheng", "Ли Цзяньчэн", "589–626", "старший сын, наследник престола"),
    N("lishimin", "Ли Шиминь (Тайцзун)", "598–649", "второй император"),
    N("gaozong", "Гаоцзун", "628–683", "третий император"),
    N("wu", "У Цзэтянь", "624–705", "единственная в истории Китая императрица, правившая от своего имени"),
    N("ruizong", "Жуйцзун", "662–716", "сын Гаоцзуна и У Цзэтянь"),
    N("xuanzong", "Сюаньцзун", "685–762", "император эпохи расцвета Тан"),
    N("yang", "Ян Гуйфэй", "719–756", "любимая наложница Сюаньцзуна"),
    N("anlushan", "Ань Лушань", "703–757", "полководец, поднявший мятеж в 755 году"),
    N("suzong", "Сучжун", "711–762", "сын Сюаньцзуна")
  ],
  edges: [
    ["child", "liyuan", "lijiancheng"], ["child", "liyuan", "lishimin"], ["conflict", "lishimin", "lijiancheng", "626 год: у ворот Сюаньу Ли Шиминь убил брата и захватил власть"],
    ["child", "lishimin", "gaozong"], ["marriage", "gaozong", "wu", "У Цзэтянь была наложницей Тайцзуна, а затем стала императрицей"],
    ["child", "gaozong", "ruizong"], ["child", "wu", "ruizong"], ["child", "ruizong", "xuanzong"], ["marriage", "xuanzong", "yang"],
    ["conflict", "xuanzong", "anlushan", "755 год: мятеж Ань Лушаня, император бежал из столицы"], ["child", "xuanzong", "suzong"]
  ] }, ["wu", "yang"]);

dynAdd({ id: "khwarazm", name: "Хорезмшахи (Ануштегиниды)", years: "1077–1231", lesson: "uz-mongol-culture",
  text: "Тюркская династия Хорезма. Она создала самую сильную державу Средней Азии накануне монгольского нашествия.",
  nodes: [
    N("anushtegin", "Ануштегин Гарчаи", "правил 1077–1097", "бывший мамлюк сельджуков, основатель династии"),
    N("qutb", "Кутб ад-Дин Мухаммад I", "правил 1097–1127", "хорезмшах"),
    N("atsiz", "Атсыз", "правил 1127–1156", "хорезмшах"),
    N("ilarslan", "Иль-Арслан", "правил 1156–1172", "хорезмшах"),
    N("sultanshah", "Султан-шах", "?–1193", "соперник брата в борьбе за власть"),
    N("tekish", "Текиш", "правил 1172–1200", "хорезмшах, победил последнего сельджукского султана"),
    N("terken", "Теркен-хатун", "?–1233", "кыпчакская царевна, жена Текиша, мать Мухаммада II"),
    N("muhammad2", "Ала ад-Дин Мухаммад II", "правил 1200–1220", "хорезмшах накануне монгольского нашествия"),
    N("inalchuq", "Иналчук", "XIII в.", "наместник Отрара; казнь монгольских купцов привела к войне"),
    N("jalal", "Джалал ад-Дин Мингбурну", "1199–1231", "последний хорезмшах, сын Мухаммада II"),
    N("genghis", "Чингисхан", "ок. 1162–1227", "завоеватель державы хорезмшахов", "genghis-khan")
  ],
  edges: [
    ["child", "anushtegin", "qutb"], ["child", "qutb", "atsiz"], ["child", "atsiz", "ilarslan"], ["child", "ilarslan", "tekish"], ["child", "ilarslan", "sultanshah"],
    ["conflict", "tekish", "sultanshah", "борьба братьев; в 1193 году Текиш победил Султан-шаха"], ["marriage", "tekish", "terken"],
    ["child", "tekish", "muhammad2"], ["child", "terken", "muhammad2"], ["child", "muhammad2", "jalal"],
    ["link", "muhammad2", "inalchuq", "наместник Отрара: в 1218 году его люди казнили монгольских купцов"],
    ["conflict", "muhammad2", "genghis", "1219–1221: вторжение монголов, гибель державы хорезмшахов"],
    ["conflict", "jalal", "genghis", "1221 год: Джалал ад-Дин сражался с монголами и отступил за Инд"],
    ["conflict", "terken", "jalal", "Теркен-хатун не хотела видеть Джалал ад-Дина наследником"]
  ] }, ["terken"]);

dynAdd({ id: "safavids", name: "Сефевиды", years: "1501–1736", lesson: null,
  text: "Иранская династия, сделавшая шиизм государственной религией. Исмаил I разбил Шейбани-хана, а Аббас I вернул Хорасан у узбеков и перенёс столицу в Исфахан.",
  nodes: [
    N("haydar", "Шейх Хайдар", "1459–1488", "глава ордена Сефевийа"),
    N("ismail1", "Исмаил I", "1487–1524", "основатель державы Сефевидов"),
    N("tahmasp", "Тахмасп I", "1514–1576", "шах, приютивший Хумаюна"),
    N("humayun", "Хумаюн", "1508–1556", "падишах Моголов, беглец в Иране"),
    N("khodabanda", "Мухаммад Худабанде", "1532–1595", "шах, сын Тахмаспа"),
    N("abbas1", "Аббас I Великий", "1571–1629", "шах эпохи расцвета"),
    N("safimirza", "Сефи-мирза", "ок. 1587–1614", "наследник, казнённый по приказу отца"),
    N("safi1", "Сефи I", "1611–1642", "шах, внук Аббаса I"),
    N("shaybani", "Мухаммад Шейбани-хан", "ок. 1451–1510", "правитель Мавераннахра"),
    N("abdullah2", "Абдулла-хан II", "1533–1598", "узбекский хан Бухары")
  ],
  edges: [
    ["child", "haydar", "ismail1"], ["child", "ismail1", "tahmasp"], ["child", "tahmasp", "khodabanda"], ["child", "khodabanda", "abbas1"],
    ["child", "abbas1", "safimirza"], ["child", "safimirza", "safi1"], ["conflict", "abbas1", "safimirza", "1614 год: Аббас приказал казнить сына, опасаясь заговора"],
    ["conflict", "ismail1", "shaybani", "1510 год: Исмаил разбил Шейбани-хана под Мервом"],
    ["link", "tahmasp", "humayun", "в 1543–1545 годах Тахмасп приютил изгнанного Хумаюна и помог вернуть Кабул"],
    ["conflict", "abbas1", "abdullah2", "1598 год: после смерти Абдулла-хана Аббас вернул Герат и Хорасан"]
  ] });

dynAdd({ id: "moscow", name: "Московские Рюриковичи", years: "XIII–XVI вв.", lesson: null,
  text: "От князя Даниила Московского до последнего царя из рода Рюрика. Они собрали русские земли вокруг Москвы и покончили с ордынской зависимостью.",
  nodes: [
    N("nevsky", "Александр Невский", "1221–1263", "князь, победитель шведов и немцев"),
    N("daniil", "Даниил Московский", "1261–1303", "младший сын Невского, основатель московской линии"),
    N("ivan1", "Иван I Калита", "ок. 1288–1340", "князь, собиратель земель"),
    N("ivan2", "Иван II Красный", "1326–1359", "князь"),
    N("dmitry", "Дмитрий Донской", "1350–1389", "победитель в Куликовской битве 1380 года", "dmitry-donskoy"),
    N("vasily1", "Василий I", "1371–1425", "великий князь"),
    N("vasily2", "Василий II Тёмный", "1415–1462", "великий князь"),
    N("ivan3", "Иван III", "1440–1505", "«стояние на Угре» 1480 года положило конец ордынскому игу"),
    N("sophia", "Софья Палеолог", "ок. 1455–1503", "племянница последнего византийского императора, жена Ивана III"),
    N("vasily3", "Василий III", "1479–1533", "великий князь, присоединил Псков и Рязань"),
    N("elena", "Елена Глинская", "ок. 1508–1538", "жена Василия III, мать Ивана IV"),
    N("ivan4", "Иван IV Грозный", "1530–1584", "первый царь всея Руси (с 1547)"),
    N("anastasia", "Анастасия Романовна", "1530–1560", "первая жена Ивана IV из рода Романовых"),
    N("ivanivanovich", "Иван Иванович", "1554–1581", "царевич, старший сын Ивана IV"),
    N("feodor1", "Фёдор I Иоаннович", "1557–1598", "последний царь из рода Рюриковичей"),
    N("dmitryuglich", "Царевич Дмитрий", "1582–1591", "младший сын Ивана IV, погиб в Угличе"),
    N("godunov", "Борис Годунов", "ок. 1551–1605", "шурин Фёдора I, после него избран царём")
  ],
  edges: [
    ["child", "nevsky", "daniil"], ["child", "daniil", "ivan1"], ["child", "ivan1", "ivan2"], ["child", "ivan2", "dmitry"], ["child", "dmitry", "vasily1"], ["child", "vasily1", "vasily2"],
    ["child", "vasily2", "ivan3"], ["marriage", "ivan3", "sophia"], ["child", "ivan3", "vasily3"], ["child", "sophia", "vasily3"], ["marriage", "vasily3", "elena"],
    ["child", "vasily3", "ivan4"], ["child", "elena", "ivan4"], ["marriage", "ivan4", "anastasia"], ["child", "ivan4", "feodor1"], ["child", "anastasia", "feodor1"],
    ["child", "ivan4", "ivanivanovich"], ["child", "anastasia", "ivanivanovich"], ["child", "ivan4", "dmitryuglich"],
    ["conflict", "ivan4", "ivanivanovich", "1581 год: в ссоре Иван IV смертельно ранил сына"],
    ["link", "feodor1", "godunov", "брат жены Фёдора фактически управлял страной; в 1598 году его выбрали царём"]
  ] }, ["sophia", "elena", "anastasia"]);

dynAdd({ id: "habsburgs", name: "Католические короли и Габсбурги", years: "1469–1700", lesson: null,
  text: "Брак Изабеллы и Фердинанда объединил Испанию. Их внук Карл V получил огромную империю, в которой «никогда не заходило солнце».",
  nodes: [
    N("isabella", "Изабелла Кастильская", "1451–1504", "королева Кастилии, покровительница Колумба"),
    N("ferdinand", "Фердинанд II Арагонский", "1452–1516", "король Арагона"),
    N("columbus", "Христофор Колумб", "1451–1506", "мореплаватель", "columbus"),
    N("joanna", "Хуана Безумная", "1479–1555", "королева Кастилии"),
    N("maximilian", "Максимилиан I Габсбург", "1459–1519", "император Священной Римской империи"),
    N("philip1", "Филипп Красивый", "1478–1506", "эрцгерцог Австрии, муж Хуаны"),
    N("catherine_a", "Екатерина Арагонская", "1485–1536", "дочь Изабеллы и Фердинанда, первая жена Генриха VIII"),
    N("henry8", "Генрих VIII", "1491–1547", "король Англии"),
    N("charles5", "Карл V", "1500–1558", "император и король Испании"),
    N("ferdinand1", "Фердинанд I", "1503–1564", "император, брат Карла V"),
    N("isabella_p", "Изабелла Португальская", "1503–1539", "жена Карла V"),
    N("philip2", "Филипп II", "1527–1598", "король Испании"),
    N("mary1", "Мария I Тюдор", "1516–1558", "королева Англии, жена Филиппа II"),
    N("elizabeth", "Елизавета I", "1533–1603", "королева Англии", "elizabeth-i"),
    N("magellan", "Фернан Магеллан", "1480–1521", "мореплаватель", "magellan")
  ],
  edges: [
    ["marriage", "isabella", "ferdinand", "брак 1469 года объединил Кастилию и Арагон"], ["link", "isabella", "columbus", "в 1492 году королева поддержала экспедицию Колумба"],
    ["child", "isabella", "joanna"], ["child", "ferdinand", "joanna"], ["child", "isabella", "catherine_a"], ["child", "ferdinand", "catherine_a"],
    ["child", "maximilian", "philip1"], ["marriage", "joanna", "philip1"], ["child", "joanna", "charles5"], ["child", "philip1", "charles5"],
    ["child", "joanna", "ferdinand1"], ["child", "philip1", "ferdinand1"], ["marriage", "catherine_a", "henry8", "брак расторгнут в 1533 году"],
    ["child", "catherine_a", "mary1"], ["child", "henry8", "mary1"], ["marriage", "charles5", "isabella_p"], ["child", "charles5", "philip2"], ["child", "isabella_p", "philip2"],
    ["marriage", "philip2", "mary1", "1554 год: брак с английской королевой"], ["link", "charles5", "magellan", "в 1519 году Карл V оплатил кругосветную экспедицию Магеллана"],
    ["conflict", "philip2", "elizabeth", "1588 год: «Непобедимая армада» Филиппа II потерпела поражение"]
  ] }, ["isabella", "joanna", "catherine_a", "isabella_p", "mary1", "elizabeth"]);

dynAdd({ id: "bonapartes", name: "Бонапарты", years: "1804–1870", lesson: null,
  text: "Корсиканская семья, из которой вышел император французов. После Наполеона I императором стал его племянник Наполеон III.",
  nodes: [
    N("carlo", "Карло Буонапарте", "1746–1785", "отец Наполеона"),
    N("letizia", "Летиция Буонапарте", "1750–1836", "мать Наполеона"),
    N("napoleon", "Наполеон I", "1769–1821", "император французов", "napoleon"),
    N("joseph", "Жозеф Бонапарт", "1768–1844", "старший брат, король Испании"),
    N("louis", "Луи Бонапарт", "1778–1846", "брат, король Голландии"),
    N("josephine", "Жозефина Богарне", "1763–1814", "первая жена Наполеона"),
    N("marielouise", "Мария-Луиза Австрийская", "1791–1847", "вторая жена Наполеона, дочь императора Франца I"),
    N("napoleon2", "Наполеон II", "1811–1832", "сын Наполеона, «король Римский»"),
    N("hortense", "Гортензия Богарне", "1783–1837", "дочь Жозефины, жена Луи"),
    N("napoleon3", "Наполеон III", "1808–1873", "племянник Наполеона I, император французов"),
    N("kutuzov", "Михаил Кутузов", "1745–1813", "русский полководец", "kutuzov")
  ],
  edges: [
    ["marriage", "carlo", "letizia"], ["child", "carlo", "napoleon"], ["child", "letizia", "napoleon"], ["child", "carlo", "joseph"], ["child", "letizia", "joseph"],
    ["child", "carlo", "louis"], ["child", "letizia", "louis"], ["marriage", "napoleon", "josephine", "брак расторгнут в 1809 году"], ["marriage", "napoleon", "marielouise", "брак 1810 года"],
    ["child", "napoleon", "napoleon2"], ["child", "marielouise", "napoleon2"], ["link", "josephine", "hortense", "Гортензия — дочь Жозефины от первого брака"],
    ["marriage", "louis", "hortense"], ["child", "louis", "napoleon3"], ["child", "hortense", "napoleon3"],
    ["conflict", "napoleon", "kutuzov", "1812 год: Бородино и отступление «Великой армии» из России"]
  ] }, ["letizia", "josephine", "marielouise", "hortense"]);

// ——— Достроенные деревья ———
dynReplace("romanovs", {
  text: "Русская династия 1613–1917. Пётр I превратил Россию в империю, Екатерина II продолжила его дело, а Николай II стал последним императором.",
  nodes: [
    N("mikhail", "Михаил Фёдорович", "1596–1645", "первый царь из рода Романовых"),
    N("alexei", "Алексей Михайлович", "1629–1676", "царь «Тишайший»"),
    N("mariam", "Мария Милославская", "1625–1669", "первая жена Алексея Михайловича"),
    N("natalia", "Наталья Нарышкина", "1651–1694", "вторая жена, мать Петра I"),
    N("fyodor3", "Фёдор III", "1661–1682", "царь, сын Алексея Михайловича"),
    N("sophia", "Софья Алексеевна", "1657–1704", "царевна, правительница в 1682–1689 годах"),
    N("ivan5", "Иван V", "1666–1696", "соправитель Петра I"),
    N("peter", "Пётр I", "1672–1725", "первый император России", "peter-i"),
    N("eudoxia", "Евдокия Лопухина", "1669–1731", "первая жена Петра I"),
    N("catherine1", "Екатерина I", "1684–1727", "вторая жена Петра I, императрица"),
    N("alexeip", "Алексей Петрович", "1690–1718", "царевич, сын Петра I"),
    N("annap", "Анна Петровна", "1708–1728", "дочь Петра I и Екатерины I"),
    N("elizabeth", "Елизавета Петровна", "1709–1762", "императрица"),
    N("karl", "Карл Фридрих Гольштейн-Готторпский", "1700–1739", "муж Анны Петровны"),
    N("peter2", "Пётр II", "1715–1730", "внук Петра I, император"),
    N("peter3", "Пётр III", "1728–1762", "внук Петра I, император"),
    N("catherine2", "Екатерина II", "1729–1796", "императрица, жена Петра III", "catherine-ii"),
    N("paul", "Павел I", "1754–1801", "император"),
    N("ekaterinai", "Екатерина Ивановна", "1691–1733", "дочь царя Ивана V"),
    N("annai", "Анна Иоанновна", "1693–1740", "императрица, дочь Ивана V"),
    N("annal", "Анна Леопольдовна", "1718–1746", "правительница, внучка Ивана V"),
    N("ivan6", "Иоанн VI Антонович", "1740–1764", "император-младенец"),
    N("alexander1", "Александр I", "1777–1825", "император, победитель Наполеона"),
    N("nicholas1", "Николай I", "1796–1855", "император"),
    N("alexander2", "Александр II", "1818–1881", "император-освободитель, отменил крепостное право"),
    N("alexander3", "Александр III", "1845–1894", "император"),
    N("nicholas2", "Николай II", "1868–1918", "последний российский император"),
    N("alexandra", "Александра Фёдоровна", "1872–1918", "жена Николая II"),
    N("alexein", "Алексей Николаевич", "1904–1918", "цесаревич, наследник престола"),
    N("grandduchesses", "Ольга, Татьяна, Мария, Анастасия", "1895–1918", "четыре дочери Николая II")
  ],
  edges: [
    ["child", "mikhail", "alexei"], ["marriage", "alexei", "mariam"], ["marriage", "alexei", "natalia"],
    ["child", "alexei", "fyodor3"], ["child", "mariam", "fyodor3"], ["child", "alexei", "sophia"], ["child", "mariam", "sophia"], ["child", "alexei", "ivan5"], ["child", "mariam", "ivan5"],
    ["child", "alexei", "peter"], ["child", "natalia", "peter"], ["marriage", "peter", "eudoxia"], ["marriage", "peter", "catherine1"],
    ["child", "peter", "alexeip"], ["child", "eudoxia", "alexeip"], ["child", "peter", "annap"], ["child", "catherine1", "annap"], ["child", "peter", "elizabeth"], ["child", "catherine1", "elizabeth"],
    ["child", "alexeip", "peter2"], ["marriage", "annap", "karl"], ["child", "annap", "peter3"], ["child", "karl", "peter3"], ["marriage", "peter3", "catherine2"],
    ["child", "peter3", "paul"], ["child", "catherine2", "paul"],
    ["child", "ivan5", "ekaterinai"], ["child", "ivan5", "annai"], ["child", "ekaterinai", "annal"], ["child", "annal", "ivan6"],
    ["child", "paul", "alexander1"], ["child", "paul", "nicholas1"], ["child", "nicholas1", "alexander2"], ["child", "alexander2", "alexander3"], ["child", "alexander3", "nicholas2"],
    ["marriage", "nicholas2", "alexandra"], ["child", "nicholas2", "alexein"], ["child", "alexandra", "alexein"], ["child", "nicholas2", "grandduchesses"], ["child", "alexandra", "grandduchesses"],
    ["conflict", "peter", "sophia", "1689 год: Пётр отстранил сводную сестру Софью от власти"], ["conflict", "peter", "alexeip", "1718 год: царевич Алексей умер в заключении"],
    ["conflict", "elizabeth", "ivan6", "1741 год: Елизавета свергла Ивана VI и заточила его"], ["conflict", "catherine2", "peter3", "1762 год: переворот, Екатерина стала императрицей"],
    ["conflict", "paul", "alexander1", "1801 год: заговорщики убили Павла I; о заговоре знал и наследник"]
  ] }, ["mariam", "natalia", "sophia", "eudoxia", "catherine1", "annap", "elizabeth", "catherine2", "ekaterinai", "annai", "annal", "alexandra", "grandduchesses"]);

dynExtend("tudors", {
  nodes: [
    N("elizabethyork", "Елизавета Йоркская", "1466–1503", "жена Генриха VII, объединила Йорков и Ланкастеров"),
    N("margaret", "Маргарита Тюдор", "1489–1541", "дочь Генриха VII, королева Шотландии"),
    N("james4", "Яков IV Шотландский", "1473–1513", "король Шотландии, муж Маргариты"),
    N("james5", "Яков V", "1512–1542", "король Шотландии"),
    N("marystuart", "Мария Стюарт", "1542–1587", "королева Шотландии, правнучка Генриха VII"),
    N("james1", "Яков VI и I", "1566–1625", "король Шотландии, с 1603 года и Англии"),
    N("janegrey", "Джейн Грей", "1537–1554", "«девятидневная королева» 1553 года")
  ],
  edges: [
    ["marriage", "henry7", "elizabethyork"], ["child", "elizabethyork", "henry8"], ["child", "henry7", "margaret"], ["child", "elizabethyork", "margaret"],
    ["marriage", "margaret", "james4"], ["child", "margaret", "james5"], ["child", "james4", "james5"], ["child", "james5", "marystuart"], ["child", "marystuart", "james1"],
    ["conflict", "elizabeth", "marystuart", "1587 год: Мария Стюарт казнена по приказу Елизаветы"],
    ["link", "elizabeth", "james1", "после смерти Елизаветы в 1603 году корона перешла к Якову VI Шотландскому"],
    ["conflict", "mary", "janegrey", "1554 год: Джейн Грей казнена после попытки сделать её королевой"]
  ], fem: ["elizabethyork", "margaret", "marystuart", "janegrey"] });

dynExtend("timurids", {
  nodes: [
    N("saray", "Сарай-мульк-ханым", "ок. 1341–1408", "жена Темура, из рода Чингисхана"),
    N("gawhar", "Гаухаршад", "ок. 1378–1457", "жена Шахруха, покровительница строительства"),
    N("baysunqur", "Байсункур", "1397–1433", "учёный и покровитель каллиграфов"),
    N("ibrahim", "Ибрахим-Султан", "1394–1435", "правитель Фарса"),
    N("sultanahmad", "Султан-Ахмад", "1451–1494", "правитель Самарканда"),
    N("mahmud", "Султан-Махмуд", "1453–1495", "правитель Самарканда и Хисара"),
    N("khanzada", "Ханзада-бегим", "1478–1545", "сестра Бабура, жена Шейбани-хана"),
    N("bayqara", "Байкара", "XV в.", "сын Умар-шейха, дед Хусейна Байкары"),
    N("mansur", "Мансур", "XV в.", "сын Байкары"),
    N("husayn", "Хусейн Байкара", "1438–1506", "правитель Герата, покровитель Навои"),
    N("navoi", "Алишер Навои", "1441–1501", "поэт и министр Хусейна Байкары", "navoi")
  ],
  edges: [
    ["marriage", "temur", "saray"], ["marriage", "shahrukh", "gawhar"], ["child", "gawhar", "ulugh"], ["child", "shahrukh", "baysunqur"], ["child", "gawhar", "baysunqur"],
    ["child", "shahrukh", "ibrahim"], ["child", "gawhar", "ibrahim"], ["child", "abusaid", "sultanahmad"], ["child", "abusaid", "mahmud"],
    ["child", "umarsheikh2", "khanzada"], ["child", "qutlugh", "khanzada"], ["marriage", "shaybani", "khanzada", "1501 год: после взятия Самарканда Шейбани женился на сестре Бабура"],
    ["child", "umarsheikh", "bayqara"], ["child", "bayqara", "mansur"], ["child", "mansur", "husayn"], ["link", "husayn", "navoi", "друг и министр Хусейна Байкары"]
  ], fem: ["saray", "gawhar", "khanzada"] });

dynExtend("chingizids", {
  nodes: [
    N("borte", "Бёртэ", "ок. 1161–1230", "первая жена Чингисхана, мать четырёх сыновей"),
    N("berke", "Берке", "ок. 1209–1266", "хан Золотой Орды, принял ислам"),
    N("ozbeg", "Узбек-хан", "1282–1341", "хан Золотой Орды, сделал ислам государственной религией"),
    N("abaqa", "Абага", "1234–1282", "ильхан, сын Хулагу"),
    N("temurkhan", "Тэмур-хан (Чэнцзун)", "1265–1307", "внук Хубилая, император Юань"),
    N("yunus", "Юнус-хан", "1416–1487", "могулистанский хан, дед Бабура по матери"),
    N("tughluq", "Тоглук-Тимур", "ок. 1329–1363", "хан Могулистана, потомок Чагатая")
  ],
  edges: [
    ["marriage", "genghis", "borte"], ["child", "borte", "jochi"], ["child", "borte", "chagatai"], ["child", "borte", "ogedei"], ["child", "borte", "tolui"],
    ["child", "jochi", "berke"], ["conflict", "berke", "hulagu", "1262 год: война Золотой Орды с Хулагуидами за Закавказье"],
    ["line", "batu", "ozbeg", "потомок Бату в нескольких поколениях"], ["child", "hulagu", "abaqa"], ["line", "kublai", "temurkhan", "внук Хубилая"],
    ["line", "chagatai", "yunus", "потомок Чагатая; его дочь Кутлуг-Нигар стала матерью Бабура"], ["line", "chagatai", "tughluq", "потомок Чагатая в нескольких поколениях"]
  ], fem: ["borte"] });

dynExtend("mughals", {
  nodes: [
    N("hamida", "Хамида Бану-бегим", "1527–1604", "жена Хумаюна, мать Акбара"),
    N("bairam", "Байрам-хан", "1501–1561", "наставник и регент молодого Акбара"),
    N("kamran", "Камран-мирза", "1509–1557", "брат Хумаюна, его соперник"),
    N("mariamz", "Мариам-уз-Замани", "ок. 1542–1623", "жена Акбара, мать Джахангира"),
    N("nurjahan", "Нур-Джахан", "1577–1645", "жена Джахангира, соправительница"),
    N("khusrau", "Хусрау-мирза", "1587–1622", "старший сын Джахангира"),
    N("jahanara", "Джаханара-бегум", "1614–1681", "дочь Шах-Джахана и Мумтаз-Махал"),
    N("shuja", "Шах-Шуджа", "1616–1661", "сын Шах-Джахана, наместник Бенгалии"),
    N("murad", "Мурад Бахш", "1624–1661", "сын Шах-Джахана, наместник Гуджарата"),
    N("bahadur", "Бахадур-шах I", "1643–1712", "сын Аурангзеба, падишах"),
    N("zafar", "Бахадур-шах II Зафар", "1775–1862", "последний падишах, поэт")
  ],
  edges: [
    ["marriage", "humayun", "hamida"], ["child", "hamida", "akbar"], ["link", "akbar", "bairam", "регент Акбара в 1556–1560 годах, вёл войска от его имени"],
    ["sibling", "humayun", "kamran"], ["conflict", "humayun", "kamran", "борьба братьев; в 1553 году Камран был ослеплён"],
    ["marriage", "akbar", "mariamz"], ["child", "mariamz", "jahangir"], ["marriage", "jahangir", "nurjahan"],
    ["child", "jahangir", "khusrau"], ["conflict", "jahangir", "khusrau", "1606 год: Хусрау поднял мятеж против отца"],
    ["child", "shahjahan", "jahanara"], ["child", "mumtaz", "jahanara"], ["child", "shahjahan", "shuja"], ["child", "mumtaz", "shuja"], ["child", "shahjahan", "murad"], ["child", "mumtaz", "murad"],
    ["conflict", "aurangzeb", "shuja", "война за престол 1657–1659: Шуджа бежал в Аракан"], ["conflict", "aurangzeb", "murad", "в 1661 году Мурад Бахш был казнён"],
    ["child", "aurangzeb", "bahadur"], ["line", "bahadur", "zafar", "потомок Аурангзеба; в 1857 году свергнут англичанами"]
  ], fem: ["hamida", "mariamz", "nurjahan", "jahanara"] });

dynExtend("ottomans", {
  nodes: [
    N("ertugrul", "Эртугрул", "?–ок. 1280", "вождь племени, по преданию — отец Османа"),
    N("hurrem", "Хюррем-султан (Роксолана)", "ок. 1505–1558", "жена Сулеймана I"),
    N("mustafa", "Мустафа", "ок. 1515–1553", "старший сын Сулеймана"),
    N("selim2", "Селим II", "1524–1574", "султан, сын Сулеймана и Хюррем"),
    N("murad3", "Мурад III", "1546–1595", "султан"),
    N("mehmed3", "Мехмед III", "1566–1603", "султан"),
    N("ahmed1", "Ахмед I", "1590–1617", "султан, построил Голубую мечеть"),
    N("constantine", "Константин XI Палеолог", "1405–1453", "последний византийский император"),
    N("cem", "Джем-султан", "1459–1495", "брат Баязида II, претендент на престол")
  ],
  edges: [
    ["child", "ertugrul", "osman"], ["marriage", "suleiman", "hurrem"], ["child", "suleiman", "mustafa"],
    ["conflict", "suleiman", "mustafa", "1553 год: Мустафа казнён по приказу отца"], ["child", "suleiman", "selim2"], ["child", "hurrem", "selim2"],
    ["child", "selim2", "murad3"], ["child", "murad3", "mehmed3"], ["child", "mehmed3", "ahmed1"],
    ["conflict", "mehmed2", "constantine", "1453 год: Мехмед II взял Константинополь"], ["sibling", "bayezid2", "cem"], ["conflict", "bayezid2", "cem", "1481–1482: борьба братьев за престол"]
  ], fem: ["hurrem"] });

dynExtend("seljuks", {
  nodes: [
    N("terkenm", "Туркан-хатун", "?–1094", "жена Мелик-шаха"),
    N("berkyaruq", "Беркъярук", "1079–1105", "султан, сын Мелик-шаха"),
    N("muhammad1", "Мухаммад I Тапар", "1082–1118", "султан, сын Мелик-шаха"),
    N("qutalmish", "Кутулмыш", "?–1064", "сельджукский вельможа, мятежник"),
    N("suleimanq", "Сулейман ибн Кутулмыш", "?–1086", "основатель Румского султаната"),
    N("kilij", "Кылыч-Арслан I", "1079–1107", "султан Рума, воевал с крестоносцами"),
    N("dashi", "Елюй Даши", "ок. 1094–1143", "гурхан кара-киданей, победитель Санджара")
  ],
  edges: [
    ["marriage", "malik", "terkenm"], ["child", "malik", "berkyaruq"], ["child", "malik", "muhammad1"],
    ["conflict", "berkyaruq", "muhammad1", "1099–1104: война братьев за престол"], ["conflict", "terkenm", "berkyaruq", "после смерти мужа добивалась трона для своего малолетнего сына"],
    ["child", "qutalmish", "suleimanq"], ["child", "suleimanq", "kilij"],
    ["conflict", "qutalmish", "alp", "1063 год: мятеж Кутулмыша против Алп-Арслана"], ["conflict", "sanjar", "dashi", "1141 год: поражение Санджара в Катванской степи"]
  ], fem: ["terkenm"] });

dynExtend("abbasids", {
  nodes: [
    N("abumuslim", "Абу Муслим", "718–755", "предводитель восстания в Хорасане", "abu-muslim"),
    N("hadi", "аль-Хади", "764–786", "халиф, брат Харуна ар-Рашида"),
    N("zubayda", "Зубайда", "ок. 762–831", "жена Харуна ар-Рашида, мать аль-Амина"),
    N("mutasim", "аль-Мутасим", "796–842", "халиф, основал Самарру"),
    N("mutawakkil", "аль-Мутаваккиль", "822–861", "халиф, убит тюркской гвардией"),
    N("mustasim", "аль-Мустасим", "1213–1258", "последний багдадский халиф"),
    N("hulagu", "Хулагу-хан", "ок. 1218–1265", "монгольский полководец, взял Багдад")
  ],
  edges: [
    ["link", "saffah", "abumuslim", "поднял Хорасан против Омейядов и помог Аббасидам прийти к власти"],
    ["conflict", "mansur", "abumuslim", "755 год: Абу Муслим убит по приказу аль-Мансура"],
    ["child", "mahdi", "hadi"], ["marriage", "harun", "zubayda"], ["child", "zubayda", "amin"], ["child", "harun", "mutasim"], ["child", "mutasim", "mutawakkil"],
    ["line", "mutawakkil", "mustasim", "потомок аль-Мутаваккиля; последний халиф в Багдаде"], ["conflict", "mustasim", "hulagu", "1258 год: монголы взяли Багдад, халиф погиб"]
  ], fem: ["zubayda"] });

dynExtend("carolingians", {
  nodes: [
    N("carloman", "Карломан", "ок. 714–754", "брат Пипина Короткого"),
    N("hildegard", "Хильдегарда", "758–783", "жена Карла Великого, мать Людовика"),
    N("pepinh", "Пипин Горбатый", "ок. 769–811", "старший сын Карла Великого от первого брака"),
    N("leo3", "Папа Лев III", "ок. 750–816", "понтифик, короновавший Карла"),
    N("charlesfat", "Карл III Толстый", "839–888", "последний, кто объединил земли франков")
  ],
  edges: [
    ["child", "martel", "carloman"], ["sibling", "carloman", "pepin"], ["marriage", "charlemagne", "hildegard"], ["child", "hildegard", "louis"],
    ["child", "charlemagne", "pepinh"], ["conflict", "charlemagne", "pepinh", "792 год: заговор Пипина, заточён в монастырь"],
    ["link", "charlemagne", "leo3", "на Рождество 800 года папа Лев III короновал Карла императором"], ["child", "louis2", "charlesfat"]
  ], fem: ["hildegard"] });

dynReplace("julio-claudians", {
  nodes: [
    N("augustus", "Август", "63 до н. э. – 14 н. э.", "первый император", "augustus"),
    N("livia", "Ливия Друзилла", "58 до н. э. – 29 н. э.", "жена Августа, мать Тиберия"),
    N("julia", "Юлия Старшая", "39 до н. э. – 14 н. э.", "дочь Августа"),
    N("agrippa", "Марк Агриппа", "63–12 до н. э.", "полководец и друг Августа, муж Юлии"),
    N("tiberius", "Тиберий", "42 до н. э. – 37 н. э.", "сын Ливии, усыновлён Августом"),
    N("drusus", "Друз Старший", "38–9 до н. э.", "полководец, брат Тиберия"),
    N("antonia", "Антония Младшая", "36 до н. э. – 37 н. э.", "жена Друза, дочь Марка Антония"),
    N("germanicus", "Германик", "15 до н. э. – 19 н. э.", "полководец, усыновлён Тиберием"),
    N("agrippina1", "Агриппина Старшая", "14 до н. э. – 33 н. э.", "внучка Августа, жена Германика"),
    N("claudius", "Клавдий", "10 до н. э. – 54 н. э.", "император, брат Германика"),
    N("messalina", "Мессалина", "ок. 20–48", "жена Клавдия"),
    N("caligula", "Калигула", "12–41", "император, сын Германика"),
    N("agrippina2", "Агриппина Младшая", "ок. 15–59", "дочь Германика, мать Нерона"),
    N("britannicus", "Британник", "41–55", "сын Клавдия и Мессалины"),
    N("octavia", "Клавдия Октавия", "40–62", "дочь Клавдия, первая жена Нерона"),
    N("nero", "Нерон", "37–68", "последний император династии"),
    N("poppaea", "Поппея Сабина", "30–65", "вторая жена Нерона")
  ],
  edges: [
    ["marriage", "augustus", "livia"], ["child", "augustus", "julia"], ["marriage", "agrippa", "julia"], ["link", "augustus", "agrippa", "друг, полководец и зять Августа"],
    ["child", "livia", "tiberius"], ["adopt", "augustus", "tiberius"], ["child", "livia", "drusus"], ["marriage", "drusus", "antonia"],
    ["child", "drusus", "germanicus"], ["child", "antonia", "germanicus"], ["child", "drusus", "claudius"], ["child", "antonia", "claudius"], ["adopt", "tiberius", "germanicus"],
    ["child", "julia", "agrippina1"], ["child", "agrippa", "agrippina1"], ["marriage", "germanicus", "agrippina1"],
    ["child", "germanicus", "caligula"], ["child", "agrippina1", "caligula"], ["child", "germanicus", "agrippina2"], ["child", "agrippina1", "agrippina2"],
    ["marriage", "claudius", "messalina"], ["child", "claudius", "britannicus"], ["child", "messalina", "britannicus"], ["child", "claudius", "octavia"], ["child", "messalina", "octavia"],
    ["marriage", "claudius", "agrippina2", "брак дяди и племянницы, 49 год"], ["child", "agrippina2", "nero"], ["adopt", "claudius", "nero"],
    ["marriage", "nero", "octavia"], ["marriage", "nero", "poppaea"],
    ["conflict", "augustus", "julia", "2 год до н. э.: Август отправил дочь в ссылку"], ["conflict", "nero", "britannicus", "55 год: Британник умер на пиру, античные авторы подозревают Нерона"],
    ["conflict", "nero", "agrippina2", "59 год: Агриппина убита по приказу Нерона (по Тациту)"]
  ] }, ["livia", "julia", "antonia", "agrippina1", "messalina", "agrippina2", "octavia", "poppaea"]);

dynReplace("achaemenids", {
  nodes: [
    N("hystaspes", "Гистасп", "VI в. до н. э.", "отец Дария I"),
    N("cyrus", "Кир II Великий", "ок. 600–530 до н. э.", "основатель державы", "cyrus"),
    N("cassandane", "Кассандана", "VI в. до н. э.", "жена Кира, мать Камбиса"),
    N("cambyses", "Камбис II", "?–522 до н. э.", "сын Кира, покорил Египет"),
    N("atossa", "Атосса", "VI–V вв. до н. э.", "дочь Кира, жена Дария I"),
    N("darius", "Дарий I", "ок. 550–486 до н. э.", "реформатор державы"),
    N("xerxes", "Ксеркс I", "ок. 519–465 до н. э.", "сын Дария и Атоссы"),
    N("artaxerxes1", "Артаксеркс I", "?–424 до н. э.", "сын Ксеркса"),
    N("darius2", "Дарий II", "?–404 до н. э.", "сын Артаксеркса I"),
    N("artaxerxes2", "Артаксеркс II", "ок. 436–358 до н. э.", "царь, сын Дария II"),
    N("cyrusy", "Кир Младший", "ок. 424–401 до н. э.", "брат Артаксеркса II, претендент на трон"),
    N("artaxerxes3", "Артаксеркс III", "ок. 425–338 до н. э.", "царь, вернул Египет"),
    N("arses", "Арсес", "?–336 до н. э.", "сын Артаксеркса III"),
    N("darius3", "Дарий III", "ок. 380–330 до н. э.", "последний царь, внук Дария II"),
    N("stateira", "Статейра II", "?–323 до н. э.", "дочь Дария III, жена Александра"),
    N("alexander", "Александр Македонский", "356–323 до н. э.", "победитель Ахеменидов", "alexander")
  ],
  edges: [
    ["child", "hystaspes", "darius"], ["marriage", "cyrus", "cassandane"], ["child", "cyrus", "cambyses"], ["child", "cassandane", "cambyses"], ["child", "cyrus", "atossa"],
    ["marriage", "atossa", "darius", "брак скрепил права Дария на престол"], ["child", "darius", "xerxes"], ["child", "atossa", "xerxes"], ["child", "xerxes", "artaxerxes1"],
    ["child", "artaxerxes1", "darius2"], ["child", "darius2", "artaxerxes2"], ["child", "darius2", "cyrusy"], ["conflict", "artaxerxes2", "cyrusy", "401 год до н. э.: битва при Кунаксе, Кир Младший погиб"],
    ["child", "artaxerxes2", "artaxerxes3"], ["child", "artaxerxes3", "arses"], ["line", "darius2", "darius3", "внук Дария II по линии Остана"],
    ["child", "darius3", "stateira"], ["conflict", "darius3", "alexander", "война 334–330 до н. э."], ["marriage", "alexander", "stateira", "свадьба в Сузах, 324 до н. э."]
  ] }, ["cassandane", "atossa", "stateira"]);

dynReplace("argeads", {
  nodes: [
    N("amyntas", "Аминта III", "?–370 до н. э.", "царь Македонии"),
    N("perdiccas", "Пердикка III", "?–359 до н. э.", "царь, старший брат Филиппа II"),
    N("philip", "Филипп II", "382–336 до н. э.", "царь, усиливший Македонию"),
    N("olympias", "Олимпиада", "ок. 375–316 до н. э.", "жена Филиппа II, мать Александра"),
    N("arrhidaeus", "Филипп III Арридей", "ок. 359–317 до н. э.", "сын Филиппа II, царь после Александра"),
    N("alexander", "Александр Македонский", "356–323 до н. э.", "создатель державы от Греции до Индии", "alexander"),
    N("cleopatram", "Клеопатра Македонская", "ок. 355–308 до н. э.", "сестра Александра"),
    N("aristotle", "Аристотель", "384–322 до н. э.", "учитель Александра", "aristotle"),
    N("roxana", "Роксана", "ок. 340–310 до н. э.", "дочь знатного Оксиарта из Бактрии или Согдианы"),
    N("alexander4", "Александр IV", "323–ок. 310 до н. э.", "сын Александра и Роксаны"),
    N("antipater", "Антипатр", "ок. 397–319 до н. э.", "регент Македонии"),
    N("cassander", "Кассандр", "ок. 355–297 до н. э.", "сын Антипатра, царь Македонии")
  ],
  edges: [
    ["child", "amyntas", "perdiccas"], ["child", "amyntas", "philip"], ["marriage", "philip", "olympias"], ["child", "philip", "arrhidaeus"], ["child", "philip", "alexander"], ["child", "olympias", "alexander"],
    ["child", "philip", "cleopatram"], ["child", "olympias", "cleopatram"], ["link", "alexander", "aristotle", "в 343–340 годах до н. э. Аристотель был учителем юного Александра"],
    ["marriage", "alexander", "roxana", "свадьба в 327 году до н. э., после покорения Согдианы"], ["child", "alexander", "alexander4"], ["child", "roxana", "alexander4"],
    ["link", "alexander", "antipater", "Антипатр управлял Македонией, пока Александр воевал в Азии"], ["child", "antipater", "cassander"],
    ["conflict", "olympias", "arrhidaeus", "317 год до н. э.: по приказу Олимпиады Филипп III убит"], ["conflict", "cassander", "olympias", "316 год до н. э.: Кассандр казнил Олимпиаду"],
    ["conflict", "cassander", "alexander4", "около 310 года до н. э.: Кассандр приказал убить Александра IV и Роксану"]
  ] }, ["olympias", "cleopatram", "roxana"]);

dynReplace("maurya", {
  nodes: [
    N("chanakya", "Чанакья (Каутилья)", "IV в. до н. э.", "советник Чандрагупты, по преданию — автор «Артхашастры»"),
    N("chandragupta", "Чандрагупта", "правил ок. 321–297 до н. э.", "основатель державы"),
    N("seleucus", "Селевк I", "ок. 358–281 до н. э.", "полководец Александра, царь Азии"),
    N("bindusara", "Биндусара", "правил ок. 297–273 до н. э.", "сын Чандрагупты"),
    N("ashoka", "Ашока", "правил ок. 268–232 до н. э.", "царь, принявший буддизм"),
    N("mahinda", "Махинда", "III в. до н. э.", "сын Ашоки, по преданию — проповедник на Шри-Ланке"),
    N("sanghamitta", "Сангхамитта", "III в. до н. э.", "дочь Ашоки, буддийская монахиня"),
    N("kunala", "Кунала", "III в. до н. э.", "сын Ашоки"),
    N("dasharatha", "Дашаратха", "правил ок. 232–224 до н. э.", "внук Ашоки"),
    N("brihadratha", "Брихадратха", "?–ок. 185 до н. э.", "последний царь Маурьев"),
    N("pushyamitra", "Пушьямитра Шунга", "II в. до н. э.", "полководец, основатель династии Шунга")
  ],
  edges: [
    ["link", "chandragupta", "chanakya", "по преданию, советник Чандрагупты и автор трактата «Артхашастра»"], ["child", "chandragupta", "bindusara"], ["child", "bindusara", "ashoka"],
    ["child", "ashoka", "mahinda"], ["child", "ashoka", "sanghamitta"], ["child", "ashoka", "kunala"], ["child", "kunala", "dasharatha"], ["line", "dasharatha", "brihadratha", "через поколения"],
    ["conflict", "brihadratha", "pushyamitra", "около 185 года до н. э.: царь убит своим полководцем"],
    ["conflict", "chandragupta", "seleucus", "война и договор около 305 года до н. э.: Селевк уступил земли и получил боевых слонов"]
  ] }, ["sanghamitta"]);

dynReplace("ptolemies", {
  nodes: [
    N("ptolemy1", "Птолемей I Сотер", "367–282 до н. э.", "полководец Александра, основатель династии"),
    N("ptolemy2", "Птолемей II Филадельф", "309–246 до н. э.", "царь, основал Александрийскую библиотеку"),
    N("arsinoe2", "Арсиноя II", "316–270 до н. э.", "сестра и жена Птолемея II"),
    N("ptolemy3", "Птолемей III Эвергет", "ок. 280–222 до н. э.", "царь"),
    N("ptolemy4", "Птолемей IV Филопатор", "ок. 244–204 до н. э.", "царь"),
    N("ptolemy5", "Птолемей V Эпифан", "210–180 до н. э.", "царь; в его честь выбит указ Розеттского камня (196 до н. э.)"),
    N("ptolemy12", "Птолемей XII Авлет", "ок. 117–51 до н. э.", "отец Клеопатры"),
    N("cleopatra", "Клеопатра VII", "69–30 до н. э.", "последняя царица Египта", "cleopatra"),
    N("ptolemy13", "Птолемей XIII", "ок. 62–47 до н. э.", "брат и соправитель Клеопатры"),
    N("arsinoe4", "Арсиноя IV", "ок. 68–41 до н. э.", "сестра Клеопатры"),
    N("caesar", "Юлий Цезарь", "100–44 до н. э.", "римский полководец", "caesar"),
    N("antony", "Марк Антоний", "83–30 до н. э.", "римский полководец"),
    N("caesarion", "Цезарион", "47–30 до н. э.", "сын Клеопатры и Цезаря"),
    N("helios", "Александр Гелиос и Клеопатра Селена", "родились в 40 до н. э.", "дети Клеопатры и Антония")
  ],
  edges: [
    ["child", "ptolemy1", "ptolemy2"], ["child", "ptolemy1", "arsinoe2"], ["sibling", "ptolemy2", "arsinoe2"], ["marriage", "ptolemy2", "arsinoe2", "брак сестры и брата, как у фараонов"],
    ["child", "ptolemy2", "ptolemy3"], ["child", "ptolemy3", "ptolemy4"], ["child", "ptolemy4", "ptolemy5"], ["line", "ptolemy5", "ptolemy12", "через несколько поколений"],
    ["child", "ptolemy12", "cleopatra"], ["child", "ptolemy12", "ptolemy13"], ["child", "ptolemy12", "arsinoe4"], ["child", "cleopatra", "caesarion"], ["child", "caesar", "caesarion"],
    ["child", "cleopatra", "helios"], ["child", "antony", "helios"], ["conflict", "cleopatra", "ptolemy13", "война за престол, 48–47 до н. э."],
    ["marriage", "cleopatra", "antony", "политический союз; сведения о законности брака расходятся"]
  ] }, ["arsinoe2", "cleopatra", "arsinoe4"]);

dynExtend("qin-han", {
  nodes: [
    N("fusu", "Фусу", "?–210 до н. э.", "старший сын Цинь Шихуана"),
    N("zhaogao", "Чжао Гао", "?–207 до н. э.", "евнух-советник, подделавший указ"),
    N("ziying", "Цзыин", "?–206 до н. э.", "последний правитель Цинь, сдался Лю Бану"),
    N("hanxin", "Хань Синь", "?–196 до н. э.", "полководец Лю Бана"),
    N("wangmang", "Ван Ман", "45 до н. э. – 23 н. э.", "узурпатор, основал короткую династию Синь"),
    N("guangwu", "Гуанъу-ди (Лю Сю)", "5 до н. э. – 57 н. э.", "восстановил династию Хань (Поздняя Хань)")
  ],
  edges: [
    ["child", "zheng", "fusu"], ["link", "zheng", "zhaogao", "после смерти императора подделал указ и посадил на трон Хухая"], ["conflict", "zhaogao", "fusu", "210 год до н. э.: по подложному указу Фусу принудили к самоубийству"],
    ["link", "huhai", "ziying", "следующий правитель Цинь; в 206 году до н. э. сдался Лю Бану"], ["link", "liubang", "hanxin", "лучший полководец Лю Бана; в 196 году до н. э. казнён по приказу Люй-чжи"],
    ["conflict", "wangmang", "jing", "в 9 году н. э. Ван Ман объявил о конце Хань и основал династию Синь"], ["line", "jing", "guangwu", "потомок Цзин-ди в нескольких поколениях"], ["conflict", "guangwu", "wangmang", "в 23 году Ван Ман погиб, в 25 году Лю Сю восстановил Хань"]
  ] });

dynExtend("kushans", {
  nodes: [N("vasudeva", "Васудева I", "правил ок. 190–230", "последний великий царь кушан")],
  edges: [["link", "huvishka", "vasudeva", "его преемник; после Васудевы Кушанская держава распалась"]]
});
dynFind("kushans").nodes.find(n => n[0] === "kanishka")[6] = "kanishka";

dynExtend("sasanids", {
  nodes: [
    N("papak", "Папак", "III в.", "отец Ардашира I, правитель Фарса"),
    N("artabanus", "Артабан V", "?–224", "последний парфянский царь"),
    N("peroz", "Пероз I", "?–484", "шах, погиб в войне с эфталитами"),
    N("akhshunwar", "Ахшунвар", "V в.", "царь эфталитов"),
    N("shirin", "Ширин", "?–628", "жена Хосрова II"),
    N("heraclius", "Ираклий", "575–641", "византийский император")
  ],
  edges: [
    ["child", "papak", "ardashir"], ["conflict", "ardashir", "artabanus", "224 год: Ардашир разбил последнего парфянского царя"],
    ["line", "shapur", "peroz", "через поколения"], ["child", "peroz", "kavad"], ["conflict", "peroz", "akhshunwar", "484 год: Пероз погиб в войне с эфталитами"],
    ["marriage", "khosrow2", "shirin"], ["conflict", "khosrow2", "heraclius", "602–628: последняя большая война Ирана и Византии"]
  ], fem: ["shirin"], drop: [["line", "shapur", "kavad"]] });

dynExtend("ghaznavids", {
  nodes: [
    N("ferdowsi", "Фирдоуси", "ок. 940–1020", "поэт, автор «Шахнаме»"),
    N("ibrahim", "Ибрахим Газневи", "1033–1099", "султан, заключил мир с Сельджуками")
  ],
  edges: [["link", "mahmud", "ferdowsi", "в 1010 году Фирдоуси завершил «Шахнаме» и посвятил её Махмуду"], ["child", "masud", "ibrahim"]]
});

dynExtend("rurikids", {
  nodes: [
    N("rurik", "Рюрик", "?–879", "по преданию, основатель династии"),
    N("igor", "Игорь", "ок. 877–945", "князь киевский"),
    N("olga", "Ольга", "ок. 890–969", "княгиня, приняла христианство"),
    N("sviatoslav", "Святослав Игоревич", "942–972", "князь-воин"),
    N("boris", "Борис", "?–1015", "сын Владимира, почитается как святой"),
    N("gleb", "Глеб", "?–1015", "сын Владимира, почитается как святой"),
    N("sviatopolk", "Святополк Окаянный", "ок. 980–1019", "князь, противник Ярослава"),
    N("izyaslav", "Изяслав Ярославич", "1024–1078", "великий князь киевский"),
    N("sviatoslav2", "Святослав Ярославич", "1027–1076", "великий князь киевский"),
    N("yuri", "Юрий Долгорукий", "ок. 1099–1157", "сын Мономаха, по летописи основал Москву (1147)"),
    N("andrei", "Андрей Боголюбский", "ок. 1111–1174", "князь владимирский, сын Юрия")
  ],
  edges: [
    ["child", "rurik", "igor"], ["marriage", "igor", "olga"], ["child", "igor", "sviatoslav"], ["child", "olga", "sviatoslav"], ["child", "sviatoslav", "vladimir"],
    ["child", "vladimir", "boris"], ["child", "vladimir", "gleb"], ["conflict", "sviatopolk", "boris", "1015 год: гибель Бориса и Глеба; летопись обвиняет Святополка"],
    ["conflict", "yaroslav", "sviatopolk", "1016–1019: борьба за Киев"], ["child", "yaroslav", "izyaslav"], ["child", "ingegerd", "izyaslav"], ["child", "yaroslav", "sviatoslav2"], ["child", "ingegerd", "sviatoslav2"],
    ["child", "monomakh", "yuri"], ["child", "yuri", "andrei"]
  ], fem: ["olga"] });

dynAdd({ id: "caliphs", name: "Пророк и праведные халифы", years: "VII в.", lesson: "wh7-new-religion",
  text: "Семья Мухаммада и первые четыре халифа. Борьба за наследие пророка привела к расколу мусульман на суннитов и шиитов.",
  nodes: [
    N("khadija", "Хадиджа", "555–619", "первая жена Мухаммада"),
    N("muhammad", "Пророк Мухаммад", "ок. 570–632", "основатель ислама"),
    N("abubakr", "Абу Бакр", "573–634", "первый халиф, тесть Мухаммада"),
    N("aisha", "Аиша", "ок. 613–678", "жена Мухаммада, дочь Абу Бакра"),
    N("umar", "Умар ибн аль-Хаттаб", "584–644", "второй халиф"),
    N("uthman", "Усман ибн Аффан", "579–656", "третий халиф, зять Мухаммада"),
    N("fatima", "Фатима", "ок. 605–632", "дочь Мухаммада и Хадиджи"),
    N("ali", "Али ибн Абу Талиб", "ок. 600–661", "четвёртый халиф, двоюродный брат и зять Мухаммада"),
    N("hasan", "Хасан", "625–670", "старший сын Али и Фатимы"),
    N("husayn", "Хусейн", "626–680", "младший сын Али и Фатимы, погиб при Кербеле"),
    N("muawiya", "Муавия I", "602–680", "наместник Сирии, основатель династии Омейядов")
  ],
  edges: [
    ["marriage", "muhammad", "khadija"], ["child", "muhammad", "fatima"], ["child", "khadija", "fatima"], ["marriage", "muhammad", "aisha"], ["child", "abubakr", "aisha"],
    ["marriage", "ali", "fatima"], ["child", "ali", "hasan"], ["child", "fatima", "hasan"], ["child", "ali", "husayn"], ["child", "fatima", "husayn"],
    ["link", "muhammad", "abubakr", "после смерти пророка в 632 году общину возглавил Абу Бакр"], ["link", "abubakr", "umar", "по завещанию Абу Бакра халифом стал Умар"],
    ["link", "umar", "uthman", "в 644 году совет выборщиков избрал халифом Усмана"], ["link", "uthman", "ali", "после гибели Усмана в 656 году халифом стал Али"],
    ["conflict", "ali", "aisha", "656 год: «Битва верблюда» между сторонниками Али и Аиши"], ["conflict", "ali", "muawiya", "657 год: битва при Сиффине; после гибели Али власть перешла к Муавии"],
    ["conflict", "husayn", "muawiya", "в 680 году против сына Муавии выступил Хусейн"]
  ] }, ["khadija", "aisha", "fatima"]);

dynAdd({ id: "umayyads", name: "Омейяды", years: "661–750", lesson: "wh7-caliphate",
  text: "Первая династия халифов, столица — Дамаск. При них арабы дошли до Испании и Средней Азии: Кутейба ибн Муслим завоевал Бухару, Самарканд и Хорезм.",
  nodes: [
    N("abusufyan", "Абу Суфьян", "ок. 560–653", "вождь мекканских курайшитов"),
    N("muawiya", "Муавия I", "602–680", "основатель династии, первый халиф Омейядов"),
    N("yazid1", "Йазид I", "647–683", "халиф, сын Муавии"),
    N("husayn", "Хусейн ибн Али", "626–680", "внук пророка Мухаммада"),
    N("marwan1", "Марван I", "623–685", "халиф из другой ветви рода Омейя"),
    N("zubayr", "Абдаллах ибн аз-Зубайр", "624–692", "соперник Омейядов, правил в Мекке"),
    N("abdalmalik", "Абд аль-Малик", "646–705", "халиф, ввёл арабскую чеканку монет"),
    N("walid1", "аль-Валид I", "668–715", "халиф, при нём арабы дошли до Испании и Средней Азии"),
    N("qutayba", "Кутейба ибн Муслим", "669–715", "наместник Хорасана, завоеватель Мавераннахра"),
    N("sulayman", "Сулейман", "674–717", "халиф"),
    N("hisham", "Хишам", "691–743", "халиф"),
    N("umar2", "Умар II", "682–720", "халиф, внук Марвана I"),
    N("marwan2", "Марван II", "688–750", "последний халиф Омейядов"),
    N("saffah", "Абу-л-Аббас ас-Саффах", "721–754", "первый халиф Аббасидов"),
    N("abdalrahman", "Абд ар-Рахман I", "731–788", "внук Хишама, основатель Кордовского эмирата")
  ],
  edges: [
    ["child", "abusufyan", "muawiya"], ["child", "muawiya", "yazid1"], ["conflict", "yazid1", "husayn", "680 год: Хусейн погиб при Кербеле — для шиитов это день траура"],
    ["link", "yazid1", "marwan1", "после рода Муавии престол перешёл к Марвану — родственнику по клану Омейя"], ["child", "marwan1", "abdalmalik"],
    ["conflict", "abdalmalik", "zubayr", "692 год: войска Абд аль-Малика взяли Мекку, Ибн аз-Зубайр погиб"],
    ["child", "abdalmalik", "walid1"], ["child", "abdalmalik", "sulayman"], ["child", "abdalmalik", "hisham"], ["link", "walid1", "qutayba", "в 705–715 годах Кутейба подчинил Бухару, Самарканд и Хорезм"],
    ["line", "marwan1", "umar2", "внук Марвана I"], ["line", "marwan1", "marwan2", "внук Марвана I"],
    ["conflict", "marwan2", "saffah", "750 год: битва на реке Заб; Аббасиды положили конец династии Омейядов"], ["line", "hisham", "abdalrahman", "внук Хишама; единственный из рода уцелел и бежал в Испанию"]
  ] });

dynAdd({ id: "samanids", name: "Саманиды", years: "819–999", lesson: "uz-samanids",
  text: "Династия Мавераннахра со столицей в Бухаре. При Саманидах расцвели таджикско-персидская поэзия, наука и ремёсла, а Бухара стала одним из центров мусульманского мира.",
  nodes: [
    N("saman", "Саман-худат", "VIII в.", "знатный землевладелец из Балха, предок династии"),
    N("asad", "Асад ибн Саман", "VIII–IX вв.", "сын Саман-худата"),
    N("ahmad", "Ахмад ибн Асад", "?–864", "наместник Ферганы"),
    N("nasr1", "Наср I", "?–892", "правитель Самарканда"),
    N("ismail", "Исмаил Самани", "849–907", "объединил Мавераннахр и Хорасан", "ismail-samani"),
    N("amr", "Амр ибн аль-Лейс", "?–902", "эмир Саффаридов, соперник Исмаила"),
    N("ahmad2", "Ахмад II", "?–914", "эмир, сын Исмаила"),
    N("nasr2", "Наср II", "ок. 906–943", "эмир, при дворе которого жил Рудаки"),
    N("rudaki", "Рудаки", "ок. 858–941", "поэт, основатель персидско-таджикской поэзии"),
    N("nuh1", "Нух I", "?–954", "эмир, сын Насра II"),
    N("mansur1", "Мансур I", "?–976", "эмир"),
    N("nuh2", "Нух II", "?–997", "эмир, которому помог врач Ибн Сина"),
    N("avicenna", "Ибн Сина", "980–1037", "врач и учёный", "ibn-sina")
  ],
  edges: [
    ["child", "saman", "asad"], ["child", "asad", "ahmad"], ["child", "ahmad", "nasr1"], ["child", "ahmad", "ismail"], ["sibling", "nasr1", "ismail"],
    ["conflict", "ismail", "nasr1", "888 год: Исмаил победил брата, но признал его старшинство"], ["conflict", "ismail", "amr", "900 год: победа Исмаила при Балхе, Амр попал в плен"],
    ["child", "ismail", "ahmad2"], ["child", "ahmad2", "nasr2"], ["link", "nasr2", "rudaki", "придворный поэт Насра II"], ["child", "nasr2", "nuh1"], ["child", "nuh1", "mansur1"],
    ["line", "mansur1", "nuh2", "сын Мансура I"], ["link", "nuh2", "avicenna", "в 997 году Ибн Сина вылечил эмира и получил доступ к дворцовой библиотеке"]
  ] });

// Пересчитанные схемы общих подписей и позиции в ленте.
Object.assign(dynastySpans, {
  caliphs: [632, 661, "me"], umayyads: [661, 750, "me"], samanids: [819, 999, "ca"],
  pharaohs: [-1550, -1070, "me"], tang: [618, 907, "as"], khwarazm: [1077, 1231, "ca"], safavids: [1501, 1736, "me"], moscow: [1263, 1598, "eu"], habsburgs: [1469, 1700, "eu"], bonapartes: [1804, 1870, "eu"]
});
Object.assign(dynastyLinkTags, {
  "pharaohs:thutmose3": "соправитель", "pharaohs:ay": "преемник", "pharaohs:horemheb": "полководец", "pharaohs:ramesses1": "основатель XIX династии",
  "khwarazm:inalchuq": "наместник Отрара", "safavids:humayun": "гость при дворе", "habsburgs:columbus": "мореплаватель", "habsburgs:magellan": "мореплаватель",
  "bonapartes:hortense": "дочь Жозефины", "qin-han:zhaogao": "евнух-советник", "qin-han:ziying": "последний правитель Цинь", "qin-han:hanxin": "полководец",
  "mughals:bairam": "регент", "timurids:navoi": "поэт и министр", "abbasids:abumuslim": "помог Аббасидам", "carolingians:leo3": "короновал Карла", "ghaznavids:ferdowsi": "поэт",
  "kushans:vasudeva": "преемник", "caliphs:abubakr": "преемник", "caliphs:umar": "преемник", "caliphs:uthman": "преемник", "caliphs:ali": "преемник", "umayyads:qutayba": "наместник Хорасана", "umayyads:marwan1": "другая ветвь рода", "samanids:rudaki": "придворный поэт", "samanids:avicenna": "врач и учёный", "moscow:godunov": "шурин и регент", "argeads:aristotle": "учитель", "argeads:antipater": "регент", "maurya:chanakya": "советник", "tudors:james1": "преемник"
});
dynastyOrder.splice(0, dynastyOrder.length, "pharaohs", "achaemenids", "argeads", "maurya", "ptolemies", "qin-han", "julio-claudians", "kushans", "tang", "sasanids", "carolingians", "caliphs", "umayyads", "abbasids", "samanids", "ghaznavids", "rurikids", "seljuks", "khwarazm", "chingizids", "moscow", "timurids", "ottomans", "habsburgs", "shaybanids", "safavids", "mughals", "tudors", "romanovs", "bonapartes");
dynasties.sort((a, b) => dynastyOrder.indexOf(a.id) - dynastyOrder.indexOf(b.id));

Object.assign(dynastyHouses, { achaemenids: [["cyrus", "Ахемениды"]], maurya: [["chandragupta", "Маурьи"]] });

// ——— Автоматическая раскладка: поколение и позиция в ряду считаются по связям ———
function dynAutoLayout(d) {
  const ids = d.nodes.map(n => n[0]);
  const idx = new Map(ids.map((id, i) => [id, i]));
  const parents = new Map(ids.map(id => [id, []]));
  const spouses = new Map(ids.map(id => [id, []]));
  const rel = new Map(ids.map(id => [id, []]));
  d.edges.forEach(([type, a, b]) => {
    if (type === "child" || type === "adopt" || type === "line") parents.get(b).push(a);
    if (type === "marriage") { spouses.get(a).push(b); spouses.get(b).push(a); }
    if (type === "link") rel.get(b).push([a, "down"]);
    if (type === "link") rel.get(a).push([b, "up"]);
    if (type === "conflict") { rel.get(a).push([b, "same"]); rel.get(b).push([a, "same"]); }
  });
  const sib = d.edges.filter(e => e[0] === "sibling");
  const anchored = id => parents.get(id).length || spouses.get(id).length || sib.some(e => e[1] === id || e[2] === id) || d.edges.some(e => (e[0] === "child" || e[0] === "adopt" || e[0] === "line") && e[1] === id);
  const gen = new Map(ids.map(id => [id, 0]));
  for (let pass = 0; pass < 80; pass++) {
    let changed = false;
    const raise = (id, g) => { if (g > gen.get(id)) { gen.set(id, g); changed = true; } };
    for (const id of ids) for (const p of parents.get(id)) raise(id, gen.get(p) + 1);
    for (const [id, list] of spouses) for (const s of list) { raise(id, gen.get(s)); raise(s, gen.get(id)); }
    for (const [, a, b] of sib) { raise(a, gen.get(b)); raise(b, gen.get(a)); }
    if (!changed) break;
  }
  // Люди без родства (служба, вражда): ряд берём у того, с кем они связаны.
  for (let pass = 0; pass < 6; pass++) for (const id of ids) {
    if (anchored(id)) continue;
    const links = rel.get(id);
    const other = links.find(([o]) => anchored(o)) ?? links[0];
    if (other) gen.set(id, other[1] === "down" ? gen.get(other[0]) + 1 : gen.get(other[0]));
  }
  const rows = new Map();
  ids.forEach(id => { const g = gen.get(id); if (!rows.has(g)) rows.set(g, []); rows.get(g).push(id); });
  const x = new Map();
  const meanOf = list => list.length ? list.reduce((s, v) => s + v, 0) / list.length : null;
  for (const g of [...rows.keys()].sort((a, b) => a - b)) {
    const row = rows.get(g);
    // Пары и цепочки супругов в одном ряду стоят вплотную.
    const seen = new Set(), units = [];
    for (const id of row) {
      if (seen.has(id)) continue;
      const comp = [], stack = [id];
      while (stack.length) { const v = stack.pop(); if (seen.has(v)) continue; seen.add(v); comp.push(v); spouses.get(v).filter(s => gen.get(s) === g).forEach(s => stack.push(s)); }
      let members = comp.sort((a, b) => idx.get(a) - idx.get(b));
      if (members.length === 2) members = members.sort((a, b) => (parents.get(b).length > 0) - (parents.get(a).length > 0));
      if (members.length === 3) { const hub = members.find(m => spouses.get(m).filter(s => comp.includes(s)).length === 2); if (hub) { const rest = members.filter(m => m !== hub); members = [rest[0], hub, rest[1]]; } }
      units.push(members);
    }
    const want = units.map(u => {
      const xs = u.flatMap(m => { const px = parents.get(m).map(p => x.get(p)).filter(v => v !== undefined); return px.length ? [meanOf(px)] : []; });
      const loose = u.some(m => !anchored(m));
      if (xs.length) return meanOf(xs);
      if (loose) { const o = u.flatMap(m => rel.get(m).map(([k]) => x.get(k)).filter(v => v !== undefined)); if (o.length) return meanOf(o) + .4; }
      return null;
    });
    const order = units.map((u, i) => i).sort((a, b) => (want[a] ?? 1e9) - (want[b] ?? 1e9) || a - b);
    let edge = -1e9, cursor = 0;
    for (const i of order) {
      const u = units[i];
      const center = want[i] ?? cursor;
      const left = Math.max(center - (u.length - 1) / 2, edge + 1.12);
      u.forEach((m, k) => x.set(m, left + k));
      edge = left + u.length - 1;
      cursor = edge + 1.12;
    }
  }
  const min = Math.min(...x.values());
  d.nodes.forEach(n => { n[4] = gen.get(n[0]); n[5] = +(x.get(n[0]) - min).toFixed(2); });
}
dynasties.forEach(d => { if (d.auto) dynAutoLayout(d); });
