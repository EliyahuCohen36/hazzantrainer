/**
 * Shirat HaBaqashot, the Aleppo (Aram Tsova) order, as in the owner's booklet (public/pizmonim/baqashot-aleppo.pdf,
 * 83 pages, new edition Dec 11 with the petiha מה אהבתי; text from Hebrew Wikisource "שירי הבקשות/מנהג אר"ץ", order checked against pizmonim.org / Mikra Kodesh).
 * From its table of contents: number (Hebrew), name, maqam, and the booklet page it starts on.
 */
// A new file name for each edition, so no one keeps an old cached copy.
export const BAQASHOT_PDF = "/pizmonim/baqashot-aleppo-2.pdf";

export interface Baqashah {
  /** Hebrew number (א, ב, … ), "פתיחה", "סיום", or "•" for unnumbered. */
  n: string;
  he: string;
  maqam?: string;
  page: number;
  /** Petiha (verses between the baqashot, sung in changing maqamot). */
  petiha?: boolean;
  /** In the appendix (from the Mikra Kodesh order). */
  extra?: boolean;
}

export const BAQASHOT: Baqashah[] = [
  { n: "א", he: "אל מסתתר", maqam: "חוסיני", page: 6 },
  { n: "ב", he: "למענך ולא לנו", maqam: "ביאת", page: 7 },
  { n: "פתיחה", he: "שיר המעלות", page: 8, petiha: true },
  { n: "ג", he: "יאמר נא ישראל", maqam: "נאווה", page: 9 },
  { n: "פתיחה", he: "מה אהבתי", page: 10, petiha: true },
  { n: "ד", he: "ימותי קלו כצבאות", maqam: "שיגא", page: 11 },
  { n: "פתיחה", he: "כימי צאתך", page: 12, petiha: true },
  { n: "ה", he: "אנא הושע מאור עיני", maqam: "שיגא", page: 13 },
  { n: "ו", he: "אשיר עז", maqam: "שיגא", page: 14 },
  { n: "פתיחה", he: "ואני אשיר עזך", page: 15, petiha: true },
  { n: "ז", he: "אודה לאל לבב חוקר", maqam: "צבא", page: 16 },
  { n: "ח", he: "אני אשוע בבקר", maqam: "ביאת", page: 17 },
  { n: "פתיחה", he: "ברן יחד", page: 18, petiha: true },
  { n: "ט", he: "אודה אל חי שמך", maqam: "חוסיני", page: 19 },
  { n: "י", he: "ה׳ בקר אערך לך", maqam: "חוסיני", page: 20 },
  { n: "יא", he: "כמה אלהי", maqam: "חוסיני", page: 21 },
  { n: "יב", he: "שחר אבקשך", maqam: "נאווה", page: 22 },
  { n: "יג", he: "אערך צפצופי", maqam: "נאווה", page: 23 },
  { n: "פתיחה", he: "הללויה אודה", page: 24, petiha: true },
  { n: "יד", he: "יסד בסודו", maqam: "מוחיאר", page: 25 },
  { n: "פתיחה", he: "שיר המעלות לדוד", page: 26, petiha: true },
  { n: "טו", he: "ארץ ורום בהבראם", maqam: "צבא", page: 27 },
  { n: "טז", he: "ישראל נושע בה׳", maqam: "מוחיאר", page: 28 },
  { n: "יז", he: "מה נכבד היום", maqam: "צבא", page: 29 },
  { n: "יח", he: "מי לה׳ אתי עורך", maqam: "ביאת", page: 30 },
  { n: "יט", he: "אור עליון", maqam: "ביאת", page: 31 },
  { n: "כ", he: "עורו שירו שיר", maqam: "צבא", page: 32 },
  { n: "כא", he: "יום זה שירו לאל", maqam: "עג׳אם", page: 33 },
  { n: "פתיחה", he: "יום קדוש", page: 34, petiha: true },
  { n: "כב", he: "כי אשמרה שבת", maqam: "צבא", page: 35 },
  { n: "כג", he: "אשתבח בתהלות", maqam: "איראק", page: 36 },
  { n: "כד", he: "שיר חדש זמרו", maqam: "ביאת", page: 37 },
  { n: "כה", he: "אליו מי הקשה וישלם", maqam: "שיגא", page: 38 },
  { n: "כו", he: "יערה עלינו רוח", maqam: "ראשט", page: 39 },
  { n: "כז", he: "יום זה לישראל", maqam: "מוחיאר", page: 40 },
  { n: "כח", he: "יודוך רעיוני", maqam: "ראשט", page: 41 },
  { n: "כט", he: "יה מסי כיבין", maqam: "מוחיאר", page: 42 },
  { n: "ל", he: "יודוך מלך", maqam: "חוסיני", page: 43 },
  { n: "לא", he: "אנכי שמי אדני", maqam: "חוסיני או נאווה", page: 44 },
  { n: "לב", he: "עורי נצורה כבבת", maqam: "ביאת נאווה", page: 45 },
  { n: "לג", he: "רם אור גדול נעלם", maqam: "נאוה חוסיני", page: 46 },
  { n: "פתיחה", he: "מזמור שיר ליום השבת", page: 47, petiha: true },
  { n: "לד", he: "שלום וצדק נשקו", maqam: "חוסיני", page: 48 },
  { n: "לה", he: "יראנו כקדם נפלאות", maqam: "ביאת", page: 49 },
  { n: "לו", he: "חי ונעלם", maqam: "נהוונד", page: 50 },
  { n: "לז", he: "מלא פי שירה", maqam: "עג׳אם", page: 51 },
  { n: "לח", he: "אשא לבי אל כפים", maqam: "חוסיני", page: 52 },
  { n: "לט", he: "יה אלה מלכות", maqam: "חוסיני", page: 53 },
  { n: "מ", he: "יה ריבון", maqam: "ראשט", page: 54 },
  { n: "מא", he: "אני אספר באמרי שפר", maqam: "שיגא", page: 55 },
  { n: "מב", he: "מהללך ורב גדלך", maqam: "ראשט", page: 56 },
  { n: "מג", he: "משמים שלום לעם", maqam: "ראשט", page: 57 },
  { n: "מד", he: "רנו ושבחו לאל", maqam: "חוסיני", page: 58 },
  { n: "מה", he: "שבחו אל עדת ישראל", maqam: "חוסיני", page: 59 },
  { n: "מו", he: "יה מלך רם", maqam: "חיג׳אז קאר נהוונד", page: 60 },
  { n: "מז", he: "יה אלי נכספה נפשי", maqam: "איראק", page: 61 },
  { n: "מח", he: "יודו שמך אים ונורא", maqam: "ביאת", page: 62 },
  { n: "מט", he: "יודוך כל המיחלים", maqam: "צבא", page: 63 },
  { n: "נ", he: "אנכי אשאל מעם", maqam: "צבא", page: 64 },
  { n: "נא", he: "ישמרך כאישון בת", maqam: "צבא", page: 65 },
  { n: "נב", he: "יה אל גדול ונאדר", maqam: "צבא", page: 66 },
  { n: "פתיחה", he: "אתיא ותמהיא", page: 67, petiha: true },
  { n: "נג", he: "יום ליום אודה", maqam: "שיגא", page: 68 },
  { n: "פתיחה", he: "קרוב ה׳ לכל קראיו", page: 69, petiha: true },
  { n: "•", he: "בר יוחאי", maqam: "צבא", page: 70 },
  { n: "פתיחה", he: "אודה ה׳", page: 71, petiha: true },
  { n: "נד", he: "מרומים ישכן", maqam: "שיגא", page: 72 },
  { n: "נה", he: "אור צח ופשוט", maqam: "שיגא", page: 73 },
  { n: "נו", he: "מה נעים נאוה תהילה", maqam: "שיגא", page: 74 },
  { n: "נז", he: "אור צח ומצוחצח", maqam: "שיגא", page: 75 },
  { n: "נח", he: "אדון יחיד יסד", maqam: "שיגא", page: 76 },
  { n: "נט", he: "דרשתי את שם ה׳", maqam: "ביאת", page: 77 },
  { n: "ס", he: "יושב תהלות ישראל", maqam: "כורד", page: 78 },
  { n: "סא", he: "ידיד נפש", maqam: "מקאם השבת", page: 79 },
  { n: "סב", he: "אגדלך", maqam: "מקאם השבת", page: 80 },
  { n: "סיום", he: "סיום הבקשות", page: 81 },
  { n: "•", he: "כל ברואי מעלה ומטה", maqam: "שיגא", page: 82, extra: true },
  { n: "•", he: "אדון עולם", maqam: "נהוונד", page: 83, extra: true },
];
