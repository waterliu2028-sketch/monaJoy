// Built-in curriculum vocabulary, age stages, shop items, medals, and smart parsers.

export const BASE_WORDS = [
    // ===== Unit 1 =====
    { en: "new", zh: "新的", pos: "adj.", category: "Unit1", tags: ["unit1"] },
    { en: "school", zh: "学校", pos: "n.", category: "Unit1", tags: ["unit1"] },
    { en: "classmate", zh: "同班同学", pos: "n.", category: "Unit1", tags: ["unit1"] },
    { en: "teacher", zh: "教师", pos: "n.", category: "Unit1", tags: ["unit1"] },
    { en: "play sports", zh: "运动", pos: "v. phr.", category: "Unit1", tags: ["unit1"] },
    { en: "read", zh: "阅读", pos: "v.", category: "Unit1", tags: ["unit1"] },
    { en: "book", zh: "书", pos: "n.", category: "Unit1", tags: ["unit1"] },
    { en: "study", zh: "学习", pos: "v./n.", category: "Unit1", tags: ["unit1"] },
    { en: "hard", zh: "努力地", pos: "adv.", category: "Unit1", tags: ["unit1"] },
    { en: "goal", zh: "目标", pos: "n.", category: "Unit1", tags: ["unit1"] },
    { en: "want", zh: "想要", pos: "v.", category: "Unit1", tags: ["unit1"] },
    { en: "friend", zh: "朋友", pos: "n.", category: "Unit1", tags: ["unit1"] },
    { en: "plan", zh: "计划", pos: "n./v.", category: "Unit1", tags: ["unit1"] },
    { en: "follow", zh: "跟随", pos: "v.", category: "Unit1", tags: ["unit1"] },

    // ===== Unit 2 =====
    { en: "be good at", zh: "擅长于", pos: "v. phr.", category: "Unit2", tags: ["unit2"] },
    { en: "draw", zh: "画画", pos: "v.", category: "Unit2", tags: ["unit2"] },
    { en: "tell a story", zh: "讲故事", pos: "v. phr.", category: "Unit2", tags: ["unit2"] },
    { en: "dance", zh: "跳舞", pos: "v./n.", category: "Unit2", tags: ["unit2"] },
    { en: "use the computer", zh: "使用电脑", pos: "v. phr.", category: "Unit2", tags: ["unit2"] },
    { en: "player", zh: "运动员", pos: "n.", category: "Unit2", tags: ["unit2"] },
    { en: "run", zh: "跑", pos: "v.", category: "Unit2", tags: ["unit2"] },
    { en: "cool", zh: "酷的", pos: "adj.", category: "Unit2", tags: ["unit2"] },
    { en: "be proud of", zh: "为……自豪", pos: "v. phr.", category: "Unit2", tags: ["unit2"] },
    { en: "fly high", zh: "飞得很高", pos: "v. phr.", category: "Unit2", tags: ["unit2"] },
    { en: "jump", zh: "跳", pos: "v.", category: "Unit2", tags: ["unit2"] },
    { en: "rabbit", zh: "兔", pos: "n.", category: "Unit2", tags: ["unit2"] },
    { en: "walk", zh: "走", pos: "v./n.", category: "Unit2", tags: ["unit2"] },
    { en: "umbrella", zh: "伞", pos: "n.", category: "Unit2", tags: ["unit2"] },

    // ===== Unit 3 =====
    { en: "garden", zh: "花园", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "welcome", zh: "欢迎", pos: "v./n.", category: "Unit3", tags: ["unit3"] },
    { en: "open", zh: "打开", pos: "v./adj.", category: "Unit3", tags: ["unit3"] },
    { en: "close", zh: "关闭", pos: "v./adj.", category: "Unit3", tags: ["unit3"] },
    { en: "flower", zh: "花", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "vegetable", zh: "蔬菜", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "plant", zh: "植物", pos: "n./v.", category: "Unit3", tags: ["unit3"] },
    { en: "beautiful", zh: "美丽的", pos: "adj.", category: "Unit3", tags: ["unit3"] },
    { en: "see", zh: "看见", pos: "v.", category: "Unit3", tags: ["unit3"] },
    { en: "orange tree", zh: "橘子树", pos: "n. phr.", category: "Unit3", tags: ["unit3"] },
    { en: "tomato", zh: "番茄", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "place", zh: "地点", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "carrot", zh: "胡萝卜", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "leaf", zh: "叶子", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "water", zh: "浇水", pos: "v.", category: "Unit3", tags: ["unit3"] },
    { en: "grandpa", zh: "爷爷", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "grow", zh: "生长", pos: "v.", category: "Unit3", tags: ["unit3"] },
    { en: "grandma", zh: "奶奶", pos: "n.", category: "Unit3", tags: ["unit3"] },
    { en: "tea", zh: "茶", pos: "n.", category: "Unit3", tags: ["unit3"] },

    // ===== Unit 4 =====
    { en: "water", zh: "水", pos: "n.", category: "Unit4", tags: ["unit4"] },
    { en: "find", zh: "发现", pos: "v.", category: "Unit4", tags: ["unit4"] },
    { en: "cloud", zh: "云", pos: "n.", category: "Unit4", tags: ["unit4"] },
    { en: "river", zh: "河", pos: "n.", category: "Unit4", tags: ["unit4"] },
    { en: "lake", zh: "湖", pos: "n.", category: "Unit4", tags: ["unit4"] },
    { en: "sea", zh: "海", pos: "n.", category: "Unit4", tags: ["unit4"] },
    { en: "from", zh: "从", pos: "prep.", category: "Unit4", tags: ["unit4"] },
    { en: "little by little", zh: "一点一点地", pos: "adv. phr.", category: "Unit4", tags: ["unit4"] },
    { en: "become", zh: "变成", pos: "v.", category: "Unit4", tags: ["unit4"] },
    { en: "rain", zh: "雨", pos: "n./v.", category: "Unit4", tags: ["unit4"] },
    { en: "snow", zh: "雪", pos: "n./v.", category: "Unit4", tags: ["unit4"] },
    { en: "ice", zh: "冰", pos: "n.", category: "Unit4", tags: ["unit4"] },
    { en: "where", zh: "在哪里", pos: "adv.", category: "Unit4", tags: ["unit4"] },
    { en: "cold", zh: "寒冷的", pos: "adj.", category: "Unit4", tags: ["unit4"] },
    { en: "when", zh: "什么时候", pos: "adv.", category: "Unit4", tags: ["unit4"] },
    { en: "hot", zh: "热的", pos: "adj.", category: "Unit4", tags: ["unit4"] },

    // ===== Unit 5 =====
    { en: "help", zh: "帮助", pos: "v./n.", category: "Unit5", tags: ["unit5"] },
    { en: "chore", zh: "日常事务", pos: "n.", category: "Unit5", tags: ["unit5"] },
    { en: "busy", zh: "忙碌的", pos: "adj.", category: "Unit5", tags: ["unit5"] },
    { en: "cook", zh: "烹饪；烹调", pos: "v./n.", category: "Unit5", tags: ["unit5"] },
    { en: "do the dishes", zh: "洗碗碟", pos: "v. phr.", category: "Unit5", tags: ["unit5"] },
    { en: "clean the table", zh: "擦桌子", pos: "v. phr.", category: "Unit5", tags: ["unit5"] },
    { en: "walk the dog", zh: "遛狗", pos: "v. phr.", category: "Unit5", tags: ["unit5"] },
    { en: "young", zh: "幼小的", pos: "adj.", category: "Unit5", tags: ["unit5"] },
    { en: "small", zh: "小的", pos: "adj.", category: "Unit5", tags: ["unit5"] },
    { en: "give your seat", zh: "让座", pos: "v. phr.", category: "Unit5", tags: ["unit5"] },
    { en: "old", zh: "旧的", pos: "adj.", category: "Unit5", tags: ["unit5"] },
    { en: "clothes", zh: "衣服；服装", pos: "n.", category: "Unit5", tags: ["unit5"] },
    { en: "toy", zh: "玩具", pos: "n.", category: "Unit5", tags: ["unit5"] },
    { en: "drink water", zh: "喝水", pos: "v. phr.", category: "Unit5", tags: ["unit5"] },
    { en: "fall", zh: "掉落；跌落", pos: "v.", category: "Unit5", tags: ["unit5"] },
    { en: "drop", zh: "使降落；使落下", pos: "v.", category: "Unit5", tags: ["unit5"] },

    // ===== Unit 6 =====
    { en: "feel", zh: "觉得；感到", pos: "v.", category: "Unit6", tags: ["unit6"] },
    { en: "sometimes", zh: "有时", pos: "adv.", category: "Unit6", tags: ["unit6"] },
    { en: "happy", zh: "感到（或显得）快乐的；高兴的", pos: "adj.", category: "Unit6", tags: ["unit6"] },
    { en: "sad", zh: "悲哀的；难过的", pos: "adj.", category: "Unit6", tags: ["unit6"] },
    { en: "good", zh: "令人愉快的；好的", pos: "adj.", category: "Unit6", tags: ["unit6"] },
    { en: "bad", zh: "令人不快的；坏的", pos: "adj.", category: "Unit6", tags: ["unit6"] },
    { en: "excited", zh: "激动的；兴奋的", pos: "adj.", category: "Unit6", tags: ["unit6"] },
    { en: "but", zh: "而；相反", pos: "conj.", category: "Unit6", tags: ["unit6"] },
    { en: "scared", zh: "害怕的；恐惧的", pos: "adj.", category: "Unit6", tags: ["unit6"] },
    { en: "tired", zh: "疲倦的；疲劳的", pos: "adj.", category: "Unit6", tags: ["unit6"] },
    { en: "happen", zh: "（尤指偶然）发生", pos: "v.", category: "Unit6", tags: ["unit6"] },
    { en: "unhappy", zh: "不快乐的；悲伤的", pos: "adj.", category: "Unit6", tags: ["unit6"] },

    // ===== Unit 7 =====
    { en: "job", zh: "工作；职业", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "driver", zh: "驾驶员；司机", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "careful", zh: "小心的；谨慎的", pos: "adj.", category: "Unit7", tags: ["unit7"] },
    { en: "police officer", zh: "警察；警员", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "dream", zh: "梦想；理想", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "engineer", zh: "工程师；设计师", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "author", zh: "作家；作者", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "doctor", zh: "医生；大夫", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "chef", zh: "厨师；（尤指餐馆、旅馆等的）主厨", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "astronaut", zh: "宇航员；航天员", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "spaceship", zh: "（航天）飞船", pos: "n.", category: "Unit7", tags: ["unit7"] },
    { en: "difficult", zh: "困难的；难做的", pos: "adj.", category: "Unit7", tags: ["unit7"] },
    { en: "skill", zh: "技巧；技艺", pos: "n.", category: "Unit7", tags: ["unit7"] },

    // ===== Unit 8 =====
    { en: "library", zh: "图书馆", pos: "n.", category: "Unit8", tags: ["unit8"] },
    { en: "there", zh: "在那里；到那里", pos: "adv.", category: "Unit8", tags: ["unit8"] },
    { en: "find the way", zh: "找到路", pos: "v. phr.", category: "Unit8", tags: ["unit8"] },
    { en: "parent", zh: "父亲或母亲", pos: "n.", category: "Unit8", tags: ["unit8"] },
    { en: "get to", zh: "到达", pos: "v. phr.", category: "Unit8", tags: ["unit8"] },
    { en: "walk along", zh: "沿着……走", pos: "v. phr.", category: "Unit8", tags: ["unit8"] },
    { en: "road", zh: "路；道路；公路", pos: "n.", category: "Unit8", tags: ["unit8"] },
    { en: "left", zh: "朝左边；向左侧；左边", pos: "adv./n.", category: "Unit8", tags: ["unit8"] },
    { en: "right", zh: "在右边；向右边；右边", pos: "adv./n.", category: "Unit8", tags: ["unit8"] },
    { en: "ask for help", zh: "请……帮忙", pos: "v. phr.", category: "Unit8", tags: ["unit8"] },
    { en: "Excuse me", zh: "劳驾", pos: "phr.", category: "Unit8", tags: ["unit8"] },
    { en: "get lost", zh: "迷路", pos: "v. phr.", category: "Unit8", tags: ["unit8"] },
    { en: "mum", zh: "妈妈", pos: "n.", category: "Unit8", tags: ["unit8"] },
    { en: "museum", zh: "博物馆", pos: "n.", category: "Unit8", tags: ["unit8"] },
    { en: "stay", zh: "停留；待", pos: "v.", category: "Unit8", tags: ["unit8"] },
    { en: "wait for", zh: "等待", pos: "v. phr.", category: "Unit8", tags: ["unit8"] },
    { en: "phone", zh: "电话", pos: "n./v.", category: "Unit8", tags: ["unit8"] },
    { en: "call", zh: "打电话叫", pos: "v./n.", category: "Unit8", tags: ["unit8"] },

    // ===== Unit 9 =====
    { en: "special days", zh: "特别的日子", pos: "n. phr.", category: "Unit9", tags: ["unit9"] },
    { en: "miss", zh: "怀念；思念", pos: "v.", category: "Unit9", tags: ["unit9"] },
    { en: "get together", zh: "团聚；聚会", pos: "v. phr.", category: "Unit9", tags: ["unit9"] },
    { en: "the Double Ninth Festival", zh: "重阳节", pos: "n. phr.", category: "Unit9", tags: ["unit9"] },
    { en: "celebrate", zh: "庆祝；庆贺", pos: "v.", category: "Unit9", tags: ["unit9"] },
    { en: "climb the mountain", zh: "爬山", pos: "v. phr.", category: "Unit9", tags: ["unit9"] },
    { en: "Chinese New Year", zh: "春节；中国农历新年", pos: "n. phr.", category: "Unit9", tags: ["unit9"] },
    { en: "the Spring Festival", zh: "春节", pos: "n. phr.", category: "Unit9", tags: ["unit9"] },
    { en: "visit", zh: "拜访；看望；参观", pos: "v./n.", category: "Unit9", tags: ["unit9"] },
    { en: "the Lantern Festival", zh: "元宵节", pos: "n. phr.", category: "Unit9", tags: ["unit9"] },
    { en: "holiday", zh: "假期", pos: "n.", category: "Unit9", tags: ["unit9"] },
    { en: "dragon dance", zh: "舞龙表演", pos: "n. phr.", category: "Unit9", tags: ["unit9"] },

    // ===== Unit 10 =====
    { en: "food", zh: "食物", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "world", zh: "世界", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "famous", zh: "著名的；出名的", pos: "adj.", category: "Unit10", tags: ["unit10"] },
    { en: "noodle", zh: "面条", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "pizza", zh: "比萨饼", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "sandwich", zh: "三明治", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "hot dog", zh: "热狗（香肠面包）", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "taste", zh: "尝起来；尝出……的味道", pos: "v./n.", category: "Unit10", tags: ["unit10"] },
    { en: "different", zh: "不同的；有区别的", pos: "adj.", category: "Unit10", tags: ["unit10"] },
    { en: "long", zh: "（长度或距离）长的", pos: "adj.", category: "Unit10", tags: ["unit10"] },
    { en: "meatball", zh: "肉丸", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "fish and chips", zh: "炸鱼薯条", pos: "n. phr.", category: "Unit10", tags: ["unit10"] },
    { en: "beef", zh: "牛肉", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "bread", zh: "面包", pos: "n.", category: "Unit10", tags: ["unit10"] },
    { en: "flour", zh: "（尤指小麦的）面粉", pos: "n.", category: "Unit10", tags: ["unit10"] },
];

