'use strict';
/**
 * cci-gst-handler — CCI (Canada) only
 * NOT a wrapper. Full implementation — no core equivalent.
 * Canadian GST/HST/PST logic will never be shared with another country.
 *
 * params from request body:
 *   ORDER_TOTAL   {number}  pre-tax order total in CAD
 *   PROVINCE_CODE {string}  two-letter province e.g. "ON"
 * params from app.config.yaml inputs:
 *   BRAND_CODE    {string}
 *   LOG_LEVEL     {string}
 */
const { Core } = require('@adobe/aio-sdk');

const PROVINCE_TAX = {
  AB: { gst: 0.05, pst: 0, hst: 0, label: 'GST' },
  BC: { gst: 0.05, pst: 0.07, hst: 0, label: 'GST+PST' },
  MB: { gst: 0.05, pst: 0.07, hst: 0, label: 'GST+PST' },
  NB: { gst: 0, pst: 0, hst: 0.15, label: 'HST' },
  NL: { gst: 0, pst: 0, hst: 0.15, label: 'HST' },
  NS: { gst: 0, pst: 0, hst: 0.15, label: 'HST' },
  NT: { gst: 0.05, pst: 0, hst: 0, label: 'GST' },
  NU: { gst: 0.05, pst: 0, hst: 0, label: 'GST' },
  ON: { gst: 0, pst: 0, hst: 0.13, label: 'HST' },
  PE: { gst: 0, pst: 0, hst: 0.15, label: 'HST' },
  QC: { gst: 0.05, pst: 0.09975, hst: 0, label: 'GST+QST' },
  SK: { gst: 0.05, pst: 0.06, hst: 0, label: 'GST+PST' },
  YT: { gst: 0.05, pst: 0, hst: 0, label: 'GST' }
};

async function main(params) {
  const logger = Core.Logger('cci-gst-handler', { level: params.LOG_LEVEL || 'info' });

  try {
    const { ORDER_TOTAL, PROVINCE_CODE } = params;

    if (ORDER_TOTAL === undefined || !PROVINCE_CODE) {
      return { statusCode: 400, body: { error: 'ORDER_TOTAL and PROVINCE_CODE are required' } };
    }

    const code = PROVINCE_CODE.toUpperCase();
    const rates = PROVINCE_TAX[code];

    if (!rates) {
      return { statusCode: 422, body: { error: `Unknown Canadian province code: ${PROVINCE_CODE}` } };
    }

    const total = parseFloat(ORDER_TOTAL);
    const effectiveRate = rates.hst > 0 ? rates.hst : (rates.gst + rates.pst);
    const taxAmount = parseFloat((total * effectiveRate).toFixed(2));
    const grandTotal = parseFloat((total + taxAmount).toFixed(2));

    logger.info('GST/HST calculated', { province: code, effectiveRate, taxAmount });

    return {
      statusCode: 200,
      body: {
        brand: params.BRAND_CODE,
        province: code,
        taxType: rates.label,
        orderTotal: total,
        currency: 'CAD',
        gstRate: rates.gst,
        pstRate: rates.pst,
        hstRate: rates.hst,
        effectiveRate,
        taxAmount,
        grandTotal
      }
    };
  } catch (err) {
    logger.error('cci-gst-handler error', { message: err.message });
    return { statusCode: 500, body: { error: err.message } };
  }
}

exports.main = main;
