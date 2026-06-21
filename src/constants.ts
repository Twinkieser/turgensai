export const translations = {
  en: {
    common: {
      bookNow: "Book Now",
      explore: "Explore Stays",
      welcome: "Turgensai — Escape into Nature",
      heroSub: "Experience luxury yurt living in the heart of Turgen Gorge.",
      location: "Turgen Gorge, Kazakhstan",
      priceFrom: "From {{price}} KZT / day",
      capacity: "{{count}} Guests",
      amenities: "Amenities",
      reviews: "Guest Reviews",
      contact: "Contact Us",
      admin: "Admin Console",
      lang: "English",
      yurt: "Yurt",
      aframe: "A-frame",
      tapchan: "Tapchan",
      bathhouse: "Saka Bath",
    },
    rooms: {
      type_yurt: "Traditional Luxury Yurt",
      type_aframe: "Modern A-frame House",
      type_tapchan: "Panoramic Tapchan",
      type_bathhouse: "Authentic Saka Bathhouse",
    }
  },
  ru: {
    common: {
      bookNow: "Забронировать",
      explore: "Наши варианты",
      welcome: "Тургенсай — отдых среди природы",
      heroSub: "Роскошные юрты и уютные домики в сердце Тургеньского ущелья.",
      location: "Тургеньское ущелье, Казахстан",
      priceFrom: "От {{price}} тг / день",
      capacity: "{{count}} гостей",
      amenities: "Удобства",
      reviews: "Отзывы",
      contact: "Контакты",
      admin: "Кабинет",
      lang: "Русский",
      yurt: "Юрта",
      aframe: "А-фрейм",
      tapchan: "Тапчан",
      bathhouse: "Сака монша",
    },
    rooms: {
      type_yurt: "Традиционная Люкс Юрта",
      type_aframe: "Современный А-фрейм",
      type_tapchan: "Панорамный Тапчан",
      type_bathhouse: "Аутентичная Сакская баня",
    }
  },
  kz: {
    common: {
      bookNow: "Брондау",
      explore: "Орындарды көру",
      welcome: "Түргенсай — табиғат аясындағы демалыс",
      heroSub: "Түрген шатқалының ортасындағы сәнді киіз үйлер.",
      location: "Түрген шатқалы, Қазақстан",
      priceFrom: "Күніне {{price}} тг бастап",
      capacity: "{{count}} адам",
      amenities: "Ыңғайлылықтар",
      reviews: "Пікірлер",
      contact: "Байланыс",
      admin: "Админ",
      lang: "Қазақша",
      yurt: "Киіз үй",
      aframe: "А-фрейм",
      tapchan: "Тапчан",
      bathhouse: "Сақ моншасы",
    },
    rooms: {
      type_yurt: "Сәнді киіз үй",
      type_aframe: "Заманауи А-фрейм",
      type_tapchan: "Панорамалық тапчан",
      type_bathhouse: "Нағыз сақ моншасы",
    }
  }
};

