// Phone brands by level range
const BRANDS = [
  {name:'Nokia',img:'📱',minLv:1},{name:'Samsung',img:'📲',minLv:3},
  {name:'Xiaomi',img:'📱',minLv:5},{name:'iPhone',img:'📲',minLv:8},
  {name:'Huawei',img:'📱',minLv:12},{name:'Google Pixel',img:'📲',minLv:16},
  {name:'OnePlus',img:'📱',minLv:20},{name:'Sony',img:'📲',minLv:24}
];

// All possible problems (20+)
const PROBLEMS = [
  {id:'cracked_screen',name:"Ekran singan",icon:'💔',tool:'screwdriver',part:'screen',difficulty:1,timeBonus:15},
  {id:'dead_battery',name:"Batareya o'lgan",icon:'🪫',tool:'screwdriver',part:'battery',difficulty:1,timeBonus:12},
  {id:'water_damage',name:"Suv tushgan",icon:'💧',tool:'hairdryer',part:null,difficulty:2,timeBonus:20},
  {id:'camera_broken',name:"Kamera ishlamaydi",icon:'📷',tool:'screwdriver',part:'camera',difficulty:2,timeBonus:18},
  {id:'virus',name:"Virus tushgan",icon:'🦠',tool:'antivirus',part:null,difficulty:1,timeBonus:10},
  {id:'speaker_dead',name:"Dinamik ovozi yo'q",icon:'🔇',tool:'screwdriver',part:'speaker',difficulty:2,timeBonus:15},
  {id:'mic_broken',name:"Mikrofon buzilgan",icon:'🎤',tool:'screwdriver',part:'microphone',difficulty:2,timeBonus:16},
  {id:'charge_port',name:"Zaryad port singan",icon:'🔌',tool:'soldering',part:'chargeport',difficulty:3,timeBonus:22},
  {id:'sim_reader',name:"SIM o'qilmaydi",icon:'💳',tool:'screwdriver',part:null,difficulty:2,timeBonus:14},
  {id:'home_btn',name:"Home tugma singan",icon:'⏺️',tool:'screwdriver',part:null,difficulty:1,timeBonus:10},
  {id:'touch_fail',name:"Sensor ishlamaydi",icon:'👆',tool:'screwdriver',part:'screen',difficulty:3,timeBonus:20},
  {id:'wifi_broken',name:"WiFi ishlamaydi",icon:'📶',tool:'soldering',part:null,difficulty:3,timeBonus:18},
  {id:'bluetooth',name:"Bluetooth buzilgan",icon:'🔵',tool:'soldering',part:null,difficulty:3,timeBonus:16},
  {id:'gps_fail',name:"GPS ishlamaydi",icon:'🛰️',tool:'soldering',part:null,difficulty:3,timeBonus:20},
  {id:'overheat',name:"Qizib ketadi",icon:'🌡️',tool:'hairdryer',part:'battery',difficulty:2,timeBonus:18},
  {id:'fingerprint',name:"Barmoq izi buzilgan",icon:'👆',tool:'screwdriver',part:null,difficulty:4,timeBonus:25},
  {id:'faceid',name:"Face ID ishlamaydi",icon:'👤',tool:'screwdriver',part:'camera',difficulty:4,timeBonus:25},
  {id:'power_btn',name:"Power tugma singan",icon:'⏻',tool:'screwdriver',part:null,difficulty:2,timeBonus:14},
  {id:'volume_btn',name:"Ovoz tugmasi buzilgan",icon:'🔊',tool:'screwdriver',part:null,difficulty:2,timeBonus:12},
  {id:'screen_flicker',name:"Ekran miltillaydi",icon:'✨',tool:'screwdriver',part:'screen',difficulty:3,timeBonus:20},
  {id:'back_cracked',name:"Orqa panel singan",icon:'🔲',tool:'screwdriver',part:null,difficulty:1,timeBonus:12},
  {id:'headphone_jack',name:"Quloqchin port singan",icon:'🎧',tool:'soldering',part:null,difficulty:2,timeBonus:14},
  {id:'slow_phone',name:"Telefon sekin ishlaydi",icon:'🐌',tool:'antivirus',part:null,difficulty:1,timeBonus:10},
  {id:'no_signal',name:"Signal yo'q",icon:'📵',tool:'soldering',part:null,difficulty:4,timeBonus:22}
];

