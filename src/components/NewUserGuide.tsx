import { useState } from "react";

interface GuideStep {
  id: number;
  title: string;
  description: string;
  image: string;
  color: string;
}

export function NewUserGuide({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: GuideStep[] = [
    {
      id: 1,
      title: "欢迎使用今天穿什么",
      description: "记录你的衣橱，让穿搭变得简单而美好",
      image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cartoon wardrobe app interface with clothing icons, soft pastel colors, cute style&image_size=square",
      color: "#a8d8c8"
    },
    {
      id: 2,
      title: "添加你的衣物",
      description: "拍照或上传图片，轻松管理你的衣橱",
      image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cartoon person adding clothing to wardrobe app, soft pastel colors, cute style&image_size=square",
      color: "#f0b8a8"
    },
    {
      id: 3,
      title: "智能搭配推荐",
      description: "根据天气和场合，为你推荐合适的穿搭",
      image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cartoon outfit recommendation interface, soft pastel colors, cute style&image_size=square",
      color: "#b8d8f8"
    },
    {
      id: 4,
      title: "养一只可爱的宠物",
      description: "照顾你的虚拟宠物，它会陪伴你每一天",
      image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute cartoon pet character with wardrobe, soft pastel colors, cute style&image_size=square",
      color: "#f0d8c8"
    },
    {
      id: 5,
      title: "分享你的穿搭",
      description: "在社区分享你的穿搭，与其他用户交流",
      image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cartoon social media sharing interface with outfits, soft pastel colors, cute style&image_size=square",
      color: "#d8b8f8"
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentStepData = steps[currentStep];

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: currentStepData.color,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
      }}
    >
      <div style={{
        maxWidth: 414,
        width: '100%',
        height: '100%',
        maxHeight: 896,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
      {/* 进度指示器 */}
      <div style={{
        position: 'absolute',
        top: 40,
        display: 'flex',
        gap: 8
      }}>
        {steps.map((_, index) => (
          <div
            key={index}
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: index === currentStep ? 'white' : 'rgba(255, 255, 255, 0.5)',
              transition: 'all 0.3s ease'
            }}
          />
        ))}
      </div>

      {/* 图片 */}
      <div style={{
        width: '80%',
        maxWidth: 300,
        marginBottom: 40,
        animation: 'float 3s ease-in-out infinite'
      }}>
        <img 
          src={currentStepData.image} 
          alt={currentStepData.title}
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
          }}
        />
      </div>

      {/* 标题和描述 */}
      <div style={{
        textAlign: 'center',
        marginBottom: 60,
        maxWidth: 400
      }}>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          color: 'white',
          marginBottom: 16,
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          {currentStepData.title}
        </h2>
        <p style={{
          fontSize: '1rem',
          color: 'rgba(255, 255, 255, 0.9)',
          lineHeight: 1.6
        }}>
          {currentStepData.description}
        </p>
      </div>

      {/* 导航按钮 */}
      <div style={{
        display: 'flex',
        gap: 20,
        position: 'absolute',
        bottom: 60
      }}>
        {currentStep > 0 && (
          <button
            className="btn btn-ghost"
            style={{
              padding: '12px 24px',
              borderRadius: 24,
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              backdropFilter: 'blur(10px)'
            }}
            onClick={handlePrev}
          >
            上一步
          </button>
        )}
        <button
          className="btn btn-primary"
          style={{
            padding: '14px 32px',
            borderRadius: 24,
            background: 'white',
            color: currentStepData.color,
            fontWeight: 600,
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)'
          }}
          onClick={handleNext}
        >
          {currentStep === steps.length - 1 ? '开始使用' : '下一步'}
        </button>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
      </div>
    </div>
  );
}
