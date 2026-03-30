export const MOCK_OTP = "123456";

/** 连衣裙 / 上下装 / 外套 / 鞋 */
export const CORE_SLOTS = [
  "连衣裙",
  "上衣",
  "下装",
  "外套",
  "鞋",
] as const;

export const BAG_SLOTS = ["包袋"] as const;

/** 原「配饰」拆分为细类 */
export const ACCESSORY_SLOTS = [
  "帽子",
  "围巾",
  "首饰",
  "腰带",
  "袜子",
  "其他配饰",
] as const;

/** 添加衣物时可选的全部类别（单选其一） */
export const GARMENT_SLOTS = [
  ...CORE_SLOTS,
  ...BAG_SLOTS,
  ...ACCESSORY_SLOTS,
] as const;

export type GarmentSlot = (typeof GARMENT_SLOTS)[number];

export const THICKNESS = ["薄", "中", "厚"] as const;
export const SEASONS = ["春", "夏", "秋", "冬"] as const;
export const COLORS = [
  "黑",
  "白",
  "灰",
  "米",
  "棕",
  "蓝",
  "绿",
  "粉",
  "红",
  "黄",
] as const;
export const STYLES = ["休闲", "通勤", "运动", "约会"] as const;
export const EXTRA_TAGS = ["防雨", "保暖"] as const;

export const AUTH_KEY = "today_wear_phone";

export const WEATHER_FALLBACK_KEY = "today_wear_weather_fallback";

export const PET_NAME_KEY = "today_wear_pet_name";

export const NICKNAME_KEY = "today_wear_nickname";
export const AVATAR_KEY = "today_wear_avatar";
export const BALANCE_KEY = "today_wear_balance";

export const PET_TYPE_KEY = "today_wear_pet_type";
export const PET_HUNGER_KEY = "today_wear_pet_hunger";
export const PET_HAPPINESS_KEY = "today_wear_pet_happiness";

export const PET_TYPES = [
  "小猫",
  "小狗",
  "小兔子",
  "大熊猫"
] as const;

export type PetType = (typeof PET_TYPES)[number];

// 会员相关常量
export const MEMBERSHIP_KEY = "today_wear_membership";
export const LAST_CLAIM_KEY = "today_wear_last_claim";

// 余额名称（可爱的单字）
export const BALANCE_NAME = "币";

// 会员类型
export type MembershipType = "none" | "week" | "month";

// 会员配置
export const MEMBERSHIP_CONFIG = {
  week: {
    price: 6,
    dailyBonus: 20,
    duration: 7 * 24 * 60 * 60 * 1000 // 7天
  },
  month: {
    price: 18,
    dailyBonus: 50,
    duration: 30 * 24 * 60 * 60 * 1000 // 30天
  }
};

// 关注列表存储键
export const FOLLOWING_KEY = "today_wear_following";
