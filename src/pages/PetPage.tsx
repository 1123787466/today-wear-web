import { useState, useEffect } from "react";
import { getPetType, feedPet, interactWithPet, getPetHunger, getPetHappiness, setPetType, getBalance, getDailyFeedCount, getMembership } from "../lib/petService";
import { PET_TYPES, type PetType } from "../lib/constants";
import { Modal } from "../components/Modal";

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

interface Crop {
  id: number;
  type: 'carrot' | 'tomato' | 'corn';
  stage: 0 | 1 | 2 | 3;
  plantedAt: number;
}

const CROP_TYPES = {
  carrot: { name: '胡萝卜', emoji: '🥕', growTime: 300000, reward: 1 },  // 5分钟
  tomato: { name: '番茄', emoji: '🍅', growTime: 1800000, reward: 3 },  // 30分钟
  corn: { name: '玉米', emoji: '🌽', growTime: 7200000, reward: 5 }     // 2小时
};

export function PetPage() {
  const [selectedPetType, setSelectedPetType] = useState<PetType>(getPetType());
  const [hunger, setHunger] = useState(getPetHunger());
  const [happiness, setHappiness] = useState(getPetHappiness());
  const [showAdoptDialog, setShowAdoptDialog] = useState(false);
  const [showFoodDialog, setShowFoodDialog] = useState(false);
  const [showSkinDialog, setShowSkinDialog] = useState(false);
  const [showGameDialog, setShowGameDialog] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const [petAnimation, setPetAnimation] = useState<'idle' | 'happy' | 'eat'>('idle');
  const [selectedSkin, setSelectedSkin] = useState<string>(localStorage.getItem('petSkin') || 'default');
  const [_skinVersion, setSkinVersion] = useState(0); // 用于触发重新渲染
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  
  // 小游戏状态
  const [crops, setCrops] = useState<Crop[]>(() => {
    try {
      const storedCrops = localStorage.getItem('petGameCrops');
      return storedCrops ? JSON.parse(storedCrops) : [];
    } catch {
      return [];
    }
  });
  const [selectedCropType, setSelectedCropType] = useState<keyof typeof CROP_TYPES>('carrot');
  const [gameBalance, setGameBalance] = useState(() => {
    try {
      const storedBalance = localStorage.getItem('petGameBalance');
      return storedBalance ? parseInt(storedBalance) : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setHunger(getPetHunger());
      setHappiness(getPetHappiness());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addFloatingHeart = () => {
    const newHeart: FloatingHeart = {
      id: Date.now(),
      x: Math.random() * 60 + 20,
      y: 100
    };
    setFloatingHearts(prev => [...prev, newHeart]);
    setTimeout(() => {
      setFloatingHearts(prev => prev.filter(h => h.id !== newHeart.id));
    }, 2000);
  };

  const [balance, setBalance] = useState(getBalance());
  const [membership, setMembership] = useState(getMembership());

  useEffect(() => {
    const interval = setInterval(() => {
      setHunger(getPetHunger());
      setHappiness(getPetHappiness());
      setBalance(getBalance());
      setMembership(getMembership());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 保存游戏状态到本地存储
  useEffect(() => {
    try {
      localStorage.setItem('petGameCrops', JSON.stringify(crops));
    } catch {
      // 忽略存储错误
    }
  }, [crops]);

  useEffect(() => {
    try {
      localStorage.setItem('petGameBalance', gameBalance.toString());
    } catch {
      // 忽略存储错误
    }
  }, [gameBalance]);

  const handleFeed = (foodType: 'free' | 'premium') => {
    const success = feedPet(foodType);
    if (!success) {
      if (getDailyFeedCount() >= 5) {
        setModalMessage('今日喂食已达限制（每天最多5次）');
        setShowModal(true);
      } else if (foodType === 'premium' && getBalance() < 100) {
        setModalMessage('余额不足，无法购买高级食物');
        setShowModal(true);
      } else {
        setModalMessage('宠物已经吃饱了');
        setShowModal(true);
      }
      return;
    }
    setHunger(getPetHunger());
    setHappiness(getPetHappiness());
    setBalance(getBalance());
    setPetAnimation('eat');
    addFloatingHeart();
    setTimeout(() => setPetAnimation('idle'), 1000);
    setShowFoodDialog(false);
  };

  const handleInteract = () => {
    interactWithPet();
    setHappiness(getPetHappiness());
    setHunger(getPetHunger());
    setPetAnimation('happy');
    addFloatingHeart();
    setTimeout(() => setPetAnimation('idle'), 1000);
  };

  const handleAdopt = (type: PetType) => {
    setPetType(type);
    setSelectedPetType(type);
    setShowAdoptDialog(false);
  };

  // 小游戏相关函数
  const plantCrop = (index: number) => {
    if (crops[index]) return;
    
    const newCrop: Crop = {
      id: Date.now(),
      type: selectedCropType,
      stage: 0,
      plantedAt: Date.now()
    };
    
    const newCrops = [...crops];
    newCrops[index] = newCrop;
    setCrops(newCrops);
  };

  const harvestCrop = (index: number) => {
    const crop = crops[index];
    if (!crop || crop.stage !== 3) return;
    
    const reward = CROP_TYPES[crop.type].reward;
    setGameBalance(prev => prev + reward);
    
    // 将奖励加到用户余额
    const currentBalance = getBalance();
    localStorage.setItem('balance', (currentBalance + reward).toString());
    setBalance(currentBalance + reward);
    
    const newCrops = [...crops];
    newCrops[index] = undefined as any;
    setCrops(newCrops);
    
    setModalMessage(`收获成功！获得 ${reward} 金币`);
    setShowModal(true);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setCrops(prevCrops => {
        let updated = false;
        const newCrops = prevCrops.map(crop => {
          if (!crop) return crop;
          
          const elapsed = now - crop.plantedAt;
          const cropType = CROP_TYPES[crop.type];
          const progress = elapsed / cropType.growTime;
          
          let newStage: 0 | 1 | 2 | 3 = 0;
          if (progress >= 1) newStage = 3;
          else if (progress >= 0.66) newStage = 2;
          else if (progress >= 0.33) newStage = 1;
          
          if (newStage !== crop.stage) {
            updated = true;
            return { ...crop, stage: newStage };
          }
          return crop;
        });
        
        return updated ? newCrops : prevCrops;
      });
    }, 500);
    
    return () => clearInterval(interval);
  }, []);

  const getCropEmoji = (crop: Crop) => {
    const emojis = ['🌱', '🌿', '🪴', CROP_TYPES[crop.type].emoji];
    return emojis[crop.stage];
  };

  const getRemainingTime = (crop: Crop) => {
    const now = Date.now();
    const elapsed = now - crop.plantedAt;
    const cropType = CROP_TYPES[crop.type];
    const remaining = Math.max(0, cropType.growTime - elapsed);
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}小时${minutes}分`;
    } else if (minutes > 0) {
      return `${minutes}分钟`;
    } else {
      return '即将成熟';
    }
  };

  const renderPetAvatar = () => {
    const baseStyle = {
      transition: 'all 0.3s ease',
      transform: petAnimation === 'happy' ? 'scale(1.1) translateY(-10px)' : 
                petAnimation === 'eat' ? 'scale(0.95)' : 'scale(1)'
    };

    // 根据皮肤类型获取颜色和装饰
    const getSkinStyles = () => {
      switch (selectedSkin) {
        case 'golden':
          return {
            bodyColor: 'url(#goldenBody)',
            earColor: 'url(#goldenEar)',
            accentColor: '#8B4513',
            hasCrown: true,
            hasAccessory: true
          };
        case 'rainbow':
          return {
            bodyColor: 'url(#rainbowBody)',
            earColor: 'url(#rainbowEar)',
            accentColor: '#ff6b6b',
            hasCrown: false,
            hasAccessory: true
          };
        case 'shadow':
          return {
            bodyColor: 'url(#shadowBody)',
            earColor: 'url(#shadowEar)',
            accentColor: '#6b5b95',
            hasCrown: false,
            hasAccessory: true
          };
        default:
          return {
            bodyColor: '',
            earColor: '',
            accentColor: '',
            hasCrown: false,
            hasAccessory: false
          };
      }
    };

    const skinStyles = getSkinStyles();

    switch (selectedPetType) {
      case "小猫":
        return (
          <svg viewBox="0 0 200 200" width="180" height="180" style={baseStyle}>
            <defs>
              <linearGradient id="catBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5d0c5" />
                <stop offset="100%" stopColor="#e8b4a8" />
              </linearGradient>
              <linearGradient id="catEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e8b4a8" />
                <stop offset="100%" stopColor="#d4a094" />
              </linearGradient>
              <linearGradient id="goldenBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="#ffed4e" />
              </linearGradient>
              <linearGradient id="goldenEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffed4e" />
                <stop offset="100%" stopColor="#ffd700" />
              </linearGradient>
              <linearGradient id="rainbowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff6b6b" />
                <stop offset="25%" stopColor="#4ecdc4" />
                <stop offset="50%" stopColor="#45b7d1" />
                <stop offset="75%" stopColor="#96ceb4" />
                <stop offset="100%" stopColor="#ffeaa7" />
              </linearGradient>
              <linearGradient id="rainbowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffeaa7" />
                <stop offset="50%" stopColor="#4ecdc4" />
                <stop offset="100%" stopColor="#ff6b6b" />
              </linearGradient>
              <linearGradient id="shadowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34495e" />
                <stop offset="100%" stopColor="#2c3e50" />
              </linearGradient>
              <linearGradient id="shadowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2c3e50" />
                <stop offset="100%" stopColor="#34495e" />
              </linearGradient>
            </defs>
            {/* 皇冠 */}
            {skinStyles.hasCrown && (
              <g transform="translate(85, 40)">
                <path d="M0 0 L-15 20 L-5 20 L-5 30 L5 30 L5 20 L15 20 Z" fill="#ffd700" />
                <circle cx="0" cy="10" r="3" fill="#ffed4e" />
                <circle cx="-10" cy="15" r="2" fill="#ffed4e" />
                <circle cx="10" cy="15" r="2" fill="#ffed4e" />
              </g>
            )}
            {/* 发饰 */}
            {skinStyles.hasAccessory && selectedSkin === 'rainbow' && (
              <g transform="translate(60, 50)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && selectedSkin === 'shadow' && (
              <g transform="translate(140, 50)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <path d="M50 80 L40 30 L80 60 Z" fill={skinStyles.earColor || "url(#catEar)"} />
            <path d="M150 80 L160 30 L120 60 Z" fill={skinStyles.earColor || "url(#catEar)"} />
            <path d="M55 75 L48 40 L75 62 Z" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
            <path d="M145 75 L152 40 L125 62 Z" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
            {/* 身体 */}
            <ellipse cx="100" cy="110" rx="70" ry="60" fill={skinStyles.bodyColor || "url(#catBody)"} />
            {/* 眼睛 */}
            <ellipse cx="75" cy="95" rx="12" ry="15" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="125" cy="95" rx="12" ry="15" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="78" cy="92" r="4" fill="white" />
            <circle cx="128" cy="92" r="4" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="115" rx="6" ry="4" fill={skinStyles.accentColor || "#e8a098"} />
            {/* 嘴巴 */}
            <path d="M100 119 Q95 125 90 122 M100 119 Q105 125 110 122" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="2" fill="none" />
            {/* 胡须 */}
            <line x1="40" y1="110" x2="70" y2="115" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            <line x1="40" y1="120" x2="70" y2="120" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            <line x1="160" y1="110" x2="130" y2="115" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            <line x1="160" y1="120" x2="130" y2="120" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            {/* 腮红 */}
            <ellipse cx="55" cy="115" rx="10" ry="6" fill={skinStyles.accentColor || "#f0c0b8"} opacity="0.6" />
            <ellipse cx="145" cy="115" rx="10" ry="6" fill={skinStyles.accentColor || "#f0c0b8"} opacity="0.6" />
            {/* 爪子 */}
            <ellipse cx="70" cy="160" rx="12" ry="8" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
            <ellipse cx="130" cy="160" rx="12" ry="8" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
          </svg>
        );
      case "小狗":
        return (
          <svg viewBox="0 0 200 200" width="180" height="180" style={baseStyle}>
            <defs>
              <linearGradient id="samoyedBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8f8f8" />
                <stop offset="100%" stopColor="#e8e8e8" />
              </linearGradient>
              <linearGradient id="samoyedEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f0f0f0" />
                <stop offset="100%" stopColor="#e0e0e0" />
              </linearGradient>
              <linearGradient id="goldenBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="#ffed4e" />
              </linearGradient>
              <linearGradient id="goldenEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffed4e" />
                <stop offset="100%" stopColor="#ffd700" />
              </linearGradient>
              <linearGradient id="rainbowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff6b6b" />
                <stop offset="25%" stopColor="#4ecdc4" />
                <stop offset="50%" stopColor="#45b7d1" />
                <stop offset="75%" stopColor="#96ceb4" />
                <stop offset="100%" stopColor="#ffeaa7" />
              </linearGradient>
              <linearGradient id="rainbowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffeaa7" />
                <stop offset="50%" stopColor="#4ecdc4" />
                <stop offset="100%" stopColor="#ff6b6b" />
              </linearGradient>
              <linearGradient id="shadowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34495e" />
                <stop offset="100%" stopColor="#2c3e50" />
              </linearGradient>
              <linearGradient id="shadowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2c3e50" />
                <stop offset="100%" stopColor="#34495e" />
              </linearGradient>
            </defs>
            {/* 皇冠 */}
            {skinStyles.hasCrown && (
              <g transform="translate(85, 40)">
                <path d="M0 0 L-15 20 L-5 20 L-5 30 L5 30 L5 20 L15 20 Z" fill="#ffd700" />
                <circle cx="0" cy="10" r="3" fill="#ffed4e" />
                <circle cx="-10" cy="15" r="2" fill="#ffed4e" />
                <circle cx="10" cy="15" r="2" fill="#ffed4e" />
              </g>
            )}
            {/* 发饰 */}
            {skinStyles.hasAccessory && selectedSkin === 'rainbow' && (
              <g transform="translate(60, 60)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && selectedSkin === 'shadow' && (
              <g transform="translate(140, 60)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <ellipse cx="50" cy="80" rx="25" ry="40" fill={skinStyles.earColor || "url(#samoyedEar)"} transform="rotate(-20 50 80)" />
            <ellipse cx="150" cy="80" rx="25" ry="40" fill={skinStyles.earColor || "url(#samoyedEar)"} transform="rotate(20 150 80)" />
            {/* 身体 */}
            <ellipse cx="100" cy="115" rx="75" ry="65" fill={skinStyles.bodyColor || "url(#samoyedBody)"} />
            {/* 眼睛 */}
            <ellipse cx="70" cy="100" rx="10" ry="12" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="130" cy="100" rx="10" ry="12" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="72" cy="97" r="3" fill="white" />
            <circle cx="132" cy="97" r="3" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="125" rx="10" ry="7" fill={skinStyles.accentColor || "#2d2d2d"} />
            {/* 嘴巴 */}
            <path d="M100 132 Q90 145 80 138 M100 132 Q110 145 120 138" stroke={skinStyles.accentColor || "#2d2d2d"} strokeWidth="2.5" fill="none" />
            {/* 舌头 */}
            <ellipse cx="100" cy="145" rx="8" ry="12" fill={skinStyles.accentColor || "#f0a0a0"} />
            {/* 腮红 */}
            <ellipse cx="50" cy="125" rx="12" ry="8" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.6" />
            <ellipse cx="150" cy="125" rx="12" ry="8" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.6" />
            {/* 爪子 */}
            <ellipse cx="75" cy="170" rx="15" ry="10" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f8f8"} />
            <ellipse cx="125" cy="170" rx="15" ry="10" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f8f8"} />
          </svg>
        );
      case "小兔子":
        return (
          <svg viewBox="0 0 200 200" width="180" height="180" style={baseStyle}>
            <defs>
              <linearGradient id="rabbitBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8f0e8" />
                <stop offset="100%" stopColor="#e8e0d8" />
              </linearGradient>
              <linearGradient id="rabbitEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8f0e8" />
                <stop offset="100%" stopColor="#f0d8d0" />
              </linearGradient>
              <linearGradient id="goldenBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="#ffed4e" />
              </linearGradient>
              <linearGradient id="goldenEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffed4e" />
                <stop offset="100%" stopColor="#ffd700" />
              </linearGradient>
              <linearGradient id="rainbowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff6b6b" />
                <stop offset="25%" stopColor="#4ecdc4" />
                <stop offset="50%" stopColor="#45b7d1" />
                <stop offset="75%" stopColor="#96ceb4" />
                <stop offset="100%" stopColor="#ffeaa7" />
              </linearGradient>
              <linearGradient id="rainbowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffeaa7" />
                <stop offset="50%" stopColor="#4ecdc4" />
                <stop offset="100%" stopColor="#ff6b6b" />
              </linearGradient>
              <linearGradient id="shadowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34495e" />
                <stop offset="100%" stopColor="#2c3e50" />
              </linearGradient>
              <linearGradient id="shadowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2c3e50" />
                <stop offset="100%" stopColor="#34495e" />
              </linearGradient>
            </defs>
            {/* 皇冠 */}
            {skinStyles.hasCrown && (
              <g transform="translate(85, 20)">
                <path d="M0 0 L-15 20 L-5 20 L-5 30 L5 30 L5 20 L15 20 Z" fill="#ffd700" />
                <circle cx="0" cy="10" r="3" fill="#ffed4e" />
                <circle cx="-10" cy="15" r="2" fill="#ffed4e" />
                <circle cx="10" cy="15" r="2" fill="#ffed4e" />
              </g>
            )}
            {/* 发饰 */}
            {skinStyles.hasAccessory && selectedSkin === 'rainbow' && (
              <g transform="translate(60, 30)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && selectedSkin === 'shadow' && (
              <g transform="translate(140, 30)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <ellipse cx="70" cy="50" rx="18" ry="45" fill={skinStyles.earColor || "url(#rabbitEar)"} transform="rotate(-10 70 50)" />
            <ellipse cx="130" cy="50" rx="18" ry="45" fill={skinStyles.earColor || "url(#rabbitEar)"} transform="rotate(10 130 50)" />
            <ellipse cx="70" cy="55" rx="10" ry="35" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c8"} transform="rotate(-10 70 55)" />
            <ellipse cx="130" cy="55" rx="10" ry="35" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c8"} transform="rotate(10 130 55)" />
            {/* 身体 */}
            <ellipse cx="100" cy="120" rx="65" ry="55" fill={skinStyles.bodyColor || "url(#rabbitBody)"} />
            {/* 眼睛 */}
            <circle cx="75" cy="105" r="8" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="125" cy="105" r="8" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="77" cy="103" r="3" fill="white" />
            <circle cx="127" cy="103" r="3" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="118" rx="5" ry="4" fill={skinStyles.accentColor || "#f0a0a0"} />
            {/* 嘴巴 */}
            <path d="M100 122 Q95 128 90 125 M100 122 Q105 128 110 125" stroke={skinStyles.accentColor || "#d4b4a8"} strokeWidth="2" fill="none" />
            {/* 牙齿 */}
            <rect x="96" y="125" width="4" height="6" fill="white" rx="1" />
            <rect x="100" y="125" width="4" height="6" fill="white" rx="1" />
            {/* 腮红 */}
            <ellipse cx="55" cy="120" rx="10" ry="7" fill={skinStyles.accentColor || "#f5d0c8"} opacity="0.6" />
            <ellipse cx="145" cy="120" rx="10" ry="7" fill={skinStyles.accentColor || "#f5d0c8"} opacity="0.6" />
            {/* 爪子 */}
            <ellipse cx="70" cy="165" rx="12" ry="8" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f0e8"} />
            <ellipse cx="130" cy="165" rx="12" ry="8" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f0e8"} />
          </svg>
        );
      case "大熊猫":
        return (
          <svg viewBox="0 0 200 200" width="180" height="180" style={baseStyle}>
            <defs>
              <linearGradient id="pandaBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8f8f8" />
                <stop offset="100%" stopColor="#e8e8e8" />
              </linearGradient>
              <linearGradient id="goldenBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="#ffed4e" />
              </linearGradient>
              <linearGradient id="goldenEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffed4e" />
                <stop offset="100%" stopColor="#ffd700" />
              </linearGradient>
              <linearGradient id="rainbowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff6b6b" />
                <stop offset="25%" stopColor="#4ecdc4" />
                <stop offset="50%" stopColor="#45b7d1" />
                <stop offset="75%" stopColor="#96ceb4" />
                <stop offset="100%" stopColor="#ffeaa7" />
              </linearGradient>
              <linearGradient id="rainbowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffeaa7" />
                <stop offset="50%" stopColor="#4ecdc4" />
                <stop offset="100%" stopColor="#ff6b6b" />
              </linearGradient>
              <linearGradient id="shadowBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34495e" />
                <stop offset="100%" stopColor="#2c3e50" />
              </linearGradient>
              <linearGradient id="shadowEar" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2c3e50" />
                <stop offset="100%" stopColor="#34495e" />
              </linearGradient>
            </defs>
            {/* 皇冠 */}
            {skinStyles.hasCrown && (
              <g transform="translate(85, 30)">
                <path d="M0 0 L-15 20 L-5 20 L-5 30 L5 30 L5 20 L15 20 Z" fill="#ffd700" />
                <circle cx="0" cy="10" r="3" fill="#ffed4e" />
                <circle cx="-10" cy="15" r="2" fill="#ffed4e" />
                <circle cx="10" cy="15" r="2" fill="#ffed4e" />
              </g>
            )}
            {/* 发饰 */}
            {skinStyles.hasAccessory && selectedSkin === 'rainbow' && (
              <g transform="translate(60, 40)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && selectedSkin === 'shadow' && (
              <g transform="translate(140, 40)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <circle cx="55" cy="55" r="20" fill={skinStyles.earColor || "#2d2d2d"} />
            <circle cx="145" cy="55" r="20" fill={skinStyles.earColor || "#2d2d2d"} />
            {/* 身体 */}
            <ellipse cx="100" cy="115" rx="75" ry="65" fill={skinStyles.bodyColor || "url(#pandaBody)"} />
            {/* 眼圈 */}
            <ellipse cx="70" cy="95" rx="22" ry="18" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="130" cy="95" rx="22" ry="18" fill={skinStyles.accentColor || "#2d2d2d"} />
            {/* 眼睛 */}
            <circle cx="72" cy="93" r="6" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="128" cy="93" r="6" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="74" cy="91" r="2" fill="white" />
            <circle cx="130" cy="91" r="2" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="115" rx="8" ry="5" fill={skinStyles.accentColor || "#2d2d2d"} />
            {/* 嘴巴 */}
            <path d="M100 120 Q95 128 88 124 M100 120 Q105 128 112 124" stroke={skinStyles.accentColor || "#2d2d2d"} strokeWidth="2" fill="none" />
            {/* 腮红 */}
            <ellipse cx="45" cy="120" rx="12" ry="8" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.5" />
            <ellipse cx="155" cy="120" rx="12" ry="8" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.5" />
            {/* 爪子 */}
            <ellipse cx="70" cy="170" rx="15" ry="10" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="130" cy="170" rx="15" ry="10" fill={skinStyles.accentColor || "#2d2d2d"} />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell page-pad" style={{ 
      background: 'linear-gradient(180deg, #e8f4f8 0%, #f8f0f4 50%, #f0f8f4 100%)',
      minHeight: '100vh'
    }}>
      <div className="topbar">
        <span style={{ width: 40 }} />
        <h1 style={{ color: '#5a7a7a' }}>我的宠物</h1>
        <button 
          className="btn btn-ghost" 
          style={{ padding: '4px 8px', fontSize: '0.8rem' }}
          onClick={() => setShowAdoptDialog(true)}
        >
          更换
        </button>
      </div>

      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        marginTop: 20,
        position: 'relative'
      }}>
        {/* 宠物展示区 */}
        <div style={{ 
          position: 'relative',
          marginBottom: 30,
          cursor: 'pointer',
          padding: 20,
          background: 'rgba(255, 255, 255, 0.5)',
          borderRadius: '50%',
          boxShadow: '0 8px 32px rgba(168, 216, 200, 0.3)'
        }}
        onClick={handleInteract}
        >
          {renderPetAvatar()}
          
          {/* 飘浮的心心 */}
          {floatingHearts.map(heart => (
            <div
              key={heart.id}
              style={{
                position: 'absolute',
                left: `${heart.x}%`,
                bottom: `${heart.y}%`,
                fontSize: '1.5rem',
                animation: 'floatUp 2s ease-out forwards',
                pointerEvents: 'none'
              }}
            >
              ❤️
            </div>
          ))}
        </div>

        <style>{`
          @keyframes floatUp {
            0% {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
            100% {
              opacity: 0;
              transform: translateY(-100px) scale(1.5);
            }
          }
        `}</style>

        {/* 操作按钮 */}
        <div style={{ 
          display: 'flex', 
          gap: 12, 
          marginBottom: 40,
          alignItems: 'center',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          <button 
            className="btn btn-primary"
            style={{ 
              padding: '14px 24px',
              borderRadius: 24,
              background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)',
              boxShadow: '0 4px 16px rgba(168, 216, 200, 0.4)'
            }}
            onClick={() => setShowFoodDialog(true)}
          >
            🍎 喂食
          </button>
          <button 
            className="btn btn-tonal"
            style={{ 
              padding: '14px 24px',
              borderRadius: 24,
              background: 'rgba(255, 255, 255, 0.8)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)'
            }}
            onClick={handleInteract}
          >
            🤗 摸摸
          </button>
          {/* 周卡会员专属技能 */}
          {membership === 'week' && (
            <button 
              className="btn btn-tonal"
              style={{ 
                padding: '14px 24px',
                borderRadius: 24,
                background: 'rgba(168, 216, 200, 0.2)',
                boxShadow: '0 4px 16px rgba(168, 216, 200, 0.3)',
                border: '1px solid rgba(168, 216, 200, 0.5)'
              }}
              onClick={() => setShowGameDialog(true)}
            >
              🎮 玩耍
            </button>
          )}
          {/* 月卡会员专属技能 */}
          {membership === 'month' && (
            <>
              <button 
                className="btn btn-tonal"
                style={{ 
                  padding: '14px 24px',
                  borderRadius: 24,
                  background: 'rgba(168, 216, 200, 0.2)',
                  boxShadow: '0 4px 16px rgba(168, 216, 200, 0.3)',
                  border: '1px solid rgba(168, 216, 200, 0.5)'
                }}
                onClick={() => setShowGameDialog(true)}
              >
                🎮 玩耍
              </button>
              <button 
                className="btn btn-tonal"
                style={{ 
                  padding: '14px 24px',
                  borderRadius: 24,
                  background: 'rgba(240, 184, 168, 0.2)',
                  boxShadow: '0 4px 16px rgba(240, 184, 168, 0.3)',
                  border: '1px solid rgba(240, 184, 168, 0.5)'
                }}
                onClick={() => setShowSkinDialog(true)}
              >
                🎨 换皮肤
              </button>
            </>
          )}
          <div style={{
            background: 'rgba(255, 255, 255, 0.7)',
            padding: '8px 16px',
            borderRadius: 20,
            backdropFilter: 'blur(10px)',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: '#5a7a7a',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
          }}>
            💰 {balance}
          </div>
        </div>

        {/* 状态条 */}
        <div style={{ 
          width: '100%', 
          maxWidth: 320,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          background: 'rgba(255, 255, 255, 0.7)',
          padding: '24px',
          borderRadius: 20,
          backdropFilter: 'blur(10px)'
        }}>
          <div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: 10,
              fontSize: '0.95rem',
              fontWeight: '600',
              color: '#5a7a7a'
            }}>
              <span>🍽️ 饱腹感</span>
              <span>{hunger}%</span>
            </div>
            <div style={{ 
              width: '100%', 
              height: 14, 
              background: 'rgba(168, 216, 200, 0.2)',
              borderRadius: 7,
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.05)'
            }}>
              <div style={{ 
                width: `${hunger}%`, 
                height: '100%',
                background: 'linear-gradient(90deg, #a8d8c8, #8ac8b8)',
                borderRadius: 7,
                transition: 'width 0.5s ease',
                boxShadow: '0 2px 8px rgba(168, 216, 200, 0.4)'
              }} />
            </div>
          </div>

          <div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: 10,
              fontSize: '0.95rem',
              fontWeight: '600',
              color: '#5a7a7a'
            }}>
              <span>😊 快乐度</span>
              <span>{happiness}%</span>
            </div>
            <div style={{ 
              width: '100%', 
              height: 14, 
              background: 'rgba(240, 184, 168, 0.2)',
              borderRadius: 7,
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.05)'
            }}>
              <div style={{ 
                width: `${happiness}%`, 
                height: '100%',
                background: 'linear-gradient(90deg, #f0b8a8, #e8a898)',
                borderRadius: 7,
                transition: 'width 0.5s ease',
                boxShadow: '0 2px 8px rgba(240, 184, 168, 0.4)'
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* 选择宠物弹窗 */}
      {showAdoptDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 24,
            padding: '28px',
            width: '90%',
            maxWidth: 340,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(20px)'
          }}>
            <h2 style={{ 
              textAlign: 'center', 
              marginBottom: 24,
              fontSize: '1.3rem',
              color: '#5a7a7a'
            }}>选择你的宠物</h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: 16,
              marginBottom: 24
            }}>
              {PET_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`btn ${selectedPetType === type ? 'btn-primary' : 'btn-tonal'}`}
                  style={{ 
                    padding: '18px 8px',
                    borderRadius: 16,
                    fontSize: '0.95rem'
                  }}
                  onClick={() => handleAdopt(type)}
                >
                  {type}
                </button>
              ))}
            </div>
            <button
              className="btn btn-ghost"
              style={{ width: '100%', borderRadius: 16 }}
              onClick={() => setShowAdoptDialog(false)}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 选择食物弹窗 */}
      {showFoodDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 24,
            padding: '28px',
            width: '90%',
            maxWidth: 340,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(20px)'
          }}>
            <h2 style={{ 
              textAlign: 'center', 
              marginBottom: 8,
              fontSize: '1.3rem',
              color: '#5a7a7a'
            }}>选择食物</h2>
            <p style={{
              textAlign: 'center',
              color: '#7a9a9a',
              fontSize: '0.85rem',
              marginBottom: 24
            }}>给宠物喂食可以增加饱腹感和快乐度</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              <button
                type="button"
                className="btn btn-tonal"
                style={{ 
                  padding: '20px',
                  borderRadius: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  textAlign: 'left'
                }}
                onClick={() => handleFeed('free')}
              >
                <span style={{ fontSize: '2.5rem' }}>🥕</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 4 }}>普通食物</div>
                  <div style={{ fontSize: '0.8rem', color: '#7a9a9a' }}>免费 · +15饱腹感</div>
                </div>
              </button>
              
              <button
                type="button"
                className="btn btn-primary"
                style={{ 
                  padding: '20px',
                  borderRadius: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  textAlign: 'left',
                  background: 'linear-gradient(135deg, #f0b8a8 0%, #e8a898 100%)'
                }}
                onClick={() => handleFeed('premium')}
              >
                <span style={{ fontSize: '2.5rem' }}>🍖</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 4 }}>高级食物</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.9)' }}>付费 · +30饱腹感 · +更多快乐</div>
                </div>
              </button>
            </div>
            
            <button
              className="btn btn-ghost"
              style={{ width: '100%', borderRadius: 16 }}
              onClick={() => setShowFoodDialog(false)}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 皮肤选择弹窗 */}
      {showSkinDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 24,
            padding: '28px',
            width: '90%',
            maxWidth: 340,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(20px)'
          }}>
            <h2 style={{ 
              textAlign: 'center', 
              marginBottom: 24,
              fontSize: '1.3rem',
              color: '#5a7a7a'
            }}>选择宠物皮肤</h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: 16,
              marginBottom: 24
            }}>
              <button
                type="button"
                className={`btn ${selectedSkin === 'default' ? 'btn-primary' : 'btn-tonal'}`}
                style={{ 
                  padding: '16px 8px',
                  borderRadius: 16,
                  fontSize: '0.95rem'
                }}
                onClick={() => setSelectedSkin('default')}
              >
                默认皮肤
              </button>
              <button
                type="button"
                className={`btn ${selectedSkin === 'golden' ? 'btn-primary' : 'btn-tonal'}`}
                style={{ 
                  padding: '16px 8px',
                  borderRadius: 16,
                  fontSize: '0.95rem'
                }}
                onClick={() => setSelectedSkin('golden')}
              >
                金色皮肤
              </button>
              <button
                type="button"
                className={`btn ${selectedSkin === 'rainbow' ? 'btn-primary' : 'btn-tonal'}`}
                style={{ 
                  padding: '16px 8px',
                  borderRadius: 16,
                  fontSize: '0.95rem'
                }}
                onClick={() => setSelectedSkin('rainbow')}
              >
                彩虹皮肤
              </button>
              <button
                type="button"
                className={`btn ${selectedSkin === 'shadow' ? 'btn-primary' : 'btn-tonal'}`}
                style={{ 
                  padding: '16px 8px',
                  borderRadius: 16,
                  fontSize: '0.95rem'
                }}
                onClick={() => setSelectedSkin('shadow')}
              >
                暗影皮肤
              </button>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                className="btn btn-ghost"
                style={{ flex: 1, borderRadius: 16 }}
                onClick={() => setShowSkinDialog(false)}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                style={{ 
                  flex: 1, 
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #f0b8a8 0%, #e8a898 100%)'
                }}
                onClick={() => {
                  // 保存皮肤选择
                  localStorage.setItem('petSkin', selectedSkin);
                  setSkinVersion(prev => prev + 1); // 触发重新渲染
                  setModalMessage(`已成功更换为${selectedSkin === 'golden' ? '金色' : selectedSkin === 'rainbow' ? '彩虹' : selectedSkin === 'shadow' ? '暗影' : '默认'}皮肤！`);
                  setShowModal(true);
                  setShowSkinDialog(false);
                }}
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 种菜小游戏弹窗 */}
      {showGameDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 24,
            padding: '28px',
            width: '90%',
            maxWidth: 400,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(20px)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ 
                fontSize: '1.3rem',
                color: '#5a7a7a',
                margin: 0
              }}>🌱 快乐农场</h2>
              <div style={{
                background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)',
                padding: '8px 16px',
                borderRadius: 20,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: '#5a5a5a'
              }}>
                💰 {gameBalance}
              </div>
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)', 
              gap: 12,
              marginBottom: 20
            }}>
              {(['carrot', 'tomato', 'corn'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  className={`btn ${selectedCropType === type ? 'btn-primary' : 'btn-tonal'}`}
                  style={{ 
                    padding: '12px 8px',
                    borderRadius: 12,
                    fontSize: '0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    background: selectedCropType === type ? 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)' : undefined
                  }}
                  onClick={() => setSelectedCropType(type)}
                >
                  <span style={{ fontSize: '1.5rem' }}>{CROP_TYPES[type].emoji}</span>
                  <span>{CROP_TYPES[type].name}</span>
                  <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>+{CROP_TYPES[type].reward}</span>
                </button>
              ))}
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)', 
              gap: 12,
              marginBottom: 20,
              background: 'rgba(248, 240, 244, 0.5)',
              padding: 16,
              borderRadius: 16
            }}>
              {Array.from({ length: 9 }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className="btn btn-ghost"
                  style={{ 
                    padding: 0,
                    borderRadius: 12,
                    minHeight: 80,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    background: 'rgba(255, 255, 255, 0.8)',
                    border: '1px solid rgba(168, 216, 200, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => {
                    if (crops[index]) {
                      if (crops[index]!.stage === 3) {
                        harvestCrop(index);
                      }
                    } else {
                      plantCrop(index);
                    }
                  }}
                  onMouseEnter={(e) => {
                    if (crops[index]) {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(168, 216, 200, 0.4)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {crops[index] ? (
                    <div style={{ position: 'relative', textAlign: 'center' }}>
                      <span style={{ display: 'block' }}>{getCropEmoji(crops[index]!)}</span>
                      {crops[index]!.stage === 3 ? (
                        <div style={{
                          position: 'absolute',
                          top: '-4px',
                          right: '-4px',
                          background: '#4caf50',
                          color: 'white',
                          fontSize: '0.6rem',
                          padding: '2px 4px',
                          borderRadius: 4,
                          fontWeight: 600
                        }}>
                          收获
                        </div>
                      ) : (
                        <div style={{
                          position: 'absolute',
                          bottom: '-8px',
                          left: '0',
                          right: '0',
                          background: 'rgba(255, 255, 255, 0.9)',
                          color: '#5a7a7a',
                          fontSize: '0.6rem',
                          padding: '2px 4px',
                          borderRadius: 4,
                          fontWeight: 500,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {getRemainingTime(crops[index]!)}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span style={{ opacity: 0.3, fontSize: '1.5rem' }}>🌱</span>
                  )}
                </button>
              ))}
            </div>
            
            <button
              className="btn btn-ghost"
              style={{ width: '100%', borderRadius: 16 }}
              onClick={() => setShowGameDialog(false)}
            >
              返回
            </button>
          </div>
        </div>
      )}

      {/* 统一弹窗 */}
      <Modal
        isOpen={showModal}
        message={modalMessage}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
}
