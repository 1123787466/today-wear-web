import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getBalance, purchaseMembership, claimDailyBonus, getMembership, getNextClaimTime } from "../lib/petService";
import { BALANCE_NAME, MEMBERSHIP_CONFIG } from "../lib/constants";
import { Modal } from "../components/Modal";

export function RechargePage() {
  const nav = useNavigate();
  const [balance, setBalance] = useState(getBalance());
  const [membership, setMembership] = useState(getMembership());
  const [nextClaimTime, setNextClaimTime] = useState<string | null>(getNextClaimTime());
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedMembership, setSelectedMembership] = useState<"week" | "month" | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("wechat");
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    setBalance(getBalance());
    setMembership(getMembership());
    setNextClaimTime(getNextClaimTime());
  }, []);

  const handlePurchase = (type: "week" | "month") => {
    setSelectedMembership(type);
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = () => {
    if (selectedMembership) {
      // 模拟第三方支付软件的测试支付流程
      setShowPaymentModal(false);
      
      // 显示支付请求中提示
      setSuccessMessage('正在跳转到支付页面...');
      setShowSuccess(true);
      
      // 模拟支付处理时间
      setTimeout(() => {
        // 无论输入多少都提示支付成功
        const success = purchaseMembership(selectedMembership);
        if (success) {
          setBalance(getBalance());
          setMembership(getMembership());
          setSuccessMessage(`支付成功！成功购买${selectedMembership === 'week' ? '周卡' : '月卡'}会员！`);
        } else {
          setSuccessMessage('支付失败，请重试');
        }
        
        setTimeout(() => setShowSuccess(false), 2000);
      }, 1500);
    }
  };

  const handleClaimBonus = () => {
    const success = claimDailyBonus();
    if (success) {
      setBalance(getBalance());
      setNextClaimTime(getNextClaimTime());
      setSuccessMessage(`成功领取每日奖励！`);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } else {
      setModalMessage("今天已经领取过奖励了");
      setShowModal(true);
    }
  };

  const membershipText = {
    none: "普通用户",
    week: "周卡会员",
    month: "月卡会员"
  };

  return (
    <div className="app-shell page-pad">
      <div className="topbar">
        <button 
          className="btn btn-ghost" 
          onClick={() => nav(-1)}
          style={{ padding: '4px 8px' }}
        >
          ← 返回
        </button>
        <h1>会员中心</h1>
        <span style={{ width: 40 }} />
      </div>

      {/* 余额显示 */}
      <div style={{
        background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)',
        borderRadius: 24,
        padding: '24px',
        marginBottom: 24,
        boxShadow: '0 8px 32px rgba(168, 216, 200, 0.4)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: '1.1rem', color: 'white', margin: 0 }}>我的余额</h2>
          <div style={{ 
            background: 'rgba(255, 255, 255, 0.2)', 
            padding: '6px 12px', 
            borderRadius: 16,
            fontSize: '0.8rem',
            color: 'white'
          }}>
            {membershipText[membership]}
          </div>
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 700, color: 'white' }}>
          {balance} <span style={{ fontSize: '1rem' }}>{BALANCE_NAME}</span>
        </div>
      </div>

      {/* 每日奖励 */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 20,
        padding: '20px',
        marginBottom: 24,
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)'
      }}>
        <h2 style={{ fontSize: '1rem', marginBottom: 16, color: '#5a7a7a' }}>每日奖励</h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.9rem', marginBottom: 4 }}>
              {membership === 'none' ? '普通用户' : 
               membership === 'week' ? '周卡会员每日奖励' : '月卡会员每日奖励'}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#7a9a9a' }}>
              可领取: {membership === 'none' ? '0' : 
                     membership === 'week' ? '20' : '50'}{BALANCE_NAME}
            </div>
          </div>
          <button
            className="btn btn-primary"
            style={{
              padding: '10px 20px',
              borderRadius: 20,
              background: 'linear-gradient(135deg, #f0b8a8 0%, #e8a898 100%)'
            }}
            onClick={handleClaimBonus}
            disabled={nextClaimTime !== null}
          >
            {nextClaimTime ? '已领取' : '领取'}
          </button>
        </div>
        {nextClaimTime && (
          <div style={{ fontSize: '0.75rem', color: '#9a9a9a', marginTop: 8 }}>
            下次可领取时间: {nextClaimTime}
          </div>
        )}
      </div>

      {/* 会员套餐 */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: '1rem', marginBottom: 16, color: '#5a7a7a' }}>会员套餐</h2>
        
        {/* 周卡 */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          borderRadius: 20,
          padding: '20px',
          marginBottom: 16,
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
          border: membership === 'week' ? '2px solid #a8d8c8' : 'none'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', margin: 0, color: '#5a7a7a' }}>周卡会员</h3>
              <p style={{ fontSize: '0.8rem', color: '#7a9a9a', margin: '4px 0' }}>有效期7天</p>
            </div>
            <div style={{ 
              background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)',
              padding: '8px 16px',
              borderRadius: 16,
              fontSize: '1rem',
              fontWeight: 600,
              color: 'white'
            }}>
              {MEMBERSHIP_CONFIG.week.price}{BALANCE_NAME}
            </div>
          </div>
          <div style={{ 
            background: 'rgba(168, 216, 200, 0.1)',
            borderRadius: 12,
            padding: '12px',
            marginBottom: 16
          }}>
            <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>✨ 每日可领取 20{BALANCE_NAME}</div>
            <div style={{ fontSize: '0.85rem' }}>✨ 解锁更多宠物互动功能</div>
          </div>
          <button
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)'
            }}
            onClick={() => handlePurchase('week')}
          >
            立即购买
          </button>
        </div>

        {/* 月卡 */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          borderRadius: 20,
          padding: '20px',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
          border: membership === 'month' ? '2px solid #f0b8a8' : 'none'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', margin: 0, color: '#5a7a7a' }}>月卡会员</h3>
              <p style={{ fontSize: '0.8rem', color: '#7a9a9a', margin: '4px 0' }}>有效期30天</p>
            </div>
            <div style={{ 
              background: 'linear-gradient(135deg, #f0b8a8 0%, #e8a898 100%)',
              padding: '8px 16px',
              borderRadius: 16,
              fontSize: '1rem',
              fontWeight: 600,
              color: 'white'
            }}>
              {MEMBERSHIP_CONFIG.month.price}{BALANCE_NAME}
            </div>
          </div>
          <div style={{ 
            background: 'rgba(240, 184, 168, 0.1)',
            borderRadius: 12,
            padding: '12px',
            marginBottom: 16
          }}>
            <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>✨ 每日可领取 50{BALANCE_NAME}</div>
            <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>✨ 解锁所有宠物互动功能</div>
            <div style={{ fontSize: '0.85rem' }}>✨ 专属宠物皮肤</div>
          </div>
          <button
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #f0b8a8 0%, #e8a898 100%)'
            }}
            onClick={() => handlePurchase('month')}
          >
            立即购买
          </button>
        </div>
      </div>

      {/* 成功提示 */}
      {showSuccess && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0, 0, 0, 0.8)',
          color: 'white',
          padding: '20px 30px',
          borderRadius: 12,
          zIndex: 1000,
          backdropFilter: 'blur(10px)'
        }}>
          {successMessage}
        </div>
      )}

      {/* 支付模态框 */}
      {showPaymentModal && selectedMembership && (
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
          zIndex: 1000,
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{
            background: 'white',
            borderRadius: 24,
            padding: 24,
            width: '80%',
            maxWidth: 320,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)'
          }}>
            <h3 style={{ 
              fontSize: '1.1rem', 
              marginBottom: 20,
              textAlign: 'center',
              color: '#5a7a7a'
            }}>选择支付方式</h3>
            
            <div style={{ marginBottom: 24 }}>
              <p style={{ 
                fontSize: '0.9rem', 
                marginBottom: 12,
                color: '#7a9a9a'
              }}>购买 {selectedMembership === 'week' ? '周卡' : '月卡'} 会员</p>
              <p style={{ 
                fontSize: '1.2rem', 
                fontWeight: 600,
                color: '#f0b8a8'
              }}>{MEMBERSHIP_CONFIG[selectedMembership].price}{BALANCE_NAME}</p>
            </div>
            
            <div style={{ marginBottom: 24 }}>
              <p style={{ 
                fontSize: '0.85rem', 
                marginBottom: 12,
                color: '#7a9a9a'
              }}>选择支付工具</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 12,
                    borderRadius: 16,
                    border: selectedPaymentMethod === 'wechat' ? '2px solid #a8d8c8' : '1px solid #e8e8e8',
                    background: selectedPaymentMethod === 'wechat' ? 'rgba(168, 216, 200, 0.1)' : 'white',
                    cursor: 'pointer'
                  }}
                  onClick={() => setSelectedPaymentMethod('wechat')}
                >
                  <div style={{ fontSize: '1.5rem' }}>💚</div>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>微信支付</div>
                    <div style={{ fontSize: '0.75rem', color: '#9a9a9a' }}>推荐使用</div>
                  </div>
                </div>
                
                <div 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 12,
                    borderRadius: 16,
                    border: selectedPaymentMethod === 'alipay' ? '2px solid #b8d8f8' : '1px solid #e8e8e8',
                    background: selectedPaymentMethod === 'alipay' ? 'rgba(184, 216, 248, 0.1)' : 'white',
                    cursor: 'pointer'
                  }}
                  onClick={() => setSelectedPaymentMethod('alipay')}
                >
                  <div style={{ fontSize: '1.5rem' }}>💙</div>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>支付宝</div>
                    <div style={{ fontSize: '0.75rem', color: '#9a9a9a' }}>快捷支付</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                className="btn btn-ghost"
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: 16
                }}
                onClick={() => setShowPaymentModal(false)}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)'
                }}
                onClick={handlePaymentConfirm}
              >
                确认支付
              </button>
            </div>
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