export const SEED_DATA = [
  {
    id: "yurt-15",
    type: "yurt",
    category: "standard",
    title: { en: "15-Person Traditional Yurt", ru: "Юрта на 15 человек", kz: "15 адамдық киіз үй" },
    description: { en: "Perfect for medium-sized groups. Includes kazan, grill, and samovar.", ru: "Идеально для средних групп. В стоимость входит казан, мангал и самаурын.", kz: "Орташа топтарға өте ыңғайлы. Бағасына қазан, мангал және самаурын кіреді." },
    price: 55000,
    capacity: 15,
    amenities: ["Kazan & Grill", "Samovar", "Traditional interior"],
    images: ["https://images.unsplash.com/photo-1541842603094-1a22f7cc82df?auto=format&fit=crop&q=80&w=2670"],
    quantity: 4
  },
  {
    id: "yurt-25",
    type: "yurt",
    category: "large",
    title: { en: "25-Person Heritage Yurt", ru: "Юрта на 25 человек", kz: "25 адамдық киіз үй" },
    description: { en: "Spacious yurt for large gatherings. Includes cooking equipment.", ru: "Просторная юрта для больших компаний. Казан, мангал и самаурын включены.", kz: "Үлкен топтарға арналған кең киіз үй. Қазан, мангал және самаурын кіреді." },
    price: 80000,
    capacity: 25,
    amenities: ["Kazan & Grill", "Samovar", "Nomadic decor"],
    images: ["https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=2670"],
    quantity: 5
  },
  {
    id: "yurt-40",
    type: "yurt",
    category: "premium",
    title: { en: "40-Person Grand Yurt", ru: "Юрта на 40 человек", kz: "40 адамдық киіз үй" },
    description: { en: "Impressive grand yurt for large events and celebrations.", ru: "Впечатляющая большая юрта для торжеств и мероприятий.", kz: "Мерекелер мен іс-шараларға арналған әсерлі үлкен киіз үй." },
    price: 90000,
    capacity: 40,
    amenities: ["Kazan & Grill", "Samovar", "Audio-ready"],
    images: ["https://images.unsplash.com/photo-1510312521199-8cf07310327f?auto=format&fit=crop&q=80&w=2670"],
    quantity: 2
  },
  {
    id: "yurt-60",
    type: "yurt",
    category: "event",
    title: { en: "60-Person Event Pavilion", ru: "Юрта на 60 человек", kz: "60 адамдық киіз үй" },
    description: { en: "The peak of luxury and space for the grandest celebrations.", ru: "Пик роскоши и пространства для самых величественных торжеств.", kz: "Ең салтанатты мерекелерге арналған сәнділік пен кеңістіктің шыңы." },
    price: 110000,
    capacity: 60,
    amenities: ["Maximum space", "Event furniture", "High peaks"],
    images: ["https://images.unsplash.com/photo-1541842603094-1a22f7cc82df?auto=format&fit=crop&q=80&w=2670"],
    quantity: 1
  },
  {
    id: "aframe-luxury",
    type: "a-frame",
    category: "villa",
    title: { en: "Woodland A-Frame Cabin", ru: "А-фрейм домик (до 5 чел)", kz: "А-фрейм үйі (5 адамға дейін)" },
    description: { en: "Modern triangle house in the pine forest. Comfort in the wild.", ru: "Современный треугольный домик в сосновом лесу. Комфорт в дикой природе.", kz: "Қарағайлы ормандағы заманауи үшбұрышты үй. Жабайы табиғаттағы жайлылық." },
    price: 50000,
    capacity: 5,
    amenities: ["Panoramic windows", "Forest view", "Kitchenette"],
    images: [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=2670",
      "https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&q=80&w=2670",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=2670"
    ],
    quantity: 2
  },
  {
    id: "tapchan-vip",
    type: "tapchan",
    category: "vip",
    title: { en: "VIP Closed Tapchan", ru: "VIP Тапчан (15 чел)", kz: "VIP Тапчан (15 адам)" },
    description: { en: "Private relaxation platform. Perfect for families.", ru: "Личная площадка для отдыха. Идеально для семей.", kz: "Жеке демалыс алаңы. Отбасыларға өте ыңғайлы." },
    price: 35000,
    capacity: 15,
    amenities: ["River sounds", "Comfortable seating"],
    images: ["https://images.unsplash.com/photo-1515224526905-51c7d77c7bb8?auto=format&fit=crop&q=80&w=2670"],
    quantity: 3
  },
  {
    id: "tapchan-open",
    type: "tapchan",
    category: "standard",
    title: { en: "Classic Open Tapchan", ru: "Открытый Тапчан (15 чел)", kz: "Ашық Тапчан (15 адам)" },
    description: { en: "Experience the fresh mountain breeze while you relax.", ru: "Наслаждайтесь свежим горным бризом во время отдыха.", kz: "Демалу кезінде таудың таза самал желін тамашалаңыз." },
    price: 28000,
    capacity: 15,
    amenities: ["Mountain air", "Picnic friendly"],
    images: ["https://images.unsplash.com/photo-1444131470579-081af04b3cfc?auto=format&fit=crop&q=80&w=2670"],
    quantity: 5
  },
  {
    id: "bathhouse-saka",
    type: "bathhouse",
    category: "exclusive",
    title: { en: "Saka Bathhouse (Full Session)", ru: "Сакская баня (Сессия)", kz: "Сақ моншасы (Сессия)" },
    description: { en: "The ultimate ancient purification experience. Includes spa treatments, tea, and dining.", ru: "Древний ритуал очищения. Включает парение, чан, сирне и чайную церемонию.", kz: "Ежелгі тазару рәсімі. Булауды, чанды, сірнені және шай рәсімін қамтиды." },
    price: 190000,
    capacity: 10,
    amenities: ["Vat/Tub", "Steaming masters", "Full meal (Sirne)", "Herbal tea"],
    images: ["https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&q=80&w=2670"],
    quantity: 1
  }
];

export const SERVICES_DATA = [
  {
    id: "fishing",
    title: { en: "Fishing (Trout)", ru: "Рыбалка (Форель)", kz: "Балық аулау (Форель)" },
    price: "5000 KZT / kg",
    items: [
      { name: { en: "Cleaning", ru: "Тазалау", kz: "Тазалау" }, price: "200 KZT" },
      { name: { en: "Frying", ru: "Қуыру", kz: "Қуыру" }, price: "500 KZT" },
      { name: { en: "Rod Rental", ru: "Қармақ алу", kz: "Қармақ алу" }, price: "500 KZT" }
    ]
  },
  {
    id: "horseback",
    title: { en: "Horseback Riding", ru: "Конные прогулки", kz: "Атпен серуендеу" },
    price: "1500 KZT / lap",
    items: [
      { name: { en: "Pony Lap", ru: "Пони (бір айналым)", kz: "Пони (бір айналым)" }, price: "1500 KZT" },
      { name: { en: "1 Hour Ride", ru: "Серуендеу (1 сағат)", kz: "Серуендеу (1 сағат)" }, price: "10000 KZT" }
    ]
  },
  {
    id: "bathhouse-extra",
    title: { en: "Extra Wellness", ru: "Дополнительный сервис", kz: "Қосымша қызметтер" },
    price: "Varies",
    items: [
      { name: { en: "Disposable Set", ru: "Бір реттік жиынтық", kz: "Бір реттік жиынтық" }, price: "2500 KZT" },
      { name: { en: "Dishware Set (Deposit)", ru: "Ыдыс-аяқ (Депозит)", kz: "Ыдыс-аяқ (Депозит)" }, price: "10000 KZT" }
    ]
  }
];
