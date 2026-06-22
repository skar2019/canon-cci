'use strict';

jest.mock('@adobe/aio-sdk', () => ({
  Core: { Logger: jest.fn(() => ({ info: jest.fn(), error: jest.fn() })) }
}));

const action = require('../actions/cci-gst-handler/index.js');

describe('cci-gst-handler', () => {
  test('calculates Ontario HST', async () => {
    const response = await action.main({
      BRAND_CODE: 'cci',
      ORDER_TOTAL: 100,
      PROVINCE_CODE: 'ON'
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual(expect.objectContaining({
      province: 'ON',
      taxType: 'HST',
      orderTotal: 100,
      currency: 'CAD',
      taxAmount: 13,
      grandTotal: 113
    }));
  });

  test('returns 400 when required params are missing', async () => {
    const response = await action.main({ BRAND_CODE: 'cci' });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toContain('ORDER_TOTAL');
  });
});
