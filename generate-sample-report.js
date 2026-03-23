import { generateHTMLReport } from './utils/reporter.js';
import { writeFileSync, mkdirSync } from 'fs';

mkdirSync('./reports', { recursive: true });

const now = Date.now();
const mockResults = {
  startTime: now - 4821,
  duration: 4821,
  passed: 22,
  failed: 2,
  errors: 1,
  skipped: 0,
  suites: [
    {
      name: 'JSONPlaceholder — Posts',
      baseURL: 'https://jsonplaceholder.typicode.com',
      passed: 8, failed: 0, errors: 0, total: 8, duration: 1241,
      tests: [
        { name: 'GET /posts — returns 100 items with correct schema', status: 'passed', duration: 312, assertions: Array(7).fill({pass:true}) },
        { name: 'GET /posts/:id — returns single post with correct data', status: 'passed', duration: 145, assertions: Array(6).fill({pass:true}) },
        { name: 'GET /posts/:id — returns 404 for non-existent post', status: 'passed', duration: 130, assertions: [{pass:true}] },
        { name: 'GET /posts?userId=1 — filters posts by userId', status: 'passed', duration: 138, assertions: Array(4).fill({pass:true}) },
        { name: 'POST /posts — creates a new post and returns 201', status: 'passed', duration: 175, assertions: Array(5).fill({pass:true}) },
        { name: 'PUT /posts/:id — fully updates a post', status: 'passed', duration: 155, assertions: Array(3).fill({pass:true}) },
        { name: 'PATCH /posts/:id — partially updates a post', status: 'passed', duration: 142, assertions: Array(2).fill({pass:true}) },
        { name: 'DELETE /posts/:id — deletes post and returns 200', status: 'passed', duration: 144, assertions: [{pass:true}] },
      ]
    },
    {
      name: 'JSONPlaceholder — Users',
      baseURL: 'https://jsonplaceholder.typicode.com',
      passed: 4, failed: 0, errors: 0, total: 4, duration: 620,
      tests: [
        { name: 'GET /users — returns 10 users with full schema', status: 'passed', duration: 210, assertions: Array(3).fill({pass:true}) },
        { name: 'GET /users/:id — email format is valid', status: 'passed', duration: 134, assertions: Array(2).fill({pass:true}) },
        { name: 'GET /users/:id — address has required fields', status: 'passed', duration: 142, assertions: [{pass:true}] },
        { name: 'GET /users/:id/posts — returns posts for user', status: 'passed', duration: 134, assertions: Array(4).fill({pass:true}) },
      ]
    },
    {
      name: 'JSONPlaceholder — Comments',
      baseURL: 'https://jsonplaceholder.typicode.com',
      passed: 3, failed: 0, errors: 0, total: 3, duration: 530,
      tests: [
        { name: 'GET /comments — returns 500 comments', status: 'passed', duration: 215, assertions: Array(2).fill({pass:true}) },
        { name: 'GET /comments?postId=1 — filters by postId', status: 'passed', duration: 168, assertions: Array(4).fill({pass:true}) },
        { name: 'GET /posts/:id/comments — nested comments endpoint', status: 'passed', duration: 147, assertions: Array(3).fill({pass:true}) },
      ]
    },
    {
      name: 'PokéAPI — Pokemon & Resources',
      baseURL: 'https://pokeapi.co/api/v2',
      passed: 5, failed: 1, errors: 0, total: 6, duration: 1890,
      tests: [
        { name: 'GET /pokemon/:name — returns Pikachu with correct schema', status: 'passed', duration: 412, assertions: Array(6).fill({pass:true}) },
        { name: 'GET /pokemon/:id — works with numeric ID', status: 'passed', duration: 388, assertions: Array(3).fill({pass:true}) },
        { name: 'GET /pokemon/:name — returns 404 for non-existent pokemon', status: 'passed', duration: 310, assertions: [{pass:true}] },
        { name: 'GET /type/electric — type has correct structure', status: 'passed', duration: 295, assertions: Array(4).fill({pass:true}) },
        { name: 'GET /pokemon?limit=10 — pagination works correctly', status: 'failed', duration: 280, assertions: [{pass:true},{pass:true},{pass:false,message:'Expected length 10, got 9'},{pass:true}] },
        { name: 'GET /ability/overgrow — ability has correct schema', status: 'passed', duration: 205, assertions: Array(3).fill({pass:true}) },
      ]
    },
    {
      name: 'Open-Meteo — Weather API',
      baseURL: 'https://api.open-meteo.com/v1',
      passed: 2, failed: 1, errors: 1, total: 4, duration: 540,
      tests: [
        { name: 'GET /forecast — returns current weather data for Bogotá', status: 'passed', duration: 180, assertions: Array(4).fill({pass:true}) },
        { name: 'GET /forecast — latitude and longitude are echoed correctly', status: 'passed', duration: 162, assertions: Array(3).fill({pass:true}) },
        { name: 'GET /forecast — hourly temperature array has 168 values', status: 'failed', duration: 155, assertions: [{pass:true},{pass:true},{pass:true},{pass:false,message:'Expected 168, got 160'}] },
        { name: 'GET /forecast — returns 400 for missing required params', status: 'error', duration: 43, message: 'Request timed out after 8000ms', assertions: [] },
      ]
    },
  ]
};

const html = generateHTMLReport(mockResults);
writeFileSync('./reports/latest-report.html', html);
console.log('Sample report generated at reports/latest-report.html');
