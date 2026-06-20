import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useLoyalty } from '@/context/LoyaltyContext';
import { motion, AnimatePresence } from 'framer-motion';

export function PointExpiryAlert() {
  const { getExpiringPoints } = useLoyalty();
  const expiringPoints = getExpiringPoints();

  return (
    <AnimatePresence>
      {expiringPoints > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -20, height: 0 }}
          className="mb-6"
        >
          <Alert variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20" data-testid="alert-points-expiring">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Points Expiring Soon</AlertTitle>
            <AlertDescription>
              You have <strong>{expiringPoints} points</strong> expiring in the next 7 days. Redeem them now before they're gone!
            </AlertDescription>
          </Alert>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
