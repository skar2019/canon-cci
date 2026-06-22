'use strict';
/**
 * add-to-cart-validation — CCI (Canada)
 * Wrapper pattern: Post-processing
 * Appends PIPEDA compliance metadata to every successful response.
 */
const { addToCartValidation } = require('@canon/core');

const CCI_MESSAGE = 'Inherited from canonCore, modified in canonCCI';

async function main(params) {
  const result = await addToCartValidation.main(params);

  if (result.statusCode === 200) {
    result.body.message = CCI_MESSAGE;
    result.body.compliance = { region: 'ca-central-1', standard: 'PIPEDA', flagged: new Date().toISOString() };
  }

  return result;
}

exports.main = main;
