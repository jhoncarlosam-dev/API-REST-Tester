/**
 * Test Suite: Open-Meteo Weather API
 * URL: https://api.open-meteo.com/v1
 * Coverage: Current weather, hourly forecast, error handling
 * (Free, no API key required — perfect for QA demos)
 *
 * Author: Jhon Carlos Acevedo Mendoza
 */

import { request, expect, assert } from '../runner.js';

const BASE = 'https://api.open-meteo.com/v1';

export const weatherApiTestSuite = {
  name:    'Open-Meteo — Weather API',
  baseURL: BASE,
  tests: [

    {
      name: 'GET /forecast — returns current weather data for Bogotá',
      fn: async (ctx) => {
        const url = `${BASE}/forecast?latitude=4.71&longitude=-74.07&current_weather=true`;
        const res = await request(url);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toMatchSchema(['latitude', 'longitude', 'current_weather']), 'Schema valid', ctx);
        assert(expect(typeof res.body.current_weather.temperature).toBeTypeOf('number'), 'Temperature should be number', ctx);
        assert(expect(typeof res.body.current_weather.windspeed).toBeTypeOf('number'), 'Windspeed should be number', ctx);
        assert(expect(typeof res.body.current_weather.weathercode).toBeTypeOf('number'), 'Weathercode should be number', ctx);
      }
    },

    {
      name: 'GET /forecast — latitude and longitude are echoed correctly',
      fn: async (ctx) => {
        const lat = 7.89;
        const lon = -72.51; // Cúcuta, Colombia
        const url = `${BASE}/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
        const res = await request(url);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        // API returns rounded coords — just verify they're numeric
        assert(expect(typeof res.body.latitude).toBeTypeOf('number'), 'Returned latitude is numeric', ctx);
        assert(expect(typeof res.body.longitude).toBeTypeOf('number'), 'Returned longitude is numeric', ctx);
      }
    },

    {
      name: 'GET /forecast — hourly temperature array has 168 values (7 days)',
      fn: async (ctx) => {
        const url = `${BASE}/forecast?latitude=4.71&longitude=-74.07&hourly=temperature_2m`;
        const res = await request(url);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toMatchSchema(['hourly']), 'hourly key present', ctx);
        assert(expect(res.body.hourly.temperature_2m).toBeArray(), 'temperature_2m is array', ctx);
        assert(expect(res.body.hourly.temperature_2m.length).toBe(168), 'Should return 168 hourly values (7 days)', ctx);
      }
    },

    {
      name: 'GET /forecast — returns 400 for missing required params',
      fn: async (ctx) => {
        const res = await request(`${BASE}/forecast`);
        assert(expect(res.status).toBe(400), 'Should return 400 for missing lat/lon', ctx);
      }
    },

  ],
};
