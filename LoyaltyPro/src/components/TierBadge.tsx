import React from 'react';
import { Badge } from '@/components/ui/badge';
import { calculateTier, TIERS } from '@/utils/TierCalculator';

/**
 * TierBadge component to display membership tier
 * @param {Object} props
 * @param {number} props.points - Total points to calculate tier
 * @param {boolean} props.showName - Whether to show tier name
 * @param {string} props.className - Additional class names
 */
export function TierBadge({ points, showName = true, className = "" }) {
  const tier = calculateTier(points);

  const getStyle = () => {
    if (tier.name === 'Platinum') {
      return { background: tier.color, color: 'white' };
    }
    return { backgroundColor: tier.color, color: 'white' };
  };

  return (
    <Badge 
      variant="outline" 
      className={`font-semibold tracking-wide border-0 shadow-sm ${className}`}
      style={getStyle()}
      data-testid={`badge-tier-${tier.name.toLowerCase()}`}
    >
      {showName ? tier.name : tier.name.charAt(0)}
    </Badge>
  );
}
