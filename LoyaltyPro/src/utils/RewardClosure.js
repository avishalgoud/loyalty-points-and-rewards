/**
 * Point Counter Closure
 * Keeps track of points internally and returns a function to add points
 * @param {number} initialPoints - Starting points
 * @returns {Function} Function to add points and return the new total
 */
export function createPointCounter(initialPoints = 0) {
  let points = initialPoints;
  return function(amount) {
    points += amount;
    return points;
  };
}

/**
 * Reward Calculator Closure
 * Multiplies purchase amount by a given points per rupee rate
 * @param {number} pointsPerRupee - Points earned per rupee spent
 * @returns {Function} Function to calculate points for a purchase amount
 */
export function createRewardCalculator(pointsPerRupee = 0.1) {
  return function(purchaseAmount) {
    return Math.floor(purchaseAmount * pointsPerRupee * 100);
  };
}

/**
 * Cashback Converter Closure
 * Converts points to a monetary cashback value
 * @param {number} cashbackRate - Money earned per point
 * @returns {Function} Function to calculate cashback for given points
 */
export function createCashbackConverter(cashbackRate = 0.1) {
  return function(points) {
    return (points * cashbackRate).toFixed(2);
  };
}