export const BUILTIN_UNITS = [
  { tag: "unit1",  name: "Unit 1",  theme: "校园新目标", icon: "🏫" },
  { tag: "unit2",  name: "Unit 2",  theme: "才艺小达人", icon: "🎨" },
  { tag: "unit3",  name: "Unit 3",  theme: "美丽小花园", icon: "🌷" },
  { tag: "unit4",  name: "Unit 4",  theme: "水的旅行",   icon: "💧" },
  { tag: "unit5",  name: "Unit 5",  theme: "爱帮忙的我", icon: "🧹" },
  { tag: "unit6",  name: "Unit 6",  theme: "心情气象站", icon: "😊" },
  { tag: "unit7",  name: "Unit 7",  theme: "梦想职业",   icon: "🚀" },
  { tag: "unit8",  name: "Unit 8",  theme: "问路小向导", icon: "🗺️" },
  { tag: "unit9",  name: "Unit 9",  theme: "传统节日",   icon: "🏮" },
  { tag: "unit10", name: "Unit 10", theme: "世界美食",   icon: "🍕" }
];

export const LEVELS = [
  { id: 1,  icon: "🧩", name: "魔法配对屋", time: 60, keyboard: false },
  { id: 2,  icon: "📝", name: "彩虹选择门", time: 50, keyboard: false },
  { id: 3,  icon: "🔊", name: "精灵听音盒", time: 60, keyboard: false },
  { id: 4,  icon: "🔤", name: "字母魔法阵", time: 60, keyboard: false },
  { id: 5,  icon: "✍️", name: "仙女写字台", time: 75, keyboard: true  },
  { id: 6,  icon: "⚡", name: "闪电小侦探", time: 45, keyboard: false },
  { id: 7,  icon: "🎧", name: "音符拼写岛", time: 90, keyboard: true  },
  { id: 8,  icon: "📖", name: "句子藏宝图", time: 60, keyboard: false },
  { id: 9,  icon: "🔢", name: "声音排队队", time: 80, keyboard: false },
  { id: 10, icon: "🖼️", name: "图画小商店", time: 45, keyboard: false },
  { id: 11, icon: "🪄", name: "句子变魔法", time: 90, keyboard: false },
  { id: 12, icon: "🎲", name: "单词拼拼乐", time: 60, keyboard: false }
];

