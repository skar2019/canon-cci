'use strict';

jest.mock('@canon/core', () => ({
  orderSync: { main: jest.fn() }
}));

jest.mock('@adobe/aio-sdk', () => ({
  Core: { Logger: jest.fn(() => ({ info: jest.fn(), error: jest.fn() })) }
}));

const { orderSync } = require('@canon/core');
const action = require('../actions/order-sync/index.js');

beforeEach(() => {
  orderSync.main.mockReset();
  orderSync.main.mockResolvedValue({ statusCode: 200, body: { message: 'order-sync' } });
});

describe('order-sync wrapper', () => {
  test('intercepts CASL consent events locally', async () => {
    const response = await action.main({ type: 'customer.casl_consent', BRAND_CODE: 'cci' });

    expect(orderSync.main).not.toHaveBeenCalled();
    expect(response).toEqual({
      statusCode: 200,
      body: {
        message: 'Inherited from canonCore, modified in canonCCI',
        brand: 'cci',
        handled: 'cci-casl-consent',
        queued: true,
        region: 'ca-central-1'
      }
    });
  });

  test('delegates other events to core', async () => {
    const response = await action.main({ type: 'order.created', BRAND_CODE: 'cci' });

    expect(orderSync.main).toHaveBeenCalledWith({ type: 'order.created', BRAND_CODE: 'cci' });
    expect(response.body.message).toBe('Inherited from canonCore, modified in canonCCI');
  });
});
