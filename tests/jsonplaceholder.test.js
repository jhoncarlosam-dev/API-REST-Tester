/**
 * Test Suite: JSONPlaceholder API
 * URL: https://jsonplaceholder.typicode.com
 * Coverage: Posts, Users, Comments — CRUD + validation
 *
 * Author: Jhon Carlos Acevedo Mendoza
 */

import { request, expect, assert } from '../runner.js';

const BASE = 'https://jsonplaceholder.typicode.com';

// ── POSTS ─────────────────────────────────────────────────
export const postsTestSuite = {
  name:    'JSONPlaceholder — Posts',
  baseURL: BASE,
  tests: [

    {
      name: 'GET /posts — returns 100 items with correct schema',
      fn: async (ctx) => {
        const res = await request(`${BASE}/posts`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.headers['content-type']).toContain('application/json'), 'Content-Type should be JSON', ctx);
        assert(expect(res.body).toBeArray(), 'Body should be an array', ctx);
        assert(expect(res.body).toHaveLength(100), 'Should return 100 posts', ctx);
        assert(expect(res.body[0]).toMatchSchema(['id', 'userId', 'title', 'body']), 'Post schema valid', ctx);
        assert(expect(typeof res.body[0].id).toBeTruthy(), 'id should be truthy', ctx);
        assert(expect(res.responseTime).toBeLessThan(4000), `Response time < 4000ms (got ${res.responseTime}ms)`, ctx);
      }
    },

    {
      name: 'GET /posts/:id — returns single post with correct data',
      fn: async (ctx) => {
        const res = await request(`${BASE}/posts/1`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.id).toBe(1), 'Post id should be 1', ctx);
        assert(expect(res.body.userId).toBeTruthy(), 'userId should be present', ctx);
        assert(expect(typeof res.body.title).toBeTypeOf('string'), 'title should be string', ctx);
        assert(expect(res.body.title.length).toBeGreaterThan(0), 'title should not be empty', ctx);
        assert(expect(typeof res.body.body).toBeTypeOf('string'), 'body should be string', ctx);
      }
    },

    {
      name: 'GET /posts/:id — returns 404 for non-existent post',
      fn: async (ctx) => {
        const res = await request(`${BASE}/posts/99999`);
        assert(expect(res.status).toBe(404), 'Should return 404', ctx);
      }
    },

    {
      name: 'GET /posts?userId=1 — filters posts by userId',
      fn: async (ctx) => {
        const res = await request(`${BASE}/posts?userId=1`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toBeArray(), 'Should return array', ctx);
        assert(expect(res.body.length).toBeGreaterThan(0), 'Should return at least 1 post', ctx);
        const allBelongToUser = res.body.every(p => p.userId === 1);
        assert(expect(allBelongToUser).toBeTruthy(), 'All posts should belong to userId=1', ctx);
      }
    },

    {
      name: 'POST /posts — creates a new post and returns 201',
      fn: async (ctx) => {
        const payload = { title: 'QA Test Post', body: 'Created by automated test', userId: 1 };
        const res = await request(`${BASE}/posts`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        assert(expect(res.status).toBe(201), 'Status should be 201 Created', ctx);
        assert(expect(res.body.title).toBe(payload.title), 'Title should match', ctx);
        assert(expect(res.body.body).toBe(payload.body), 'Body should match', ctx);
        assert(expect(res.body.userId).toBe(payload.userId), 'userId should match', ctx);
        assert(expect(res.body.id).toBeTruthy(), 'New id should be assigned', ctx);
      }
    },

    {
      name: 'PUT /posts/:id — fully updates a post',
      fn: async (ctx) => {
        const payload = { id: 1, title: 'Updated Title', body: 'Updated body', userId: 1 };
        const res = await request(`${BASE}/posts/1`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.title).toBe(payload.title), 'Title should be updated', ctx);
        assert(expect(res.body.id).toBe(1), 'id should remain 1', ctx);
      }
    },

    {
      name: 'PATCH /posts/:id — partially updates a post',
      fn: async (ctx) => {
        const res = await request(`${BASE}/posts/1`, {
          method: 'PATCH',
          body: JSON.stringify({ title: 'Patched by QA' })
        });
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.title).toBe('Patched by QA'), 'Title should be patched', ctx);
      }
    },

    {
      name: 'DELETE /posts/:id — deletes post and returns 200',
      fn: async (ctx) => {
        const res = await request(`${BASE}/posts/1`, { method: 'DELETE' });
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
      }
    },

  ],
};

// ── USERS ─────────────────────────────────────────────────
export const usersTestSuite = {
  name:    'JSONPlaceholder — Users',
  baseURL: BASE,
  tests: [

    {
      name: 'GET /users — returns 10 users with full schema',
      fn: async (ctx) => {
        const res = await request(`${BASE}/users`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toHaveLength(10), 'Should return 10 users', ctx);
        const user = res.body[0];
        assert(expect(user).toMatchSchema(['id', 'name', 'username', 'email', 'address', 'phone', 'website', 'company']), 'User schema valid', ctx);
      }
    },

    {
      name: 'GET /users/:id — email format is valid',
      fn: async (ctx) => {
        const res = await request(`${BASE}/users/1`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.email).toBeValidEmail(), 'Email should be valid format', ctx);
      }
    },

    {
      name: 'GET /users/:id — address has required fields',
      fn: async (ctx) => {
        const res = await request(`${BASE}/users/1`);
        assert(expect(res.body.address).toMatchSchema(['street', 'city', 'zipcode']), 'Address schema valid', ctx);
      }
    },

    {
      name: 'GET /users/:id/posts — returns posts for user',
      fn: async (ctx) => {
        const res = await request(`${BASE}/users/1/posts`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toBeArray(), 'Should return array', ctx);
        assert(expect(res.body.length).toBeGreaterThan(0), 'Should have at least 1 post', ctx);
        const allBelongToUser = res.body.every(p => p.userId === 1);
        assert(expect(allBelongToUser).toBeTruthy(), 'All posts should belong to user', ctx);
      }
    },

  ],
};

// ── COMMENTS ──────────────────────────────────────────────
export const commentsTestSuite = {
  name:    'JSONPlaceholder — Comments',
  baseURL: BASE,
  tests: [

    {
      name: 'GET /comments — returns 500 comments',
      fn: async (ctx) => {
        const res = await request(`${BASE}/comments`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toHaveLength(500), 'Should return 500 comments', ctx);
      }
    },

    {
      name: 'GET /comments?postId=1 — filters by postId',
      fn: async (ctx) => {
        const res = await request(`${BASE}/comments?postId=1`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body.length).toBeGreaterThan(0), 'Should have comments', ctx);
        const allBelongToPost = res.body.every(c => c.postId === 1);
        assert(expect(allBelongToPost).toBeTruthy(), 'All comments should belong to postId=1', ctx);
        assert(expect(res.body[0].email).toBeValidEmail(), 'Commenter email should be valid', ctx);
      }
    },

    {
      name: 'GET /posts/:id/comments — nested comments endpoint',
      fn: async (ctx) => {
        const res = await request(`${BASE}/posts/1/comments`);
        assert(expect(res.status).toBe(200), 'Status should be 200', ctx);
        assert(expect(res.body).toBeArray(), 'Should return array', ctx);
        assert(expect(res.body[0]).toMatchSchema(['id', 'postId', 'name', 'email', 'body']), 'Comment schema valid', ctx);
      }
    },

  ],
};
