describe('API_BASE_URL configuration', () => {
  const originalEnv = process.env.REACT_APP_API_BASE_URL;

  afterEach(() => {
    jest.resetModules();
    if (originalEnv === undefined) {
      delete process.env.REACT_APP_API_BASE_URL;
    } else {
      process.env.REACT_APP_API_BASE_URL = originalEnv;
    }
  });

  test('uses REACT_APP_API_BASE_URL when configured', () => {
    process.env.REACT_APP_API_BASE_URL = 'http://localhost:4000';
    jest.resetModules();
    const { API_BASE_URL } = require('./api');
    expect(API_BASE_URL).toBe('http://localhost:4000');
  });

  test('falls back to Render production URL when REACT_APP_API_BASE_URL is unset', () => {
    delete process.env.REACT_APP_API_BASE_URL;
    jest.resetModules();
    const { API_BASE_URL } = require('./api');
    expect(API_BASE_URL).toBe('https://pilot-portal-backend.onrender.com');
  });
});
