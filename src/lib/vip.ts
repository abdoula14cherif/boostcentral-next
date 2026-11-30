export type VipTier = {
  key: "bronze" | "argent" | "or" | "platine";
  name: string;
  threshold: number;
  discount: number;
};

const TIERS: VipTier[] = [
  { key: "bronze", name: "Bronze", threshold: 0, discount: 0 },
  { key: "argent", name: "Argent", threshold: 50_000, discount: 0.02 },
  { key: "or", name: "Or", threshold: 200_000, discount: 0.05 },
  { key: "platine", name: "Platine", threshold: 500_000, discount: 0.08 },
];

export function getVipStatus(totalRecharged: number) {
  const index = TIERS.reduce((found, tier, i) => (totalRecharged >= tier.threshold ? i : found), 0);
  const current = TIERS[index];
  const next = TIERS[index + 1] ?? null;
  const progress = next
    ? Math.min(
        100,
        Math.round(((totalRecharged - current.threshold) / (next.threshold - current.threshold)) * 100)
      )
    : 100;

  return {
    current,
    next,
    progress,
    remaining: next ? Math.max(0, next.threshold - totalRecharged) : 0,
  };
}
