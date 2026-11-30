export const AFFILIATE_BASE_RATE = 0.02;
export const MIN_WITHDRAWAL = 1000;

export const WITHDRAWAL_METHODS: Record<string, string> = {
  mtn: "MTN Mobile Money",
  orange: "Orange Money",
};

export function affiliateGain(platformPrice: number, salePrice: number) {
  return Math.round(platformPrice * AFFILIATE_BASE_RATE + Math.max(0, salePrice - platformPrice));
}
