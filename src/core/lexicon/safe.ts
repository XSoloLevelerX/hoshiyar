import { words, type LexiconEntry } from "./types";

/** Everyday words (romanised Hindi + English). Only ever vote for green when nothing else fires. */
export const safeLexicon: LexiconEntry[] = [
  ...words("safe", 1, [
    "doctor", "appointment", "reminder", "clinic", "grocery", "groceries", "sabzi", "kirana", "delivery boy",
    "gate", "society", "security guard", "watchman", "lift", "parking", "dinner", "lunch", "breakfast",
    "khana", "khane", "chai", "birthday", "janmadin", "shaadi", "pooja", "puja", "mandir", "school",
    "dawai", "medicine", "report", "swiggy", "zomato", "bigbasket", "blinkit", "amazon", "ghar", "wapas",
    "aa jao", "aa jana", "aa rahe", "kal milte", "kal milenge", "see you", "mummy ne", "paneer", "roti",
    "dal", "chawal", "tomorrow", "kal", "namaste", "pranam", "kaise ho", "thik hai", "theek hai", "dhanyavad", "thank you", "please carry", "order",
  ]),
];
