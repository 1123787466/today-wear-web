import { FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { NICKNAME_KEY, AVATAR_KEY, FOLLOWING_KEY } from "../lib/constants";
import { getStoredPhone } from "../lib/auth";
import {
  addCommunityPost,
  getGarment,
  listCommunityPosts,
  updateCommunityPost,
  type CommunityPostRecord,
  type GarmentRecord,
} from "../lib/db";
import { Modal } from "../components/Modal";


const BACKGROUND_KEY = "today_wear_community_background";

function defaultNickname(): string {
  try {
    const n = localStorage.getItem(NICKNAME_KEY)?.trim();
    if (n) return n;
    const p = getStoredPhone();
    if (p && p.length >= 4) return `用户${p.slice(-4)}`;
  } catch {
    /* ignore */
  }
  return "衣橱旅人";
}

function getUserAvatar(): string | null {
  try {
    return localStorage.getItem(AVATAR_KEY) ?? null;
  } catch {
    return null;
  }
}

export function CommunityPage() {
  const loc = useLocation() as {
    state?: { outfitIds?: string[]; userId?: string };
  };
  const nav = useNavigate();
  const [posts, setPosts] = useState<CommunityPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [draftOutfitIds, setDraftOutfitIds] = useState<string[]>(
    () => loc.state?.outfitIds ?? [],
  );
  const [showPublish, setShowPublish] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [showBackgroundPicker, setShowBackgroundPicker] = useState(false);
  const [currentUserId, _setCurrentUserId] = useState<string | null>((loc.state as any)?.userId || null);
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
  const [cropSize, setCropSize] = useState({ width: 800, height: 400 });
  const [isDragging, setIsDragging] = useState(false);
  const [startDrag, setStartDrag] = useState({ x: 0, y: 0 });
  const [dragType, setDragType] = useState<'move' | 'resize' | null>(null);
  const [resizeHandle, setResizeHandle] = useState<'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  async function refresh() {
    const rows = await listCommunityPosts();
    
    // 如果有指定用户ID，只显示该用户的帖子
    if (currentUserId) {
      // 从虚拟帖子中过滤出指定用户的帖子
      const userVirtualPosts = virtualPosts.filter(post => post.authorId === currentUserId);
      // 从真实帖子中过滤出指定用户的帖子（如果有的话）
      const userRealPosts = rows.filter(post => post.authorId === currentUserId);
      // 合并并排序
      const allUserPosts = [...userRealPosts, ...userVirtualPosts].sort((a, b) => b.createdAt - a.createdAt);
      setPosts(allUserPosts);
    } else {
      // 显示所有帖子（真实帖子 + 虚拟帖子）
      setPosts([...rows, ...virtualPosts].sort((a, b) => b.createdAt - a.createdAt));
    }
  }

  // 虚拟用户数据
  const virtualUsers = [
    {
      id: 'user1',
      name: '时尚达人',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute cartoon avatar of a fashion expert, soft pastel colors, minimalist style&image_size=square',
      isFollowing: false,
      background: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=soft pastel fashion background with flowers, minimalist style&image_size=landscape_16_9'
    },
    {
      id: 'user2',
      name: '穿搭博主',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute cartoon avatar of a style blogger, soft pastel colors, minimalist style&image_size=square',
      isFollowing: false,
      background: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=black and white minimalist fashion background&image_size=landscape_16_9'
    },
    {
      id: 'user3',
      name: '潮流先锋',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute cartoon avatar of a trendsetter, soft pastel colors, minimalist style&image_size=square',
      isFollowing: false,
      background: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern urban fashion background, vibrant colors&image_size=landscape_16_9'
    }
  ];

  // 虚拟动态数据
  const virtualPosts = [
    {
      id: 'post1',
      authorId: 'user1',
      authorNickname: '时尚达人',
      content: '今天的穿搭灵感来自春天的花朵，粉粉嫩嫩的感觉～',
      outfitGarmentIds: [],
      likeCount: 42,
      comments: [
        {
          id: 'comment1',
          text: '好漂亮！',
          createdAt: Date.now() - 3600000
        }
      ],
      createdAt: Date.now() - 7200000
    },
    {
      id: 'post2',
      authorId: 'user2',
      authorNickname: '穿搭博主',
      content: '简约黑白配，永远不会出错的经典搭配',
      outfitGarmentIds: [],
      likeCount: 28,
      comments: [],
      createdAt: Date.now() - 14400000
    },
    {
      id: 'post3',
      authorId: 'user3',
      authorNickname: '潮流先锋',
      content: '尝试了新的混搭风格，感觉还不错～',
      outfitGarmentIds: [],
      likeCount: 56,
      comments: [
        {
          id: 'comment2',
          text: '太酷了！',
          createdAt: Date.now() - 21600000
        },
        {
          id: 'comment3',
          text: '求链接！',
          createdAt: Date.now() - 18000000
        }
      ],
      createdAt: Date.now() - 28800000
    }
  ];

  useEffect(() => {
    listCommunityPosts()
      .then((userPosts) => {
        if (currentUserId) {
          // 只显示指定用户的帖子
          const userVirtualPosts = virtualPosts.filter(post => post.authorId === currentUserId);
          const userRealPosts = userPosts.filter(post => post.authorId === currentUserId);
          const allUserPosts = [...userRealPosts, ...userVirtualPosts].sort((a, b) => b.createdAt - a.createdAt);
          setPosts(allUserPosts);
        } else {
          // 显示所有帖子
          const allPosts = [...userPosts, ...virtualPosts].sort((a, b) => b.createdAt - a.createdAt);
          setPosts(allPosts);
        }
      })
      .finally(() => setLoading(false));
  }, [currentUserId]);

  useEffect(() => {
    const savedBackground = localStorage.getItem(BACKGROUND_KEY);
    if (savedBackground) {
      setBackgroundImage(savedBackground);
    }
  }, []);

  useEffect(() => {
    if ((loc.state as any)?.outfitIds?.length) {
      setDraftOutfitIds((loc.state as any).outfitIds);
      setShowPublish(true);
      nav(window.location.pathname, { replace: true, state: {} });
    }
  }, [loc.state, nav]);

  useEffect(() => {
    // 根据currentUserId加载对应的背景图片
    if (currentUserId) {
      // 查找对应的虚拟用户
      const user = virtualUsers.find(u => u.id === currentUserId);
      if (user && user.background) {
        setBackgroundImage(user.background);
      } else {
        setBackgroundImage(null);
      }
    } else {
      // 加载登录用户的背景图片
      setBackgroundImage(localStorage.getItem(BACKGROUND_KEY) || null);
    }
  }, [currentUserId]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = content.trim();
    if (!text && draftOutfitIds.length === 0) {
      setModalMessage("写点什么，或关联一套搭配再发布吧～");
      setShowModal(true);
      return;
    }
    const post: CommunityPostRecord = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      authorNickname: defaultNickname(),
      content: text,
      outfitGarmentIds: [...draftOutfitIds],
      likeCount: 0,
      comments: [],
      authorId: 'currentUser', // 使用固定ID标识当前用户
    };
    await addCommunityPost(post);
    setContent("");
    setDraftOutfitIds([]);
    setShowPublish(false);
    await refresh();
  }

  async function toggleLike(post: CommunityPostRecord, isLiked: boolean) {
    // 确保 post 对象有 authorId 属性
    const postWithAuthorId = { ...post, authorId: post.authorId || 'currentUser' };
    const next = { ...postWithAuthorId, likeCount: isLiked ? post.likeCount + 1 : post.likeCount - 1 };
    await updateCommunityPost(next);
    await refresh();
  }

  async function addComment(post: CommunityPostRecord, text: string) {
    const t = text.trim();
    if (!t) return;
    const c = {
      id: crypto.randomUUID(),
      text: t,
      createdAt: Date.now(),
    };
    const next = { ...post, comments: [...post.comments, c] };
    await updateCommunityPost(next);
    await refresh();
  }

  function handleBackgroundUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setCropImage(base64);
        setCropPosition({ x: 0, y: 0 });
        // 获取社区背景显示区域的实际尺寸
        const backgroundElement = document.querySelector('.community-background');
        if (backgroundElement) {
          const rect = backgroundElement.getBoundingClientRect();
          // 设置裁剪区域尺寸与显示区域一致
          setCropSize({ width: rect.width, height: rect.height });
        } else {
          //  fallback to 800x400 if element not found
          setCropSize({ width: 800, height: 400 });
        }
      };
      reader.readAsDataURL(file);
    }
  }

  const handleCropStart = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // 检查是否点击了调整手柄
    const handleSize = 10;
    const isResize = (
      (x < handleSize && y < handleSize) || // top-left
      (x > rect.width - handleSize && y < handleSize) || // top-right
      (x < handleSize && y > rect.height - handleSize) || // bottom-left
      (x > rect.width - handleSize && y > rect.height - handleSize) || // bottom-right
      (x < handleSize) || // left
      (x > rect.width - handleSize) || // right
      (y < handleSize) || // top
      (y > rect.height - handleSize) // bottom
    );
    
    if (isResize) {
      setDragType('resize');
      setIsDragging(true);
      setStartDrag({ x: e.clientX, y: e.clientY });
      
      // 确定调整手柄类型
      if (x < handleSize && y < handleSize) setResizeHandle('top-left');
      else if (x > rect.width - handleSize && y < handleSize) setResizeHandle('top-right');
      else if (x < handleSize && y > rect.height - handleSize) setResizeHandle('bottom-left');
      else if (x > rect.width - handleSize && y > rect.height - handleSize) setResizeHandle('bottom-right');
      else if (x < handleSize) setResizeHandle('left');
      else if (x > rect.width - handleSize) setResizeHandle('right');
      else if (y < handleSize) setResizeHandle('top');
      else if (y > rect.height - handleSize) setResizeHandle('bottom');
    } else {
      // 否则是移动整个裁剪框
      setDragType('move');
      setIsDragging(true);
      setStartDrag({ x: e.clientX - cropPosition.x, y: e.clientY - cropPosition.y });
    }
  };

  const handleCropMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      if (dragType === 'move') {
        setCropPosition({ 
          x: e.clientX - startDrag.x, 
          y: e.clientY - startDrag.y 
        });
      } else if (dragType === 'resize' && resizeHandle) {
        const deltaX = e.clientX - startDrag.x;
        const deltaY = e.clientY - startDrag.y;
        
        switch (resizeHandle) {
          case 'top-left':
            setCropPosition({ x: cropPosition.x + deltaX, y: cropPosition.y + deltaY });
            setCropSize({ width: Math.max(100, cropSize.width - deltaX), height: Math.max(100, cropSize.height - deltaY) });
            break;
          case 'top-right':
            setCropPosition({ x: cropPosition.x, y: cropPosition.y + deltaY });
            setCropSize({ width: Math.max(100, cropSize.width + deltaX), height: Math.max(100, cropSize.height - deltaY) });
            break;
          case 'bottom-left':
            setCropPosition({ x: cropPosition.x + deltaX, y: cropPosition.y });
            setCropSize({ width: Math.max(100, cropSize.width - deltaX), height: Math.max(100, cropSize.height + deltaY) });
            break;
          case 'bottom-right':
            setCropSize({ width: Math.max(100, cropSize.width + deltaX), height: Math.max(100, cropSize.height + deltaY) });
            break;
          case 'left':
            setCropPosition({ x: cropPosition.x + deltaX, y: cropPosition.y });
            setCropSize({ width: Math.max(100, cropSize.width - deltaX), height: cropSize.height });
            break;
          case 'right':
            setCropSize({ width: Math.max(100, cropSize.width + deltaX), height: cropSize.height });
            break;
          case 'top':
            setCropPosition({ x: cropPosition.x, y: cropPosition.y + deltaY });
            setCropSize({ width: cropSize.width, height: Math.max(100, cropSize.height - deltaY) });
            break;
          case 'bottom':
            setCropSize({ width: cropSize.width, height: Math.max(100, cropSize.height + deltaY) });
            break;
        }
        
        setStartDrag({ x: e.clientX, y: e.clientY });
      }
    }
  };

  const handleCropEnd = () => {
    setIsDragging(false);
    setDragType(null);
    setResizeHandle(null);
  };

  const handleCropConfirm = () => {
    if (cropImage) {
      // 使用Canvas进行裁剪
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // 获取社区背景显示区域的实际尺寸
        const backgroundElement = document.querySelector('.community-background');
        let canvasWidth = 800;
        let canvasHeight = 400;
        
        if (backgroundElement) {
          const rect = backgroundElement.getBoundingClientRect();
          canvasWidth = rect.width;
          canvasHeight = rect.height;
        }
        
        // 设置Canvas尺寸与社区背景显示区域一致
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        
        const img = new Image();
        img.onload = () => {
          // 计算图片在裁剪预览中的实际尺寸和位置
          const previewContainer = document.querySelector('.crop-preview-container');
          const previewWidth = previewContainer?.clientWidth || img.width;
          const previewHeight = previewContainer?.clientHeight || img.height;
          
          // 计算图片的实际显示尺寸（考虑object-fit: contain）
          const imgRatio = img.width / img.height;
          const containerRatio = previewWidth / previewHeight;
          
          let displayWidth, displayHeight, displayX, displayY;
          if (imgRatio > containerRatio) {
            displayWidth = previewWidth;
            displayHeight = previewWidth / imgRatio;
            displayX = 0;
            displayY = (previewHeight - displayHeight) / 2;
          } else {
            displayHeight = previewHeight;
            displayWidth = previewHeight * imgRatio;
            displayX = (previewWidth - displayWidth) / 2;
            displayY = 0;
          }
          
          // 计算实际裁剪区域的坐标和尺寸（相对于原始图片）
          const scaleX = img.width / displayWidth;
          const scaleY = img.height / displayHeight;
          
          const actualCropX = (cropPosition.x - displayX) * scaleX;
          const actualCropY = (cropPosition.y - displayY) * scaleY;
          const actualCropWidth = cropSize.width * scaleX;
          const actualCropHeight = cropSize.height * scaleY;
          
          // 确保裁剪区域在图片范围内
          const safeCropX = Math.max(0, actualCropX);
          const safeCropY = Math.max(0, actualCropY);
          const safeCropWidth = Math.min(actualCropWidth, img.width - safeCropX);
          const safeCropHeight = Math.min(actualCropHeight, img.height - safeCropY);
          
          // 绘制裁剪后的图片
          ctx.drawImage(
            img, 
            safeCropX, 
            safeCropY, 
            safeCropWidth, 
            safeCropHeight, 
            0, 
            0, 
            canvasWidth, 
            canvasHeight
          );
          
          // 将Canvas转换为Base64图片
          const croppedImage = canvas.toDataURL('image/jpeg', 0.8);
          setBackgroundImage(croppedImage);
          localStorage.setItem(BACKGROUND_KEY, croppedImage);
          setCropImage(null);
          setShowBackgroundPicker(false);
        };
        img.src = cropImage;
      } else {
        // 如果Canvas不可用，使用原图
        setBackgroundImage(cropImage);
        localStorage.setItem(BACKGROUND_KEY, cropImage);
        setCropImage(null);
        setShowBackgroundPicker(false);
      }
    }
  };

  const handleCropCancel = () => {
    setCropImage(null);
  };

  function resetBackground() {
    setBackgroundImage(null);
    localStorage.removeItem(BACKGROUND_KEY);
    setShowBackgroundPicker(false);
  }

  // 获取当前查看用户的信息
  const currentUser = currentUserId ? virtualUsers.find(user => user.id === currentUserId) : null;

  return (
    <div className="app-shell page-pad" style={{ padding: 0 }}>
      {/* 朋友圈风格的头部 */}
      <div className="community-background" style={{
        position: 'relative',
        height: 200,
        background: backgroundImage ? `url(${backgroundImage})` : 'linear-gradient(135deg, #a8d8c8 0%, #f0b8a8 50%, #b8d8f8 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        marginBottom: 60
      }}>
        <div style={{
          position: 'absolute',
          top: 16,
          left: 16,
          right: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 10
        }}>
          {currentUserId ? (
            <button 
              className="btn btn-ghost" 
              style={{ 
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(10px)',
                padding: '6px 12px',
                borderRadius: 16,
                fontSize: '0.8rem'
              }}
              onClick={() => nav(-1)}
            >
              ← 返回
            </button>
          ) : (
            <button 
              className="btn btn-ghost" 
              style={{ 
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(10px)',
                padding: '6px 12px',
                borderRadius: 16,
                fontSize: '0.8rem'
              }}
              onClick={() => setShowBackgroundPicker(true)}
            >
              🖼️ 更换背景
            </button>
          )}
        </div>
        <div style={{
          position: 'absolute',
          bottom: -40,
          right: 20,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 16
        }}>
          <div style={{
            fontSize: '1.1rem',
            fontWeight: 600,
            color: '#fff',
            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
            marginBottom: 8
          }}>
            {currentUser ? currentUser.name : defaultNickname()}
          </div>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: 12,
            border: '3px solid #fff',
            background: 'linear-gradient(145deg, var(--blush), var(--sage))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            {currentUser ? (
              <img 
                src={currentUser.avatar || ''} 
                alt={currentUser.name} 
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  borderRadius: 10,
                  objectFit: "cover"
                }} 
              />
            ) : getUserAvatar() ? (
              <img 
                src={getUserAvatar()!} 
                alt="头像" 
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  borderRadius: 10,
                  objectFit: "cover"
                }} 
              />
            ) : (
              defaultNickname().charAt(0)
            )}
          </div>
        </div>
      </div>

      {/* 背景图选择器 */}
      {showBackgroundPicker && !cropImage && (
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
            }}>更换背景图</h2>
            <div style={{ 
              marginBottom: 24,
              textAlign: 'center'
            }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleBackgroundUpload}
                style={{ 
                  display: 'block',
                  margin: '0 auto 16px',
                  padding: 8
                }}
              />
              <p className="muted" style={{ fontSize: '0.8rem' }}>
                选择一张图片作为社区背景
              </p>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button 
                type="button" 
                className="btn btn-ghost" 
                style={{ flex: 1 }}
                onClick={() => setShowBackgroundPicker(false)}
              >
                取消
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                onClick={resetBackground}
              >
                恢复默认
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 图片裁剪界面 */}
      {cropImage && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.95)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(10px)'
        }}>
          <h3 style={{ 
            color: 'white', 
            fontSize: '1.2rem', 
            marginBottom: 16,
            textAlign: 'center'
          }}>拖动调整图片位置</h3>
          
          {/* 裁剪框区域 */}
          <div style={{
            width: '90%',
            maxWidth: 600,
            position: 'relative',
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.8)'
          }}>
            {/* 图片背景 */}
            <div className="crop-preview-container" style={{
              position: 'relative',
              width: '100%',
              height: 300,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <img 
                src={cropImage} 
                alt="裁剪预览" 
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain'
                }}
              />
              
              {/* 裁剪框 */}
              <div 
                style={{
                  position: 'absolute',
                  top: cropPosition.y,
                  left: cropPosition.x,
                  width: cropSize.width,
                  height: cropSize.height,
                  border: '2px solid rgba(255, 255, 255, 0.9)',
                  borderRadius: 8,
                  cursor: dragType === 'move' ? 'grabbing' : 'grab',
                  userSelect: 'none',
                  background: 'rgba(0, 0, 0, 0.2)'
                }}
                onMouseDown={handleCropStart}
                onMouseMove={handleCropMove}
                onMouseUp={handleCropEnd}
                onMouseLeave={handleCropEnd}
              >
                {/* 调整手柄 */}
                <div style={{
                  position: 'absolute',
                  top: -5,
                  left: -5,
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'nwse-resize'
                }} />
                <div style={{
                  position: 'absolute',
                  top: -5,
                  right: -5,
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'nesw-resize'
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: -5,
                  left: -5,
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'nesw-resize'
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: -5,
                  right: -5,
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'nwse-resize'
                }} />
                <div style={{
                  position: 'absolute',
                  top: -5,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'ns-resize'
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: -5,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'ns-resize'
                }} />
                <div style={{
                  position: 'absolute',
                  left: -5,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'ew-resize'
                }} />
                <div style={{
                  position: 'absolute',
                  right: -5,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 10,
                  height: 10,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '50%',
                  cursor: 'ew-resize'
                }} />
              </div>
            </div>
          </div>
          
          <div style={{
            marginTop: 24,
            display: 'flex',
            gap: 12,
            alignItems: 'center'
          }}>
            <div style={{
              flex: 1,
              height: 4,
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: 2,
              overflow: 'hidden',
              maxWidth: 200
            }}>
              <div style={{
                width: '50%',
                height: '100%',
                background: 'linear-gradient(90deg, #a8d8c8, #f0b8a8)'
              }} />
            </div>
            <span style={{
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '0.85rem'
            }}>拖动图片选择最佳区域</span>
          </div>
          
          <div style={{ 
            display: 'flex', 
            gap: 16, 
            marginTop: 30,
            width: '80%',
            maxWidth: 400
          }}>
            <button
              className="btn btn-ghost"
              style={{ 
                flex: 1,
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }}
              onClick={handleCropCancel}
            >
              取消
            </button>
            <button
              className="btn btn-primary"
              style={{ 
                flex: 1,
                background: 'linear-gradient(135deg, #a8d8c8 0%, #f0b8a8 100%)'
              }}
              onClick={handleCropConfirm}
            >
              确认
            </button>
          </div>
        </div>
      )}

      {/* 发布按钮 */}
      <div style={{ padding: '0 16px 16px' }}>
        <button 
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() => setShowPublish(true)}
        >
          📷 分享今日穿搭
        </button>
      </div>

      {/* 发布弹窗 */}
      {showPublish && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            background: 'var(--cream)',
            borderRadius: '20px',
            padding: '24px',
            width: '90%',
            maxWidth: 400,
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16
            }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 8,
                background: 'linear-gradient(145deg, var(--blush), var(--sage))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem'
              }}>
                {getUserAvatar() ? (
                  <img 
                    src={getUserAvatar()!} 
                    alt="头像" 
                    style={{ 
                      width: "100%", 
                      height: "100%", 
                      borderRadius: 6,
                      objectFit: "cover"
                    }} 
                  />
                ) : (
                  defaultNickname().charAt(0)
                )}
              </div>
              <div style={{ fontWeight: 600 }}>{defaultNickname()}</div>
            </div>
            <form onSubmit={onSubmit}>
              <textarea
                className="input"
                style={{ 
                  minHeight: 120, 
                  resize: "vertical",
                  border: 'none',
                  background: 'transparent',
                  fontSize: '1rem'
                }}
                placeholder="分享今日心情或穿搭灵感…"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              {draftOutfitIds.length > 0 && (
                <p className="muted" style={{ fontSize: "0.85rem", marginTop: 8 }}>
                  将附带 {draftOutfitIds.length} 件今日推荐单品
                </p>
              )}
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <button 
                  type="button" 
                  className="btn btn-ghost" 
                  style={{ flex: 1 }}
                  onClick={() => setShowPublish(false)}
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  发布
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 动态列表 */}
      <div style={{ padding: '0 16px' }}>
        {loading ? (
          <p className="muted">加载中…</p>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📷</div>
            <p style={{ fontWeight: 600 }}>还没有动态</p>
            <p className="muted" style={{ marginTop: 8 }}>
              先发一条，记录你的穿搭心情吧
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {posts.map((p) => (
              <PostCard key={p.id} post={p} onLike={toggleLike} onComment={addComment} virtualUsers={virtualUsers} />
            ))}
          </div>
        )}
      </div>

      {/* 统一弹窗 */}
      <Modal
        isOpen={showModal}
        message={modalMessage}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
}

