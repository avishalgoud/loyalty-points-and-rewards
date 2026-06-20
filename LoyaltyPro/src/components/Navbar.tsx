import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useLoyalty } from '@/context/LoyaltyContext';
import { TierBadge } from '@/components/TierBadge';
import { NotificationBell } from '@/components/NotificationBell';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Gift, Users, History, ShieldAlert, LogOut, Menu, X, Coins } from 'lucide-react';

export function Navbar() {
  const [location] = useLocation();
  const { currentUser, loyaltyData, logout } = useLoyalty();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/redeem', label: 'Redeem', icon: Gift },
    { path: '/referral', label: 'Referral', icon: Users },
    { path: '/history', label: 'History', icon: History },
  ];

  if (currentUser.role === 'admin') {
    navItems.push({ path: '/admin', label: 'Admin', icon: ShieldAlert });
  }

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between p-4 bg-card border-b">
        <div className="flex items-center gap-2 font-bold text-primary">
          <Coins className="h-6 w-6" />
          <span>LoyaltyPro</span>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center gap-2 font-bold text-2xl text-primary border-b shrink-0 h-20">
          <Coins className="h-8 w-8" />
          <span>LoyaltyPro</span>
        </div>

        <div className="p-6 border-b flex flex-col items-center text-center shrink-0">
          <Avatar className="h-16 w-16 mb-4">
            <AvatarFallback className="bg-primary/10 text-primary text-xl">
              {currentUser.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h3 className="font-semibold text-lg">{currentUser.name}</h3>
          <p className="text-sm text-muted-foreground mb-3">{currentUser.email}</p>
          {loyaltyData && <TierBadge points={loyaltyData.totalPoints} />}
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link key={item.path} href={item.path} onClick={() => setMobileMenuOpen(false)}>
              <div className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer",
                location === item.path 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "hover:bg-muted text-foreground/80 hover:text-foreground"
              )} data-testid={`nav-${item.label.toLowerCase()}`}>
                <item.icon className="h-5 w-5" />
                {item.label}
              </div>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t flex items-center justify-between shrink-0">
          <div className="hidden md:block">
            <NotificationBell />
          </div>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground md:w-auto" onClick={handleLogout} data-testid="button-logout">
            <LogOut className="h-5 w-5 md:mr-0 mr-2" />
            <span className="md:hidden">Logout</span>
          </Button>
        </div>
      </div>
      
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}