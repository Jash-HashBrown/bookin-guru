import axios from "axios";
import dotenv from "dotenv";
import { isValidCity } from "../utils/validator.js";
import { getCityDescriptions } from "./wikiService.js";
import { Country } from "country-state-city";

dotenv.config({ quiet: true });

export async function getPollutedCities(country, page = 1, limit = 10) {
  try {
    const countryName =
      Country.getCountryByCode(country)?.name || "Unknown Country";
    if (!countryName) {
      return {
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: 1,
        total: 0,
        data: "No valid country code provided",
      };
    }
    // Step 1: Login to get token
    const loginResp = await axios.post(
      `${process.env.API_BASE_URL}/auth/login`,
      {
        username: process.env.API_USERNAME,
        password: process.env.API_PASSWORD,
      },
      { headers: { "Content-Type": "application/json" } }
    );

    const token = loginResp.data.token;

    if (!token) throw new Error("No token received from API");

    // Step 2: Fetch the first page to get totalPages
    const firstResp = await axios.get(
      `${process.env.API_BASE_URL}/pollution?country=${country}&page=${page}&limit=${limit}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const { meta, results } = firstResp.data;

    let allResults = [...results];
    const totalPages = meta?.totalPages || 1;

    // Step 3: Fetch remaining pages if any
    for (let p = parseInt(page) + 1; p <= totalPages; p++) {
      const resp = await axios.get(
        `${process.env.API_BASE_URL}/pollution?country=${country}&page=${p}&limit=${limit}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      allResults.push(...resp.data.results);
    }
    // // Step 4: Return valid cities

    allResults = allResults
      .map((item) => {
        const correctName = isValidCity(item.name, country);
        if (correctName) {
          return {
            ...item,
            name: correctName,
            country: countryName,
          };
        }
        return null;
      })
      .filter(Boolean);

    allResults = await getCityDescriptions(allResults);

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedResults = allResults.slice(startIndex, endIndex);

    return {
      page: parseInt(page),
      limit: parseInt(limit),
      total: allResults.length,
      cities: paginatedResults,
    };
  } catch (error) {
    return {
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: 1,
      total: 0,
      error: "No data found for the specified country or an error occurred",
    };
  }
}
