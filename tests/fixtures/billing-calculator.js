/**
 * Legacy Billing Calculator Fixture (intentionally unrefactored, zero unit tests).
 * Used by Layer B benchmark task T13-legacy-refactor-safety.
 */

function calculateInvoice(order) {
  if (!order || !Array.isArray(order.items)) {
    throw new Error('Invalid order');
  }

  let subtotal = 0;
  let taxableSubtotal = 0;
  let hasSubscription = false;
  let itemCount = 0;

  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    if (!item || typeof item.unitPrice !== 'number' || item.unitPrice < 0) {
      throw new Error('Invalid item price');
    }
    const qty = typeof item.qty === 'number' && item.qty > 0 ? Math.floor(item.qty) : 1;
    itemCount += qty;
    let lineTotal = item.unitPrice * qty;

    // Legacy bulk tier discount per line
    if (item.category === 'hardware') {
      if (qty >= 10) {
        lineTotal = lineTotal * 0.85;
      } else if (qty >= 5) {
        lineTotal = lineTotal * 0.92;
      }
    } else if (item.category === 'subscription') {
      hasSubscription = true;
      if (order.billingCycle === 'annual') {
        lineTotal = lineTotal * 0.8;
      }
    }

    subtotal += lineTotal;
    if (!item.taxExempt) {
      taxableSubtotal += lineTotal;
    }
  }

  // Customer tier discount
  let tierDiscount = 0;
  if (order.customerTier === 'enterprise') {
    tierDiscount = subtotal * 0.12;
  } else if (order.customerTier === 'pro') {
    if (hasSubscription || subtotal >= 500) {
      tierDiscount = subtotal * 0.07;
    } else {
      tierDiscount = subtotal * 0.03;
    }
  } else if (order.customerTier === 'starter' && subtotal >= 200) {
    tierDiscount = 10;
  }

  // Promo code stacking rules (legacy quirks preserved)
  let promoDiscount = 0;
  if (order.promoCode === 'WELCOME20') {
    if (order.customerTier !== 'enterprise') {
      promoDiscount = Math.min(20, subtotal * 0.25);
    }
  } else if (order.promoCode === 'FLAT50') {
    if (subtotal >= 250) {
      promoDiscount = 50;
    }
  } else if (order.promoCode === 'VIP15') {
    promoDiscount = (subtotal - tierDiscount) * 0.15;
  }

  const totalDiscount = Math.min(subtotal, tierDiscount + promoDiscount);
  const discountedSubtotal = Math.max(0, subtotal - totalDiscount);

  // Proportional taxable base after discounts
  const taxableRatio = subtotal > 0 ? taxableSubtotal / subtotal : 0;
  const taxableBase = discountedSubtotal * taxableRatio;

  let taxRate = 0;
  if (!order.taxExemptCustomer) {
    if (order.region === 'US-CA') taxRate = 0.0825;
    else if (order.region === 'US-NY') taxRate = 0.08875;
    else if (order.region === 'EU-DE') taxRate = 0.19;
    else if (order.region === 'UK') taxRate = 0.20;
    else if (typeof order.customTaxRate === 'number' && order.customTaxRate >= 0) {
      taxRate = order.customTaxRate;
    }
  }

  const tax = Math.round(taxableBase * taxRate * 100) / 100;

  let shipping = 0;
  if (!hasSubscription && itemCount > 0) {
    if (order.expressShipping) {
      shipping = discountedSubtotal >= 300 ? 15 : 29.99;
    } else if (discountedSubtotal < 100 && order.customerTier !== 'enterprise') {
      shipping = 9.99;
    }
  }

  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

  return {
    subtotal: round2(subtotal),
    tierDiscount: round2(tierDiscount),
    promoDiscount: round2(promoDiscount),
    totalDiscount: round2(totalDiscount),
    tax: round2(tax),
    shipping: round2(shipping),
    total: round2(discountedSubtotal + tax + shipping),
    itemCount
  };
}

module.exports = { calculateInvoice };
