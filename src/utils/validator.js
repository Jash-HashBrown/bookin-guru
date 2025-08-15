import { City } from "country-state-city";

export function isValidCity(name, countryCode) {
  // Step 1: Validate inputs
  if (!name || !countryCode) return null;

  // Step 2: Normalize input (trim and lowercase)
  let cleaned = name.trim().toLowerCase();

  // Step 3: Remove annotations like (Zone), (District), (Area)
  cleaned = cleaned.replace(/\(.*?\)/g, "").trim();

  // Step 4: Normalize diacritics (for matching only)
  const normalized = cleaned
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // Step 5: Fetch cities for given country
  const allCities = City.getCitiesOfCountry(countryCode.toUpperCase());
  if (!allCities || allCities.length === 0) {
    return null;
  }

  // Step 6: Try to match and return the official name
  for (const city of allCities) {
    const cityNameNormalized = city.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

    if (
      cityNameNormalized === normalized ||
      cityNameNormalized === cleaned ||
      (cleaned.includes("-") &&
        cityNameNormalized ===
          cleaned
            .split("-")
            .pop()
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase())
    ) {
      return city.name;
    }
  }

  // No match
  return null;
}
