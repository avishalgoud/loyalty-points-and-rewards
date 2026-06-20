import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Wallet, CreditCard, ShoppingBag, Users, Coins, History } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLoyalty } from '@/context/LoyaltyContext';
import { createRewardCalculator, createCashbackConverter } from '@/utils/RewardClosure';
import { getTierProgress } from '@/utils/TierCalculator';
import { StatCard } from '@/components/StatCard';
import { PointExpiryAlert } from '@/components/PointExpiryAlert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { loyaltyData, globalSettings, earnPoints } = useLoyalty();
  const { toast } = useToast();
  const [purchaseAmount, setPurchaseAmount] = useState('');
  
  if (!loyaltyData) return null;

  const calculateReward = createRewardCalculator(globalSettings.pointsPerRupee);
  const convertCashback = createCashbackConverter(globalSettings.cashbackRate);

  const tierProgress = getTierProgress(loyaltyData.totalPoints);
  const cashbackValue = convertCashback(loyaltyData.totalPoints);
  const recentTransactions = loyaltyData.transactions.slice(0, 5);
  
  const chartData = useMemo(() => {
    const data = [];
    const now = Date.now();
    for (let i = 6; i >= 0; i--) {
      const date = subDays(now, i);
      const startOfDay = new Date(date).setHours(0, 0, 0, 0);
      const endOfDay = new Date(date).setHours(23, 59, 59, 999);
      
      const dayPoints = loyaltyData.transactions
        .filter(t => t.type === 'earn' && t.createdAt >= startOfDay && t.createdAt <= endOfDay)
        .reduce((sum, t) => sum + t.points, 0);
        
      data.push({
        name: format(date, 'MMM dd'),
        points: dayPoints
      });
    }
    return data;
  }, [loyaltyData.transactions]);

  const previewPoints = purchaseAmount ? calculateReward(Number(purchaseAmount)) : 0;

  const handleSimulatePurchase = (e) => {
    e.preventDefault();
    if (!purchaseAmount || isNaN(Number(purchaseAmount)) || Number(purchaseAmount) <= 0) return;
    
    earnPoints(Number(purchaseAmount), `Purchase of ₹${purchaseAmount}`);
    setPurchaseAmount('');
    toast({ title: 'Points earned successfully!' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground">Manage your rewards and track your progress.</p>
        </motion.div>
      </div>

      <PointExpiryAlert />

      <motion.div 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <StatCard
          title="Total Points"
          value={loyaltyData.totalPoints.toLocaleString()}
          icon={Coins}
          testId="stat-total-points"
        />
        <StatCard
          title="Cashback Value"
          value={`₹${cashbackValue}`}
          icon={Wallet}
          description={`₹${globalSettings.cashbackRate} per point`}
          testId="stat-cashback-value"
        />
        <StatCard
          title="Total Referrals"
          value={loyaltyData.referrals.length}
          icon={Users}
          testId="stat-total-referrals"
        />
        <StatCard
          title="Transactions"
          value={loyaltyData.transactions.length}
          icon={ShoppingBag}
          testId="stat-total-transactions"
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="shadow-sm border-border/50 h-full">
            <CardHeader>
              <CardTitle>Tier Progress</CardTitle>
              <CardDescription>
                {tierProgress.nextTier ? 
                  `You need ${tierProgress.pointsNeeded} more points to reach ${tierProgress.nextTier.name}.` : 
                  "You've reached the highest tier!"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span style={{ color: tierProgress.currentTier.name === 'Platinum' ? '#a855f7' : tierProgress.currentTier.color }}>
                    {tierProgress.currentTier.name}
                  </span>
                  {tierProgress.nextTier && (
                    <span style={{ color: tierProgress.nextTier.name === 'Platinum' ? '#a855f7' : tierProgress.nextTier.color }}>
                      {tierProgress.nextTier.name}
                    </span>
                  )}
                </div>
                <Progress value={tierProgress.progressPercentage} className="h-3" data-testid="progress-tier" />
                <p className="text-xs text-muted-foreground text-right">{Math.round(tierProgress.progressPercentage)}% completed</p>
              </div>

              <div className="mt-8 p-6 bg-muted/30 rounded-lg border">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                  Simulate Purchase
                </h4>
                <form onSubmit={handleSimulatePurchase} className="flex flex-col sm:flex-row gap-4 items-end">
                  <div className="grid gap-2 flex-1 w-full">
                    <Label htmlFor="amount">Purchase Amount (₹)</Label>
                    <Input 
                      id="amount" 
                      type="number" 
                      placeholder="e.g. 1500" 
                      value={purchaseAmount}
                      onChange={(e) => setPurchaseAmount(e.target.value)}
                      data-testid="input-simulate-purchase"
                      className="bg-background"
                    />
                  </div>
                  <Button type="submit" className="w-full sm:w-auto hover-elevate" disabled={!purchaseAmount || Number(purchaseAmount) <= 0} data-testid="button-simulate-purchase">
                    Earn {previewPoints > 0 ? `${previewPoints} pts` : 'Points'}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="shadow-sm border-border/50 h-full">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {recentTransactions.length > 0 ? (
                <div className="space-y-5">
                  {recentTransactions.map(tx => (
                    <div key={tx.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(tx.createdAt, 'MMM dd, yyyy')}
                        </p>
                      </div>
                      <span className={`text-sm font-bold ${tx.points > 0 ? 'text-green-600' : 'text-destructive'}`}>
                        {tx.points > 0 ? '+' : ''}{tx.points}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <History className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No recent transactions</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          className="lg:col-span-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="shadow-sm border-border/50">
            <CardHeader>
              <CardTitle>Points Earned (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="points" 
                      stroke="hsl(var(--primary))" 
                      fillOpacity={1} 
                      fill="url(#colorPoints)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}