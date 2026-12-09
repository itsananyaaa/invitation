import {
  demo,
  weddingConfigSchema,
  type WeddingConfig,
} from "./wedding.schema";

const rawWeddingConfig = {
  couple: {
    bride: {
      display: "Smrithi",
      ml: { text: "സ്മൃതി", verified: false },
    },
    groom: {
      display: "Ved",
      ml: { text: "വേദ്", verified: false },
    },
    welcomeLine:
      "Two hearts, one auspicious dawn. With the blessings of our families, we invite you to celebrate our wedding at Guruvayur.",
    templeInvitationLine:
      "In the serene morning light before Guruvayur Sree Krishna Temple, our families gather to bless a lifelong journey.",
    closingLine:
      "With love and gratitude, we look forward to welcoming you with warm lamps and shared blessings.",
  },
  families: {
    bride: {
      father: demo(
        "Shri. Madhavan Nair",
        "Bride's family",
        "wedding.config.ts -> families.bride.father"
      ),
      mother: demo(
        "Smt. Vasundhara Devi",
        "Bride's family",
        "wedding.config.ts -> families.bride.mother"
      ),
      eldersLine: "Together with the blessings of our elders and loved ones",
      isPlaceholder: false,
    },
    groom: {
      father: demo(
        "Shri. Narayanan Menon",
        "Groom's family",
        "wedding.config.ts -> families.groom.father"
      ),
      mother: demo(
        "Smt. Sumathi Menon",
        "Groom's family",
        "wedding.config.ts -> families.groom.mother"
      ),
      eldersLine: "Together with the blessings of our elders and loved ones",
      isPlaceholder: false,
    },
  },
  schedule: {
    timezone: "Asia/Kolkata",
    mode: "demo",
    muhurtham: {
      startISO: demo(
        "2027-02-07T09:15:00+05:30",
        "Couple & Astrologer",
        "wedding.config.ts -> schedule.muhurtham.startISO"
      ),
      endISO: demo(
        "2027-02-07T10:15:00+05:30",
        "Couple & Astrologer",
        "wedding.config.ts -> schedule.muhurtham.endISO"
      ),
      demo: false,
    },
  },
  venue: {
    name: "Guruvayur Sree Krishna Temple",
    ml: { text: "ഗുരുവായൂർ", verified: false },
    addressLines: ["East Nada", "Guruvayur, Thrissur", "Kerala 680101, India"],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Guruvayur+Sree+Krishna+Temple+Guruvayur+Kerala",
    celebrationVenue: {
      name: demo(
        "Sree Krishna Kalyana Mandapam",
        "Couple / Families",
        "wedding.config.ts -> venue.celebrationVenue.name"
      ),
      addressLines: [
        "East Nada, Near Manjulal",
        "Guruvayur, Thrissur, Kerala 680101",
      ],
      mapsUrl: null,
      isPlaceholder: false,
    },
    travelNotes: [
      {
        id: "arrival-timing",
        title: "Morning Muhurtham Arrival",
        body: "Ceremonies at Guruvayur take place in the morning hours. Guests are kindly requested to arrive early to settle comfortably before the auspicious muhurtham.",
        verified: true,
      },
      {
        id: "temple-dress-code",
        title: "Traditional Temple Dress Code (Confirm with Devaswom)",
        body: "Many families note that Guruvayur Temple enforces traditional attire inside the temple complex (mundu with melmundu/angavastram for men; saree, set-mundu, or modest churidar with dupatta for women; electronic devices and leather items may be restricted). Confirm current guidelines with the Guruvayur Devaswom before travel.",
        verified: false,
      },
      {
        id: "entry-rules",
        title: "Temple Entry & Party Guidelines (Confirm with Devaswom)",
        body: "Entry rules and wedding party limits at the temple mandapam are governed by Guruvayur Devaswom and may vary. Please confirm the latest guidelines with the families before arrival.",
        verified: false,
      },
    ],
    templeCapacityNote: {
      show: false,
      text: "Temple mandapam wedding parties may be subject to Devaswom capacity limits; the wider Sadya and evening reception take place at our separate celebration venue.",
    },
  },
  contact: {
    phone: {
      display: demo(
        "+91 98470 55108",
        "Family Coordinator",
        "wedding.config.ts -> contact.phone.display"
      ),
      tel: demo(
        "+919847055108",
        "Family Coordinator",
        "wedding.config.ts -> contact.phone.tel"
      ),
      isPlaceholder: false,
    },
    whatsapp: {
      number: null,
      verified: false,
      label: "Family Desk",
    },
  },
  events: [
    {
      id: "nischayam",
      title: { en: "Nischayam", ml: { text: "നിശ്ചയം", verified: false } },
      meaning: "Formal betrothal and exchange of auspicious trays",
      description:
        "In many Kerala families, the families exchange betel leaves, coconut, and flowers on kasavu cloth to formally affirm the wedding date.",
      startISO: demo(
        "2027-01-24T10:30:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[nischayam].startISO"
      ),
      endISO: demo(
        "2027-01-24T12:30:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[nischayam].endISO"
      ),
      venueRef: "celebration",
      dressCode: "Cream kasavu saree or pastel silk; mundu with crisp shirt",
      swatches: [
        { name: "Kasavu Ivory", hex: "#FFF8E9" },
        { name: "Antique Gold", hex: "#C49A45" },
        { name: "Deep Crimson", hex: "#651C27" },
      ],
      tintHex: "#651C27",
      image: "/images/events/nischayam.png",
      optional: true,
      visible: true,
      highlights: [
        "Lagna Patrika reading & auspicious date affirmation",
        "Mothiram Maattal (ring exchange) with elders' blessings",
        "Ashtamangalyam & betel-leaf dakshina presentation",
      ],
    },
    {
      id: "preparations",
      title: { en: "Family Celebrations" },
      meaning: "Evening welcome, floral garlands, and blessing lamps",
      description:
        "Relatives gather in the courtyard with brass urulis, fresh jasmine strands, and warm light on the eve of the wedding.",
      startISO: demo(
        "2027-02-06T16:30:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[preparations].startISO"
      ),
      endISO: demo(
        "2027-02-06T20:00:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[preparations].endISO"
      ),
      venueRef: "celebration",
      dressCode: "Festive Kerala handloom, soft sandalwood or emerald tones",
      swatches: [
        { name: "Warm Sand", hex: "#D9C5A0" },
        { name: "Kerala Green", hex: "#344B35" },
        { name: "Champagne Gold", hex: "#E6C98A" },
      ],
      tintHex: "#344B35",
      image: "/images/events/preparations.png",
      optional: false,
      visible: true,
      highlights: [
        "Manjal Neattu (Haldi) turmeric & sandalwood blessing",
        "Courtyard Nilavilakku lighting with fresh jasmine strands",
        "Family welcome over warm snacks and traditional music",
      ],
    },
    {
      id: "muhurtham",
      title: {
        en: "Muhurtham",
        ml: { text: "മുഹൂർത്തം", verified: false },
      },
      meaning: "Tying of the thali before the lit nilavilakku",
      description:
        "At the astrologically chosen morning hour near Guruvayur, the couple exchanges garlands and begins married life in the warmth of the sacred lamp.",
      startISO: demo(
        "2027-02-07T09:15:00+05:30",
        "Couple & Astrologer",
        "wedding.config.ts -> events[muhurtham].startISO"
      ),
      endISO: demo(
        "2027-02-07T10:15:00+05:30",
        "Couple & Astrologer",
        "wedding.config.ts -> events[muhurtham].endISO"
      ),
      venueRef: "temple",
      dressCode:
        "Cream kasavu saree or silk saree with jasmine; kasavu mundu with melmundu",
      swatches: [
        { name: "Kasavu Ivory", hex: "#FFF8E9" },
        { name: "Antique Gold", hex: "#C49A45" },
        { name: "Timber Brown", hex: "#493022" },
      ],
      tintHex: "#C49A45",
      image: "/images/events/muhurtham.png",
      optional: false,
      visible: true,
      highlights: [
        "Varane Aanayikkal & Madhuparkam groom welcome",
        "Thalikettu — tying the sacred Thali at the auspicious hour",
        "Pudavakoda (kasavu saree gift) & Malakal Charthal garlands",
      ],
      capacityNote:
        "Temple wedding party limits may apply per Devaswom guidelines; confirm final attendance details with the families.",
    },
    {
      id: "sadya",
      title: { en: "Kalyana Sadya" },
      meaning: "Traditional vegetarian feast served on banana leaf",
      description:
        "Following the morning ceremony, guests gather at the celebration hall for a multi-course Kerala feast ending with warm payasam.",
      startISO: demo(
        "2027-02-07T11:30:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[sadya].startISO"
      ),
      endISO: demo(
        "2027-02-07T14:00:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[sadya].endISO"
      ),
      venueRef: "celebration",
      dressCode: "Traditional Kerala attire comfortable for the midday feast",
      swatches: [
        { name: "Kerala Green", hex: "#344B35" },
        { name: "Kasavu Ivory", hex: "#FFF8E9" },
        { name: "Warm Sand", hex: "#D9C5A0" },
      ],
      tintHex: "#344B35",
      image: "/images/events/sadya.png",
      optional: false,
      visible: true,
      highlights: [
        "19-course vegetarian feast served on tender plantain leaf",
        "Upperi, Avial, Olan, Erissery, Sambar & Parippu with ghee",
        "Crowned with warm Ada Pradhaman & Palada Payasam",
      ],
    },
    {
      id: "reception",
      title: { en: "Evening Reception" },
      meaning: "Music, dinner, and unhurried fellowship with friends",
      description:
        "An evening gathering at the celebration hall with warm lamp light, music, and time to greet the newlyweds.",
      startISO: demo(
        "2027-02-07T17:30:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[reception].startISO"
      ),
      endISO: demo(
        "2027-02-07T21:00:00+05:30",
        "Couple / Families",
        "wedding.config.ts -> events[reception].endISO"
      ),
      venueRef: "celebration",
      dressCode: "Silk sarees, handloom ensembles, or formal evening wear",
      swatches: [
        { name: "Dark Maroon", hex: "#310E17" },
        { name: "Deep Crimson", hex: "#651C27" },
        { name: "Champagne Gold", hex: "#E6C98A" },
      ],
      tintHex: "#310E17",
      image: "/images/events/reception.png",
      optional: false,
      visible: true,
      highlights: [
        "Brass Uruli candlelit courtyard reception",
        "Classical Nadaswaram & acoustic sitar-flute recital",
        "Unhurried portraits and heartfelt fellowship with guests",
      ],
    },
  ],
  story: [
    {
      id: "moment-1",
      title: demo(
        "First Coffee in Fort Kochi",
        "Smrithi & Ved",
        "wedding.config.ts -> story[0].title"
      ),
      dateLabel: demo(
        "Autumn 2023 · Fort Kochi",
        "Smrithi & Ved",
        "wedding.config.ts -> story[0].dateLabel"
      ),
      copy: demo(
        "What began as a quick hello under the rain trees near Princess Street turned into three unhurried hours over warm filter coffee, shared books, and easy laughter as the sea breeze rolled in.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[0].copy"
      ),
      isSample: false,
      photos: [
        {
          src: "/images/events/nischayam.png",
          alt: "Auspicious brass engagement uruli with betel leaves and jasmine blossoms on kasavu cloth",
          caption: "Fort Kochi — Where our story began",
          isPlaceholder: false,
        },
      ],
    },
    {
      id: "moment-2",
      title: demo(
        "Monsoon Rains & Evening Calls",
        "Smrithi & Ved",
        "wedding.config.ts -> story[1].title"
      ),
      dateLabel: demo(
        "Monsoon 2024 · Across Miles",
        "Smrithi & Ved",
        "wedding.config.ts -> story[1].dateLabel"
      ),
      copy: demo(
        "Through long workdays and busy cities, late-evening calls while Kerala monsoons drummed on tin roofs turned distance into our favorite quiet ritual of checking in and planning tomorrow.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[1].copy"
      ),
      isSample: false,
      photos: [
        {
          src: "/images/events/preparations.png",
          alt: "Polished brass uruli and kindi with floating white jasmine on a teakwood table",
          caption: "Monsoon evenings & long talks",
          isPlaceholder: false,
        },
      ],
    },
    {
      id: "moment-3",
      title: demo(
        "Backwaters & Sunset Promises",
        "Smrithi & Ved",
        "wedding.config.ts -> story[2].title"
      ),
      dateLabel: demo(
        "January 2025 · Alappuzha",
        "Smrithi & Ved",
        "wedding.config.ts -> story[2].dateLabel"
      ),
      copy: demo(
        "Along palm-lined canals shimmering gold at dusk, we realized how effortlessly our dreams, humour, and values echoed each other — and promised our next journey would be together.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[2].copy"
      ),
      isSample: false,
      photos: [
        {
          src: "/images/events/reception.png",
          alt: "Ornate antique brass Kerala lamp surrounded by jasmine garlands and rose petals",
          caption: "Golden dusk by the backwaters",
          isPlaceholder: false,
        },
      ],
    },
    {
      id: "moment-4",
      title: demo(
        "Two Families Gather in Thrissur",
        "Smrithi & Ved",
        "wedding.config.ts -> story[3].title"
      ),
      dateLabel: demo(
        "Winter 2025 · Thrissur",
        "Smrithi & Ved",
        "wedding.config.ts -> story[3].dateLabel"
      ),
      copy: demo(
        "When our parents met at the ancestral nalukettu over warm ada pradhaman, banana chips, and old family stories, two households blended within minutes like lifelong neighbours.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[3].copy"
      ),
      isSample: false,
      photos: [
        {
          src: "/images/events/sadya.png",
          alt: "Traditional Kerala Sadya banana leaf feast with golden brass lamps",
          caption: "Both families over warm payasam",
          isPlaceholder: false,
        },
      ],
    },
    {
      id: "moment-5",
      title: demo(
        "Weaving Kasavu & Temple Bells",
        "Smrithi & Ved",
        "wedding.config.ts -> story[4].title"
      ),
      dateLabel: demo(
        "Spring 2026 · Chendamangalam",
        "Smrithi & Ved",
        "wedding.config.ts -> story[4].dateLabel"
      ),
      copy: demo(
        "Walking beside handloom weavers to pick ivory cotton bordered in pure gold kasavu zari made every detail feel deeply rooted in the artistry and warmth of Kerala.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[4].copy"
      ),
      isSample: false,
      photos: [
        {
          src: "/images/events/preparations.png",
          alt: "Polished brass uruli and kindi with jasmine garlands",
          caption: "Handloom kasavu & wedding preparations",
          isPlaceholder: false,
        },
      ],
    },
    {
      id: "moment-6",
      title: demo(
        "Auspicious Nischayam",
        "Smrithi & Ved",
        "wedding.config.ts -> story[5].title"
      ),
      dateLabel: demo(
        "Autumn 2026 · Elders' Blessing",
        "Smrithi & Ved",
        "wedding.config.ts -> story[5].dateLabel"
      ),
      copy: demo(
        "Before the lit nilavilakku and ashtamangalyam, our elders exchanged the formal wedding lagna patrika and blessed the auspicious February morning for our union.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[5].copy"
      ),
      isSample: false,
      photos: [
        {
          src: "/images/events/muhurtham.png",
          alt: "Lit brass nilavilakku beside a thalappoli plate with paddy and flowers on kasavu fabric",
          caption: "Blessed before the sacred flame",
          isPlaceholder: false,
        },
      ],
    },
    {
      id: "moment-7",
      title: demo(
        "The Dawn Ahead at Guruvayur",
        "Smrithi & Ved",
        "wedding.config.ts -> story[6].title"
      ),
      dateLabel: demo(
        "7 February 2027 · East Nada",
        "Smrithi & Ved",
        "wedding.config.ts -> story[6].dateLabel"
      ),
      copy: demo(
        "Now every morning brings us closer to stepping across the timber threshold in Guruvayur, greeting everyone we love with warm lamps, fragrant jasmine, and a full banana-leaf feast.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[6].copy"
      ),
      isSample: false,
      photos: [
        {
          src: "/images/events/nischayam.png",
          alt: "Brass ceremonial oil lamp with flowers",
          caption: "Counting down to Guruvayur",
          isPlaceholder: false,
        },
      ],
    },
  ],
  sadya: [
    // Documented serving order: Kerala Tourism Sadya FAQ (top-left -> bottom-right).
    // Narrow leaf tip points to the diner's left (customary, varies by family).
    {
      id: "upperi",
      en: "Upperi",
      ml: { text: "ഉപ്പേരി", verified: false },
      description: "Crisp salted Nendran banana chips served at the top-left corner.",
      slot: { x: -0.78, z: -0.25, scale: 0.24 },
      photo: "/images/sadya/upperi.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "sharkara-varatti",
      en: "Sharkara Varatti",
      ml: { text: "ശർക്കരവരട്ടി", verified: false },
      description: "Jaggery-glazed banana chips dusted with dry ginger and cardamom.",
      slot: { x: -0.58, z: -0.27, scale: 0.24 },
      photo: "/images/sadya/sharkara-varatti.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "pappadam",
      en: "Pappadam",
      ml: { text: "പപ്പടം", verified: false },
      description: "Crisp golden black-gram wafers, crushed over rice and payasam.",
      slot: { x: -0.7, z: 0.1, scale: 0.29 },
      photo: "/images/sadya/pappadam.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "mango-pickle",
      en: "Mango Pickle",
      description: "Tangy spiced tender-mango pickle placed along the upper edge.",
      slot: { x: -0.4, z: -0.29, scale: 0.18 },
      photo: "/images/sadya/mango-pickle.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "inji-curry",
      en: "Inji Curry",
      ml: { text: "ഇഞ്ചിക്കറി", verified: false },
      description: "Rich tamarind, ginger, and jaggery reduction balancing every bite.",
      slot: { x: -0.24, z: -0.29, scale: 0.18 },
      photo: "/images/sadya/inji-curry.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "naranga-curry",
      en: "Naranga Curry",
      description: "Optional spiced lime pickle (off by default in config).",
      slot: { x: -0.16, z: -0.32, scale: 0.16 },
      photo: "/images/sadya/naranga-curry.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: false,
    },
    {
      id: "thoran",
      en: "Thoran",
      ml: { text: "തോരൻ", verified: false },
      description: "Finely chopped vegetables tempered with mustard, curry leaves, and coconut.",
      slot: { x: -0.07, z: -0.28, scale: 0.23 },
      photo: "/images/sadya/thoran.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "avial",
      en: "Avial",
      ml: { text: "അവിയൽ", verified: false },
      description: "Medley of seasonal vegetables folded in coconut, yogurt, and coconut oil.",
      slot: { x: 0.11, z: -0.27, scale: 0.25 },
      photo: "/images/sadya/avial.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "kaalan",
      en: "Kaalan",
      ml: { text: "കാളൻ", verified: false },
      description: "Velvety yam and raw plantain simmered in spiced yogurt and coconut.",
      slot: { x: 0.3, z: -0.27, scale: 0.23, isLiquid: true },
      photo: "/images/sadya/kaalan.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "olan",
      en: "Olan",
      ml: { text: "ഓലൻ", verified: false },
      description: "Delicate ash gourd and red cowpeas bathed in fresh coconut milk.",
      slot: { x: 0.49, z: -0.26, scale: 0.23, isLiquid: true },
      photo: "/images/sadya/olan.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "erissery",
      en: "Erissery",
      ml: { text: "എരിശ്ശേരി", verified: false },
      description: "Sweet pumpkin and beans finished with roasted grated coconut.",
      slot: { x: 0.67, z: -0.25, scale: 0.23 },
      photo: "/images/sadya/erissery.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "pachadi",
      en: "Pachadi",
      ml: { text: "പച്ചടി", verified: false },
      description: "Vibrant sweet-and-tangy beetroot cooked in coconut yogurt.",
      slot: { x: 0.36, z: -0.04, scale: 0.22, isLiquid: true },
      photo: "/images/sadya/pachadi.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "kichadi",
      en: "Kichadi",
      ml: { text: "കിച്ചടി", verified: false },
      description: "Cool cucumber and tempered mustard-coconut yogurt accompaniment.",
      slot: { x: 0.56, z: -0.04, scale: 0.22, isLiquid: true },
      photo: "/images/sadya/kichadi.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "rasam",
      en: "Rasam",
      ml: { text: "രസം", verified: false },
      description: "Aromatic pepper, tamarind, and tomato broth served in a small cup.",
      slot: { x: 0.85, z: -0.21, scale: 0.24, isLiquid: true },
      photo: "/images/sadya/rasam.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "sambar",
      en: "Sambar",
      ml: { text: "സാമ്പാർ", verified: false },
      description: "Fragrant lentil and drumstick vegetable stew poured over the second rice.",
      slot: { x: 0.85, z: 0.04, scale: 0.25, isLiquid: true },
      photo: "/images/sadya/sambar.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "parippu",
      en: "Parippu with Ghee",
      ml: { text: "പരിപ്പ്", verified: false },
      description: "Comforting moong dal topped with warm ghee for the first course of rice.",
      slot: { x: -0.22, z: 0.14, scale: 0.24, isLiquid: true, pourOverRice: true },
      photo: "/images/sadya/parippu.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "matta-rice",
      en: "Kerala Matta Rice",
      description: "Steamed rose-red Palakkadan matta rice anchoring the centre of the leaf.",
      slot: { x: 0.05, z: 0.15, scale: 0.42 },
      photo: "/images/sadya/matta-rice.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "ada-pradhaman",
      en: "Ada Pradhaman",
      ml: { text: "അട പ്രഥമൻ", verified: false },
      description: "Slow-simmered rice ada in dark jaggery, coconut milk, and cashews.",
      slot: { x: 0.72, z: 0.27, scale: 0.25, isLiquid: true },
      photo: "/images/sadya/ada-pradhaman.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "palada-payasam",
      en: "Palada Payasam",
      ml: { text: "പാലട പായസം", verified: false },
      description: "Delicate blush-ivory milk and rice-ada dessert, gentle and fragrant.",
      slot: { x: 0.46, z: 0.27, scale: 0.25, isLiquid: true },
      photo: "/images/sadya/palada-payasam.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "nendran-banana",
      en: "Nendran Banana",
      ml: { text: "ഏത്തപ്പഴം", verified: false },
      description: "Ripe golden Kerala banana served alongside the sweet payasam course.",
      slot: { x: -0.45, z: 0.26, scale: 0.28 },
      photo: "/images/sadya/nendran-banana.png",
      provenance: "common-but-unsourced",
      enabled: true,
    },
  ],
  rsvp: {
    maxGuests: 6,
    events: ["muhurtham", "sadya", "reception"],
    mealOptions: [
      "Traditional Kerala Sadya (Vegetarian)",
      "Jain / No Onion-Garlic",
      "Children's Portion",
    ],
    dietaryMaxLen: 300,
    messageMaxLen: 500,
    deadlineISO: null,
  },
  blessings: {
    maxLen: 140,
    nameMaxLen: 30,
    moderation: "post",
    publicLimit: 60,
  },
  features: {
    audio: true,
    madhuramKodukkal: false,
    pudavakodaVignette: true,
    nischayam: true,
    ashtamangalyam: true,
  },
  templeVisualConfig: {
    deepastambhamTiers: 11,
  },
} satisfies WeddingConfig;

export const weddingConfig: WeddingConfig = weddingConfigSchema.parse(rawWeddingConfig);
export const wedding = weddingConfig;
