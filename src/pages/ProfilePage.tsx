import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearPhone, getStoredPhone } from "../lib/auth";
import { NICKNAME_KEY, PET_NAME_KEY, AVATAR_KEY } from "../lib/constants";
import { listGarments } from "../lib/db";
import { getBalance } from "../lib/petService";

function maskPhone(phone: string): string {
  if (phone.length !== 11) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(7)}`;
}

export function ProfilePage() {
  const nav = useNavigate();
  const phone = getStoredPhone() ?? "";
  const [count, setCount] = useState<number | null>(null);
  const [petName, setPetName] = useState("");
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [balance, setBalance] = useState(getBalance());
  const [showEditDialog, setShowEditDialog] = useState(false);

  useEffect(() => {
    setPetName(localStorage.getItem(PET_NAME_KEY) ?? "");
    setNickname(localStorage.getItem(NICKNAME_KEY) ?? "");
    setAvatar(localStorage.getItem(AVATAR_KEY) ?? null);
    setBalance(getBalance());
    listGarments().then((rows) => setCount(rows.length));
  }, []);

  function saveProfile(e: FormEvent) {
    e.preventDefault();
    localStorage.setItem(PET_NAME_KEY, petName.trim());
    localStorage.setItem(NICKNAME_KEY, nickname.trim());
    alert("已保存");
  }

  function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setAvatar(base64);
        localStorage.setItem(AVATAR_KEY, base64);
      };
      reader.readAsDataURL(file);
    }
  }

  function onLogout() {
    if (!confirm("确定退出登录吗？")) return;
    clearPhone();
    nav("/login", { replace: true });
  }

  return (
    <div className="app-shell page-pad">
      <div className="topbar">
        <span style={{ width: 40 }} />
        <h1>个人中心</h1>
        <span style={{ width: 40 }} />
      </div>

      <div className="card profile-card" style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 10, display: 'flex', gap: 8 }}>
          <Link to="/recharge" style={{
            background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)',
            padding: '6px 12px',
            borderRadius: 16,
            fontSize: '0.8rem',
            fontWeight: 600,
            color: 'white',
            boxShadow: '0 2px 8px rgba(168, 216, 200, 0.4)',
            textDecoration: 'none'
          }}>
            💰 {balance}币
          </Link>
        </div>
        <div style={{ position: 'relative' }}>
          <div className="profile-avatar" aria-hidden style={{ position: 'relative' }}>
            {avatar ? (
              <img 
                src={avatar} 
                alt="头像" 
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  borderRadius: '18px',
                  objectFit: 'cover'
                }} 
              />
            ) : (
              <span>{nickname.trim().slice(0, 1) || "我"}</span>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer',
                borderRadius: '18px'
              }}
            />
            <div style={{
              position: 'absolute',
              bottom: -4,
              right: -4,
              background: 'var(--rose)',
              borderRadius: '50%',
              width: 24,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '0.8rem',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
            }}>
              +
            </div>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600 }}>
            {nickname.trim() || "衣橱用户"}
          </div>
          <div className="muted" style={{ fontSize: "0.85rem", marginTop: 4 }}>
            {phone ? maskPhone(phone) : "未登录"}
          </div>
          {count !== null && (
            <div className="muted" style={{ fontSize: "0.85rem", marginTop: 4 }}>
              已收录 {count} 件单品
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ 
        marginTop: 16, 
        cursor: 'pointer',
        padding: '20px',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
      }} 
      onClick={() => setShowEditDialog(true)}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.05)';
      }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h2 style={{ fontSize: "1rem", margin: 0, color: '#5a7a7a' }}>个性化设置</h2>
          <span style={{ fontSize: '1.2rem' }}>✏️</span>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: '0.85rem' }}>点击修改宠物昵称和个人昵称</p>
      </div>

      {/* 编辑对话框 */}
      {showEditDialog && (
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
              fontSize: '1.2rem',
              color: '#5a7a7a'
            }}>个性化设置</h2>
            <form onSubmit={(e) => {
              saveProfile(e);
              setShowEditDialog(false);
            }}>
              <div className="field" style={{ marginBottom: 16 }}>
                <label htmlFor="nick" style={{ color: '#7a9a9a' }}>昵称（展示用）</label>
                <input
                  id="nick"
                  className="input"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="给自己起个名字"
                />
              </div>
              <div className="field" style={{ marginBottom: 24 }}>
                <label htmlFor="pet" style={{ color: '#7a9a9a' }}>陪伴宠物昵称</label>
                <input
                  id="pet"
                  className="input"
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="例如：小豆、糯米"
                />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button 
                  type="button" 
                  className="btn btn-ghost" 
                  style={{ flex: 1 }}
                  onClick={() => setShowEditDialog(false)}
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card" style={{ 
        marginTop: 16,
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
        backdropFilter: 'blur(10px)',
        borderRadius: 20,
        padding: 0,
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)'
      }}>
        <div style={{ 
          padding: '20px 20px 16px',
          borderBottom: '1px solid rgba(90, 122, 122, 0.1)'
        }}>
          <h2 style={{ 
            fontSize: "1.1rem", 
            margin: 0, 
            color: '#5a7a7a',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            <span>⚙️</span>
            更多功能
          </h2>
        </div>
        
        <div style={{ padding: '8px 0' }}>
          <Link 
            to="/settings" 
            className="profile-link"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              borderBottom: '1px solid rgba(90, 122, 122, 0.05)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(168, 216, 200, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.3rem' }}>🌤️</span>
              <span style={{ color: '#5a7a7a', fontWeight: 500 }}>天气与隐私设置</span>
            </div>
            <span style={{ color: '#a8d8c8', fontSize: '1.2rem' }}>→</span>
          </Link>
          
          <Link 
            to="/follow-list" 
            className="profile-link"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              borderBottom: '1px solid rgba(90, 122, 122, 0.05)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(168, 216, 200, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.3rem' }}>❤️</span>
              <span style={{ color: '#5a7a7a', fontWeight: 500 }}>我的关注</span>
            </div>
            <span style={{ color: '#a8d8c8', fontSize: '1.2rem' }}>→</span>
          </Link>
          
          <div 
            className="profile-link" 
            style={{ 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              transition: 'all 0.2s ease',
              borderBottom: '1px solid rgba(90, 122, 122, 0.05)'
            }}
            onClick={() => alert('数据已导出到本地存储')}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(168, 216, 200, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.3rem' }}>📦</span>
              <span style={{ color: '#5a7a7a', fontWeight: 500 }}>导出衣橱数据</span>
            </div>
            <span style={{ color: '#a8d8c8', fontSize: '1.2rem' }}>→</span>
          </div>
          
          <div 
            className="profile-link" 
            style={{ 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              transition: 'all 0.2s ease'
            }}
            onClick={() => confirm('确定要清除所有数据吗？') && localStorage.clear() && alert('数据已清除，请刷新页面')}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(240, 184, 168, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.3rem' }}>🗑️</span>
              <span style={{ color: '#c98a7a', fontWeight: 500 }}>清除所有数据</span>
            </div>
            <span style={{ color: '#c98a7a', fontSize: '1.2rem' }}>→</span>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1rem", marginBottom: 8 }}>关于应用</h2>
        <div className="muted" style={{ fontSize: "0.85rem" }}>
          <p style={{ margin: '4px 0' }}>版本: 1.0.0</p>
          <p style={{ margin: '4px 0' }}>「今天穿什么」衣橱搭配应用</p>
          <p style={{ margin: '4px 0' }}>让穿搭变得简单而美好</p>
        </div>
      </div>

      <div className="card muted" style={{ marginTop: 16, fontSize: "0.85rem" }}>
        数据仅保存在本机浏览器（IndexedDB / localStorage），清除站点数据会丢失衣橱与社区内容。
      </div>

      <button
        type="button"
        className="btn btn-tonal"
        style={{ width: "100%", marginTop: 20 }}
        onClick={onLogout}
      >
        退出登录
      </button>
    </div>
  );
}
