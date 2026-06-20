import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Users, Coins, ArrowDownRight, Settings, PlusCircle, MinusCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { useLoyalty } from '@/context/LoyaltyContext';
import { calculateTier, TIERS } from '@/utils/TierCalculator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { TierBadge } from '@/components/TierBadge';
import { useToast } from '@/hooks/use-toast';

const settingsSchema = z.object({
  pointsPerRupee: z.coerce.number().min(0.01),
  referralBonus: z.coerce.number().min(0),
  expiryDays: z.coerce.number().min(1),
  cashbackRate: z.coerce.number().min(0.01)
});

export default function Admin() {
  const { users, allLoyaltyData, globalSettings, updateRewardSettings, adjustPoints } = useLoyalty();
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const settingsForm = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: globalSettings
  });

  const onSettingsSave = (data) => {
    updateRewardSettings(data);
    toast({ title: 'Settings updated successfully' });
  };

  const handleAdjustPoints = (e) => {
    e.preventDefault();
    if (!selectedUser || !adjustmentAmount || !adjustmentReason) return;

    const amount = Number(adjustmentAmount);
    if (isNaN(amount) || amount === 0) return;

    const success = adjustPoints(selectedUser.id, amount, adjustmentReason);
    if (success) {
      toast({ title: `Successfully adjusted points for ${selectedUser.name}` });
      setDialogOpen(false);
      setAdjustmentAmount('');
      setAdjustmentReason('');
    }
  };

  const stats = useMemo(() => {
    const userArray = Object.values(users);
    let totalPointsIssued = 0;
    let totalPointsRedeemed = 0;
    const tierCounts = { Bronze: 0, Silver: 0, Gold: 0, Platinum: 0 };

    userArray.forEach(user => {
      const userData = allLoyaltyData[user.id];
      if (userData) {
        const tier = calculateTier(userData.totalPoints);
        tierCounts[tier.name] = (tierCounts[tier.name] || 0) + 1;

        userData.transactions.forEach(tx => {
          if (tx.points > 0) totalPointsIssued += tx.points;
          else if (tx.points < 0) totalPointsRedeemed += Math.abs(tx.points);
        });
      }
    });

    const tierDistribution = Object.keys(tierCounts)
      .filter(key => tierCounts[key] > 0)
      .map(key => ({
        name: key,
        value: tierCounts[key],
        color: Object.values(TIERS).find(t => t.name === key)?.color || '#ccc'
      }));

    return { totalUsers: userArray.length, totalPointsIssued, totalPointsRedeemed, tierDistribution };
  }, [users, allLoyaltyData]);

  const userList = Object.values(users).map(user => ({
    ...user,
    points: allLoyaltyData[user.id]?.totalPoints || 0
  })).sort((a, b) => b.points - a.points);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
        <p className="text-muted-foreground">Manage the loyalty program, users, and platform settings.</p>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Users</p>
              <h3 className="text-3xl font-bold">{stats.totalUsers}</h3>
            </div>
            <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Points Issued</p>
              <h3 className="text-3xl font-bold text-green-600">{stats.totalPointsIssued.toLocaleString()}</h3>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
              <Coins className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Redeemed</p>
              <h3 className="text-3xl font-bold text-destructive">{stats.totalPointsRedeemed.toLocaleString()}</h3>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center text-destructive">
              <ArrowDownRight className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          className="lg:col-span-2 space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>User Directory</CardTitle>
              <CardDescription>Manage user accounts and adjust points balances manually.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead className="text-right">Points</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userList.map((user) => (
                    <TableRow key={user.id} data-testid={`admin-row-user-${user.id}`}>
                      <TableCell>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </TableCell>
                      <TableCell>
                        <TierBadge points={user.points} className="text-xs py-0.5" />
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        {user.points.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Dialog open={dialogOpen && selectedUser?.id === user.id} onOpenChange={(open) => {
                          setDialogOpen(open);
                          if (open) setSelectedUser(user);
                          else setSelectedUser(null);
                        }}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 hover-elevate" data-testid={`button-adjust-${user.id}`}>
                              Adjust
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Adjust Points: {user.name}</DialogTitle>
                              <DialogDescription>
                                Current Balance: {user.points} points. Use positive numbers to add, negative to deduct.
                              </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleAdjustPoints} className="space-y-4 pt-4">
                              <div className="space-y-2">
                                <FormLabel>Adjustment Amount</FormLabel>
                                <Input 
                                  type="number" 
                                  placeholder="e.g. 500 or -200" 
                                  value={adjustmentAmount}
                                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                                  data-testid="input-adjust-amount"
                                />
                              </div>
                              <div className="space-y-2">
                                <FormLabel>Reason for Adjustment</FormLabel>
                                <Input 
                                  placeholder="e.g. Customer Support Resolution" 
                                  value={adjustmentReason}
                                  onChange={(e) => setAdjustmentReason(e.target.value)}
                                  data-testid="input-adjust-reason"
                                />
                              </div>
                              <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                                <Button type="submit" disabled={!adjustmentAmount || !adjustmentReason} data-testid="button-submit-adjust">
                                  Confirm Adjustment
                                </Button>
                              </DialogFooter>
                            </form>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          className="space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Program Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...settingsForm}>
                <form onSubmit={settingsForm.handleSubmit(onSettingsSave)} className="space-y-4">
                  <FormField
                    control={settingsForm.control}
                    name="pointsPerRupee"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Points Per Rupee Spent</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} data-testid="input-setting-points-per-rupee" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={settingsForm.control}
                    name="referralBonus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Referral Bonus (Points)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} data-testid="input-setting-referral-bonus" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={settingsForm.control}
                    name="expiryDays"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Point Expiry (Days)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} data-testid="input-setting-expiry-days" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={settingsForm.control}
                    name="cashbackRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cashback Rate (₹ per point)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} data-testid="input-setting-cashback-rate" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full mt-2" data-testid="button-save-settings">Save Settings</Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Tier Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.tierDistribution.length > 0 ? (
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.tierDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.tierDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color.includes('gradient') ? '#a855f7' : entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}