export const AGE_STAGES = {
  early: {
    id: "early",
    icon: "🌱",
    label: "启蒙期",
    range: "3–6 岁",
    desc: "免打字 · 慢速听音与看图 · 默认不限时",
    allowedLevels: [1, 2, 3, 6, 9, 10],
    defaultRate: 0.82,
    defaultUntimed: true,
    allowHints: true,
    timeScale: 1.35
  },
  lower: {
    id: "lower",
    icon: "🌸",
    label: "小学低段",
    range: "1–3 年级",
    desc: "12 关全开 · 拼写含贴心首字母提示",
    allowedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    defaultRate: 0.95,
    defaultUntimed: false,
    allowHints: true,
    timeScale: 1.0
  },
  upper: {
    id: "upper",
    icon: "🚀",
    label: "小学高段",
    range: "4–6 年级",
    desc: "12 关全开 · 强化短语与语境填空",
    allowedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    defaultRate: 1.0,
    defaultUntimed: false,
    allowHints: true,
    timeScale: 0.9
  },
  junior: {
    id: "junior",
    icon: "🎓",
    label: "初中进阶",
    range: "7–9 年级",
    desc: "紧凑限时 · 精准拼写无提示挑战",
    allowedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    defaultRate: 1.12,
    defaultUntimed: false,
    allowHints: false,
    timeScale: 0.8
  }
};

