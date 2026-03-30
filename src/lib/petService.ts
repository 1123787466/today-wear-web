import { PET_TYPE_KEY, PET_HUNGER_KEY, PET_HAPPINESS_KEY, BALANCE_KEY, MEMBERSHIP_KEY, LAST_CLAIM_KEY, type PetType, PET_TYPES, type MembershipType, MEMBERSHIP_CONFIG } from "./constants";

// 喂食记录存储键
const FEED_COUNT_KEY = "today_wear_feed_count";
const LAST_FEED_DATE_KEY = "today_wear_last_feed_date";

export function getPetType(): PetType {
  try {
    const type = localStorage.getItem(PET_TYPE_KEY);
    if (type && PET_TYPES.includes(type as PetType)) {
      return type as PetType;
    }
  } catch {
    /* ignore */
  }
  return "小猫";
}

export function setPetType(type: PetType): void {
  try {
    localStorage.setItem(PET_TYPE_KEY, type);
  } catch {
    /* ignore */
  }
}

export function getPetHunger(): number {
  try {
    const hunger = localStorage.getItem(PET_HUNGER_KEY);
    const value = hunger ? parseInt(hunger, 10) : 50;
    return Math.max(0, Math.min(100, value));
  } catch {
    return 50;
  }
}

export function setPetHunger(hunger: number): void {
  try {
    const value = Math.max(0, Math.min(100, hunger));
    localStorage.setItem(PET_HUNGER_KEY, value.toString());
  } catch {
    /* ignore */
  }
}

export function getPetHappiness(): number {
  try {
    const happiness = localStorage.getItem(PET_HAPPINESS_KEY);
    const value = happiness ? parseInt(happiness, 10) : 70;
    return Math.max(0, Math.min(100, value));
  } catch {
    return 70;
  }
}

export function setPetHappiness(happiness: number): void {
  try {
    const value = Math.max(0, Math.min(100, happiness));
    localStorage.setItem(PET_HAPPINESS_KEY, value.toString());
  } catch {
    /* ignore */
  }
}

export function getBalance(): number {
  try {
    const balance = localStorage.getItem(BALANCE_KEY);
    const value = balance ? parseInt(balance, 10) : 1000; // 初始1000余额
    return Math.max(0, value);
  } catch {
    return 1000;
  }
}

export function setBalance(balance: number): void {
  try {
    const value = Math.max(0, balance);
    localStorage.setItem(BALANCE_KEY, value.toString());
  } catch {
    /* ignore */
  }
}

// 获取每日喂食次数
export function getDailyFeedCount(): number {
  try {
    const today = new Date().toDateString();
    const lastFeedDate = localStorage.getItem(LAST_FEED_DATE_KEY);
    const feedCount = localStorage.getItem(FEED_COUNT_KEY);
    
    if (lastFeedDate !== today) {
      // 新的一天，重置喂食次数
      localStorage.setItem(LAST_FEED_DATE_KEY, today);
      localStorage.setItem(FEED_COUNT_KEY, '0');
      return 0;
    }
    
    return parseInt(feedCount || '0', 10);
  } catch {
    return 0;
  }
}

// 增加喂食次数
export function incrementFeedCount(): void {
  try {
    const currentCount = getDailyFeedCount();
    localStorage.setItem(FEED_COUNT_KEY, (currentCount + 1).toString());
  } catch {
    /* ignore */
  }
}

export function feedPet(foodType: 'free' | 'premium' = 'free'): boolean {
  // 检查每日喂食次数限制
  const feedCount = getDailyFeedCount();
  if (feedCount >= 5) {
    return false; // 今日喂食已达限制
  }
  
  if (foodType === 'premium') {
    const currentBalance = getBalance();
    if (currentBalance < 100) {
      return false; // 余额不足
    }
    setBalance(currentBalance - 100);
  }
  
  const currentHunger = getPetHunger();
  const hungerIncrease = foodType === 'premium' ? 30 : 15;
  setPetHunger(currentHunger + hungerIncrease);
  
  const currentHappiness = getPetHappiness();
  const happinessIncrease = foodType === 'premium' ? 20 : 10;
  setPetHappiness(currentHappiness + happinessIncrease);
  
  // 增加喂食次数
  incrementFeedCount();
  
  return true;
}

export function interactWithPet(): void {
  const membership = getMembership();
  const currentHappiness = getPetHappiness();
  
  // 根据会员类型增加不同的快乐度
  let happinessBoost = 15; // 普通用户
  if (membership === 'week') {
    happinessBoost = 25; // 周卡用户 +10
  } else if (membership === 'month') {
    happinessBoost = 35; // 月卡用户 +20
  }
  
  setPetHappiness(currentHappiness + happinessBoost);
  const currentHunger = getPetHunger();
  setPetHunger(currentHunger - 5);
}

export function decreasePetStats(): void {
  const currentHunger = getPetHunger();
  // 每小时降低2点饱腹度（每分钟降低约0.033点）
  setPetHunger(currentHunger - 0.033);
  const currentHappiness = getPetHappiness();
  // 每小时降低2点快乐度（每分钟降低约0.033点）
  setPetHappiness(currentHappiness - 0.033);
}

setInterval(decreasePetStats, 60000); // 每分钟减少状态

// 会员相关功能
export function getMembership(): MembershipType {
  try {
    const membership = localStorage.getItem(MEMBERSHIP_KEY);
    const data = membership ? JSON.parse(membership) : null;
    if (data && data.expiry > Date.now()) {
      return data.type;
    }
  } catch {
    /* ignore */
  }
  return "none";
}

export function setMembership(type: "week" | "month"): void {
  try {
    const expiry = Date.now() + MEMBERSHIP_CONFIG[type].duration;
    localStorage.setItem(MEMBERSHIP_KEY, JSON.stringify({ type, expiry }));
  } catch {
    /* ignore */
  }
}

export function isMembershipActive(): boolean {
  return getMembership() !== "none";
}

export function claimDailyBonus(): boolean {
  try {
    const lastClaim = localStorage.getItem(LAST_CLAIM_KEY);
    const today = new Date().toDateString();
    
    if (lastClaim === today) {
      return false; // 今天已经领取过
    }
    
    const membership = getMembership();
    const bonus = membership === "none" ? 2 : MEMBERSHIP_CONFIG[membership].dailyBonus;
    
    const currentBalance = getBalance();
    setBalance(currentBalance + bonus);
    localStorage.setItem(LAST_CLAIM_KEY, today);
    return true;
  } catch {
    /* ignore */
  }
  return false;
}

export function purchaseMembership(type: "week" | "month"): boolean {
  try {
    // 直接设置会员状态，因为支付是通过第三方支付软件进行的
    setMembership(type);
    return true;
  } catch {
    /* ignore */
  }
  return false;
}

export function getNextClaimTime(): string | null {
  try {
    const lastClaim = localStorage.getItem(LAST_CLAIM_KEY);
    const today = new Date().toDateString();
    
    if (lastClaim === today) {
      // 明天才能再次领取
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toLocaleString('zh-CN', { 
        month: 'numeric', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
  } catch {
    /* ignore */
  }
  return null;
}