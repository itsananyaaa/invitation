# Cultural & Architectural Research Log

**Project:** Smrithi & Ved — Kerala 3D Wedding Invitation  
**Research & Verification Date:** 2026-12-08  

---

## 1. Guruvayur Sree Krishna Temple (Exterior & Layout)

- **Official Name:** Guruvayur Sree Krishna Temple (`Guruvayurappan Temple`), administered by Guruvayur Devaswom.
- **Location:** East Nada, Guruvayur, Thrissur District, Kerala, India.
- **Primary Sources Checked:**
  - Kerala Tourism — Guruvayur Temple portal (`https://www.keralatourism.org/`, accessed 2026-12-08)
  - Indira Gandhi National Centre for the Arts (IGNCA) architectural studies on Kerala temples / Guruvayur (`https://ignca.gov.in/`, accessed 2026-12-08)
  - Wikimedia Commons `File:009392022 Guruvayur temple, Kerala 004.jpg` by Ms Sarah Welch, CC0 1.0 (`https://commons.wikimedia.org/wiki/File:009392022_Guruvayur_temple,_Kerala_004.jpg`, accessed 2026-12-08)
  - Guruvayur Devaswom portal notes (`https://guruvayurdevaswom.in/`, accessed 2026-12-08)

### Documented Architectural Features (Used for Exterior Stylisation)
1. **East-facing orientation & Nadas:** The temple faces **east**, with major entrance approaches at **Kizhakkenada** (East Nada) and **Padinjarenada** (West Nada).
2. **Kerala Gabled Gateway (*Padippura / Nada*):** Unlike stepped Dravidian stone *gopurams*, Kerala temple gateways read as low, horizontal, timber-and-tile structures with steeply pitched, multi-tiered sloping roofs, prominent front *mukhappu* gables, whitewashed plaster bands, dark timber latticed galleries under the eaves, and brass/gold *thazhikakudam* ridge finials.
3. **Deepastambham (Lamp Pillar):** A tall, freestanding bell-metal lamp pillar stands before the eastern entrance.
   - **Source Conflict Noted:** Kerala Tourism describes the eastern *Deepastambham* as **24 feet tall with 13 circular receptacles**, whereas IGNCA architectural notes describe **11 tiers**.
   - **Design Resolution:** Model the pillar stylised with tier count configurable in `wedding.config.ts` / scene config, and **never state a tier number or exact height in public copy**.
4. **Dwajasthambham (Flagstaff):** A tall gold-sheathed flagstaff rises behind the central gateway ridge, providing the vertical focal axis alongside the lamp pillar. Exact height is omitted from public copy.
5. **Balikkal:** Sacrificial stone platform near the entrance axis (represented as a small exterior architectural plinth prop).
6. **Nalambalam & Vilakkumadam:** The *nalambalam* forms the outer roofed enclosure around the courtyard. The *vilakkumadam* (gallery of lights) lines the outer wall as a brass/timber grid holding rows of oil wicks—used as the architectural inspiration for the **Chapter 12 Finale** lamp wall.
7. **Koothambalam & Temple Tank (*Rudra Tirtham*):** The *koothambalam* (traditional temple theatre for Chakyar Koothu / Koodiyattam) and temple tank (*kulam*) inform the generic background silhouette and the **Chapter 11** pond setting, without depicting the actual inner tank or sanctum.
8. **Respectful Boundary:** Per project rules, **no idol, no deity imagery, and no sanctum (*Sreekovil* / *Garbhagriha*) interior** are depicted anywhere in 3D or 2D assets.

---

## 2. Guruvayur Temple Wedding Logistics & Dress Rules

- **Primary Sources Checked:**
  - Guruvayur Devaswom portal & wedding summaries (`guruvayurdevaswom.in`, accessed 2026-12-08)
  - MarryLoom Kerala Hindu Wedding Guide (`marryloom.com`, accessed 2026-12-08)
