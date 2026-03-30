import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FOLLOWING_KEY } from "../lib/constants";

interface User {
  id: string;
  name: string;
  avatar: string | null;
  isFollowing: boolean;
}

// 虚拟用户数据
const virtualUsers: User[] = [
  {
    id: 'user1',
    name: '时尚达人',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute cartoon avatar of a fashion expert, soft pastel colors, minimalist style&image_size=square',
    isFollowing: false
  },
  {
    id: 'user2',
    name: '穿搭博主',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute cartoon avatar of a style blogger, soft pastel colors, minimalist style&image_size=square',
    isFollowing: false
  },
  {
    id: 'user3',
    name: '潮流先锋',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute cartoon avatar of a trendsetter, soft pastel colors, minimalist style&image_size=square',
    isFollowing: false
  }
];

export function FollowListPage() {
  const nav = useNavigate();
  const [following, setFollowing] = useState<string[]>([]);
  const [followedUsers, setFollowedUsers] = useState<User[]>([]);

  useEffect(() => {
    // 加载关注列表
    try {
      const storedFollowing = localStorage.getItem(FOLLOWING_KEY);
      const followingList = storedFollowing ? JSON.parse(storedFollowing) : [];
      setFollowing(followingList);

      // 过滤出已关注的用户
      const users = virtualUsers.map(user => ({
        ...user,
        isFollowing: followingList.includes(user.id)
      })).filter(user => user.isFollowing);
      setFollowedUsers(users);
    } catch {
      setFollowing([]);
      setFollowedUsers([]);
    }
  }, []);

  const handleUnfollow = (userId: string) => {
    try {
      const newFollowing = following.filter(id => id !== userId);
      localStorage.setItem(FOLLOWING_KEY, JSON.stringify(newFollowing));
      setFollowing(newFollowing);
      setFollowedUsers(prev => prev.filter(user => user.id !== userId));
    } catch {
      // 忽略存储错误
    }
  };

  const handleViewProfile = (userId: string) => {
    // 导航到用户社区页面
    nav(`/community`, { state: { userId } });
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
        <h1>我的关注</h1>
        <span style={{ width: 40 }} />
      </div>

      {followedUsers.length === 0 ? (
        <div className="empty-state" style={{ 
          background: 'rgba(255, 255, 255, 0.7)',
          padding: '40px 20px',
          borderRadius: 24,
          backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          marginTop: 24
        }}>
          <div className="icon" style={{ fontSize: '3rem', marginBottom: 16 }}>👥</div>
          <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: 8 }}>还没有关注任何人</p>
          <p className="muted" style={{ marginTop: 8, fontSize: '0.9rem' }}>
            去社区发现有趣的用户并关注他们吧
          </p>
          <button
            className="btn btn-primary"
            style={{ marginTop: 24 }}
            onClick={() => nav('/community')}
          >
            去社区看看
          </button>
        </div>
      ) : (
        <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {followedUsers.map(user => (
            <div key={user.id} style={{
              background: 'rgba(255, 255, 255, 0.8)',
              borderRadius: 20,
              padding: '16px',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'all 0.3s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                <div style={{ 
                  width: 56, 
                  height: 56, 
                  borderRadius: 12,
                  background: "linear-gradient(145deg, #a8d8c8, #f0b8a8)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: '1.5rem',
                  fontWeight: 600,
                  flexShrink: 0
                }}>
                  {user.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.name} 
                      style={{ 
                        width: "100%", 
                        height: "100%", 
                        borderRadius: 10,
                        objectFit: "cover"
                      }} 
                    />
                  ) : (
                    user.name.charAt(0)
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 4 }}>
                    {user.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#7a9a9a' }}>
                    时尚爱好者
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  className="btn btn-ghost"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 16,
                    background: 'rgba(168, 216, 200, 0.1)',
                    color: '#5a7a7a'
                  }}
                  onClick={() => handleViewProfile(user.id)}
                >
                  查看
                </button>
                <button
                  className="btn btn-ghost"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 16,
                    background: 'rgba(240, 184, 168, 0.1)',
                    color: '#c98a7a'
                  }}
                  onClick={() => handleUnfollow(user.id)}
                >
                  取消关注
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