export const PETS = [
  { id: "bunny",   emoji: "🐰", name: "软萌小兔",   cost: 0,  cheers: ["加油呀！✨", "你一定行！💖", "小兔为你鼓掌！👏"] },
  { id: "unicorn", emoji: "🦄", name: "彩虹独角兽", cost: 15, cheers: ["魔法能量满格！🌈", "独角兽带你飞！✨", "太神奇啦！🦄"] },
  { id: "cat",     emoji: "🐱", name: "软糖布偶猫", cost: 25, cheers: ["喵呜～超聪明！🐾", "给你一朵小红花🌸", "记词小能手！🐱"] },
  { id: "panda",   emoji: "🐼", name: "团子小熊猫", cost: 40, cheers: ["滚滚为你打call！🎋", "稳稳拿下这一关！🐼", "太厉害啦！⭐"] },
  { id: "fox",     emoji: "🦊", name: "机灵小狐狸", cost: 60, cheers: ["反应真快呀！⚡", "连击继续冲！🔥", "小狐狸佩服你！🦊"] },
  { id: "dino",    emoji: "🦖", name: "乖巧小恐龙", cost: 80, cheers: ["吼吼～单词大王！👑", "今天也超努力！🦖", "无敌记词王！🏆"] }
];

export const THEMES = [
  { id: "pink",     name: "草莓彩虹", emoji: "🍓", swatch: "linear-gradient(135deg,#ffd6ea,#fff2c8,#cfeaff)", cost: 0 },
  { id: "lavender", name: "梦幻星紫", emoji: "🍇", swatch: "linear-gradient(135deg,#e3d4ff,#ffdff1,#d6e8ff)", cost: 20 },
  { id: "mint",     name: "薄荷青提", emoji: "🌿", swatch: "linear-gradient(135deg,#c9f7e4,#f3ffd6,#d4f1ff)", cost: 35 },
  { id: "cream",    name: "蜜桃奶油", emoji: "🍊", swatch: "linear-gradient(135deg,#ffe2c4,#fff4cc,#ffdce8)", cost: 50 }
];

export const MEDALS = [
  { id: "first_win",  icon: "🌟", name: "初次闯关",   desc: "完成任意 1 个关卡" },
  { id: "streak_5",   icon: "🔥", name: "5连击火花",  desc: "连续答对 5 题" },
  { id: "streak_10",  icon: "⚡", name: "10连击王者", desc: "连续答对 10 题" },
  { id: "words_50",   icon: "📖", name: "五十词小将", desc: "累计答对 50 词" },
  { id: "words_200",  icon: "👑", name: "百词大师",   desc: "累计答对 200 词" },
  { id: "checkin_3",  icon: "📅", name: "坚持小标兵", desc: "累计打卡 3 天" },
  { id: "checkin_7",  icon: "🏅", name: "七日成长星", desc: "累计打卡 7 天" },
  { id: "custom_wb",  icon: "✍️", name: "词库创作者", desc: "创建 1 个自定义词库" },
  { id: "mistake_ok", icon: "💪", name: "错题终结者", desc: "攻克 1 道错题" },
  { id: "endless_10", icon: "♾️", name: "无尽挑战者", desc: "无尽模式单次答对 10 题" }
];

export const PROFILE_AVATARS = ["🐰", "🦄", "🐱", "🐼", "🦊", "🐻", "🐥", "🦕", "🦁", "🐸"];
export const WORDBOOK_ICONS = ["📘", "🌈", "🐾", "🍎", "🚀", "🎸", "⚽", "🌸", "🧸", "🌍", "📚", "🦋"];

