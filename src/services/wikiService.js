import axios from "axios";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

export async function getCityDescriptions(cityArray) {
  return Promise.all(
    cityArray.map(async (city) => {
      const cityName = city.name.trim();
      const encodedName = encodeURIComponent(cityName);

      try {
        const summaryResp = await axios.get(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedName}`,
          {
            headers: {
              "User-Agent": "MyPollutionApp/1.0 (contact@example.com)",
            },
          }
        );

        if (summaryResp.data?.extract) {
          return { ...city, description: summaryResp.data.extract };
        }
      } catch (err) {
        try {
          // search api to fetch if the city is available in the search results
          const searchResp = await axios.get(
            `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodedName}&format=json`
          );

          const firstHit = searchResp.data?.query?.search?.[0];
          if (firstHit) {
            const titleEncoded = encodeURIComponent(firstHit.title);
            const fallbackResp = await axios.get(
              `https://en.wikipedia.org/api/rest_v1/page/summary/${titleEncoded}`
            );

            if (fallbackResp.data?.extract) {
              return { ...city, description: fallbackResp.data.extract };
            }
          }
        } catch (searchErr) {
          console.error(
            `Wikipedia search failed for ${cityName}:`,
            searchErr.message
          );
        }
      }

      return { ...city, description: "No description available" };
    })
  );
}
