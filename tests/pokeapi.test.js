/**
 * Test Suite: PokéAPI
 * URL: https://pokeapi.co/api/v2
 * Coverage: Pokemon, Types, Abilities, Items
 *
 * Author: Jhon Carlos Acevedo Mendoza
 */

import { request, expect, assert } from '../runner.js';

const BASE = 'https://pokeapi.co/api/v2';

export const pokeApiTestSuite = {
  name:    'PokéAPI — Pokemon & Resources',
  baseURL: BASE,
  tests: [

    {
      name: 'GET /pokemon/:name — returns Pikachu with correct schema',
      fn: async (ctx) => {
        const res = await request(`${BASE}/pokemon/pikachu`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toMatchSchema(['id', 'name', 'height', 'weight', 'types', 'abilities', 'stats']), 'Pokemon schema valid', ctx);
        assert(expect(res.body.name).toBe('pikachu'), 'Name should be pikachu', ctx);
        assert(expect(res.body.id).toBe(25), 'Pikachu id should be 25', ctx);
        assert(expect(res.body.types).toBeArray(), 'types should be array', ctx);
        assert(expect(res.body.types.length).toBeGreaterThan(0), 'Should have at least 1 type', ctx);
      }
    },

    {
      name: 'GET /pokemon/:id — works with numeric ID',
      fn: async (ctx) => {
        const res = await request(`${BASE}/pokemon/1`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.name).toBe('bulbasaur'), 'Pokemon #1 should be bulbasaur', ctx);
        assert(expect(res.body.id).toBe(1), 'id should be 1', ctx);
      }
    },

    {
      name: 'GET /pokemon/:name — returns 404 for non-existent pokemon',
      fn: async (ctx) => {
        const res = await request(`${BASE}/pokemon/notarealpokemon`);
        assert(expect(res.status).toBe(404), 'Should return 404', ctx);
      }
    },

    {
      name: 'GET /type/electric — type has correct structure',
      fn: async (ctx) => {
        const res = await request(`${BASE}/type/electric`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.name).toBe('electric'), 'Type name should be electric', ctx);
        assert(expect(res.body).toMatchSchema(['id', 'name', 'damage_relations', 'pokemon']), 'Type schema valid', ctx);
        assert(expect(res.body.pokemon).toBeArray(), 'pokemon list should be array', ctx);
        assert(expect(res.body.pokemon.length).toBeGreaterThan(0), 'Should have pokemon of this type', ctx);
      }
    },

    {
      name: 'GET /pokemon?limit=10 — pagination works correctly',
      fn: async (ctx) => {
        const res = await request(`${BASE}/pokemon?limit=10`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toMatchSchema(['count', 'results']), 'Pagination schema valid', ctx);
        assert(expect(res.body.results).toHaveLength(10), 'Should return exactly 10', ctx);
        assert(expect(res.body.count).toBeGreaterThan(1000), 'Total count should be > 1000', ctx);
      }
    },

    {
      name: 'GET /ability/overgrow — ability has correct schema',
      fn: async (ctx) => {
        const res = await request(`${BASE}/ability/overgrow`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.name).toBe('overgrow'), 'Ability name should match', ctx);
        assert(expect(res.body).toMatchSchema(['id', 'name', 'pokemon']), 'Ability schema valid', ctx);
      }
    },

  ],
};
