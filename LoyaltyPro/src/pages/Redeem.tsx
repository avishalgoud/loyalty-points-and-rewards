import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Tag, Gift, Truck } from 'lucide-react';
import { format } from 'date-fns';
import { useLoyalty } from '@/context/LoyaltyContext';
import { createCashbackConverter } from '@/utils/RewardClosure';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function Redeem() {
  const { loyaltyData, globalSettings, redeemPoints } = useLoyalty();
  const { toast } = useToast();
  
  if (!loyaltyData) return null;

  const convertCashback = createCashbackConverter(globalSettings.cashbackRate);

  const REWARD_OPTIONS = [
    {
      id: 'cashback',
      title: 'Direct Cashback',
      description: 'Convert points to money',
      icon: Wallet,
      minPoints: 100,
      renderPreview: (pts) => `₹${convertCashback(pts)} value`
    },
    {
      id: 'discount',
      title: '10% Discount Coupon',
      description: 'Valid on your next order',
      icon: Tag,
      minPoints: 200,
      fixedCost: 200,
      renderPreview: () => 'Get Coupon Code'
    },
    {
      id: 'giftcard',
      title: '₹50 Gift Card',
      description: 'Store credit',
      icon: Gift,
      minPoints: 500,
      fixedCost: 500,
      renderPreview: () => 'Get Gift Card'
    },
    {
      id: 'shipping',
      title: 'Free Shipping',
      description: 'Waive shipping fees on one order',
      icon: Truck,
      minPoints: 50,
      fixedCost: 50,
      renderPreview: () => 'Get Voucher'
    }
  ];

  const handleRedeem = (option, amountStr) => {
    const points = option.fixedCost || Number(amountStr);
    
    if (loyaltyData.totalPoints < points) {
      toast({ title: 'Insufficient points', variant: 'destructive' });
      return;
    }

    if (!option.fixedCost && (!points || points < option.minPoints)) {
      toast({ title: `Minimum ${option.minPoints} points required`, variant: 'destructive' });
      return;
    }

    const success = redeemPoints(points, option.title);
    if (success) {
      toast({ title: 'Reward redeemed successfully!' });
    }
  };

  const redemptions = loyaltyData.transactions.filter(t => t.type === 'redeem');

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-bold tracking-tight">Redeem Rewards</h1>
          <p className="text-muted-foreground">Exchange your points for exciting benefits.</p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }}
          className="bg-primary/10 text-primary px-5 py-3 rounded-xl font-bold border border-primary/20 text-lg shadow-sm"
        >
          Available: {loyaltyData.totalPoints.toLocaleString()} pts
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {REWARD_OPTIONS.map((option, idx) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <RewardCard 
              option={option}
              availablePoints={loyaltyData.totalPoints}
              onRedeem={handleRedeem}
            />
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="mt-12 shadow-sm border-border/50">
          <CardHeader>
            <CardTitle>Redemption History</CardTitle>
          </CardHeader>
          <CardContent>
            {redemptions.length > 0 ? (
              <div className="space-y-4">
                {redemptions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Gift className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">{format(tx.createdAt, 'MMM dd, yyyy h:mm a')}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-bold text-destructive">{tx.points} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
                <Gift className="h-12 w-12 mx-auto mb-4 opacity-20 text-primary" />
                <p>You haven't redeemed any rewards yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function RewardCard({ option, availablePoints, onRedeem }) {
  const [inputValue, setInputValue] = useState('');
  const isFixed = !!option.fixedCost;
  const canAfford = availablePoints >= (option.fixedCost || option.minPoints);
  
  return (
    <Card className="flex flex-col h-full hover-elevate transition-all duration-300 border-border/50">
      <CardHeader>
        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 shadow-sm">
          <option.icon className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl">{option.title}</CardTitle>
        <CardDescription className="h-10">{option.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-end">
        <div className="text-sm font-medium text-muted-foreground mb-4">
          Min: {option.minPoints} pts
        </div>
        
        {!isFixed && (
          <div className="space-y-2 mt-auto">
            <Label htmlFor={`input-${option.id}`}>Points to redeem</Label>
            <Input 
              id={`input-${option.id}`}
              type="number"
              placeholder={`Min ${option.minPoints}`}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              data-testid={`input-redeem-${option.id}`}
            />
            {inputValue && Number(inputValue) >= option.minPoints && (
              <p className="text-sm font-bold text-primary mt-2 flex items-center gap-1">
                Value: {option.renderPreview(Number(inputValue))}
              </p>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-4">
        <Button 
          className="w-full hover-elevate" 
          disabled={!canAfford || (!isFixed && (!inputValue || Number(inputValue) < option.minPoints))}
          onClick={() => {
            onRedeem(option, inputValue);
            if (!isFixed) setInputValue('');
          }}
          data-testid={`button-redeem-${option.id}`}
        >
          {isFixed ? `Redeem for ${option.fixedCost} pts` : 'Redeem Now'}
        </Button>
      </CardFooter>
    </Card>
  );
}