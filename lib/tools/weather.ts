import { tool } from "ai";
import { z } from "zod";

/**
 * TODO: Implement the weather data tool
 *
 * This tool should:
 * 1. Accept parameters for location, forecast days, and weather variables
 * 2. Use the Open-Meteo API to fetch weather forecast data
 * 3. Return structured weather data that the LLM can use to answer questions
 *
 * Open-Meteo API docs: https://open-meteo.com/en/docs
 * Base URL: https://api.open-meteo.com/v1/forecast
 *
 * Example API call:
 *   https://api.open-meteo.com/v1/forecast?latitude=35.6762&longitude=139.6503&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3
 *
 * Steps to implement:
 *   a. Define the tool parameters schema using Zod:
 *      - latitude (number, required): Latitude of the location
 *      - longitude (number, required): Longitude of the location
 *      - forecast_days (number, optional, default 3): Number of days to forecast (1-7)
 *      - daily (array of strings, optional): Weather variables to include
 *        Useful variables: temperature_2m_max, temperature_2m_min,
 *        precipitation_sum, windspeed_10m_max, weathercode
 *
 *   b. Make a fetch request to the Open-Meteo API with the parameters
 *
 *   c. Parse the JSON response and return it
 *
 *   d. Handle errors:
 *      - API errors (non-200 status)
 *      - Network failures
 *      - Invalid response format
 *
 * Hints:
 *   - The LLM will provide latitude/longitude — you can trust it to geocode city names
 *   - Open-Meteo is free and requires no API key
 *   - Keep the return format simple — the LLM will format it for the user
 */

export const weatherTool = tool({
  description:
    "Get weather forecast data for a location. Use this when the user asks about weather, temperature, rain, wind, or forecasts for any location.",
  parameters: z.object({
    // TODO: Define your parameters here
    // Example:
    latitude: z.number().describe("Latitude of the location"),
    longitude: z.number().describe("Longitude of the location"),
    forecast_days: z.number().min(1).max(7).default(3).describe("Number of days to forecast (1-7)"),
    daily: z.array(z.string()).optional().default([
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "windspeed_10m_max",
      "weathercode"
    ]).describe(
      "Weather variables to include. Useful variables: temperature_2m_max, temperature_2m_min, precipitation_sum, windspeed_10m_max, weathercode"
    ),

  }),
  execute: async ({ latitude, longitude, forecast_days, daily }) => {
    // TODO: Implement the weather data fetching logic
    // 1. Build the API URL with query parameters
    // 2. Fetch data from Open-Meteo
    // 3. Return the parsed response

    try {
      //define the base URL for the Open-Meteo API
      const baseUrl = "https://api.open-meteo.com/v1/forecast";

      //destructure the parameters from the function arguments
      //build the query parameters using URLSearchParams
      const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        forecast_days: forecast_days.toString(),
        daily: daily.join(","),
        timezone: "auto",
      });

      //construct the full API URL
      const url = `${baseUrl}?${params.toString()}`;

      const response = await fetch(url);

      //if the response is not ok, return an error object with the status code and message
      if (!response.ok) {
        return {
          error: `Failed to fetch weather data: ${response.status} ${response.statusText}`,
        };
      }

      //parse the JSON response and return it
      const data = await response.json();
      return data;

    } catch (error) {
      // error handling for network issues or unexpected errors
      console.error("Weather tool execution failed:", error);
      return {
        error: error instanceof Error ? error.message : "Failed to fetch weather data",
      };
    }
  },
});
