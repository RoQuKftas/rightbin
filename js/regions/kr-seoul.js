// Seoul, Republic of Korea — rule pack
// Every rule below is tied to a published city or national guideline through `cite`.
// confidence: "official"  = the instruction is quoted from the source
//             "derived"   = follows from an official list/definition but the exact item is not named
//             "unverified"= no official statement found; the app tells the user to confirm

export default {
  id: "kr-seoul",
  city: "Seoul",
  ko: "서울특별시",
  country: "KR",
  region: "Republic of Korea",
  note: "City standard for ~60 item types published in 2025; collection days vary by district (자치구).",
  collection: "Put recyclables out the evening before your district's collection day. Transparent PET and vinyl are handled on the day your district collects them.",
  bins: {
    clear_pet: { en: "Transparent PET bin", ko: "투명 페트병 수거함", color: "#29b6f6", icon: "bottle", stream: "recycle" },
    plastic: { en: "Plastics bin", ko: "플라스틱류 수거함", color: "#f2994a", icon: "plastic", stream: "recycle" },
    vinyl: { en: "Vinyl bag (clear)", ko: "비닐류 투명 봉투", color: "#f2c94c", icon: "film", stream: "recycle" },
    paper: { en: "Paper bin", ko: "종이류 수거함", color: "#3d6fa8", icon: "paper", stream: "recycle" },
    glass: { en: "Glass bottle bin", ko: "유리병 수거함", color: "#2f9e63", icon: "glass", stream: "recycle" },
    metal: { en: "Cans & metal bin", ko: "캔·고철 수거함", color: "#8d9aa6", icon: "metal", stream: "recycle" },
    styrofoam: { en: "Styrofoam bin", ko: "스티로폼 수거함", color: "#b0bec5", icon: "foam", stream: "recycle" },
    food: { en: "Food waste bin", ko: "음식물 쓰레기통", color: "#8a6a4b", icon: "food", stream: "organic" },
    general: { en: "Pay-as-you-throw bag", ko: "종량제봉투", color: "#3f4a52", icon: "trash", stream: "trash" },
    special: { en: "Battery / lamp box", ko: "전지류·형광등 수거함", color: "#d94f4f", icon: "special", stream: "special" },
    textile: { en: "Clothing bank", ko: "헌옷 수거함", color: "#9b59b6", icon: "textile", stream: "recycle" },
  },
  sources: {
    seoul2025: {
      label: "Seoul Metropolitan Government — “Confusing sorting rules, explained” (Resource Circulation Division), updated 2025-08-06",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "영수증 감열지·택배전표·양면 코팅 종이컵: 종량제봉투 / 옷걸이, 칫솔, CD·DVD: 종량제봉투 / 비닐: 투명 봉투에 모아 분리배출, 작거나 이물질(물, 기름)이 묻어도 OK, 랩은 X / 음식물 묻은 스티로폼: 종량제봉투 / 유리병: 헹군 후 분리배출",
      retrieved: "2026-12-02",
    },
    mev: {
      label: "Ministry of Environment — “Items subject to separate collection and how to sort them” (reprinted in full on the Seoul page above, annex 2)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "무색 투명한 먹는샘물·음료 PET병: 내용물을 깨끗이 비우고 부착상표(라벨)을 제거한 후 가능한 압착하여 뚜껑을 닫아 배출 / 비해당 품목: 칫솔, 영수증 감열지, 택배전표 등은 종량제봉투",
      retrieved: "2026-12-02",
    },
    mev_pizza: {
      label: "Ministry of Environment — “Separating waste in daily life: paper” (Korea Policy Briefing), 2023-07-31",
      url: "https://www.korea.kr/news/policyNewsView.do?newsId=148918297",
      quote:
        "치킨박스, 피자박스 등 음식 포장용기는 내용물을 비우고 이물질이 묻지 않았으면 분리배출이 가능합니다. 이물질이 묻은 경우 종량제봉투에 버려주세요.",
      retrieved: "2026-12-02",
    },
    mev_card: {
      label: "Ministry of Environment — separation guideline, 가. 골판지류 (annex 2 of the Seoul page)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "가. 골판지류: 비닐코팅 부분, 상자에 붙어있는 테이프·철핀, 알루미늄박 등을 제거하고 접어서 배출 / 비해당품목: 택배용 보냉 상자류 등 내부에 알루미늄박, 비닐 등이 부착되어 종이와 분리되지 않는 상자류",
      retrieved: "2026-12-02",
    },
    mev_paper: {
      label: "Ministry of Environment — separation guideline, 나. 골판지 외 종이류 (annex 2 of the Seoul page)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "나. 골판지 외 종이류 · 종이팩: 내용물을 비우고 물로 헹구는 등 이물질을 제거하고 말린 후 배출, 빨대·비닐 등 종이팩과 다른 재질은 제거, 종이팩 전용수거함에 배출 / 비해당품목: 알루미늄 등 금속이 박힌 복합소재 종이, 택배전표, 영수증 감열지, 사진용지, 종이호일, 색지, 사용한 화장지 등",
      retrieved: "2026-12-02",
    },
    mev_glass: {
      label: "Ministry of Environment — separation guideline, 다. 유리병 (annex 2 of the Seoul page)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "다. 유리병 · 음료수병, 기타 병류: 내용물을 비우고 물로 헹구는 등 이물질을 제거하여 배출, 유리병이 깨지지 않도록 주의, 접착제로 부착되지 아니하여 상표제거가 가능한 경우 상표를 제거한 후 배출 / 비해당품목: 깨진 유리제품(신문지 등에 싸서 종량제봉투에 배출)",
      retrieved: "2026-12-02",
    },
    mev_can: {
      label: "Ministry of Environment — separation guideline, 라. 금속캔 (annex 2 of the Seoul page)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "라. 금속캔 · 음료·주류캔, 식료품캔: 내용물을 비우고 물로 헹구는 등 이물질을 제거하여 배출, 플라스틱 뚜껑 등 금속캔과 다른 재질은 제거한 후 배출 / 알루미늄 호일은 종량제봉투 등 지자체 조례에 따라 제출",
      retrieved: "2026-12-02",
    },
    mev_plastic: {
      label: "Ministry of Environment — separation guideline, 바. 합성수지 용기·트레이류 (annex 2 of the Seoul page)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "바. 합성수지 용기·트레이류: 무색 투명한 먹는샘물·음료 PET병을 제외한 PET 용기·트레이류, PVC·PE·PP·PS 재질 등의 용기·트레이류 — 내용물을 비우고 물로 헹구는 등 이물질을 제거하여 배출, 부착상표·부속품 등 본체와 다른 재질은 제거, 펌핑용기는 내부 철제 스프링을 제거 / 비해당 품목: 플라스틱 이외의 재질이 부착된 완구·문구류, 옷걸이, 칫솔, CD·DVD 등은 종량제봉투",
      retrieved: "2026-12-02",
    },
    mev_textile: {
      label: "Ministry of Environment — separation guideline, 자. 의류 및 원단류 (annex 2 of the Seoul page)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote: "자. 의류 및 원단류: 지자체 또는 민간 재활용사업자가 비치한 폐의류 전용수거함에 배출하거나, 문전수거 지역에서는 물기에 젖지 않도록 마대 등에 담거나 묵어서 대문 앞 배출",
      retrieved: "2026-12-02",
    },
    seoul_food: {
      label: "Seoul — “Food that is general waste, not food waste” (same 2025 standard)",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "음식물인데 일반쓰레기인 것들: 어패류 껍데기, 딱딱한 과일 껍데기와 씨앗, 육류와 생선의 뼈, 양파 껍질·채소 뿌리, 달걀·메추리 등 알 껍데기",
      retrieved: "2026-12-02",
    },
  },
  categories: {
    clear_pet: {
      bin: "clear_pet",
      steps: ["Empty and rinse — sugary drinks need a rinse", "Peel off the label", "Crush it and screw the cap back on", "Keep it apart from other plastics"],
      warn: ["A colored PET bottle is not clear PET — it goes with plastics."],
      cite: ["mev", "seoul2025"],
      confidence: "official",
    },
    pet_colored: {
      bin: "plastic",
      steps: ["Empty and rinse", "Remove the label", "Put it with other plastics — not in the clear PET bin"],
      warn: ["Only colorless, transparent drink bottles belong in the clear PET bin."],
      cite: ["mev_plastic"],
      confidence: "official",
    },
    plastic_rigid: {
      bin: "plastic",
      steps: ["Empty it and rinse", "Remove labels and any part of another material", "Remove the spring from pump bottles", "Put it loose in the plastics bin"],
      warn: ["If food or oil cannot be cleaned off, it goes in the pay-as-you-throw bag instead."],
      cite: ["mev_plastic"],
      confidence: "official",
    },
    plastic_film: {
      bin: "vinyl",
      steps: ["Empty it out", "Shake off crumbs; rinse only if it held food", "Stuff small pieces inside a bigger bag", "Put it in a clear or translucent bag"],
      warn: ["Seoul accepts onion nets and tape-covered delivery bags; cling film and table covers are still trash."],
      cite: ["seoul2025"],
      confidence: "official",
    },
    plastic_film_food: {
      bin: "general",
      steps: ["Scrape off food", "Put it in the pay-as-you-throw bag"],
      warn: ["Cling film, table covers, rubber gloves and hoses are not recyclable in Seoul."],
      cite: ["seoul2025"],
      confidence: "official",
    },
    paper_card: {
      bin: "paper",
      steps: ["Remove tape, labels and any plastic window", "Flatten the box", "Tie boxes together"],
      warn: ["Insulated delivery boxes lined with foil or vinyl are trash, not paper."],
      cite: ["mev_card", "seoul2025"],
      confidence: "official",
    },
    paper_soiled: {
      bin: "general",
      steps: ["Scrape out leftover food", "Tear off the clean lid — that part can go to paper", "Bag the greasy part for the general waste"],
      warn: ["Oil-soaked board cannot be repulped, and it contaminates a whole paper load."],
      cite: ["mev_pizza"],
      confidence: "official",
    },
    paper_thermal: {
      bin: "general",
      steps: ["Do not put it in the paper bin", "Bag it with general waste"],
      warn: ["Receipts are thermal paper with a coating — the national guideline lists them as non-recyclable paper."],
      cite: ["mev", "seoul2025"],
      confidence: "official",
    },
    paper_carton: {
      bin: "paper",
      steps: ["Empty and rinse", "Open it flat and let it dry", "Keep it separate from other paper — carton-only bin if there is one, otherwise tie it"],
      warn: ["A wet or sour carton contaminates the paper load."],
      cite: ["mev_paper"],
      confidence: "official",
    },
    paper_coated: {
      bin: "general",
      steps: ["Empty it", "Put it in the pay-as-you-throw bag"],
      warn: ["Double-coated cups are listed by Seoul as non-recyclable paper."],
      cite: ["seoul2025", "mev"],
      confidence: "official",
    },
    glass: {
      bin: "glass",
      steps: ["Empty and rinse", "Take off the cap — the plastic cap goes with plastics", "Remove the label if it peels off", "Do not break it"],
      warn: ["Broken glass cannot be sorted by machine — wrap it and use general waste."],
      cite: ["mev_glass", "seoul2025"],
      confidence: "official",
    },
    glass_broken: {
      bin: "general",
      steps: ["Wrap the shards in newspaper", "Tape the parcel shut", "Small amounts: pay-as-you-throw bag; large amounts: special bag"],
      warn: ["Never put loose shards in a recycling bin — it injures collectors."],
      cite: ["mev_glass", "seoul2025"],
      confidence: "official",
    },
    metal: {
      bin: "metal",
      steps: ["Empty it and rinse", "Remove the plastic cap or ring", "Do not leave cigarette butts inside"],
      warn: ["Aerosol and butane containers need the gas released outdoors first."],
      cite: ["mev_can"],
      confidence: "official",
    },
    foil: {
      bin: "general",
      steps: ["Wipe off food", "Put it in the pay-as-you-throw bag"],
      warn: ["Seoul lists aluminum foil as non-recyclable."],
      cite: ["mev_can", "seoul2025"],
      confidence: "official",
    },
    styrofoam: {
      bin: "styrofoam",
      steps: ["Remove tape and labels", "It must be clean and dry", "Break large boxes down"],
      warn: ["Styrofoam with food on it goes to general waste."],
      cite: ["seoul2025", "mev"],
      confidence: "official",
    },
    styrofoam_soiled: {
      bin: "general",
      steps: ["Scrape out the food", "Bag it with general waste"],
      warn: ["Food-stained foam is listed as non-recyclable in Seoul."],
      cite: ["seoul2025"],
      confidence: "official",
    },
    organic: {
      bin: "food",
      steps: ["Drain the liquid", "Remove bones, shells and hard seeds (they are general waste)", "Put it in the food waste bin"],
      warn: ["Teabags and coffee grounds are accepted; bones and shells are not."],
      cite: ["seoul_food"],
      confidence: "official",
    },
    hazardous: {
      bin: "special",
      steps: ["Keep it out of household waste", "Tape the battery terminals", "Use the battery / lamp collection box at your district office or supermarket"],
      warn: ["Batteries in a bin can start a fire in the truck."],
      cite: ["mev"],
      confidence: "official",
    },
    sanitary: {
      bin: "general",
      steps: ["Wrap it in a bag", "Put it in the pay-as-you-throw bag"],
      warn: ["Masks are not recyclable — never put them with plastics."],
      cite: ["seoul2025"],
      confidence: "derived",
    },
    textile: {
      bin: "textile",
      steps: ["Make sure it is clean and dry", "Bag it", "Use the clothing bank near your building"],
      warn: ["Wet clothes are refused and end up incinerated."],
      cite: ["mev_textile"],
      confidence: "official",
    },
    composite: {
      bin: "general",
      steps: ["Do not put it in the plastics bin", "Bag it with general waste"],
      warn: ["Mixed-material plastic goods are explicitly listed as non-recyclable by the Ministry."],
      cite: ["mev", "seoul2025"],
      confidence: "official",
    },
    wood: {
      bin: "general",
      steps: ["Break them if long", "Bag them with general waste"],
      warn: ["Wooden chopsticks are not accepted in paper or plastics bins."],
      cite: ["seoul2025"],
      confidence: "derived",
    },
  },
  items: {
    delivery_container: {
      steps: ["Scrape and rinse off sauce", "Remove the lid film", "If the sauce cannot be cleaned off, treat it as general waste"],
      cite: ["mev"],
      confidence: "official",
    },
    glass_bottle: {
      steps: ["Empty and rinse", "Take the cap off (plastic cap → plastics)", "A soju or beer bottle can be returned for its deposit instead"],
      cite: ["mev", "seoul2025"],
    },
  },
  conflicts: [
    {
      itemIds: ["plastic_bag", "snack_bag"],
      title: "Vinyl with food on it: the city and the ministry disagree",
      national: {
        bin: "general",
        text: "The Ministry of Environment says vinyl that cannot be cleaned of foreign matter belongs in general waste.",
        cite: "mev",
      },
      local: {
        bin: "vinyl",
        text: "Seoul expanded vinyl collection in 2024–2025: even small or lightly stained bags (onion nets, delivery bags with the label still on) go to the vinyl stream.",
        cite: "seoul2025",
      },
      note: "RightBin shows the city rule for Seoul and the national rule side by side, because your district follows the city.",
    },
  ],
};
