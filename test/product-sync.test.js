'use strict';

jest.mock('@canon/core', () => ({
  productSync: { main: jest.fn() }
}));

const { productSync } = require('@canon/core');
const action = require('../actions/product-sync/index.js');

beforeEach(() => {
  productSync.main.mockReset();
  productSync.main.mockResolvedValue({ statusCode: 200, body: { message: 'ok' } });
});

describe('product-sync wrapper', () => {
  test('adds Canada locale and currency before delegating to core', async () => {
    const response = await action.main({ BRAND_CODE: 'cci' });

    expect(productSync.main).toHaveBeenCalledWith({
      BRAND_CODE: 'cci',
      LOCALE: 'en-CA',
      CURRENCY: 'CAD',
      PAGE_SIZE: 150
    });
    expect(response.body.message).toBe('Inherited from canonCore, modified in canonCCI');
  });
});
