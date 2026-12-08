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
      "Two hearts, one quiet morning beginning. With the blessings of our families, we invite you to share in our wedding celebrations.",
    templeInvitationLine:
      "In the serene dawn outside Guruvayur Sree Krishna Temple, our families gather to begin a lifelong promise.",
    closingLine:
      "With love and gratitude, we look forward to welcoming you with warm lamps and shared blessings.",
  },
  families: {
    bride: {
      father: demo(
        "Mr. Rajan K. (Demo)",
        "Bride's family",
        "wedding.config.ts -> families.bride.father"
      ),
      mother: demo(
        "Mrs. Lekha R. (Demo)",
        "Bride's family",
        "wedding.config.ts -> families.bride.mother"
      ),
      eldersLine: "Together with the blessings of elders and loved ones",
      isPlaceholder: true,
    },
    groom: {
      father: demo(
        "Mr. Suresh M. (Demo)",
        "Groom's family",
        "wedding.config.ts -> families.groom.father"
      ),
      mother: demo(
        "Mrs. Maya S. (Demo)",
        "Groom's family",
        "wedding.config.ts -> families.groom.mother"
      ),
      eldersLine: "Together with the blessings of elders and loved ones",
      isPlaceholder: true,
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
      demo: true,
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
        "Thrissur Heritage Mandapam (Demo Placeholder)",
        "Couple / Families",
        "wedding.config.ts -> venue.celebrationVenue.name"
      ),
      addressLines: [
        "Celebration & Sadya Hall (Placeholder Address)",
        "Near Guruvayur, Thrissur, Kerala",
      ],
      mapsUrl: null,
      isPlaceholder: true,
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
        "123456789",
        "Family Coordinator",
        "wedding.config.ts -> contact.phone.display"
      ),
      tel: demo(
        "123456789",
        "Family Coordinator",
        "wedding.config.ts -> contact.phone.tel"
      ),
      isPlaceholder: true,
    },
    whatsapp: {
      number: null,
      verified: false,
      label: "WhatsApp (demo, not connected)",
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
    },
  ],
  story: [
    {
      id: "moment-1",
      title: demo(
        "First Chapter (Sample Story)",
        "Smrithi & Ved",
        "wedding.config.ts -> story[0].title"
      ),
      dateLabel: demo(
        "Sample Moment 01",
        "Smrithi & Ved",
        "wedding.config.ts -> story[0].dateLabel"
      ),
      copy: demo(
        "Sample story, replace: A quiet coffee after a shared project turned an ordinary afternoon into hours of conversation.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[0].copy"
      ),
      isSample: true,
      photos: [
        {
          src: null,
          alt: "Empty brass placeholder frame reserved for couple photograph one",
          caption: "Your photo here (Placeholder)",
          isPlaceholder: true,
        },
      ],
    },
    {
      id: "moment-2",
      title: demo(
        "Monsoon Letters (Sample Story)",
        "Smrithi & Ved",
        "wedding.config.ts -> story[1].title"
      ),
      dateLabel: demo(
        "Sample Moment 02",
        "Smrithi & Ved",
        "wedding.config.ts -> story[1].dateLabel"
      ),
      copy: demo(
        "Sample story, replace: Across busy weeks and long commutes, small rituals and shared music kept us anchored.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[1].copy"
      ),
      isSample: true,
      photos: [
        {
          src: null,
          alt: "Empty brass placeholder frame reserved for couple photograph two",
          caption: "Your photo here (Placeholder)",
          isPlaceholder: true,
        },
      ],
    },
    {
      id: "moment-3",
      title: demo(
        "Homecoming to Kerala (Sample Story)",
        "Smrithi & Ved",
        "wedding.config.ts -> story[2].title"
      ),
      dateLabel: demo(
        "Sample Moment 03",
        "Smrithi & Ved",
        "wedding.config.ts -> story[2].dateLabel"
      ),
      copy: demo(
        "Sample story, replace: Both families met over filter coffee and banana chips, and the house immediately felt full.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[2].copy"
      ),
      isSample: true,
      photos: [
        {
          src: null,
          alt: "Empty brass placeholder frame reserved for couple photograph three",
          caption: "Your photo here (Placeholder)",
          isPlaceholder: true,
        },
      ],
    },
    {
      id: "moment-4",
      title: demo(
        "Looking Ahead (Sample Story)",
        "Smrithi & Ved",
        "wedding.config.ts -> story[3].title"
      ),
      dateLabel: demo(
        "Sample Moment 04",
        "Smrithi & Ved",
        "wedding.config.ts -> story[3].dateLabel"
      ),
      copy: demo(
        "Sample story, replace: Now we count down the mornings until we step toward the lamp at Guruvayur with all of you.",
        "Smrithi & Ved",
        "wedding.config.ts -> story[3].copy"
      ),
      isSample: true,
      photos: [
        {
          src: null,
          alt: "Empty brass placeholder frame reserved for couple photograph four",
          caption: "Your photo here (Placeholder)",
          isPlaceholder: true,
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
      slot: { x: -0.72, z: -0.26, scale: 0.2 },
      photo: "/images/sadya/upperi.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "sharkara-varatti",
      en: "Sharkara Varatti",
      ml: { text: "ശർക്കരവരട്ടി", verified: false },
      description: "Jaggery-glazed banana chips dusted with dry ginger and cardamom.",
      slot: { x: -0.55, z: -0.27, scale: 0.2 },
      photo: "/images/sadya/sharkara-varatti.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "pappadam",
      en: "Pappadam",
      ml: { text: "പപ്പടം", verified: false },
      description: "Crisp golden black-gram wafers, crushed over rice and payasam.",
      slot: { x: -0.66, z: 0.08, scale: 0.24 },
      photo: "/images/sadya/pappadam.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "mango-pickle",
      en: "Mango Pickle",
      description: "Tangy spiced tender-mango pickle placed along the upper edge.",
      slot: { x: -0.39, z: -0.29, scale: 0.14 },
      photo: "/images/sadya/mango-pickle.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "inji-curry",
      en: "Inji Curry",
      ml: { text: "ഇഞ്ചിക്കറി", verified: false },
      description: "Rich tamarind, ginger, and jaggery reduction balancing every bite.",
      slot: { x: -0.26, z: -0.29, scale: 0.14 },
      photo: "/images/sadya/inji-curry.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "naranga-curry",
      en: "Naranga Curry",
      description: "Optional spiced lime pickle (off by default in config).",
      slot: { x: -0.18, z: -0.32, scale: 0.13 },
      photo: "/images/sadya/naranga-curry.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: false,
    },
    {
      id: "thoran",
      en: "Thoran",
      ml: { text: "തോരൻ", verified: false },
      description: "Finely chopped vegetables tempered with mustard, curry leaves, and coconut.",
      slot: { x: -0.11, z: -0.27, scale: 0.19 },
      photo: "/images/sadya/thoran.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "avial",
      en: "Avial",
      ml: { text: "അവിയൽ", verified: false },
      description: "Medley of seasonal vegetables folded in coconut, yogurt, and coconut oil.",
      slot: { x: 0.06, z: -0.26, scale: 0.21 },
      photo: "/images/sadya/avial.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "kaalan",
      en: "Kaalan",
      ml: { text: "കാളൻ", verified: false },
      description: "Velvety yam and raw plantain simmered in spiced yogurt and coconut.",
      slot: { x: 0.23, z: -0.27, scale: 0.19, isLiquid: true },
      photo: "/images/sadya/kaalan.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "olan",
      en: "Olan",
      ml: { text: "ഓലൻ", verified: false },
      description: "Delicate ash gourd and red cowpeas bathed in fresh coconut milk.",
      slot: { x: 0.39, z: -0.26, scale: 0.19, isLiquid: true },
      photo: "/images/sadya/olan.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "erissery",
      en: "Erissery",
      ml: { text: "എരിശ്ശേരി", verified: false },
      description: "Sweet pumpkin and beans finished with roasted grated coconut.",
      slot: { x: 0.54, z: -0.24, scale: 0.19 },
      photo: "/images/sadya/erissery.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "pachadi",
      en: "Pachadi",
      ml: { text: "പച്ചടി", verified: false },
      description: "Vibrant sweet-and-tangy beetroot or fruit cooked in coconut yogurt.",
      slot: { x: 0.31, z: -0.07, scale: 0.18, isLiquid: true },
      photo: "/images/sadya/pachadi.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "kichadi",
      en: "Kichadi",
      ml: { text: "കിച്ചടി", verified: false },
      description: "Cool cucumber and tempered mustard-coconut yogurt accompaniment.",
      slot: { x: 0.48, z: -0.07, scale: 0.18, isLiquid: true },
      photo: "/images/sadya/kichadi.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "rasam",
      en: "Rasam",
      ml: { text: "രസം", verified: false },
      description: "Aromatic pepper, tamarind, and tomato broth served in a small cup.",
      slot: { x: 0.72, z: -0.2, scale: 0.19, isLiquid: true },
      photo: "/images/sadya/rasam.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "sambar",
      en: "Sambar",
      ml: { text: "സാമ്പാർ", verified: false },
      description: "Fragrant lentil and drumstick vegetable stew poured over the second rice.",
      slot: { x: 0.72, z: 0.02, scale: 0.2, isLiquid: true },
      photo: "/images/sadya/sambar.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "parippu",
      en: "Parippu with Ghee",
      ml: { text: "പരിപ്പ്", verified: false },
      description: "Comforting moong dal topped with warm ghee for the first course of rice.",
      slot: { x: -0.2, z: 0.12, scale: 0.2, isLiquid: true, pourOverRice: true },
      photo: "/images/sadya/parippu.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "matta-rice",
      en: "Kerala Matta Rice",
      description: "Steamed rose-red Palakkadan matta rice anchoring the centre of the leaf.",
      slot: { x: 0.03, z: 0.14, scale: 0.36 },
      photo: "/images/sadya/matta-rice.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "ada-pradhaman",
      en: "Ada Pradhaman",
      ml: { text: "അട പ്രഥമൻ", verified: false },
      description: "Slow-simmered rice ada in dark jaggery, coconut milk, and cashews.",
      slot: { x: 0.59, z: 0.23, scale: 0.21, isLiquid: true },
      photo: "/images/sadya/ada-pradhaman.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "palada-payasam",
      en: "Palada Payasam",
      ml: { text: "പാലട പായസം", verified: false },
      description: "Delicate blush-ivory milk and rice-ada dessert, gentle and fragrant.",
      slot: { x: 0.37, z: 0.23, scale: 0.21, isLiquid: true },
      photo: "/images/sadya/palada-payasam.png",
      provenance: "kerala-tourism-sadya-faq",
      enabled: true,
    },
    {
      id: "nendran-banana",
      en: "Nendran Banana",
      ml: { text: "ഏത്തപ്പഴം", verified: false },
      description: "Ripe golden Kerala banana served alongside the sweet payasam course.",
      slot: { x: -0.44, z: 0.22, scale: 0.24 },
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
