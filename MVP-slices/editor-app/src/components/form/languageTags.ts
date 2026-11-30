const LANGUAGE_FLAG_BY_TAG: Record<string, string> = {
  bg: '🇧🇬',
  de: '🇩🇪',
  en: '🇬🇧',
  es: '🇪🇸',
  fe: '🇫🇮',
  fi: '🇫🇮',
  fr: '🇫🇷',
  it: '🇮🇹',
  nl: '🇳🇱',
  pl: '🇵🇱',
  pt: '🇵🇹',
  us: '🇺🇸',
};

function getCountryFlag(countryCode: string): string {
  const normalizedCode = countryCode.toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalizedCode)) {
    return '';
  }

  return Array.from(normalizedCode)
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join('');
}

export function getLanguageFlag(language: string): string {
  const normalizedLanguage = language.toLowerCase();
  const [primaryLanguage, region] = normalizedLanguage.split('-');

  if (region) {
    const regionFlag = getCountryFlag(region);
    if (regionFlag) {
      return regionFlag;
    }
  }

  return LANGUAGE_FLAG_BY_TAG[primaryLanguage] || getCountryFlag(primaryLanguage) || '🏳️';
}