export const CLOZE_SENTENCES = [
            // Unit 1
            { sentence: "It's time for _____.", answer: "school", options: ["school", "cloud", "bread", "river"], tags: ["unit1"] },
            { sentence: "I want to make some new _____.", answer: "friends", options: ["friends", "lakes", "dishes", "toys"], tags: ["unit1"] },
            { sentence: "Make a _____ and follow it.", answer: "plan", options: ["plan", "snow", "pizza", "doctor"], tags: ["unit1"] },
            { sentence: "Let's _____ hard every day.", answer: "study", options: ["study", "drop", "rain", "sleep"], tags: ["unit1"] },
            // Unit 2
            { sentence: "I'm good at _____.", answer: "drawing", options: ["drawing", "snowing", "cooking", "leaving"], tags: ["unit2"] },
            { sentence: "We are _____ of you.", answer: "proud", options: ["proud", "cold", "long", "scared"], tags: ["unit2"] },
            { sentence: "The _____ can jump very high.", answer: "rabbit", options: ["rabbit", "tomato", "library", "spaceship"], tags: ["unit2"] },
            { sentence: "Take an _____ when it rains.", answer: "umbrella", options: ["umbrella", "engineer", "noodle", "road"], tags: ["unit2"] },
            // Unit 3
            { sentence: "Welcome to our school _____.", answer: "garden", options: ["garden", "holiday", "pizza", "phone"], tags: ["unit3"] },
            { sentence: "This place is for _____.", answer: "vegetables", options: ["vegetables", "dreams", "roads", "clouds"], tags: ["unit3"] },
            { sentence: "It's a _____ plant.", answer: "carrot", options: ["carrot", "chef", "beef", "museum"], tags: ["unit3"] },
            { sentence: "Grandpa grows _____ flowers here.", answer: "beautiful", options: ["beautiful", "difficult", "tired", "left"], tags: ["unit3"] },
            // Unit 4
            { sentence: "When it is _____, water becomes water vapour.", answer: "hot", options: ["hot", "cold", "old", "sad"], tags: ["unit4"] },
            { sentence: "You can find water in _____, lakes and seas.", answer: "rivers", options: ["rivers", "books", "clothes", "toys"], tags: ["unit4"] },
            { sentence: "Little by little, I become _____.", answer: "clouds", options: ["clouds", "sandwiches", "drivers", "parents"], tags: ["unit4"] },
            { sentence: "Where is the _____ from?", answer: "ice", options: ["ice", "goal", "chef", "job"], tags: ["unit4"] },
            // Unit 5
            { sentence: "I can help with _____.", answer: "cooking", options: ["cooking", "falling", "missing", "hiding"], tags: ["unit5"] },
            { sentence: "I can do the _____ after dinner.", answer: "dishes", options: ["dishes", "clouds", "goals", "dreams"], tags: ["unit5"] },
            { sentence: "I give my old _____ to people in need.", answer: "clothes", options: ["clothes", "rivers", "lakes", "pizzas"], tags: ["unit5"] },
            { sentence: "I am young and _____.", answer: "small", options: ["small", "famous", "difficult", "busy"], tags: ["unit5"] },
            // Unit 6
            { sentence: "How do you _____ today?", answer: "feel", options: ["feel", "cook", "grow", "call"], tags: ["unit6"] },
            { sentence: "I'm tired, but I'm _____.", answer: "happy", options: ["happy", "sad", "bad", "scared"], tags: ["unit6"] },
            { sentence: "It's OK to feel _____ sometimes.", answer: "unhappy", options: ["unhappy", "long", "hot", "famous"], tags: ["unit6"] },
            { sentence: "What _____ to you?", answer: "happened", options: ["happened", "planted", "tasted", "visited"], tags: ["unit6"] },
            // Unit 7
            { sentence: "What's your _____ job?", answer: "dream", options: ["dream", "cold", "left", "rain"], tags: ["unit7"] },
            { sentence: "My dream job is an _____.", answer: "engineer", options: ["engineer", "umbrella", "orange", "ice"], tags: ["unit7"] },
            { sentence: "Astronauts fly into space in a _____.", answer: "spaceship", options: ["spaceship", "carrot", "library", "dish"], tags: ["unit7"] },
            { sentence: "You can ask the _____ for help.", answer: "police officer", options: ["police officer", "tomato", "noodle", "leaf"], tags: ["unit7"] },
            // Unit 8
            { sentence: "How do we get to the _____?", answer: "library", options: ["library", "rain", "beef", "toy"], tags: ["unit8"] },
            { sentence: "Walk _____ Sunny Road.", answer: "along", options: ["along", "tired", "busy", "happy"], tags: ["unit8"] },
            { sentence: "Turn _____ at Garden Road.", answer: "left", options: ["left", "hot", "new", "sad"], tags: ["unit8"] },
            { sentence: "Stay here and _____ for Mum.", answer: "wait", options: ["wait", "grow", "draw", "taste"], tags: ["unit8"] },
            // Unit 9
            { sentence: "We get _____ for the Double Ninth Festival.", answer: "together", options: ["together", "different", "careful", "scared"], tags: ["unit9"] },
            { sentence: "The Spring Festival is Chinese New _____.", answer: "Year", options: ["Year", "Food", "Road", "Book"], tags: ["unit9"] },
            { sentence: "I _____ you so much!", answer: "miss", options: ["miss", "drop", "walk", "cook"], tags: ["unit9"] },
            { sentence: "Let's _____ the mountain this holiday.", answer: "climb", options: ["climb", "taste", "find", "fall"], tags: ["unit9"] },
            // Unit 10
            { sentence: "In China, long _____ mean long life.", answer: "noodles", options: ["noodles", "clouds", "parents", "rivers"], tags: ["unit10"] },
            { sentence: "There is some _____ on the bread.", answer: "beef", options: ["beef", "snow", "skill", "dream"], tags: ["unit10"] },
            { sentence: "They all _____ good.", answer: "taste", options: ["taste", "follow", "visit", "climb"], tags: ["unit10"] },
            { sentence: "Try _____ foods and learn about the world!", answer: "different", options: ["different", "scared", "left", "tired"], tags: ["unit10"] }
        ];

