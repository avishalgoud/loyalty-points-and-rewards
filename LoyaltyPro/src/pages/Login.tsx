import { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Coins } from 'lucide-react';
import { useLoyalty } from '@/context/LoyaltyContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  referralCode: z.string().optional()
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, register } = useLoyalty();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('login');

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', referralCode: '' }
  });

  const onLogin = (data) => {
    const success = login(data.email, data.password);
    if (success) {
      toast({ title: 'Welcome back!' });
      setLocation('/dashboard');
    } else {
      toast({ title: 'Invalid credentials', variant: 'destructive' });
    }
  };

  const onRegister = (data) => {
    const success = register(data.name, data.email, data.password, data.referralCode);
    if (success) {
      toast({ title: 'Account created successfully!' });
      setLocation('/dashboard');
    } else {
      toast({ title: 'Email already exists', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-muted/30 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8 text-primary">
          <Coins className="h-12 w-12 mb-4" />
          <h1 className="text-3xl font-bold tracking-tight text-foreground">LoyaltyPro</h1>
          <p className="text-muted-foreground mt-2 text-center">Your premium rewards destination</p>
        </div>

        <Card className="border border-border/50 shadow-xl overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none h-14 bg-muted/50 p-0 border-b">
              <TabsTrigger value="login" data-testid="tab-login" className="data-[state=active]:bg-background rounded-none h-full data-[state=active]:border-b-2 data-[state=active]:border-primary shadow-none">Login</TabsTrigger>
              <TabsTrigger value="register" data-testid="tab-register" className="data-[state=active]:bg-background rounded-none h-full data-[state=active]:border-b-2 data-[state=active]:border-primary shadow-none">Register</TabsTrigger>
            </TabsList>
            
            <CardContent className="p-6">
              <TabsContent value="login" className="mt-0">
                <CardHeader className="px-0 pt-0 pb-6">
                  <CardTitle>Sign In</CardTitle>
                  <CardDescription>Enter your email and password to access your rewards.</CardDescription>
                </CardHeader>
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="you@example.com" {...field} data-testid="input-login-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} data-testid="input-login-password" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full hover-elevate" data-testid="button-submit-login">Sign In</Button>
                  </form>
                </Form>
                <div className="mt-6 p-4 bg-muted/50 rounded-lg text-xs text-center text-muted-foreground border">
                  <span className="font-semibold block mb-1">Demo Accounts</span>
                  User: priya@demo.com / demo123<br />
                  Admin: admin@demo.com / admin123
                </div>
              </TabsContent>

              <TabsContent value="register" className="mt-0">
                <CardHeader className="px-0 pt-0 pb-6">
                  <CardTitle>Create Account</CardTitle>
                  <CardDescription>Join our rewards program today.</CardDescription>
                </CardHeader>
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} data-testid="input-register-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="you@example.com" {...field} data-testid="input-register-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} data-testid="input-register-password" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="referralCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Referral Code (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Have an invite code?" {...field} data-testid="input-register-referral" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full hover-elevate" data-testid="button-submit-register">Create Account</Button>
                  </form>
                </Form>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </motion.div>
    </div>
  );
}