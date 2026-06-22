'use strict';

jest.mock('@canon/core', () => ({
  addToCartValidation: { main: jest.fn() }
}));

const { addToCartValidation } = require('@canon/core');
const action = require('../actions/add-to-cart-validation/index.js');

beforeEach(() => {
  addToCartValidation.main.mockReset();
});

describe('add-to-cart-validation wrapper', () => {
  test('appends PIPEDA compliance metadata on success', async () => {
    addToCartValidation.main.mockResolvedValue({
      statusCode: 200,
      body: { message: 'valid' }
    });

    const response = await action.main({ BRAND_CODE: 'cci' });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Inherited from canonCore, modified in canonCCI');
    expect(response.body.compliance).toEqual(
      expect.objectContaining({
        region: 'ca-central-1',
        standard: 'PIPEDA'
      })
    );
    expect(response.body.compliance.flagged).toBeDefined();
  });

  test('does not modify non-200 responses', async () => {
    addToCartValidation.main.mockResolvedValue({
      statusCode: 400,
      body: { error: 'invalid' }
    });

    const response = await action.main({ BRAND_CODE: 'cci' });

    expect(response.body.compliance).toBeUndefined();
  });
});