- **Morning Timings:** Temple marriages are conducted in the morning (commonly 5:00 AM–1:00 PM slots). Copy must **never** describe the *muhurtham* as an evening event.
- **Party Capacity Note:** Sources note small per-party limits at the temple mandapam (e.g., 25 guests per wedding party reported on peak dates), meaning the wider reception and *sadya* commonly take place at a separate celebration hall/auditorium. `wedding.config.ts` separates `venue` (Guruvayur temple) and `venue.celebrationVenue`, with `templeCapacityNote.show` toggled off until confirmed directly with the Devaswom.
- **Strict Dress Code & Entry Rules (Flagged for Verification):** Traditional attire is strictly enforced inside Guruvayur Temple (*mundu* with bare upper body or *angavastram/melmundu* for men; saree, *set-mundu*, or modest *churidar* with *dupatta* for women; no phones/cameras/leather inside; non-Hindu entry restrictions apply). Travel notes covering temple rules are flagged `verified: false` until confirmed by the families and Devaswom.

---

## 3. Kerala Hindu Wedding Customs & Attire

- **Customs (with cultural hedging — varies by region & family):**
  - **Nischayam (Engagement):** Formal announcement and exchange of auspicious trays (betel leaves, coconut, flowers) between families.
  - **Thalappoli & Ashtamangalyam:** Women and girls welcoming guests/couple with brass *thalam* plates carrying raw rice, flowers, and tiny oil lamps; the *ashtamangalyam* tray of eight auspicious symbols is used in many families.
  - **Nilavilakku & Nirapara:** Tall bell-metal lamp lit before auspicious moments, accompanied by a wooden paddy measure (*nirapara*) overflowing with paddy and coconut blossoms (*thengu pookkula*).
  - **Muhurtham & Thali Tying:** At the astrologically determined auspicious morning *muhurtham*, the groom ties the *thali* before a lit *nilavilakku*, followed by garland exchange and in many communities **Pudavakoda** (presenting a new wedding cloth/saree).
  - **Optional / Community-Specific Toggles:** `pudavakodaVignette` (on by default, labelled optional), `nischayam` (on), `madhuramKodukkal` (default **off** — not documented in Hindu Kerala wedding sources checked).
- **Attire:**
  - **Bride:** Cream **kasavu** saree with gold zari border or traditional silk saree, jasmine (*mulla*) garland in hair.
  - **Groom:** Cream **kasavu mundu** with *melmundu* (shoulder cloth).
  - **Guests:** Kasavu sarees, silk sarees, *set-mundu*, or *mundu* and shirt/kurta.

---

## 4. Kerala Sadya Serving Order & Provenance

- **Primary Source:** Kerala Tourism Sadya FAQ (`keralatourism.org`, accessed 2026-12-08).
- **Leaf Orientation:** Customarily laid with the narrow tapering tip pointing to the diner's **left** (noted as customary; variations exist by family/caterer).
- **Documented Top-Left to Bottom-Right Serving Order:**
  1. *Upperi* (salted banana chips)
  2. *Sharkara Varatti* (jaggery-coated banana chips)
  3. *Pappadam* (crispy black-gram wafers)
  4. *Manga Achar* / Mango Pickle (and optional *Naranga Curry* / Lime Pickle, off by default)
  5. *Inji Curry* (sweet-tangy tamarind & ginger pickle)
  6. *Thoran* (coconut vegetable stir-fry)
  7. *Avial* (mixed vegetables in coconut-yogurt gravy)
  8. *Kaalan* (thick yam & plantain yogurt curry)
  9. *Olan* (ash gourd & cowpea in light coconut milk)
  10. *Erissery* (pumpkin & red bean roasted-coconut dish)
  11. *Pachadi* (beetroot or pineapple coconut-yogurt dish)
  12. *Kichadi* (cucumber yogurt-mustard side)
  13. *Rasam* (spiced tamarind-tomato broth)
  14. *Sambar* (lentil & mixed vegetable stew)
  15. *Parippu with Ghee* (split moong dal topped with ghee)
  16. *Kerala Matta Rice* (steamed rose-red parboiled rice)
  17. *Ada Pradhaman* (rice-flake jaggery & coconut-milk payasam)
  18. *Palada Payasam* (creamy milk & rice-ada payasam)
  19. *Nendran Banana* (ripe plantain, flagged `common-but-unsourced` on the Kerala Tourism FAQ list)

---

## 5. Malayalam Strings (Unverified Pending Native Review)

All Malayalam script strings in `wedding.config.ts` carry `{ text, verified: false }` until reviewed by a native Malayalam reader and confirmed for family spelling preferences. In production (`mode === "live"`), unverified Malayalam strings are hidden automatically.
