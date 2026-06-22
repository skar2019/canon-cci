'use strict';
/**
 * order-sync — CCI (Canada)
 * Wrapper pattern: Conditional bypass
 * Intercepts CASL consent events (Canadian anti-spam law).
 * All other events delegated to @canon/core.
 */
const { orderSync } = require('@canon/core');
const { Core } = require('@adobe/aio-sdk');

const CCI_MESSAGE = 'Inherited from canonCore, modified in canonCCI';

async function main(params) {
  const logger = Core.Logger('order-sync-cci', { level: params.LOG_LEVEL });

  if (params.type === 'customer.casl_consent') {
    logger.info('CCI CASL consent event intercepted — routing to compliance store');
    return {
      statusCode: 200,
      body: {
        message: CCI_MESSAGE,
        brand: params.BRAND_CODE,
        handled: 'cci-casl-consent',
        queued: true,
        region: 'ca-central-1'
      }
    };
  }

  const result = await orderSync.main(params);

  if (result.statusCode === 200 && result.body) {
    result.body.message = CCI_MESSAGE;
  }

  return result;
}

exports.main = main;
