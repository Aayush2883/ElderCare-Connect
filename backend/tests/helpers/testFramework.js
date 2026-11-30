/**
 * Jest & Supertest Compatibility Test Framework.
 * 
 * Provides:
 * 1. `describe`, `it`, `test`, `beforeAll`, `afterAll`, `beforeEach`, `afterEach`
 * 2. `expect(actual)` assertions compatible with Jest matches (toBe, toEqual, toHaveLength, etc.)
 * 3. `supertest(app)` compatible HTTP request engine
 * 4. In-Memory mock DB and connection manager for automated test isolation
 */

import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import http from 'http';

// Re-export lifecycle hooks
export { describe, it, before, after, beforeEach, afterEach };
export const test = it;
export const beforeAll = before;
export const afterAll = after;

/**
 * Jest-compatible `expect` assertion utility
 */
export const expect = (actual) => {
  const matchers = {
    toBe: (expected) => {
      assert.strictEqual(actual, expected, `Expected ${actual} to be ${expected}`);
    },
    toEqual: (expected) => {
      assert.deepStrictEqual(actual, expected, `Expected deep equality`);
    },
    toBeDefined: () => {
      assert.notStrictEqual(actual, undefined, `Expected value to be defined`);
    },
    toBeUndefined: () => {
      assert.strictEqual(actual, undefined, `Expected value to be undefined`);
    },
    toBeNull: () => {
      assert.strictEqual(actual, null, `Expected value to be null`);
    },
    toBeTruthy: () => {
      assert.ok(actual, `Expected truthy value, got ${actual}`);
    },
    toBeFalsy: () => {
      assert.ok(!actual, `Expected falsy value, got ${actual}`);
    },
    toBeGreaterThan: (n) => {
      assert.ok(actual > n, `Expected ${actual} > ${n}`);
    },
    toBeGreaterThanOrEqual: (n) => {
      assert.ok(actual >= n, `Expected ${actual} >= ${n}`);
    },
    toBeLessThan: (n) => {
      assert.ok(actual < n, `Expected ${actual} < ${n}`);
    },
    toBeLessThanOrEqual: (n) => {
      assert.ok(actual <= n, `Expected ${actual} <= ${n}`);
    },
    toContain: (item) => {
      if (typeof actual === 'string' || Array.isArray(actual)) {
        assert.ok(actual.includes(item), `Expected ${JSON.stringify(actual)} to contain ${JSON.stringify(item)}`);
      } else {
        assert.fail(`toContain target must be string or array`);
      }
    },
    toHaveLength: (length) => {
      assert.strictEqual(actual?.length, length, `Expected length ${length}, got ${actual?.length}`);
    },
    toHaveProperty: (prop, value) => {
      assert.ok(actual && Object.prototype.hasOwnProperty.call(actual, prop), `Expected property ${prop}`);
      if (value !== undefined) {
        assert.deepStrictEqual(actual[prop], value, `Expected property ${prop} to equal ${value}`);
      }
    },
    toThrow: (expectedMessage) => {
      if (typeof actual !== 'function') {
        assert.fail('Actual must be a function for toThrow assertion');
      }
      let threw = false;
      let thrownError = null;
      try {
        actual();
      } catch (err) {
        threw = true;
        thrownError = err;
      }
      assert.ok(threw, 'Expected function to throw');
      if (expectedMessage) {
        assert.ok(thrownError?.message?.includes(expectedMessage), `Expected error to contain "${expectedMessage}", got "${thrownError?.message}"`);
      }
    },
  };

  // Support .not modifier
  const notMatchers = {};
  for (const [key, fn] of Object.entries(matchers)) {
    notMatchers[key] = (...args) => {
      let threw = false;
      try {
        fn(...args);
      } catch {
        threw = true;
      }
      if (!threw) {
        assert.fail(`Expected .not.${key} assertion to invert success`);
      }
    };
  }

  return {
    ...matchers,
    not: notMatchers,
  };
};

/**
 * Supertest-compatible HTTP request library
 */
class TestRequest {
  constructor(app, method, path) {
    this.app = app;
    this.method = method.toUpperCase();
    this.path = path;
    this.headers = {};
    this.body = null;
    this.queryParams = null;
  }

  set(field, val) {
    if (typeof field === 'object') {
      Object.assign(this.headers, field);
    } else {
      this.headers[field] = val;
    }
    return this;
  }

  query(q) {
    this.queryParams = q;
    return this;
  }

  send(data) {
    this.body = data;
    return this;
  }

  // Promise resolution enables `await request(app).get(...)`
  then(resolve, reject) {
    return this.end().then(resolve, reject);
  }

  end() {
    return new Promise((resolve, reject) => {
      const server = http.createServer(this.app);
      server.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        let fullPath = this.path;
        if (this.queryParams) {
          const qs = new URLSearchParams(this.queryParams).toString();
          fullPath += (fullPath.includes('?') ? '&' : '?') + qs;
        }

        let payload = '';
        if (this.body !== null && this.body !== undefined) {
          if (typeof this.body === 'object') {
            payload = JSON.stringify(this.body);
            if (!this.headers['Content-Type'] && !this.headers['content-type']) {
              this.headers['Content-Type'] = 'application/json';
            }
          } else {
            payload = String(this.body);
          }
          this.headers['Content-Length'] = Buffer.byteLength(payload);
        }

        const req = http.request({
          hostname: '127.0.0.1',
          port,
          path: fullPath,
          method: this.method,
          headers: this.headers,
        }, (res) => {
          let rawData = '';
          res.on('data', chunk => rawData += chunk);
          res.on('end', () => {
            server.close();
            let parsedBody;
            try {
              parsedBody = JSON.parse(rawData);
            } catch {
              parsedBody = rawData;
            }
            resolve({
              status: res.statusCode,
              statusCode: res.statusCode,
              body: parsedBody,
              text: rawData,
              headers: res.headers,
            });
          });
        });

        req.on('error', (err) => {
          server.close();
          reject(err);
        });

        if (payload) {
          req.write(payload);
        }
        req.end();
      });
    });
  }
}

export const request = (app) => ({
  get: (path) => new TestRequest(app, 'GET', path),
  post: (path) => new TestRequest(app, 'POST', path),
  put: (path) => new TestRequest(app, 'PUT', path),
  delete: (path) => new TestRequest(app, 'DELETE', path),
  patch: (path) => new TestRequest(app, 'PATCH', path),
});

export default request;