function PostCard({
  post,
  onLike,
  onComment,
  virtualUsers
}: { 
  post: CommunityPostRecord & { authorId?: string };
  onLike: (p: CommunityPostRecord, isLiked: boolean) => void;
  onComment: (p: CommunityPostRecord, text: string) => void;
  virtualUsers: Array<{ id: string; name: string; avatar: string | null; isFollowing: boolean }>;
}) {
  const [commentText, setCommentText] = useState("");
  const [thumbs, setThumbs] = useState<GarmentRecord[]>([]);
  const [isLiking, setIsLiking] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const isVirtualUser = post.authorId && post.authorId.startsWith('user');

  // 加载关注状态
  useEffect(() => {
    try {
      const storedFollowing = localStorage.getItem(FOLLOWING_KEY);
      const followingList = storedFollowing ? JSON.parse(storedFollowing) : [];
      setIsFollowing(followingList.includes(post.authorId));
    } catch {
      setIsFollowing(false);
    }
  }, [post.authorId]);

  // 加载点赞状态
  useEffect(() => {
    try {
      const storedLikes = localStorage.getItem('communityLikes');
      const likedPosts = storedLikes ? JSON.parse(storedLikes) : [];
      setIsLiked(likedPosts.includes(post.id));
    } catch {
      setIsLiked(false);
    }
  }, [post.id]);

  const toggleFollow = () => {
    try {
      const storedFollowing = localStorage.getItem(FOLLOWING_KEY);
      const followingList = storedFollowing ? JSON.parse(storedFollowing) : [];
      let newFollowingList;
      
      if (isFollowing) {
        newFollowingList = followingList.filter((id: string) => id !== post.authorId);
      } else {
        newFollowingList = [...followingList, post.authorId];
      }
      
      localStorage.setItem(FOLLOWING_KEY, JSON.stringify(newFollowingList));
      setIsFollowing(!isFollowing);
    } catch {
      // 忽略存储错误
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list: GarmentRecord[] = [];
      for (const id of post.outfitGarmentIds.slice(0, 6)) {
        const g = await getGarment(id);
        if (g) list.push(g);
      }
      if (!cancelled) setThumbs(list);
    })();
    return () => {
      cancelled = true;
    };
  }, [post.outfitGarmentIds]);

  const time = new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(post.createdAt));

  return (
    <article style={{ 
      padding: "16px 0", 
      borderBottom: "1px solid rgba(0,0,0,0.05)"
    }}>
      {/* 头部：头像和昵称 */}
      <div style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: 'center' }}>
        <div style={{ 
          width: 48, 
          height: 48, 
          borderRadius: 8,
          background: "linear-gradient(145deg, var(--blush), var(--sage))",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.2rem",
          fontWeight: 600,
          flexShrink: 0,
          overflow: 'hidden'
        }}>
          {post.authorId && post.authorId.startsWith('user') ? (
            <img 
              src={virtualUsers.find(user => user.id === post.authorId)?.avatar || ''} 
              alt={post.authorNickname}
              style={{ 
                width: "100%", 
                height: "100%", 
                objectFit: "cover"
              }} 
            />
          ) : (
            getUserAvatar() ? (
              <img 
                src={getUserAvatar()!} 
                alt={post.authorNickname}
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  objectFit: "cover"
                }} 
              />
            ) : (
              post.authorNickname.charAt(0)
            )
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 4 }}>
            {post.authorNickname}
          </div>
          <div className="muted" style={{ fontSize: "0.75rem" }}>
            {time}
          </div>
        </div>
        {isVirtualUser && (
          <button
            className={`btn ${isFollowing ? 'btn-ghost' : 'btn-primary'}`}
            style={{
              padding: '4px 12px',
              fontSize: '0.75rem',
              borderRadius: 16
            }}
            onClick={toggleFollow}
          >
            {isFollowing ? '已关注' : '关注'}
          </button>
        )}
      </div>

      {/* 内容 */}
      {post.content ? (
        <p style={{ 
          margin: "0 0 12px 60px", 
          whiteSpace: "pre-wrap",
          fontSize: '1rem',
          lineHeight: 1.6
        }}>{post.content}</p>
      ) : null}

      {/* 图片 */}
      {thumbs.length > 0 && (
        <div style={{ 
          display: "flex", 
          gap: 8, 
          margin: "0 0 12px 60px",
          flexWrap: "wrap"
        }}>
          {thumbs.map((g) => (
            <Thumb key={g.id} g={g} />
          ))}
        </div>
      )}

      {/* 操作栏 */}
      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between",
        marginLeft: 60,
        paddingTop: 8
      }}>
        <div style={{ display: 'flex', gap: 24 }}>
          <button 
            type="button" 
            className="btn btn-ghost" 
            style={{ 
              padding: 0, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 6,
              transform: isLiking ? 'scale(1.1)' : 'scale(1)',
              transition: 'transform 0.2s ease',
              background: 'transparent',
              border: 'none'
            }}
            onClick={async () => {
              setIsLiking(true);
              await onLike(post, !isLiked);
              // 更新本地点赞状态
              try {
                const storedLikes = localStorage.getItem('communityLikes');
                const likedPosts = storedLikes ? JSON.parse(storedLikes) : [];
                let newLikedPosts;
                if (!isLiked) {
                  newLikedPosts = [...likedPosts, post.id];
                } else {
                  newLikedPosts = likedPosts.filter((id: string) => id !== post.id);
                }
                localStorage.setItem('communityLikes', JSON.stringify(newLikedPosts));
                setIsLiked(!isLiked);
              } catch {
                // 忽略存储错误
              }
              setTimeout(() => setIsLiking(false), 300);
            }}
          >
            <span style={{ 
              fontSize: '1.1rem',
              transform: isLiking ? 'scale(1.2)' : 'scale(1)',
              transition: 'transform 0.3s ease',
              color: isLiked ? '#ff4757' : 'inherit'
            }}>{isLiked ? '❤️' : '🤍'}</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {post.likeCount > 0 ? post.likeCount : (isLiked ? "已赞" : "赞")}
            </span>
          </button>
          <button 
            type="button" 
            className="btn btn-ghost" 
            style={{ 
              padding: 0, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 6,
              background: 'transparent',
              border: 'none'
            }}
            onClick={() => setShowCommentInput(!showCommentInput)}
          >
            <span style={{ fontSize: '1.1rem' }}>💬</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {post.comments.length > 0 ? post.comments.length : "评论"}
            </span>
          </button>
        </div>
      </div>

      {/* 评论区 */}
      {(post.comments.length > 0 || showCommentInput) && (
        <div style={{ 
          margin: "12px 0 0 60px",
          background: 'rgba(0,0,0,0.02)',
          borderRadius: 8,
          padding: '12px'
        }}>
          {post.comments.length > 0 && (
            <div style={{ marginBottom: showCommentInput ? 12 : 0 }}>
              {post.comments.map((c, index) => (
                <div 
                  key={c.id} 
                  style={{ 
                    fontSize: "0.9rem",
                    padding: '4px 0',
                    borderBottom: index < post.comments.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none'
                  }}
                >
                  <span style={{ color: '#576b95', fontWeight: 500 }}>{post.authorNickname}</span>
                  <span style={{ color: 'var(--text-muted)' }}>：{c.text}</span>
                </div>
              ))}
            </div>
          )}
          {showCommentInput && (
            <form
              style={{ display: "flex", gap: 8 }}
              onSubmit={(e) => {
                e.preventDefault();
                onComment(post, commentText);
                setCommentText("");
                setShowCommentInput(false);
              }}
            >
              <input
                className="input"
                placeholder="写一条评论…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                style={{ 
                  flex: 1,
                  padding: '8px 12px',
                  fontSize: '0.9rem'
                }}
                autoFocus
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px' }}>
                发送
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  );
}

function Thumb({ g }: { g: GarmentRecord }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(g.imageBlob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [g.imageBlob]);

  return (
    <div style={{ 
      width: 80, 
      height: 80,
      borderRadius: 8,
      overflow: "hidden",
      background: "var(--sage)",
    }}>
      {url ? (
        <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : null}
    </div>
  );
}
