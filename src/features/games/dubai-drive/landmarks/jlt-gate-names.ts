// What the signs at the ways into Jumeirah Lakes Towers say: the towers of each
// cluster in the order of their numbers, English and Arabic; "|" parts the lines on
// a totem. D, E, J and M are read from photographs of December 2026. The others
// follow older boards, where a plot without a finished tower shows its number.

export type SignName = readonly [english: string, arabic: string];

export const SIGN_NAMES: Record<string, readonly SignName[]> = {
  A: [
    ["Dubai Gate 2", "دبي جيت 2"],
    ["Laguna Tower", "برج لاجونا"],
    ["Lakeside|Residence", "ليك سايد|ريزيدنس"],
  ],
  B: [
    ["Wind Tower 2", "برج ويند 2"],
    ["Lake View|Tower", "برج ليك فيو"],
    ["Wind Tower 1", "برج ويند 1"],
  ],
  C: [
    ["Fortune Tower", "برج فورتشن"],
    ["Goldcrest|Executive", "جولدكريست|اكزكتيف"],
    ["The Palladium", "بالاديوم"],
  ],
  D: [
    ["Indigo Tower", "برج إنديجو"],
    ["Lake Terrace", "ليك تيراس"],
    ["Lake City|Tower", "برج مدينة|البحيرة"],
  ],
  E: [
    ["Global Lake|View", "جلوبال ليك فيو"],
    ["Al Shera|Tower", "برج الشراع"],
    ["Saba 1", "سابا 1"],
  ],
  F: [
    ["F1", "إف 1"],
    ["HDS Tower", "برج أيتش دي إس"],
    ["Indigo Icon", "إنديجو أيكون"],
  ],
  G: [
    ["Dubai Arch|Tower", "برج دبي آرك"],
    ["JBC 1", "جي بي سي 1"],
    ["G3", "جي 3"],
  ],
  H: [
    ["H1", "أيتش 1"],
    ["Concorde|Tower", "برج كونكورد"],
    ["H3", "أيتش 3"],
  ],
  I: [
    ["Silver Tower", "برج الفضة"],
    ["Platinum|Tower", "بلاتينيوم تاور"],
    ["Gold Tower", "برج الذهب"],
  ],
  J: [
    ["Gold Crest|Views 2", "جولد كريست|فيوز 2"],
    ["J2", "جاي 2"],
    ["Bonnington|Hotel JLT", "فندق بونينغتون|جي ال تي"],
  ],
  K: [
    ["K1", "كي 1"],
    ["MBL|Residence", "إم بي إل|ريزيدنس"],
    ["MBL Royal", "إم بي إل رويال"],
  ],
  L: [
    ["Me Do Re 1", "مي دو ري 1"],
    ["Preatoni|Tower", "برج بريتوني"],
    ["Icon II", "ايقونة II"],
  ],
  M: [
    ["HDS Business|Centre", "أيتش دي إس|بزنيس سنتر"],
    ["M2", "أم 2"],
    ["Icon I", "ايقونة I"],
  ],
  N: [
    ["The Dome", "برج القبة"],
    ["Lake Point|Tower", "برج ليك بوينت"],
    ["JBC 4", "جي بي سي 4"],
  ],
  O: [
    ["Reef Tower", "برج ريف"],
    ["O2 Residence", "او تو ريزيدنس"],
    ["Madina Tower", "برج المدينة"],
  ],
  P: [
    ["Armada 1", "أرمادا 1"],
    ["Armada 2", "أرمادا 2"],
    ["Armada 3", "أرمادا 3"],
  ],
  Q: [
    ["Saba 3", "سابا 3"],
    ["Dubai Gate 1", "دبي جيت 1"],
    ["Saba 2", "سابا 2"],
  ],
  R: [
    ["Al Waleed|Paradise", "الوليد بارادايس"],
    ["MAG 214", "ماج 214"],
    ["R3", "آر 3"],
  ],
  S: [
    ["Green Lakes 1", "جرين ليكس 1"],
    ["Green Lakes 2", "جرين ليكس 2"],
    ["Green Lakes 3", "جرين ليكس 3"],
  ],
  T: [
    ["Fortune|Executive", "فورتشن|اكزكتيف"],
    ["1 Lake Plaza", "1 ليك بلازا"],
    ["Pullman JLT", "بولمان جي ال تي"],
  ],
  U: [
    ["Al Seef 3", "برج السيف 3"],
    ["Al Seef 2", "برج السيف 2"],
    ["Tamweel Tower", "برج تمويل"],
  ],
  V: [
    ["JBC 2", "جي بي سي 2"],
    ["Gold Crest|Views 1", "جولد كريست|فيوز 1"],
    ["V3 Tower", "برج في 3"],
  ],
  W: [
    ["JBC 5", "جي بي سي 5"],
    ["Tiffany Tower", "برج تيفاني"],
    ["LIWA Heights", "ليوا هايتس"],
  ],
  X: [
    ["Jumeirah|Bay X1", "جميرا باي 1"],
    ["Jumeirah|Bay X2", "جميرا باي 2"],
    ["Jumeirah|Bay X3", "جميرا باي 3"],
  ],
  Y: [
    ["JBC 3", "جي بي سي 3"],
    ["Lake Shore|Tower", "ليك شور"],
    ["Swiss Tower", "البرج السويسري"],
  ],
};

/** Whether the name stands on one line, as on the boards of the walls. */
export const inOneLine = (name: string) => name.replaceAll("|", " ");
