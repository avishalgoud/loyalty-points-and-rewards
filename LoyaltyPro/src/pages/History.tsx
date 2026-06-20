import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ArrowDownRight, ArrowUpRight, Plus, RefreshCw, Filter } from 'lucide-react';
import { useLoyalty } from '@/context/LoyaltyContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function History() {
  const { loyaltyData } = useLoyalty();
  const [filter, setFilter] = useState('all');

  if (!loyaltyData) return null;

  const transactions = loyaltyData.transactions;

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'earn') return t.type === 'earn';
    if (filter === 'redeem') return t.type === 'redeem';
    if (filter === 'referral') return t.type === 'referral_bonus';
    return true;
  });

  const totalEarned = transactions.filter(t => t.points > 0).reduce((sum, t) => sum + t.points, 0);
  const totalRedeemed = transactions.filter(t => t.points < 0).reduce((sum, t) => sum + Math.abs(t.points), 0);
  const netPoints = totalEarned - totalRedeemed;

  const getTypeIcon = (type, points) => {
    if (type === 'redeem') return <ArrowDownRight className="h-4 w-4 text-destructive" />;
    if (points > 0) return <ArrowUpRight className="h-4 w-4 text-green-500" />;
    return <RefreshCw className="h-4 w-4 text-muted-foreground" />;
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'earn': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Earned</Badge>;
      case 'redeem': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Redeemed</Badge>;
      case 'referral_bonus': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Referral</Badge>;
      case 'adjustment': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Adjustment</Badge>;
      default: return <Badge variant="outline">{type}</Badge>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-3xl font-bold tracking-tight">Transaction History</h1>
        <p className="text-muted-foreground">Review your points activity over time.</p>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-card shadow-sm border-border/50">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Earned</p>
              <h3 className="text-3xl font-bold text-green-600">+{totalEarned}</h3>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 shadow-inner">
              <Plus className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-sm border-border/50">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Redeemed</p>
              <h3 className="text-3xl font-bold text-destructive">-{totalRedeemed}</h3>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center text-destructive shadow-inner">
              <ArrowDownRight className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-primary text-primary-foreground border-0 shadow-md">
          <CardContent className="p-6 flex items-center justify-between relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <RefreshCw className="h-32 w-32" />
            </div>
            <div className="relative z-10">
              <p className="text-sm font-medium text-primary-foreground/80 mb-1">Net Points</p>
              <h3 className="text-3xl font-bold">{netPoints}</h3>
            </div>
            <div className="h-12 w-12 bg-background/20 rounded-full flex items-center justify-center relative z-10 backdrop-blur-sm border border-background/20">
              <RefreshCw className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="shadow-sm border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="h-5 w-5 text-primary" />
                Transactions
              </CardTitle>
              <Tabs value={filter} onValueChange={setFilter} className="w-full sm:w-auto">
                <TabsList className="grid w-full grid-cols-4 sm:flex h-10">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="earn">Earned</TabsTrigger>
                  <TabsTrigger value="redeem">Redeemed</TabsTrigger>
                  <TabsTrigger value="referral">Referrals</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/10 hover:bg-muted/10">
                  <TableHead className="w-[200px] pl-6 h-12">Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right pr-6">Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((tx) => (
                    <TableRow key={tx.id} data-testid={`row-tx-${tx.id}`} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="pl-6 text-sm text-muted-foreground whitespace-nowrap">
                        {format(tx.createdAt, 'MMM dd, yyyy')}
                        <span className="block text-xs opacity-70">{format(tx.createdAt, 'h:mm a')}</span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {tx.description}
                      </TableCell>
                      <TableCell>
                        {getTypeBadge(tx.type)}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <span className={`font-bold text-base ${tx.points > 0 ? 'text-green-600' : 'text-destructive'}`}>
                            {tx.points > 0 ? '+' : ''}{tx.points}
                          </span>
                          {getTypeIcon(tx.type, tx.points)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-40 text-center text-muted-foreground">
                      <RefreshCw className="h-8 w-8 mx-auto mb-3 opacity-20" />
                      <p>No transactions found for this filter.</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}