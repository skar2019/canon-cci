'use strict';
/**
 * product-sync — CCI (Canada)
 * Wrapper pattern: Pre-processing
 * Adds LOCALE=en-CA, CURRENCY=CAD, PAGE_SIZE=150 before delegating to @canon/core.
 */
const { productSync } = require('@canon/core');

const CCI_MESSAGE = 'Inherited from canonCore, modified in canonCCI';

async function main(params) {
  const result = await productSync.main({ ...params, LOCALE: 'en-CA', CURRENCY: 'CAD', PAGE_SIZE: 150 });

  if (result.statusCode === 200 && result.body) {
    result.body.message = CCI_MESSAGE;
  }

  return result;
}

exports.main = main;