export const EMOJI_MAP = {
            'apple': '🍎', 'cat': '🐱', 'dog': '🐶', 'sun': '☀️', 'fish': '🐟',
            'bird': '🐦', 'tree': '🌳', 'book': '📖', 'star': '⭐', 'moon': '🌙',
            'happy': '😊', 'sad': '😢', 'big': '🐘', 'small': '🐭', 'hot': '🔥',
            'cold': '❄️', 'fast': '🏃', 'slow': '🐢', 'new': '✨', 'old': '🏚️',
            'run': '🏃', 'eat': '🍽️', 'sleep': '💤', 'read': '📚', 'write': '✏️',
            'sing': '🎤', 'jump': '🤸', 'swim': '🏊', 'fly': '🦅', 'walk': '🚶',
            'garden': '🌷', 'flower': '🌸', 'vegetable': '🥬', 'plant': '🌱',
            'beautiful': '🌈', 'tomato': '🍅', 'carrot': '🥕', 'leaf': '🍃',
            'water': '💧', 'grandpa': '👴', 'grandma': '👵', 'tea': '🍵',
            'cloud': '☁️', 'river': '🏞️', 'lake': '🌊', 'sea': '🌊',
            'rain': '🌧️', 'snow': '❄️', 'ice': '🧊', 'friend': '👫',
            'teacher': '👩‍🏫', 'school': '🏫', 'classmate': '🧑‍🎓',
            'food': '🍽️', 'noodle': '🍜', 'pizza': '🍕', 'sandwich': '🥪',
            'hot dog': '🌭', 'beef': '🥩', 'bread': '🍞', 'cake': '🎂',
            'meatball': '🍡', 'library': '📚', 'museum': '🏛️', 'road': '🛣️',
            'phone': '📱', 'rabbit': '🐰', 'umbrella': '☂️', 'player': '⚽',
            'dance': '💃', 'draw': '🎨', 'skate': '⛸️',
            // Unit 5
            'help': '🤝', 'cook': '🍳', 'do the dishes': '🍽️', 'clean the table': '🧹',
            'walk the dog': '🐕', 'young': '👶', 'clothes': '👕', 'toy': '🧸', 'drink water': '🥤',
            // Unit 6
            'excited': '🤩', 'scared': '😨', 'tired': '🥱', 'unhappy': '🙁', 'good': '👍', 'bad': '👎',
            // Unit 7
            'job': '💼', 'driver': '🚗', 'police officer': '👮', 'dream': '💭',
            'engineer': '👷', 'author': '✍️', 'doctor': '👨‍⚕️', 'chef': '👨‍🍳',
            'astronaut': '👨‍🚀', 'spaceship': '🚀',
            // Unit 8
            'parent': '👨‍👩‍👧', 'left': '⬅️', 'right': '➡️', 'mum': '👩', 'call': '📞', 'get lost': '🗺️',
            // Unit 9
            'celebrate': '🎉', 'climb the mountain': '🥾', 'Chinese New Year': '🧧',
            'the Spring Festival': '🧨', 'the Lantern Festival': '🏮',
            'the Double Ninth Festival': '🌼', 'get together': '👨‍👩‍👧‍👦',
            'holiday': '🏖️', 'dragon dance': '🐉',
            // Unit 10
            'world': '🌍', 'fish and chips': '🍟', 'flour': '🌾', 'taste': '😋'
        };

