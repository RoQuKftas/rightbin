// Bucheon, Republic of Korea — rule pack
// Local rules follow the city's own recycling page (last updated 2026-10-27) and its
// transparent-PET notice; anything the city does not name follows the national guideline,
// which applies here as well. `derived` / `unverified` are marked where RightBin is inferring.

export default {
  id: "kr-bucheon",
  city: "Bucheon",
  ko: "부천시",
  country: "KR",
  region: "Gyeonggi-do, Republic of Korea",
  note: "Curbside collection only, by district (동). Recycling days are Mon/Wed/Fri or Tue/Thu/Sat depending on the district, and the set-out window is strict.",
  collection: "Put recycling out between 20:00 the night before and 06:00 on collection day. Nothing goes out on the eve of a Sunday or public holiday — the city does not collect then.",
  bins: {
    clear_pet: { en: "Transparent PET (separate)", ko: "투명 페트병 (별도 배출)", color: "#29b6f6", icon: "bottle", stream: "recycle" },
    recycle: { en: "Recycling net / bin", ko: "재활용 그물망·수거함", color: "#f2994a", icon: "plastic", stream: "recycle" },
    paper: { en: "Paper, tied", ko: "종이류 (끈으로 묶음)", color: "#3d6fa8", icon: "paper", stream: "recycle" },
    glass: { en: "Glass bottle bin", ko: "유리병 수거함", color: "#2f9e63", icon: "glass", stream: "recycle" },
    metal: { en: "Cans & metal bin", ko: "캔·고철 수거함", color: "#8d9aa6", icon: "metal", stream: "recycle" },
    styrofoam: { en: "Styrofoam, tied", ko: "스티로폼 (끈으로 묶음)", color: "#b0bec5", icon: "foam", stream: "recycle" },
    food: { en: "Food waste bin", ko: "음식물 쓰레기통", color: "#8a6a4b", icon: "food", stream: "organic" },
    general: { en: "Pay-as-you-throw bag", ko: "종량제봉투", color: "#3f4a52", icon: "trash", stream: "trash" },
    special: { en: "Battery / lamp box", ko: "전지류·형광등 수거함", color: "#d94f4f", icon: "special", stream: "special" },
    textile: { en: "Clothing bank", ko: "헌옷 수거함", color: "#9b59b6", icon: "textile", stream: "recycle" },
  },
  sources: {
    bucheon: {
      label: "Bucheon City — “Recyclables” (Resources Circulation Division, last updated 2026-10-27)",
      url: "https://www.bucheon.go.kr/site/homepage/menu/viewMenu?menuid=148006007006003",
      quote:
        "재활용 그물망에 담는 품목: 투명페트병, 플라스틱류, 병류, 페트병, 우유팩 등 / 끈으로 묶어서 배출: 종이박스, 신문류, 깨끗한 스티로폼 등 / 일회용 기저귀, 비닐 코팅된 종이류 등은 쓰레기 종량제봉투에 담아서 배출 / 배출시간: 수거일 전일 오후 8시 ~ 수거 당일 오전 6시",
      retrieved: "2026-12-02",
    },
    bucheon_pet: {
      label: "Bucheon City — “Separate collection of transparent PET bottles” (Cheongso notice board)",
      url: "https://www.bucheon.go.kr/site/program/board/webzineboard/view?boardtypeid=27344&encid=sBj7%2FzogclXSnTlNjvtDQw%3D%3D&menuid=148006007006006",
      quote:
        "전면시행 2021.12.25. 단독주택 등: 투명 페트병은 그물망 또는 투명 비닐봉투에 담아 별도 배출 / 공동주택: 투명페트병 전용 수거함 / 미이행 시 과태료 1차 10만원, 2차 20만원",
      retrieved: "2026-12-02",
    },
    bucheon_reward: {
      label: "Bucheon City — waste-paper carton reward scheme (same page as the recyclables guide)",
      url: "https://www.bucheon.go.kr/site/homepage/menu/viewMenu?menuid=148006007006003",
      quote: "종이팩 1kg 또는 폐전지 0.5kg당 종량제봉투 1매(10L) 지급 — 동 행정복지센터 제출",
      retrieved: "2026-12-02",
    },
    mev: {
      label: "Ministry of Environment — “Items subject to separate collection and how to sort them”",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "무색 투명한 PET병: 내용물을 깨끗이 비우고 부착상표(라벨)을 제거한 후 압착하여 뚜껑을 닫아 배출 / 비해당 품목: 칫솔, 영수증 감열지 등은 종량제봉투",
      retrieved: "2026-12-02",
    },
    mev_pizza: {
      label: "Ministry of Environment — “Separating waste in daily life: paper”, 2023-07-31",
      url: "https://www.korea.kr/news/policyNewsView.do?newsId=148918297",
      quote: "치킨박스, 피자박스 등 음식 포장용기: 이물질이 묻지 않았으면 분리배출 가능. 이물질이 묻은 경우 종량제봉투에 버려주세요.",
      retrieved: "2026-12-02",
    },
    mev_card: {
      label: "Ministry of Environment — separation guideline, 가. 골판지류",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "가. 골판지류: 비닐코팅 부분, 상자에 붙어있는 테이프·철핀, 알루미늄박 등을 제거하고 접어서 배출 / 비해당품목: 택배용 보냉 상자류 등 내부에 알루미늄박, 비닐 등이 부착되어 종이와 분리되지 않는 상자류",
      retrieved: "2026-12-02",
    },
    mev_paper: {
      label: "Ministry of Environment — separation guideline, 나. 골판지 외 종이류 · 종이팩",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "나. 골판지 외 종이류 · 종이팩: 내용물을 비우고 물로 헹구는 등 이물질을 제거하고 말린 후 배출, 종이팩 전용수거함에 배출 / 비해당품목: 택배전표, 영수증 감열지, 사진용지, 종이호일, 색지, 사용한 화장지 등",
      retrieved: "2026-12-02",
    },
    mev_glass: {
      label: "Ministry of Environment — separation guideline, 다. 유리병",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "다. 유리병: 내용물을 비우고 물로 헹구는 등 이물질을 제거하여 배출, 유리병이 깨지지 않도록 주의 / 비해당품목: 깨진 유리제품(신문지 등에 싸서 종량제봉투에 배출)",
      retrieved: "2026-12-02",
    },
    mev_can: {
      label: "Ministry of Environment — separation guideline, 라. 금속캔",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "라. 금속캔: 내용물을 비우고 물로 헹구는 등 이물질을 제거하여 배출, 플라스틱 뚜껑 등 금속캔과 다른 재질은 제거한 후 배출 / 알루미늄 호일은 종량제봉투 등 지자체 조례에 따라 제출",
      retrieved: "2026-12-02",
    },
    mev_plastic: {
      label: "Ministry of Environment — separation guideline, 바. 합성수지 용기·트레이류",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote:
        "바. 합성수지 용기·트레이류: 무색 투명한 먹는샘물·음료 PET병을 제외한 PET 용기·트레이류, PVC·PE·PP·PS 재질 등의 용기·트레이류 — 내용물을 비우고 물로 헹구는 등 이물질을 제거, 부착상표·부속품 등 본체와 다른 재질은 제거 / 비해당 품목: 혼합재질 완구·문구류, 옷걸이, 칫솔, CD·DVD 등은 종량제봉투",
      retrieved: "2026-12-02",
    },
    bucheon_food: {
      label: "Bucheon City — “Food waste” (Resources Circulation Division, last updated 2025-08-26)",
      url: "https://www.bucheon.go.kr/site/homepage/menu/viewMenu?menuid=148006007006002",
      quote:
        "음식물 쓰레기 전용봉투 외 일반봉투에 버리면 절대 안됩니다(100만원 이하 과태료) / 이물질 및 물기를 최대한 제거 / 재활용이 안 되는 음식물류는 일반쓰레기 종량제봉투에 배출 — 딱딱한 껍데기(호두·밤·파인애플), 씨(복숭아·살구), 육류의 털 및 뼈다귀, 어패류 껍데기, 1회용 티백",
      retrieved: "2026-12-02",
    },
    bucheon_life: {
      label: "Bucheon City — “Household waste” (last updated 2025-11-12)",
      url: "https://www.bucheon.go.kr/site/homepage/menu/viewMenu?menuid=148006007006001",
      quote:
        "칼 등 재활용 되지 않는 날카로운 물건은 종이에 싸서 테이프로 고정 후, 종량제봉투의 다른 쓰레기 사이에 넣어 안전하게 배출해 주세요. / 배출시간: 저녁 8시 ~ 다음날 아침 6시, 토요일 및 공휴일 전날은 배출하지 마세요.",
      retrieved: "2026-12-02",
    },
    mev_textile: {
      label: "Ministry of Environment — separation guideline, 자. 의류 및 원단류",
      url: "https://news.seoul.go.kr/env/archives/564022",
      quote: "자. 의류 및 원단류: 지자체 또는 민간 재활용사업자가 비치한 폐의류 전용수거함에 배출하거나, 문전수거 지역에서는 마대 등에 담거나 묵어서 대문 앞 배출",
      retrieved: "2026-12-02",
    },
  },
  categories: {
    clear_pet: {
      bin: "clear_pet",
      steps: ["Empty and rinse", "Peel off the label", "Crush it and close the cap", "Tie it apart from other recyclables — Bucheon has collected clear PET separately since 25 Dec 2021"],
      warn: ["Mixing clear PET into the general recycling net can bring a fine on the building (₩100,000 for a first offence)."],
      cite: ["bucheon_pet", "mev"],
      confidence: "official",
    },
    pet_colored: {
      bin: "recycle",
      steps: ["Empty and rinse", "Remove the label", "Put it in the recycling net with other plastics"],
      warn: ["Only colorless bottles go in the clear PET stream."],
      cite: ["bucheon", "mev_plastic"],
      confidence: "official",
    },
    plastic_rigid: {
      bin: "recycle",
      steps: ["Empty it and rinse", "Remove labels and parts of other materials", "Drop it in the recycling net or bin"],
      warn: ["Food that cannot be washed off means the item goes in the pay-as-you-throw bag."],
      cite: ["bucheon", "mev_plastic"],
      confidence: "official",
    },
    plastic_film: {
      bin: "recycle",
      steps: ["Empty it out", "Put it in the recycling net with the other recyclables — Bucheon does not run a separate vinyl day"],
      warn: ["Bucheon's guide puts vinyl in the same net as plastics; Seoul asks for a separate clear bag. Follow your own city."],
      cite: ["bucheon"],
      confidence: "official",
    },
    plastic_film_food: {
      bin: "general",
      steps: ["Scrape off the food", "Bag it with general waste"],
      warn: ["Cling film and table covers are not recyclable."],
      cite: ["bucheon", "mev"],
      confidence: "derived",
    },
    paper_card: {
      bin: "paper",
      steps: ["Remove tape and labels", "Flatten the box", "Tie boxes together with string — they do not go in the net"],
      warn: ["Foil- or vinyl-lined insulated boxes are general waste."],
      cite: ["bucheon", "mev_card"],
      confidence: "official",
    },
    paper_soiled: {
      bin: "general",
      steps: ["Scrape out the food", "Keep the clean lid for paper", "Bag the greasy part"],
      warn: ["Oil-soaked board ruins the paper load."],
      cite: ["mev_pizza"],
      confidence: "official",
    },
    paper_thermal: {
      bin: "general",
      steps: ["Keep it out of the paper bundle", "Bag it with general waste"],
      warn: ["Thermal receipts are listed nationally as non-recyclable paper."],
      cite: ["mev"],
      confidence: "official",
    },
    paper_carton: {
      bin: "paper",
      steps: ["Empty and rinse", "Flatten and dry it", "Bucheon pays back: 1 kg of cartons earns one 10 L pay-as-you-throw bag at your district office"],
      warn: ["Cartons must be dry and separate from other paper."],
      cite: ["bucheon_reward", "mev_paper"],
      confidence: "official",
    },
    paper_coated: {
      bin: "general",
      steps: ["Empty it", "Bag it with general waste"],
      warn: ["Bucheon's guide names vinyl-coated paper as pay-as-you-throw waste."],
      cite: ["bucheon"],
      confidence: "official",
    },
    glass: {
      bin: "glass",
      steps: ["Empty and rinse", "Remove the cap", "Do not break it"],
      warn: ["Broken glass must be wrapped and put in general waste."],
      cite: ["bucheon", "mev_glass"],
      confidence: "official",
    },
    glass_broken: {
      bin: "general",
      steps: ["Wrap the shards in newspaper", "Tape it shut", "Put it in the pay-as-you-throw bag, between other waste"],
      warn: ["Loose shards injure collection crews — Bucheon asks for the same treatment for knives."],
      cite: ["mev_glass", "bucheon_life"],
      confidence: "official",
    },
    metal: {
      bin: "metal",
      steps: ["Empty and rinse", "Remove plastic caps", "Put it with the cans in the net"],
      warn: ["Gas canisters need their gas released outdoors first."],
      cite: ["bucheon", "mev_can"],
      confidence: "official",
    },
    foil: {
      bin: "general",
      steps: ["Wipe off food", "Bag it with general waste"],
      warn: ["Aluminum foil is listed as non-recyclable nationally."],
      cite: ["mev_can"],
      confidence: "official",
    },
    styrofoam: {
      bin: "styrofoam",
      steps: ["Remove tape and labels", "It must be clean and dry", "Tie clean boxes with string"],
      warn: ["Bucheon asks for clean styrofoam tied separately; soiled foam is general waste."],
      cite: ["bucheon", "mev"],
      confidence: "official",
    },
    styrofoam_soiled: {
      bin: "general",
      steps: ["Scrape out the food", "Bag it with general waste"],
      warn: ["Food on foam means it cannot be recycled."],
      cite: ["mev"],
      confidence: "official",
    },
    organic: {
      bin: "food",
      steps: ["Drain the liquid", "Take out bones, shells and hard seeds — those are general waste", "Put it in the food-waste bag, not a plain one"],
      warn: ["Food in a normal pay-as-you-throw bag is a fine of up to ₩1,000,000 in Bucheon."],
      cite: ["bucheon_food"],
      confidence: "official",
    },
    hazardous: {
      bin: "special",
      steps: ["Tape the battery terminals", "Use the battery box at the district office or supermarket"],
      warn: ["Batteries start fires in collection trucks."],
      cite: ["bucheon"],
      confidence: "official",
    },
    sanitary: {
      bin: "general",
      steps: ["Wrap it in a bag", "Put it in the pay-as-you-throw bag"],
      warn: ["Disposable masks are general waste."],
      cite: ["bucheon"],
      confidence: "derived",
    },
    textile: {
      bin: "textile",
      steps: ["Keep it clean and dry", "Bag it", "Use the clothing bank"],
      warn: ["Wet clothes are refused."],
      cite: ["mev_textile"],
      confidence: "official",
    },
    composite: {
      bin: "general",
      steps: ["Keep it out of the recycling net", "Bag it with general waste"],
      warn: ["Mixed-material plastic goods are non-recyclable under the national guideline."],
      cite: ["mev"],
      confidence: "official",
    },
    wood: {
      bin: "general",
      steps: ["Break long ones in half", "Bag them with general waste"],
      warn: ["Wooden chopsticks are not accepted in paper or plastics."],
      cite: ["mev"],
      confidence: "derived",
    },
  },
  items: {
    paper_carton: {
      extra: "Reward: 1 kg of cartons = one 10 L pay-as-you-throw bag (Bucheon resource recovery scheme).",
    },
  },
  conflicts: [
    {
      itemIds: ["plastic_bag", "snack_bag"],
      title: "Bucheon keeps vinyl in the recycling net — Seoul wants it in a separate clear bag",
      national: {
        bin: "general",
        text: "National guideline: vinyl that cannot be cleaned of foreign matter is general waste.",
        cite: "mev",
      },
      local: {
        bin: "recycle",
        text: "Bucheon's recycling guide lists plastics and vinyl together in the recycling net, with no separate vinyl day.",
        cite: "bucheon",
      },
      note: "Two cities 25 km apart, two different answers — this is the problem RightBin was built for.",
    },
  ],
};
