import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { createRewardCalculator } from '@/utils/RewardClosure';

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} password
 * @property {"user"|"admin"} role
 * @property {string} referralCode
 * @property {string|null} referredBy
 * @property {number} createdAt
 */

/**
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {"earn"|"redeem"|"referral_bonus"|"adjustment"} type
 * @property {number} points
 * @property {string} description
 * @property {number} createdAt
 * @property {number|null} expiresAt
 */

/**
 * @typedef {Object} Notification
 * @property {string} id
 * @property {"earn"|"redeem"|"tier_upgrade"|"referral"|"expiry"} type
 * @property {string} message
 * @property {boolean} read
 * @property {number} createdAt
 */

/**
 * @typedef {Object} LoyaltyState
 * @property {number} totalPoints
 * @property {Transaction[]} transactions
 * @property {Notification[]} notifications
 * @property {Object[]} referrals
 * @property {Object} rewardSettings
 */

const LoyaltyContext = createContext(null);

const DEFAULT_SETTINGS = {
  pointsPerRupee: 0.1,
  referralBonus: 500,
  expiryDays: 90,
  cashbackRate: 0.1
};

export const LoyaltyProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('loyalty_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('loyalty_users');
    if (saved) return JSON.parse(saved);
    
    // Seed initial users
    return {
      "priya@demo.com": {
        id: "u1",
        name: "Priya Sharma",
        email: "priya@demo.com",
        password: "demo123",
        role: "user",
        referralCode: "PRIYA2024",
        referredBy: null,
        createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000
      },
      "admin@demo.com": {
        id: "u2",
        name: "Admin User",
        email: "admin@demo.com",
        password: "admin123",
        role: "admin",
        referralCode: "ADMIN2024",
        referredBy: null,
        createdAt: Date.now()
      }
    };
  });

  const [loyaltyData, setLoyaltyData] = useState(() => {
    const saved = localStorage.getItem('loyalty_data');
    if (saved) return JSON.parse(saved);

    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    // Seed data for Priya
    return {
      u1: {
        totalPoints: 2450,
        transactions: [
          { id: "t1", type: "earn", points: 500, description: "Order #1001", createdAt: now - 25 * dayMs, expiresAt: now + 65 * dayMs },
          { id: "t2", type: "earn", points: 1200, description: "Order #1042", createdAt: now - 15 * dayMs, expiresAt: now + 75 * dayMs },
          { id: "t3", type: "redeem", points: -250, description: "Discount Coupon", createdAt: now - 10 * dayMs, expiresAt: null },
          { id: "t4", type: "referral_bonus", points: 500, description: "Referred Amit", createdAt: now - 5 * dayMs, expiresAt: now + 85 * dayMs },
          { id: "t5", type: "earn", points: 500, description: "Order #1089", createdAt: now - 2 * dayMs, expiresAt: now + 88 * dayMs }
        ],
        notifications: [
          { id: "n1", type: "tier_upgrade", message: "Congratulations! You've reached Silver Tier.", read: true, createdAt: now - 15 * dayMs },
          { id: "n2", type: "referral", message: "Your friend Amit joined! You earned 500 points.", read: false, createdAt: now - 5 * dayMs }
        ],
        referrals: [{ id: "r1", name: "Amit Kumar", date: now - 5 * dayMs, bonus: 500 }],
        rewardSettings: DEFAULT_SETTINGS
      },
      u2: {
        totalPoints: 0,
        transactions: [],
        notifications: [],
        referrals: [],
        rewardSettings: DEFAULT_SETTINGS
      }
    };
  });

  const [globalSettings, setGlobalSettings] = useState(() => {
    const saved = localStorage.getItem('loyalty_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('loyalty_currentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('loyalty_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('loyalty_data', JSON.stringify(loyaltyData));
  }, [loyaltyData]);

  useEffect(() => {
    localStorage.setItem('loyalty_settings', JSON.stringify(globalSettings));
    
    // Ensure all users use the latest settings for calculations
    if (loyaltyData) {
      setLoyaltyData(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(userId => {
          updated[userId] = { ...updated[userId], rewardSettings: globalSettings };
        });
        return updated;
      });
    }
  }, [globalSettings]);


  const login = useCallback((email, password) => {
    const user = users[email];
    if (user && user.password === password) {
      setCurrentUser(user);
      return true;
    }
    return false;
  }, [users]);

  const register = useCallback((name, email, password, referralCode) => {
    if (users[email]) return false;

    const newUser = {
      id: `u${Date.now()}`,
      name,
      email,
      password,
      role: "user",
      referralCode: name.substring(0, 4).toUpperCase() + Math.floor(Math.random() * 10000),
      referredBy: referralCode || null,
      createdAt: Date.now()
    };

    setUsers(prev => ({ ...prev, [email]: newUser }));
    
    setLoyaltyData(prev => ({
      ...prev,
      [newUser.id]: {
        totalPoints: 0,
        transactions: [],
        notifications: [{
          id: `n${Date.now()}`,
          type: "earn",
          message: "Welcome to the Rewards Program!",
          read: false,
          createdAt: Date.now()
        }],
        referrals: [],
        rewardSettings: globalSettings
      }
    }));

    if (referralCode) {
      applyReferralCode(referralCode, newUser);
    }

    setCurrentUser(newUser);
    return true;
  }, [users, globalSettings]);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const addNotification = useCallback((userId, type, message) => {
    setLoyaltyData(prev => {
      const userData = prev[userId];
      if (!userData) return prev;
      return {
        ...prev,
        [userId]: {
          ...userData,
          notifications: [
            { id: `n${Date.now()}`, type, message, read: false, createdAt: Date.now() },
            ...userData.notifications
          ]
        }
      };
    });
  }, []);

  const markNotificationRead = useCallback((id) => {
    if (!currentUser) return;
    setLoyaltyData(prev => {
      const userData = prev[currentUser.id];
      return {
        ...prev,
        [currentUser.id]: {
          ...userData,
          notifications: userData.notifications.map(n => n.id === id ? { ...n, read: true } : n)
        }
      };
    });
  }, [currentUser]);

  const earnPoints = useCallback((purchaseAmount, description) => {
    if (!currentUser) return;
    
    const calculateReward = createRewardCalculator(globalSettings.pointsPerRupee);
    const pointsToEarn = calculateReward(purchaseAmount);
    
    const now = Date.now();
    const transaction = {
      id: `t${now}`,
      type: "earn",
      points: pointsToEarn,
      description,
      createdAt: now,
      expiresAt: now + globalSettings.expiryDays * 24 * 60 * 60 * 1000
    };

    setLoyaltyData(prev => {
      const userData = prev[currentUser.id];
      return {
        ...prev,
        [currentUser.id]: {
          ...userData,
          totalPoints: userData.totalPoints + pointsToEarn,
          transactions: [transaction, ...userData.transactions]
        }
      };
    });

    addNotification(currentUser.id, "earn", `You earned ${pointsToEarn} points for ${description}!`);
    return pointsToEarn;
  }, [currentUser, globalSettings, addNotification]);

  const redeemPoints = useCallback((pointsToRedeem, rewardType) => {
    if (!currentUser) return false;
    
    const userData = loyaltyData[currentUser.id];
    if (userData.totalPoints < pointsToRedeem) return false;

    const now = Date.now();
    const transaction = {
      id: `t${now}`,
      type: "redeem",
      points: -pointsToRedeem,
      description: rewardType,
      createdAt: now,
      expiresAt: null
    };

    setLoyaltyData(prev => {
      const data = prev[currentUser.id];
      return {
        ...prev,
        [currentUser.id]: {
          ...data,
          totalPoints: data.totalPoints - pointsToRedeem,
          transactions: [transaction, ...data.transactions]
        }
      };
    });

    addNotification(currentUser.id, "redeem", `You successfully redeemed ${pointsToRedeem} points for ${rewardType}.`);
    return true;
  }, [currentUser, loyaltyData, addNotification]);

  const generateReferralCode = useCallback(() => {
    if (!currentUser) return null;
    return currentUser.referralCode;
  }, [currentUser]);

  const applyReferralCode = useCallback((code, newUser = null) => {
    const referrerEmail = Object.keys(users).find(email => users[email].referralCode === code);
    if (!referrerEmail) return false;

    const referrer = users[referrerEmail];
    const bonus = globalSettings.referralBonus;
    const now = Date.now();

    const transaction = {
      id: `t${now}`,
      type: "referral_bonus",
      points: bonus,
      description: `Referral bonus for inviting ${newUser ? newUser.name : 'a friend'}`,
      createdAt: now,
      expiresAt: now + globalSettings.expiryDays * 24 * 60 * 60 * 1000
    };

    setLoyaltyData(prev => {
      const refData = prev[referrer.id];
      if (!refData) return prev;
      
      return {
        ...prev,
        [referrer.id]: {
          ...refData,
          totalPoints: refData.totalPoints + bonus,
          transactions: [transaction, ...refData.transactions],
          referrals: [
            { id: `r${now}`, name: newUser ? newUser.name : 'New User', date: now, bonus },
            ...refData.referrals
          ]
        }
      };
    });

    addNotification(referrer.id, "referral", `Your friend signed up using your code! You earned ${bonus} points.`);
    return true;
  }, [users, globalSettings, addNotification]);

  const adjustPoints = useCallback((userId, points, reason) => {
    if (!currentUser || currentUser.role !== "admin") return false;
    
    const now = Date.now();
    const transaction = {
      id: `t${now}`,
      type: "adjustment",
      points: points,
      description: reason,
      createdAt: now,
      expiresAt: points > 0 ? now + globalSettings.expiryDays * 24 * 60 * 60 * 1000 : null
    };

    setLoyaltyData(prev => {
      const data = prev[userId];
      if (!data) return prev;
      return {
        ...prev,
        [userId]: {
          ...data,
          totalPoints: Math.max(0, data.totalPoints + points),
          transactions: [transaction, ...data.transactions]
        }
      };
    });
    
    addNotification(userId, "earn", `Your point balance was adjusted by ${points > 0 ? '+' : ''}${points} points (${reason}).`);
    return true;
  }, [currentUser, globalSettings, addNotification]);

  const updateRewardSettings = useCallback((settings) => {
    if (!currentUser || currentUser.role !== "admin") return false;
    setGlobalSettings({ ...globalSettings, ...settings });
    return true;
  }, [currentUser, globalSettings]);

  const getExpiringPoints = useCallback(() => {
    if (!currentUser || !loyaltyData[currentUser.id]) return 0;
    
    const now = Date.now();
    const sevenDaysFromNow = now + 7 * 24 * 60 * 60 * 1000;
    
    const transactions = loyaltyData[currentUser.id].transactions;
    return transactions
      .filter(t => t.type === 'earn' && t.expiresAt && t.expiresAt > now && t.expiresAt <= sevenDaysFromNow)
      .reduce((sum, t) => sum + t.points, 0);
  }, [currentUser, loyaltyData]);

  const contextValue = useMemo(() => ({
    currentUser,
    users,
    loyaltyData: currentUser ? loyaltyData[currentUser.id] : null,
    allLoyaltyData: loyaltyData,
    globalSettings,
    login,
    register,
    logout,
    earnPoints,
    redeemPoints,
    generateReferralCode,
    applyReferralCode,
    adjustPoints,
    getExpiringPoints,
    addNotification,
    markNotificationRead,
    updateRewardSettings
  }), [
    currentUser, users, loyaltyData, globalSettings, 
    login, register, logout, earnPoints, redeemPoints, 
    generateReferralCode, applyReferralCode, adjustPoints, 
    getExpiringPoints, addNotification, markNotificationRead, updateRewardSettings
  ]);

  return (
    <LoyaltyContext.Provider value={contextValue}>
      {children}
    </LoyaltyContext.Provider>
  );
};

export const useLoyalty = () => {
  const context = useContext(LoyaltyContext);
  if (!context) {
    throw new Error('useLoyalty must be used within a LoyaltyProvider');
  }
  return context;
};