export const SENTENCE_ORDER = [
            { words: ["I", "want", "to", "speak", "English", "well"], correct: "I want to speak English well." },
            { words: ["Let's", "study", "hard"], correct: "Let's study hard." },
            { words: ["Let's", "play", "hard"], correct: "Let's play hard." },
            { words: ["I", "want", "to", "make", "some", "new", "friends"], correct: "I want to make some new friends." },
            { words: ["It's", "time", "for", "school"], correct: "It's time for school." },
            { words: ["We're", "back", "at", "school"], correct: "We're back at school." },
            { words: ["I", "want", "to", "read", "books"], correct: "I want to read books." },
            { words: ["Make", "a", "plan", "and", "follow", "it"], correct: "Make a plan and follow it." },
            { words: ["Everyone", "is", "special"], correct: "Everyone is special." },
            { words: ["I'm", "good", "at", "drawing"], correct: "I'm good at drawing." },
            { words: ["You", "are", "good", "at", "running"], correct: "You are good at running." },
            { words: ["We", "are", "proud", "of", "you"], correct: "We are proud of you." },
            { words: ["I'm", "proud", "of", "myself", "too"], correct: "I'm proud of myself too." },
            { words: ["What's", "wrong"], correct: "What's wrong?" },
            { words: ["You", "look", "unhappy"], correct: "You look unhappy." },
            { words: ["It", "doesn't", "matter"], correct: "It doesn't matter." },
            { words: ["I", "feel", "better", "now"], correct: "I feel better now." },
            { words: ["She", "is", "good", "at", "singing"], correct: "She is good at singing." },
            { words: ["Welcome", "to", "our", "school", "garden"], correct: "Welcome to our school garden." },
            { words: ["What's", "this"], correct: "What's this?" },
            { words: ["It's", "a", "carrot", "plant"], correct: "It's a carrot plant." },
            { words: ["What's", "that"], correct: "What's that?" },
            { words: ["It's", "a", "sunflower"], correct: "It's a sunflower." },
            { words: ["This", "place", "is", "for", "vegetables"], correct: "This place is for vegetables." },
            { words: ["Bees", "help", "the", "plants"], correct: "Bees help the plants." },
            { words: ["Let's", "help", "the", "plants", "too"], correct: "Let's help the plants too." },
            { words: ["Who", "likes", "strawberries"], correct: "Who likes strawberries?" },
            { words: ["Grandpa", "grows", "lots", "of", "strawberries", "for", "you"], correct: "Grandpa grows lots of strawberries for you!" },
            { words: ["Where", "is", "the", "ice", "from"], correct: "Where is the ice from?" },
            { words: ["It's", "from", "water", "vapour", "and", "water"], correct: "It's from water vapour and water." },
            { words: ["When", "it", "is", "hot", "water", "becomes", "water", "vapour"], correct: "When it is hot, water becomes water vapour." },
            { words: ["When", "it", "is", "cold", "water", "vapour", "becomes", "water"], correct: "When it is cold, water vapour becomes water." },
            { words: ["You", "can", "find", "me", "in", "rivers", "lakes", "and", "seas"], correct: "You can find me in rivers, lakes and seas." },
            { words: ["I", "can", "be", "rain", "or", "snow"], correct: "I can be rain or snow." },
            { words: ["I", "make", "plants", "grow"], correct: "I make plants grow." },
            { words: ["Little", "by", "little", "I", "become", "clouds"], correct: "Little by little, I become clouds." },
            { words: ["Can", "you", "see", "the", "changes", "of", "water"], correct: "Can you see the changes of water?" },
            { words: ["I", "can", "help", "with", "cooking"], correct: "I can help with cooking." },
            { words: ["I", "can", "do", "the", "dishes"], correct: "I can do the dishes." },
            { words: ["Let", "me", "help", "you"], correct: "Let me help you." },
            { words: ["I", "give", "my", "old", "clothes", "to", "people", "in", "need"], correct: "I give my old clothes to people in need." },
            { words: ["Don't", "worry", "your", "mum", "is", "coming"], correct: "Don't worry. Your mum is coming." },
            { words: ["I", "am", "young", "and", "small"], correct: "I am young and small." },
            { words: ["Take", "my", "seat", "please"], correct: "Take my seat, please." },
            { words: ["Would", "you", "please", "call", "our", "mum"], correct: "Would you please call our mum?" },
            { words: ["This", "time", "the", "ant", "helps", "the", "bird"], correct: "This time, the ant helps the bird." },
            { words: ["How", "do", "you", "feel"], correct: "How do you feel?" },
            { words: ["I'm", "happy"], correct: "I'm happy." },
            { words: ["I'm", "excited"], correct: "I'm excited." },
            { words: ["I'm", "scared"], correct: "I'm scared." },
            { words: ["It's", "OK", "to", "feel", "unhappy"], correct: "It's OK to feel unhappy." },
            { words: ["Bad", "feelings", "go", "away", "with", "sports"], correct: "Bad feelings go away with sports." },
            { words: ["I'm", "tired", "but", "I'm", "happy"], correct: "I'm tired, but I'm happy." },
            { words: ["What", "happened"], correct: "What happened?" },
            { words: ["I", "want", "to", "try", "the", "big", "wheel"], correct: "I want to try the big wheel." },
            { words: ["Feelings", "are", "feelings"], correct: "Feelings are feelings." },
            { words: ["What's", "your", "dream", "job"], correct: "What's your dream job?" },
            { words: ["My", "dream", "job", "is", "an", "engineer"], correct: "My dream job is an engineer." },
            { words: ["My", "dream", "job", "is", "a", "chef"], correct: "My dream job is a chef." },
            { words: ["I", "want", "to", "be", "a", "police", "officer"], correct: "I want to be a police officer." },
            { words: ["I", "want", "to", "be", "a", "doctor"], correct: "I want to be a doctor." },
            { words: ["Food", "brings", "people", "together"], correct: "Food brings people together." },
            { words: ["We", "call", "Chinese", "astronauts", "taikonauts"], correct: "We call Chinese astronauts taikonauts." },
            { words: ["They", "work", "and", "live", "in", "the", "Tiangong", "Space", "Station"], correct: "They work and live in the Tiangong Space Station." },
            { words: ["Astronauts", "fly", "into", "space", "in", "a", "spaceship"], correct: "Astronauts fly into space in a spaceship." },
            { words: ["How", "do", "we", "get", "to", "the", "library"], correct: "How do we get to the library?" },
            { words: ["How", "can", "we", "get", "to", "the", "museum"], correct: "How can we get to the museum?" },
            { words: ["Walk", "along", "Sunny", "Road"], correct: "Walk along Sunny Road." },
            { words: ["Turn", "left", "at", "Garden", "Road"], correct: "Turn left at Garden Road." },
            { words: ["The", "library", "is", "on", "your", "right"], correct: "The library is on your right." },
            { words: ["Don't", "get", "lost"], correct: "Don't get lost." },
            { words: ["We", "are", "lost"], correct: "We are lost." },
            { words: ["You", "can", "ask", "the", "police", "officer", "for", "help"], correct: "You can ask the police officer for help." },
            { words: ["Stay", "here", "and", "wait", "for", "Mum"], correct: "Stay here and wait for Mum." },
            { words: ["Don't", "forget", "to", "invite", "one", "parent", "to", "go", "with", "you"], correct: "Don't forget to invite one parent to go with you." },
            { words: ["Enjoy", "your", "visit"], correct: "Enjoy your visit!" },
            { words: ["Let's", "make", "a", "Chongyang", "cake"], correct: "Let's make a Chongyang cake." },
            { words: ["Let's", "pick", "some", "zhuyu", "in", "the", "garden"], correct: "Let's pick some zhuyu in the garden." },
            { words: ["We", "get", "together", "for", "the", "Double", "Ninth", "Festival"], correct: "We get together for the Double Ninth Festival!" },
            { words: ["The", "Spring", "Festival", "is", "in", "January", "or", "February"], correct: "The Spring Festival is in January or February." },
            { words: ["The", "Spring", "Festival", "is", "Chinese", "New", "Year"], correct: "The Spring Festival is Chinese New Year." },
            { words: ["How", "are", "you"], correct: "How are you?" },
            { words: ["When", "are", "you", "coming"], correct: "When are you coming?" },
            { words: ["See", "you", "soon"], correct: "See you soon." },
            { words: ["People", "put", "up", "the", "Spring", "Festival", "couplets", "on", "doors"], correct: "People put up the Spring Festival couplets on doors." },
            { words: ["Long", "time", "no", "see"], correct: "Long time no see." },
            { words: ["I", "miss", "you", "so", "much"], correct: "I miss you so much." },
            { words: ["Children", "get", "lucky", "red", "envelopes", "on", "New", "Year's", "Day"], correct: "Children get lucky red envelopes on New Year's Day." },
            { words: ["In", "China", "long", "noodles", "mean", "long", "life"], correct: "In China, long noodles mean long life." },
            { words: ["There", "is", "some", "beef", "on", "it"], correct: "There is some beef on it." },
            { words: ["Noodles", "from", "China"], correct: "Noodles from China." },
            { words: ["Pizzas", "from", "Italy"], correct: "Pizzas from Italy." },
            { words: ["They", "all", "taste", "good"], correct: "They all taste good." },
            { words: ["May", "I", "have", "one"], correct: "May I have one?" },
            { words: ["Which", "one", "do", "you", "like"], correct: "Which one do you like?" },
            { words: ["It's", "bread", "with", "a", "sausage"], correct: "It's bread with a sausage." },
            { words: ["Try", "different", "foods", "learn", "about", "the", "world"], correct: "Try different foods, learn about the world!" },
            { words: ["Foods", "around", "the", "world", "they", "all", "taste", "good"], correct: "Foods around the world, they all taste good!" }
        ];

