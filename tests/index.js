/**
 * Test Suite Registry
 * Import and register all test suites here.
 * Author: Jhon Carlos Acevedo Mendoza
 */

import { postsTestSuite, usersTestSuite, commentsTestSuite } from './jsonplaceholder.test.js';
import { pokeApiTestSuite } from './pokeapi.test.js';
import { weatherApiTestSuite } from './weather.test.js';

/**
 * All registered test suites.
 * To add a new suite: import it above and add to this array.
 */
export const testSuites = [
  postsTestSuite,
  usersTestSuite,
  commentsTestSuite,
  pokeApiTestSuite,
  weatherApiTestSuite,
];
