import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Users, CheckCircle, Share2, Link as LinkIcon, Gift } from 'lucide-react';
import { format } from 'date-fns';
import { useLoyalty } from '@/context/LoyaltyContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function Referral() {
  const { currentUser, loyaltyData, globalSettings, applyReferralCode } = useLoyalty();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [referralInput, setReferralInput] = useState('');

  if (!currentUser || !loyaltyData) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUser.referralCode);
    setCopied(true);
    toast({ title: 'Code copied to clipboard!' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyCode = (e) => {
    e.preventDefault();
    if (!referralInput.trim()) return;
    
    if (referralInput === currentUser.referralCode) {
      toast({ title: 'You cannot use your own code', variant: 'destructive' });
      return;
    }
    
    const success = applyReferralCode(referralInput);
    if (success) {
      toast({ title: 'Referral code applied!' });
      setReferralInput('');
    } else {
      toast({ title: 'Invalid referral code', variant: 'destructive' });
    }
  };

  const totalBonus = loyaltyData.referrals.reduce((sum, r) => sum + r.bonus, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-3xl font-bold tracking-tight">Refer a Friend</h1>
        <p className="text-muted-foreground">Earn {globalSettings.referralBonus} points for every friend who joins.</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-primary text-primary-foreground border-0 shadow-lg relative overflow-hidden h-full">
            <div className="absolute -top-10 -right-10 p-8 opacity-10 pointer-events-none">
              <Share2 className="h-48 w-48" />
            </div>
            <CardHeader className="relative z-10">
              <CardTitle className="text-2xl text-primary-foreground">Your Referral Code</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                Share this code to earn rewards
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 relative z-10 flex flex-col h-[calc(100%-80px)] justify-center">
              <div className="bg-background/20 p-4 rounded-xl flex items-center justify-between backdrop-blur-md border border-primary-foreground/20">
                <span className="text-3xl font-mono tracking-widest font-bold">{currentUser.referralCode}</span>
                <Button 
                  variant="secondary" 
                  size="icon" 
                  onClick={handleCopy}
                  data-testid="button-copy-code"
                  className="hover:scale-105 transition-transform"
                >
                  {copied ? <CheckCircle className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                </Button>
              </div>
              
              <div className="pt-4 border-t border-primary-foreground/20">
                <p className="text-sm font-medium mb-2 opacity-90">Referral Link</p>
                <div className="flex gap-2 items-center text-sm bg-background/10 p-3 rounded-lg px-3 border border-primary-foreground/10">
                  <LinkIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate flex-1">https://loyaltypro.app/register?ref={currentUser.referralCode}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div className="space-y-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="grid grid-cols-2 gap-4">
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Total Referrals</p>
                    <p className="text-3xl font-bold">{loyaltyData.referrals.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                    <Gift className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Bonus Earned</p>
                    <p className="text-3xl font-bold text-green-600">+{totalBonus}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Have a referral code?</CardTitle>
              <CardDescription>Enter it here to claim your bonus.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleApplyCode} className="flex gap-3">
                <Input 
                  placeholder="Enter code here" 
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                  data-testid="input-apply-referral"
                  className="uppercase"
                />
                <Button type="submit" disabled={!referralInput.trim()} data-testid="button-apply-referral">
                  Apply
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-3 gap-8 text-center pt-4 pb-8">
            <div className="space-y-4">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shadow-sm border border-primary/20">1</div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Share your code</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Give your unique code to friends and family.</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shadow-sm border border-primary/20">2</div>
              <div>
                <h3 className="font-semibold text-lg mb-1">They sign up</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Your friends create an account using your code.</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shadow-sm border border-primary/20">3</div>
              <div>
                <h3 className="font-semibold text-lg mb-1">You get rewarded</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Earn {globalSettings.referralBonus} points instantly for each signup.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Referral History</CardTitle>
          </CardHeader>
          <CardContent>
            {loyaltyData.referrals.length > 0 ? (
              <div className="space-y-4">
                {loyaltyData.referrals.map(ref => (
                  <div key={ref.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                        <Users className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold">{ref.name}</p>
                        <p className="text-xs text-muted-foreground">{format(ref.date, 'MMM dd, yyyy')}</p>
                      </div>
                    </div>
                    <div className="text-green-600 font-bold bg-green-50 px-3 py-1 rounded-md border border-green-100">
                      +{ref.bonus} pts
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
                <Users className="h-12 w-12 mx-auto mb-3 opacity-20 text-primary" />
                <p>No referrals yet. Start sharing!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}