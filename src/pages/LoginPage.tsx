import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  getStoredPhone,
  isValidOtp,
  isValidPhone,
  savePhone,
} from "../lib/auth";
import { MOCK_OTP } from "../lib/constants";

export function LoginPage() {
  const nav = useNavigate();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [agreed, setAgreed] = useState(false);
  // const [animationPhase, setAnimationPhase] = useState(0);

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setAnimationPhase((prev) => (prev + 1) % 4);
  //   }, 2000);
  //   return () => clearInterval(interval);
  // }, []);

  if (getStoredPhone()) {
    return <Navigate to="/" replace />;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidPhone(phone.trim())) {
      alert("请输入正确的 11 位手机号");
      return;
    }
    if (!isValidOtp(otp.trim())) {
      alert(`验证码错误，演示环境请使用 ${MOCK_OTP}`);
      return;
    }
    if (!agreed) {
      alert("请阅读并同意用户协议与隐私政策");
      return;
    }
    savePhone(phone.trim());
    nav("/", { replace: true });
  }

  return (
    <div 
      className="app-shell page-pad" 
      style={{ 
        padding: 0,
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e8f4f8 0%, #f8f0f4 25%, #f0f8f4 50%, #f8f4f0 75%, #f4f8f8 100%)',
        backgroundSize: '400% 400%',
        animation: 'gradientBG 15s ease infinite',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* 背景装饰圆 */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: 200,
        height: 200,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(168, 216, 200, 0.3) 0%, transparent 70%)',
        animation: 'float 6s ease-in-out infinite'
      }} />
      <div style={{
        position: 'absolute',
        top: '60%',
        right: '5%',
        width: 150,
        height: 150,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(240, 184, 168, 0.3) 0%, transparent 70%)',
        animation: 'float 8s ease-in-out infinite reverse'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        left: '20%',
        width: 100,
        height: 100,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(184, 216, 248, 0.3) 0%, transparent 70%)',
        animation: 'float 7s ease-in-out infinite'
      }} />

      <style>{`
        @keyframes gradientBG {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes glow {
          0%, 100% { filter: drop-shadow(0 0 5px rgba(168, 216, 200, 0.5)); }
          50% { filter: drop-shadow(0 0 20px rgba(168, 216, 200, 0.8)); }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Logo区域 */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 80,
        paddingBottom: 40,
        position: 'relative',
        zIndex: 1
      }}>
        {/* Logo图标 */}
        <div style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #a8d8c8 0%, #f0b8a8 50%, #b8d8f8 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(168, 216, 200, 0.4)',
          marginBottom: 24,
          animation: 'glow 3s ease-in-out infinite',
          position: 'relative'
        }}>
          {/* 衣服图标 */}
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
            <path 
              d="M20 15 L25 10 L35 10 L40 15 L45 15 L45 50 L15 50 L15 15 Z" 
              fill="white"
              fillOpacity="0.9"
            />
            <path 
              d="M25 10 L30 20 L35 10" 
              stroke="white"
              strokeWidth="2"
              fill="none"
            />
            <circle cx="30" cy="35" r="8" fill="#a8d8c8" fillOpacity="0.6" />
          </svg>
          
          {/* 装饰星星 */}
          <div style={{
            position: 'absolute',
            top: -5,
            right: -5,
            fontSize: '1.5rem',
            animation: 'sparkle 2s ease-in-out infinite'
          }}>✨</div>
          <div style={{
            position: 'absolute',
            bottom: 5,
            left: -10,
            fontSize: '1rem',
            animation: 'sparkle 2s ease-in-out infinite 0.5s'
          }}>✨</div>
        </div>

        {/* 标题 */}
        <h1 style={{ 
          textAlign: "center", 
          fontSize: "2rem", 
          fontWeight: 700,
          background: 'linear-gradient(135deg, #5a8a7a 0%, #c98a7a 50%, #7a9aba 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: 8,
          letterSpacing: 4
        }}>
          今天穿什么
        </h1>
        <p style={{ 
          textAlign: "center", 
          color: '#7a8a8a',
          fontSize: '0.95rem',
          letterSpacing: 2
        }}>
          记录衣橱 · 温柔搭配每一天
        </p>
      </div>

      {/* 登录表单 */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px 24px 0 0',
        padding: '32px 24px',
        marginTop: 'auto',
        boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.05)'
      }}>
        <form onSubmit={onSubmit}>
          <div className="field" style={{ marginBottom: 20 }}>
            <label htmlFor="phone" style={{ 
              color: '#5a6a6a', 
              fontSize: '0.9rem',
              marginBottom: 8,
              display: 'block'
            }}>手机号</label>
            <input
              id="phone"
              className="input"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={11}
              placeholder="请输入手机号"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid rgba(168, 216, 200, 0.3)',
                borderRadius: 16,
                padding: '16px 20px',
                fontSize: '1rem'
              }}
            />
          </div>
          <div className="field" style={{ marginBottom: 24 }}>
            <label htmlFor="otp" style={{ 
              color: '#5a6a6a', 
              fontSize: '0.9rem',
              marginBottom: 8,
              display: 'block'
            }}>验证码</label>
            <div style={{ position: 'relative' }}>
              <input
                id="otp"
                className="input"
                inputMode="numeric"
                maxLength={6}
                placeholder="请输入验证码"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(168, 216, 200, 0.3)',
                  borderRadius: 16,
                  padding: '16px 20px',
                  fontSize: '1rem'
                }}
              />
              <div style={{
                position: 'absolute',
                right: 16,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'linear-gradient(135deg, #a8d8c8, #f0b8a8)',
                padding: '6px 14px',
                borderRadius: 20,
                fontSize: '0.75rem',
                color: '#fff',
                fontWeight: '600',
                boxShadow: '0 2px 8px rgba(168, 216, 200, 0.4)'
              }}>
                测试码：123456
              </div>
            </div>
          </div>
          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              marginBottom: 24,
              cursor: "pointer",
              fontSize: "0.8rem",
              color: "#7a8a8a",
            }}
          >
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            <span>我已阅读并同意《用户协议》与《隐私政策》</span>
          </label>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ 
              width: "100%",
              padding: '18px',
              borderRadius: 16,
              fontSize: '1.05rem',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)',
              boxShadow: '0 4px 16px rgba(168, 216, 200, 0.4)'
            }}
          >
            登录
          </button>
        </form>
      </div>
    </div>
  );
}