export function guessEmoji(en) {
  const key = String(en || '').trim().toLowerCase();
  if (EMOJI_MAP[key]) return EMOJI_MAP[key];
  const extra = {
    banana: '🍌', orange: '🍊', grape: '🍇', strawberry: '🍓', watermelon: '🍉',
    milk: '🥛', egg: '🥚', rice: '🍚', cake: '🎂', cookie: '🍪',
    bus: '🚌', car: '🚗', train: '🚂', plane: '✈️', bike: '🚲',
    house: '🏠', home: '🏡', bed: '🛏️', chair: '🪑', desk: '🪑',
    pencil: '✏️', pen: '🖊️', bag: '🎒', clock: '⏰', music: '🎵',
    ball: '⚽', basketball: '🏀', tiger: '🐯', lion: '🦁', monkey: '🐒',
    elephant: '🐘', bear: '🐻', panda: '🐼', duck: '🦆', pig: '🐷',
    cow: '🐮', horse: '🐴', sheep: '🐑', bee: '🐝', butterfly: '🦋',
    red: '❤️', blue: '💙', green: '💚', yellow: '💛', purple: '💜',
    family: '👨‍👩‍👧‍👦', father: '👨', mother: '👩', sister: '👧', brother: '👦',
    summer: '☀️', winter: '⛄', spring: '🌱', autumn: '🍁', wind: '💨',
    mountain: '⛰️', park: '🏞️', zoo: '🦁', hospital: '🏥', shop: '🛍️',
    smile: '😄', cry: '😭', love: '💖', sleep: '😴', swim: '🏊'
  };
  return extra[key] || '';
}

export function parseBatchWords(text) {
  const lines = String(text || '').split(/\r?\n/);
  const result = [];
  const seen = new Set();
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    let en = '', zh = '', pos = '', sentence = '', emoji = '';

    if (line.includes('|')) {
      const parts = line.split('|').map(s => s.trim());
      en = parts[0] || '';
      zh = parts[1] || '';
      pos = parts[2] || '';
      sentence = parts[3] || '';
    } else if (/[\t,，:：=—–-]/.test(line) && !/^[a-zA-Z0-9\s'’-]+$/.test(line)) {
      const m = line.match(/^([a-zA-Z][a-zA-Z0-9\s'’.-]*?)\s*[\t,，:：=—–]+\s*(.+)$/);
      if (m) {
        en = m[1].trim();
        zh = m[2].trim();
      }
    }

    if (!en || !zh) {
      const m2 = line.match(/^([a-zA-Z][a-zA-Z0-9\s'’.-]*?)\s+([\u4e00-\u9fff（(【].*)$/);
      if (m2) {
        en = m2[1].trim();
        zh = m2[2].trim();
      }
    }

    if (zh) {
      const posMatch = zh.match(/^([a-z]+\.(?:\s*phr\.|\/[a-z]+\.)?)\s+(.+)$/i);
      if (posMatch && !pos) {
        pos = posMatch[1].trim();
        zh = posMatch[2].trim();
      }
    }

    en = en.slice(0, 80);
    zh = zh.slice(0, 80);
    pos = pos.slice(0, 24);
    sentence = sentence.slice(0, 160);
    if (!en || !zh) continue;
    const dedupKey = en.toLowerCase();
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    emoji = guessEmoji(en);
    result.push({ en, zh, pos, emoji, sentence });
    if (result.length >= 150) break;
  }
  return result;
}

export function encodeWordbookToken(wb) {
  const payload = {
    t: wb.title,
    i: wb.icon || '📘',
    w: (wb.words || []).map(x => [x.en, x.zh, x.pos || '', x.emoji || '', x.sentence || ''])
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return 'MONAJOY:' + btoa(bin);
}

export function decodeWordbookToken(token) {
  const clean = String(token || '').trim().replace(/^MONAJOY:/i, '');
  if (!clean) throw new Error('口令为空');
  const bin = atob(clean);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);
  const payload = JSON.parse(json);
  if (!payload || typeof payload.t !== 'string' || !Array.isArray(payload.w)) {
    throw new Error('词包口令格式无效');
  }
  const words = payload.w
    .filter(a => Array.isArray(a) && a[0] && a[1])
    .slice(0, 150)
    .map(a => ({
      en: String(a[0]).trim().slice(0, 80),
      zh: String(a[1]).trim().slice(0, 80),
      pos: String(a[2] || '').trim().slice(0, 24),
      emoji: String(a[3] || guessEmoji(a[0])).trim().slice(0, 16),
      sentence: String(a[4] || '').trim().slice(0, 160)
    }));
  if (words.length < 1) throw new Error('词包中没有有效单词');
  return {
    title: payload.t.trim().slice(0, 40) || '导入词库',
    icon: String(payload.i || '📘').slice(0, 16),
    words
  };
}
