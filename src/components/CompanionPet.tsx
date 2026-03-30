import React, { useMemo, useState, useRef } from "react";
import { pickPetLine } from "../lib/petLines";
import { getPetType, feedPet, interactWithPet, getPetHunger, getPetHappiness } from "../lib/petService";
import type { WeatherSnapshot } from "../lib/weather";

export function CompanionPet({
  garmentCount,
  weather,
  petName,
}: {
  garmentCount: number;
  weather: WeatherSnapshot | null;
  petName: string;
}) {
  const [hunger, setHunger] = useState(getPetHunger());
  const [happiness, setHappiness] = useState(getPetHappiness());
  const petType = getPetType();
  const containerRef = useRef<HTMLDivElement>(null);
  const petRef = useRef<HTMLDivElement>(null);

  const line = useMemo(() => {
    return pickPetLine({
      hour: new Date().getHours(),
      garmentCount,
      weather,
      petName,
      petType,
    });
  }, [garmentCount, weather, petName, petType, hunger, happiness]);

  const handleFeed = () => {
    feedPet();
    setHunger(getPetHunger());
    setHappiness(getPetHappiness());
  };

  const handleInteract = () => {
    interactWithPet();
    setHappiness(getPetHappiness());
    setHunger(getPetHunger());
    
    // 显示对话框
    setShowDialog(true);
    
    // 清除之前的定时器
    if (dialogTimer) {
      clearTimeout(dialogTimer);
    }
    
    // 设置新的定时器，5秒后隐藏对话框
    const timer = setTimeout(() => {
      setShowDialog(false);
    }, 5000);
    
    setDialogTimer(timer);
  };

  const renderPetAvatar = () => {
    const petSkin = localStorage.getItem('petSkin') || 'default';
    
    // 根据皮肤类型设置不同的渐变定义和装饰
    const getSkinStyles = () => {
      switch (petSkin) {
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
    
    switch (petType) {
      case "小猫":
        return (
          <svg viewBox="0 0 200 200" width="60" height="60">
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
            {skinStyles.hasAccessory && petSkin === 'rainbow' && (
              <g transform="translate(60, 50)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && petSkin === 'shadow' && (
              <g transform="translate(140, 50)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <path d="M65 60 L55 30 L85 50 Z" fill={skinStyles.earColor || "url(#catEar)"} />
            <path d="M135 60 L145 30 L115 50 Z" fill={skinStyles.earColor || "url(#catEar)"} />
            <path d="M70 55 L62 35 L80 52 Z" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
            <path d="M130 55 L138 35 L120 52 Z" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
            {/* 身体 */}
            <ellipse cx="100" cy="120" rx="40" ry="35" fill={skinStyles.bodyColor || "url(#catBody)"} />
            {/* 头部 */}
            <circle cx="100" cy="80" r="35" fill={skinStyles.bodyColor || "url(#catBody)"} />
            {/* 眼睛 */}
            <ellipse cx="80" cy="75" rx="8" ry="10" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="120" cy="75" rx="8" ry="10" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="83" cy="72" r="3" fill="white" />
            <circle cx="123" cy="72" r="3" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="90" rx="5" ry="3" fill={skinStyles.accentColor || "#e8a098"} />
            {/* 嘴巴 */}
            <path d="M100 94 Q95 100 90 97 M100 94 Q105 100 110 97" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="2" fill="none" />
            {/* 胡须 */}
            <line x1="60" y1="85" x2="85" y2="90" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            <line x1="60" y1="95" x2="85" y2="95" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            <line x1="140" y1="85" x2="115" y2="90" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            <line x1="140" y1="95" x2="115" y2="95" stroke={skinStyles.accentColor || "#d4a094"} strokeWidth="1.5" />
            {/* 腮红 */}
            <ellipse cx="70" cy="95" rx="8" ry="5" fill={skinStyles.accentColor || "#f0c0b8"} opacity="0.6" />
            <ellipse cx="130" cy="95" rx="8" ry="5" fill={skinStyles.accentColor || "#f0c0b8"} opacity="0.6" />
            {/* 爪子 */}
            <ellipse cx="75" cy="145" rx="10" ry="6" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
            <ellipse cx="125" cy="145" rx="10" ry="6" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c5"} />
            {/* 尾巴 */}
            <path d="M140 120 Q160 110 170 125 Q165 140 150 135 Q145 130 140 120" fill={skinStyles.bodyColor || "url(#catBody)"} />
          </svg>
        );
      case "小狗":
        return (
          <svg viewBox="0 0 200 200" width="60" height="60">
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
            {skinStyles.hasAccessory && petSkin === 'rainbow' && (
              <g transform="translate(60, 60)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && petSkin === 'shadow' && (
              <g transform="translate(140, 60)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <ellipse cx="70" cy="65" rx="15" ry="25" fill={skinStyles.earColor || "url(#samoyedEar)"} transform="rotate(-30 70 65)" />
            <ellipse cx="130" cy="65" rx="15" ry="25" fill={skinStyles.earColor || "url(#samoyedEar)"} transform="rotate(30 130 65)" />
            {/* 身体 */}
            <ellipse cx="100" cy="125" rx="45" ry="35" fill={skinStyles.bodyColor || "url(#samoyedBody)"} />
            {/* 头部 */}
            <circle cx="100" cy="85" r="30" fill={skinStyles.bodyColor || "url(#samoyedBody)"} />
            {/* 眼睛 */}
            <ellipse cx="85" cy="80" rx="6" ry="8" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="115" cy="80" rx="6" ry="8" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="87" cy="77" r="2" fill="white" />
            <circle cx="117" cy="77" r="2" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="95" rx="8" ry="5" fill={skinStyles.accentColor || "#2d2d2d"} />
            {/* 嘴巴 */}
            <path d="M100 102 Q90 115 80 108 M100 102 Q110 115 120 108" stroke={skinStyles.accentColor || "#2d2d2d"} strokeWidth="2" fill="none" />
            {/* 舌头 */}
            <ellipse cx="100" cy="115" rx="6" ry="8" fill={skinStyles.accentColor || "#f0a0a0"} />
            {/* 腮红 */}
            <ellipse cx="75" cy="95" rx="10" ry="6" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.6" />
            <ellipse cx="125" cy="95" rx="10" ry="6" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.6" />
            {/* 爪子 */}
            <ellipse cx="80" cy="150" rx="12" ry="8" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f8f8"} />
            <ellipse cx="120" cy="150" rx="12" ry="8" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f8f8"} />
            {/* 尾巴 */}
            <path d="M145 125 Q165 115 170 125 Q165 135 155 130 Q150 128 145 125" fill={skinStyles.bodyColor || "url(#samoyedBody)"} />
          </svg>
        );
      case "小兔子":
        return (
          <svg viewBox="0 0 200 200" width="60" height="60">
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
            {skinStyles.hasAccessory && petSkin === 'rainbow' && (
              <g transform="translate(60, 30)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && petSkin === 'shadow' && (
              <g transform="translate(140, 30)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <ellipse cx="75" cy="50" rx="12" ry="35" fill={skinStyles.earColor || "url(#rabbitEar)"} transform="rotate(-15 75 50)" />
            <ellipse cx="125" cy="50" rx="12" ry="35" fill={skinStyles.earColor || "url(#rabbitEar)"} transform="rotate(15 125 50)" />
            <ellipse cx="75" cy="55" rx="6" ry="25" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c8"} transform="rotate(-15 75 55)" />
            <ellipse cx="125" cy="55" rx="6" ry="25" fill={skinStyles.bodyColor ? "#ffed4e" : "#f5d0c8"} transform="rotate(15 125 55)" />
            {/* 身体 */}
            <ellipse cx="100" cy="120" rx="35" ry="30" fill={skinStyles.bodyColor || "url(#rabbitBody)"} />
            {/* 头部 */}
            <circle cx="100" cy="80" r="25" fill={skinStyles.bodyColor || "url(#rabbitBody)"} />
            {/* 眼睛 */}
            <circle cx="85" cy="75" r="5" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="115" cy="75" r="5" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="87" cy="73" r="2" fill="white" />
            <circle cx="117" cy="73" r="2" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="85" rx="4" ry="3" fill={skinStyles.accentColor || "#f0a0a0"} />
            {/* 嘴巴 */}
            <path d="M100 89 Q95 95 90 92 M100 89 Q105 95 110 92" stroke={skinStyles.accentColor || "#d4b4a8"} strokeWidth="2" fill="none" />
            {/* 牙齿 */}
            <rect x="97" y="92" width="3" height="4" fill="white" rx="1" />
            <rect x="100" y="92" width="3" height="4" fill="white" rx="1" />
            {/* 腮红 */}
            <ellipse cx="75" cy="90" rx="8" ry="5" fill={skinStyles.accentColor || "#f5d0c8"} opacity="0.6" />
            <ellipse cx="125" cy="90" rx="8" ry="5" fill={skinStyles.accentColor || "#f5d0c8"} opacity="0.6" />
            {/* 爪子 */}
            <ellipse cx="80" cy="140" rx="10" ry="6" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f0e8"} />
            <ellipse cx="120" cy="140" rx="10" ry="6" fill={skinStyles.bodyColor ? "#ffed4e" : "#f8f0e8"} />
            {/* 尾巴 */}
            <circle cx="130" cy="120" r="8" fill={skinStyles.bodyColor || "url(#rabbitBody)"} />
          </svg>
        );
      case "大熊猫":
        return (
          <svg viewBox="0 0 200 200" width="60" height="60">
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
            {skinStyles.hasAccessory && petSkin === 'rainbow' && (
              <g transform="translate(60, 40)">
                <path d="M0 0 Q10 -10 20 0 Q15 10 10 5 Q5 10 0 0" fill="#ff6b6b" />
                <circle cx="10" cy="2" r="3" fill="#4ecdc4" />
              </g>
            )}
            {skinStyles.hasAccessory && petSkin === 'shadow' && (
              <g transform="translate(140, 40)">
                <path d="M0 0 Q-10 -10 -20 0 Q-15 10 -10 5 Q-5 10 0 0" fill="#6b5b95" />
                <circle cx="-10" cy="2" r="3" fill="#8875a9" />
              </g>
            )}
            {/* 耳朵 */}
            <circle cx="70" cy="65" r="12" fill={skinStyles.earColor || "#2d2d2d"} />
            <circle cx="130" cy="65" r="12" fill={skinStyles.earColor || "#2d2d2d"} />
            {/* 身体 */}
            <ellipse cx="100" cy="125" rx="40" ry="35" fill={skinStyles.bodyColor || "url(#pandaBody)"} />
            {/* 头部 */}
            <circle cx="100" cy="85" r="30" fill={skinStyles.bodyColor || "url(#pandaBody)"} />
            {/* 眼圈 */}
            <ellipse cx="80" cy="80" rx="12" ry="10" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="120" cy="80" rx="12" ry="10" fill={skinStyles.accentColor || "#2d2d2d"} />
            {/* 眼睛 */}
            <circle cx="82" cy="78" r="4" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="118" cy="78" r="4" fill={skinStyles.accentColor || "#2d2d2d"} />
            <circle cx="84" cy="76" r="1.5" fill="white" />
            <circle cx="120" cy="76" r="1.5" fill="white" />
            {/* 鼻子 */}
            <ellipse cx="100" cy="95" rx="6" ry="4" fill={skinStyles.accentColor || "#2d2d2d"} />
            {/* 嘴巴 */}
            <path d="M100 100 Q95 108 88 104 M100 100 Q105 108 112 104" stroke={skinStyles.accentColor || "#2d2d2d"} strokeWidth="2" fill="none" />
            {/* 腮红 */}
            <ellipse cx="70" cy="95" rx="8" ry="5" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.5" />
            <ellipse cx="130" cy="95" rx="8" ry="5" fill={skinStyles.accentColor || "#f0d0c8"} opacity="0.5" />
            {/* 爪子 */}
            <ellipse cx="75" cy="150" rx="10" ry="6" fill={skinStyles.accentColor || "#2d2d2d"} />
            <ellipse cx="125" cy="150" rx="10" ry="6" fill={skinStyles.accentColor || "#2d2d2d"} />
            {/* 尾巴 */}
            <circle cx="135" cy="125" r="8" fill={skinStyles.accentColor || "#2d2d2d"} />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 200 200" width="60" height="60">
            <defs>
              <linearGradient id="defaultGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5d0c5" />
                <stop offset="100%" stopColor="#e8b4a8" />
              </linearGradient>
            </defs>
            <ellipse cx="100" cy="110" rx="70" ry="60" fill="url(#defaultGrad)" />
            <ellipse cx="75" cy="95" rx="12" ry="15" fill="#2d2d2d" />
            <ellipse cx="125" cy="95" rx="12" ry="15" fill="#2d2d2d" />
            <circle cx="78" cy="92" r="4" fill="white" />
            <circle cx="128" cy="92" r="4" fill="white" />
            <ellipse cx="100" cy="115" rx="6" ry="4" fill="#e8a098" />
          </svg>
        );
    }
  };

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [showDialog, setShowDialog] = useState(false);
  const [dialogTimer, setDialogTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    // 阻止事件冒泡，确保只有宠物元素响应拖动
    e.stopPropagation();
    setIsDragging(true);
    setStartPos({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging && containerRef.current && petRef.current) {
      // 阻止默认行为，避免页面滚动
      e.preventDefault();
      const container = containerRef.current.getBoundingClientRect();
      const pet = petRef.current.getBoundingClientRect();
      
      let newX = e.clientX - startPos.x;
      let newY = e.clientY - startPos.y;
      
      // 限制在容器内
      const maxX = container.width - pet.width;
      const maxY = container.height - pet.height;
      
      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));
      
      setPosition({ x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // 添加全局鼠标事件监听
  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, startPos]);

  // 监听皮肤变化
  const [, forceUpdate] = React.useState(0);
  React.useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'petSkin') {
        forceUpdate(prev => prev + 1);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    // 同时监听本地的皮肤变化（同一窗口）
    const interval = setInterval(() => {
      forceUpdate(prev => prev + 1);
    }, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="companion-pet" 
      style={{ 
        position: 'relative',
        userSelect: 'none',
        width: '100%',
        height: '100%',
        pointerEvents: 'none'
      }}
    >
      <div 
        ref={petRef}
        className="companion-pet__avatar" 
        aria-hidden
        style={{ 
          cursor: isDragging ? 'grabbing' : 'grab',
          transition: 'transform 0.2s ease',
          position: 'absolute',
          left: position.x,
          top: position.y,
          transform: `scale(1.1) rotate(5deg)`,
          pointerEvents: 'auto'
        }}
        onMouseDown={handleMouseDown}
        onClick={handleInteract}
        onMouseEnter={(e) => !isDragging && (e.currentTarget.style.transform = `scale(1.2) rotate(10deg)` )}
        onMouseLeave={(e) => !isDragging && (e.currentTarget.style.transform = `scale(1.1) rotate(5deg)` )}
      >
        {renderPetAvatar()}
        <div style={{ 
          position: 'absolute', 
          bottom: -8, 
          left: '50%', 
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 4
        }}>
          <div style={{ 
            width: 20, 
            height: 4, 
            background: '#e8a598',
            borderRadius: 2,
            opacity: hunger / 100
          }} />
          <div style={{ 
            width: 20, 
            height: 4, 
            background: '#4caf50',
            borderRadius: 2,
            opacity: happiness / 100
          }} />
        </div>
      </div>
      {showDialog && (
        <div 
          className="companion-pet__bubble"
          style={{
            position: 'absolute',
            left: position.x > 150 ? position.x - 260 : position.x + 60,
            top: position.y - 20,
            background: 'rgba(255, 255, 255, 0.95)',
            padding: '12px 16px',
            borderRadius: '16px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
            maxWidth: 200,
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            transition: 'all 0.3s ease',
            zIndex: 10
          }}
        >
          <div style={{
            position: 'absolute',
            left: position.x > 150 ? 'auto' : -8,
            right: position.x > 150 ? -8 : 'auto',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 0,
            height: 0,
            borderTop: '8px solid transparent',
            borderBottom: '8px solid transparent',
            borderRight: position.x > 150 ? 'none' : '8px solid rgba(255, 255, 255, 0.95)',
            borderLeft: position.x > 150 ? '8px solid rgba(255, 255, 255, 0.95)' : 'none'
          }} />
          {line}
          <div style={{ 
            marginTop: 8, 
            display: 'flex', 
            gap: 8, 
            justifyContent: position.x > 150 ? 'flex-start' : 'flex-end'
          }}>
            <button 
              className="btn btn-ghost" 
              style={{ 
                padding: '4px 8px', 
                fontSize: '0.7rem'
              }}
              onClick={handleFeed}
            >
              喂食
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
