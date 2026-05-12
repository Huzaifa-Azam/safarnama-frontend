// src/lib/translator.ts

// Free Google Translate API alternative
const TRANSLATE_API = "https://translate.googleapis.com/translate_a/single";

export async function translateText(
  text: string,
  from: string = 'auto',
  to: string = 'en'
): Promise<string> {
  try {
    const url = `${TRANSLATE_API}?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    // Extract translated text from response
    const translated = data[0].map((item: any) => item[0]).join('');
    return translated;
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text if translation fails
  }
}

// Detect if text is in Urdu (contains Urdu unicode characters)
export function isUrdu(text: string): boolean {
  const urduRegex = /[\u0600-\u06FF]/;
  return urduRegex.test(text);
}