// Shop items
const SHOP_ITEMS = {
  parts: [
    {id:'screen',name:"Ekran",icon:'📺',price:50,desc:"Singan ekranni almashtirish"},
    {id:'battery',name:"Batareya",icon:'🔋',price:40,desc:"Yangi batareya"},
    {id:'camera',name:"Kamera moduli",icon:'📸',price:80,desc:"Kamera almashtirish"},
    {id:'speaker',name:"Dinamik",icon:'🔈',price:35,desc:"Dinamik almashtirish"},
    {id:'microphone',name:"Mikrofon",icon:'🎙️',price:45,desc:"Mikrofon almashtirish"},
    {id:'chargeport',name:"Zaryad port",icon:'🔌',price:60,desc:"Zaryad portini almashtirish"}
  ],
  tools: [
    {id:'screwdriver',name:"Tornavida",icon:'🪛',price:0,desc:"Asosiy asbob",owned:true},
    {id:'hairdryer',name:"Fen (quritgich)",icon:'💨',price:100,desc:"Namlikni quritish"},
    {id:'soldering',name:"Lehimlash stantsiyasi",icon:'🔥',price:250,desc:"Plata ta'mirlash"},
    {id:'antivirus',name:"Antivirus dastur",icon:'🛡️',price:150,desc:"Viruslarni tozalash"},
    {id:'microscope',name:"Mikroskop",icon:'🔬',price:500,desc:"+10% sifat bonusi"},
    {id:'multimeter',name:"Multimetr",icon:'⚡',price:300,desc:"Diagnostika tezligi +20%"}
  ],
  workshop: [
    {id:'desk_lamp',name:"Stol chiroq",icon:'💡',price:200,desc:"Yaxshiroq ko'rish"},
    {id:'ac_unit',name:"Konditsioner",icon:'❄️',price:400,desc:"Mijoz kutish +10s"},
    {id:'sign',name:"Reklama banner",icon:'🪧',price:350,desc:"Ko'proq mijoz"},
    {id:'chair',name:"Qulay stul",icon:'💺',price:150,desc:"Tuzatish tezligi +10%"},
    {id:'tv',name:"Kutish TV",icon:'📺',price:500,desc:"Mijoz sabri +15s"},
    {id:'coffee',name:"Kofe mashina",icon:'☕',price:300,desc:"Kundalik bonus x2"}
  ]
};

// Upgrades
const UPGRADES = [
  {id:'speed',name:"Tuzatish tezligi",icon:'⚡',maxLv:10,baseCost:100,mult:1.5,desc:"Har level +10% tezlik"},
  {id:'quality',name:"Sifat",icon:'⭐',maxLv:10,baseCost:120,mult:1.5,desc:"Har level +5% bonus pul"},
  {id:'patience',name:"Mijoz sabri",icon:'⏳',maxLv:10,baseCost:80,mult:1.4,desc:"Har level +5s vaqt"},
  {id:'reputation',name:"Obro'",icon:'👑',maxLv:10,baseCost:150,mult:1.6,desc:"VIP mijozlar ehtimoli +10%"},
  {id:'multitask',name:"Ko'p ish",icon:'🔄',maxLv:5,baseCost:500,mult:2,desc:"Bir vaqtda 2 telefon"},
  {id:'haggle',name:"Narx kelishuv",icon:'💰',maxLv:10,baseCost:100,mult:1.5,desc:"+10% daromad"}
];

// Customer names
const CUSTOMERS = [
  "Anvar","Dilshod","Gulnora","Jasur","Kamola","Laziz","Madina","Nodir",
  "Ozoda","Rustam","Sarvar","Tohir","Umida","Vali","Yulduz","Zafar",
  "Bobur","Feruza","Hamid","Iroda","Jamshid","Komil","Lola","Mansur"
];
const AVATARS = ['👨','👩','👴','👵','🧑','👨‍💼','👩‍💼','🧔','👲','🧕','👨‍🔧','👩‍🎓','👨‍💻','👩‍🏫'];

// Missions
const MISSIONS = [
  {id:'fix5',name:"5 ta telefon tuzat",icon:'🔧',target:5,reward:200,type:'fix'},
  {id:'fix10',name:"10 ta telefon tuzat",icon:'🔧',target:10,reward:500,type:'fix'},
  {id:'virus3',name:"3 ta virusli telefonni tozala",icon:'🦠',target:3,reward:300,type:'virus'},
  {id:'fast3',name:"3 ta telefonni tez tuzat",icon:'⚡',target:3,reward:250,type:'fast'},
  {id:'earn1000',name:"1000$ ishla",icon:'💰',target:1000,reward:400,type:'earn'},
  {id:'samsung5',name:"5 ta Samsung tuzat",icon:'📲',target:5,reward:350,type:'brand_Samsung'},
  {id:'iphone3',name:"3 ta iPhone tuzat",icon:'📱',target:3,reward:500,type:'brand_iPhone'},
  {id:'screen5',name:"5 ta ekran almshtir",icon:'📺',target:5,reward:300,type:'part_screen'},
  {id:'perfect3',name:"3 ta mukammal tuzatish",icon:'⭐',target:3,reward:400,type:'perfect'}
];

// Level XP requirements
function xpForLevel(lv) { return Math.floor(100 * Math.pow(1.3, lv - 1)); }

// Daily bonus rewards
const DAILY_REWARDS = [50, 75, 100, 150, 100, 125, 300];
