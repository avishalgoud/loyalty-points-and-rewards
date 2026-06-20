/**
 * Tier definitions with ranges, colors, and benefits
 */
export const TIERS = {
  BRONZE: {
    name: 'Bronze',
    min: 0,
    max: 999,
    color: '#CD7F32',
    benefits: ['Basic rewards', 'Birthday bonus']
  },
  SILVER: {
    name: 'Silver',
    min: 1000,
    max: 2999,
    color: '#C0C0C0',
    benefits: ['1.2x Point multiplier', 'Early access to sales', 'Birthday bonus']
  },
  GOLD: {
    name: 'Gold',
    min: 3000,
    max: 5999,
    color: '#FFD700',
    benefits: ['1.5x Point multiplier', 'Free priority shipping', 'Dedicated support', 'Birthday bonus']
  },
  PLATINUM: {
    name: 'Platinum',
    min: 6000,
    max: Infinity,
    color: 'linear-gradient(135deg, #a855f7 0%, #cbd5e1 100%)',
    benefits: ['2x Point multiplier', 'VIP Events', 'Personal concierge', 'Free priority shipping', 'Birthday bonus']
  }
};

/**
 * Calculates the tier based on the user's points
 * @param {number} points - Total points of the user
 * @returns {Object} Tier object
 */
export function calculateTier(points) {
  if (points >= TIERS.PLATINUM.min) return TIERS.PLATINUM;
  if (points >= TIERS.GOLD.min) return TIERS.GOLD;
  if (points >= TIERS.SILVER.min) return TIERS.SILVER;
  return TIERS.BRONZE;
}

/**
 * Gets progress towards the next tier
 * @param {number} points - Total points of the user
 * @returns {Object} Progress information including percentage and points needed
 */
export function getTierProgress(points) {
  const currentTier = calculateTier(points);
  
  if (currentTier.name === 'Platinum') {
    return {
      currentTier,
      nextTier: null,
      progressPercentage: 100,
      pointsNeeded: 0
    };
  }

  let nextTier;
  if (currentTier.name === 'Bronze') nextTier = TIERS.SILVER;
  else if (currentTier.name === 'Silver') nextTier = TIERS.GOLD;
  else nextTier = TIERS.PLATINUM;

  const pointsNeeded = nextTier.min - points;
  const tierRange = nextTier.min - currentTier.min;
  const pointsInCurrentTier = points - currentTier.min;
  const progressPercentage = Math.min(100, Math.max(0, (pointsInCurrentTier / tierRange) * 100));

  return {
    currentTier,
    nextTier,
    progressPercentage,
    pointsNeeded
  };
}

/**
 * Gets benefits for a specific tier
 * @param {Object} tier - Tier object
 * @returns {string[]} Array of benefits
 */
export function getTierBenefits(tier) {
  return tier?.benefits || [];
}
