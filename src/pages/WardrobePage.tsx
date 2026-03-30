import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { GARMENT_SLOTS } from "../lib/constants";
import type { GarmentRecord } from "../lib/db";
import { listGarments } from "../lib/db";
import { displaySlot, normalizeSlot } from "../lib/slotUtils";

const slotIcons: Record<string, string> = {
  "全部": "📦",
  "连衣裙": "👗",
  "上衣": "👕",
  "下装": "👖",
  "外套": "🧥",
  "鞋": "👟",
  "包袋": "👜",
  "帽子": "🧢",
  "围巾": "🧣",
  "首饰": "💍",
  "腰带": "🪢",
  "袜子": "🧦",
  "其他配饰": "🎀"
};

export function WardrobePage() {
  const [items, setItems] = useState<GarmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [slotFilter, setSlotFilter] = useState<string | "all">("all");

  useEffect(() => {
    listGarments()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const customCategories = useMemo(() => {
    const categories = new Set<string>();
    items.forEach(item => {
      if (item.customCategory) {
        categories.add(item.customCategory);
      }
    });
    return Array.from(categories);
  }, [items]);

  const filtered = useMemo(() => {
    if (slotFilter === "all") return items;
    return items.filter((g) => {
      const normalizedSlot = normalizeSlot(g.slot);
      return normalizedSlot === slotFilter || g.customCategory === slotFilter;
    });
  }, [items, slotFilter]);

  if (loading) {
    return (
      <div className="app-shell page-pad" style={{ paddingTop: 48 }}>
        <p className="muted">加载中…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="app-shell page-pad">
        <div className="topbar">
          <span style={{ width: 40 }} />
          <h1>我的衣橱</h1>
          <span style={{ width: 40 }} />
        </div>
        <div className="empty-state">
          <div className="icon">🧥</div>
          <p style={{ fontWeight: 600 }}>衣橱里还没有衣物</p>
          <p className="muted" style={{ marginTop: 8 }}>
            拍一张照片或从相册选一张，建立你的第一件单品吧
          </p>
          <Link
            to="/wardrobe/add"
            className="btn btn-primary"
            style={{ marginTop: 24, display: "inline-flex" }}
          >
            添加衣物
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell page-pad" style={{ padding: 0 }}>
      <div className="topbar" style={{ padding: "16px" }}>
        <span style={{ width: 40 }} />
        <h1>我的衣橱</h1>
        <span style={{ width: 40 }} />
      </div>

      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        height: 'calc(100vh - 64px - 80px)'
      }}>
        {/* 顶部分类导航 */}
        <div className="wardrobe-nav" style={{ 
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
          padding: '12px 16px',
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          overflowY: 'hidden',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
          cursor: 'pointer',
          userSelect: 'none'
        }}>
          <style>{`
            .wardrobe-nav {
              scrollbar-width: none;
              -ms-overflow-style: none;
            }
            .wardrobe-nav::-webkit-scrollbar {
              display: none;
            }
            .wardrobe-nav button {
              scroll-snap-align: start;
              min-width: max-content;
            }
          `}</style>
          <button
            type="button"
            className={`btn ${slotFilter === "all" ? "btn-primary" : "btn-ghost"}`}
            style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              borderRadius: 20,
              transition: 'all 0.3s ease',
              background: slotFilter === "all" ? 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)' : 'rgba(255, 255, 255, 0.8)',
              border: slotFilter === "all" ? 'none' : '1px solid rgba(168, 216, 200, 0.3)',
              whiteSpace: 'nowrap',
              fontSize: '0.85rem',
              fontWeight: 500
            }}
            onClick={() => setSlotFilter("all")}
          >
            <span style={{ fontSize: '1.1rem' }}>{slotIcons["全部"]}</span>
            <span>全部</span>
          </button>
          {customCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={`btn ${slotFilter === category ? "btn-primary" : "btn-ghost"}`}
              style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 20,
                transition: 'all 0.3s ease',
                background: slotFilter === category ? 'linear-gradient(135deg, #d4a8f0 0%, #c898e8 100%)' : 'rgba(255, 255, 255, 0.8)',
                border: slotFilter === category ? 'none' : '1px solid rgba(212, 168, 240, 0.3)',
                whiteSpace: 'nowrap',
                fontSize: '0.85rem',
                fontWeight: 500
              }}
              onClick={() => setSlotFilter(category)}
            >
              <span style={{ fontSize: '1.1rem' }}>🏷️</span>
              <span>{category}</span>
            </button>
          ))}
          {GARMENT_SLOTS.map((s) => (
            <button
              key={s}
              type="button"
              className={`btn ${slotFilter === s ? "btn-primary" : "btn-ghost"}`}
              style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 20,
                transition: 'all 0.3s ease',
                background: slotFilter === s ? 'linear-gradient(135deg, #f0b8a8 0%, #e8a898 100%)' : 'rgba(255, 255, 255, 0.8)',
                border: slotFilter === s ? 'none' : '1px solid rgba(240, 184, 168, 0.3)',
                whiteSpace: 'nowrap',
                fontSize: '0.85rem',
                fontWeight: 500
              }}
              onClick={() => setSlotFilter(s)}
            >
              <span style={{ fontSize: '1.1rem' }}>{slotIcons[s] || "📦"}</span>
              <span>{s}</span>
            </button>
          ))}
        </div>

        {/* 主内容区 */}
        <div style={{ 
          flex: 1, 
          padding: '16px',
          overflowY: 'auto',
          background: 'linear-gradient(135deg, #f8f0f4 0%, #e8f4f8 50%, #f0f8f4 100%)',
          backgroundSize: '400% 400%',
          animation: 'gradientShift 15s ease infinite'
        }}>
          {filtered.length === 0 ? (
            <div className="empty-state" style={{ 
              background: 'rgba(255, 255, 255, 0.7)',
              padding: '40px 20px',
              borderRadius: 24,
              backdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
            }}>
              <div className="icon" style={{ fontSize: '3rem', marginBottom: 16 }}>{slotIcons[slotFilter as string] || "📦"}</div>
              <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: 8 }}>该分类下暂无衣物</p>
              <p className="muted" style={{ marginTop: 8, fontSize: '0.9rem' }}>
                拍一张照片或从相册选一张，建立你的第一件单品吧
              </p>
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: 16
            }}>
              {filtered.map((g) => (
                <GarmentCard key={g.id} g={g} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fab-row">
        <Link
          to="/wardrobe/add"
          className="btn btn-primary"
          style={{ width: "100%", display: "flex" }}
        >
          + 添加衣物
        </Link>
      </div>
    </div>
  );
}

function GarmentCard({ g }: { g: GarmentRecord }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(g.imageBlob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [g.imageBlob]);

  const tagPreview = g.extraTags.slice(0, 3).join(" · ");
  const slotLabel = g.customCategory || displaySlot(g.slot);

  return (
    <Link
      to={`/wardrobe/${g.id}`}
      style={{
        textDecoration: "none",
        background: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
        transition: 'all 0.3s ease',
        backdropFilter: 'blur(10px)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(168, 216, 200, 0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.05)';
      }}
    >
      <div style={{ height: 120, overflow: 'hidden' }}>
        {url ? (
          <img 
            src={url} 
            alt="" 
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          />
        ) : null}
      </div>
      <div style={{
        padding: 12,
        background: 'rgba(255, 255, 255, 0.9)'
      }}>
        <div style={{
          fontSize: '0.8rem',
          fontWeight: 600,
          color: g.customCategory ? '#9b6b9b' : '#5a7a7a',
          marginBottom: 4
        }}>{slotLabel}</div>
        {tagPreview ? (
          <div style={{
            fontSize: '0.7rem',
            color: '#7a9a9a',
            lineHeight: 1.4
          }}>{tagPreview}</div>
        ) : null}
        {g.note ? (
          <div style={{
            fontSize: '0.7rem',
            color: '#9a9a9a',
            lineHeight: 1.4,
            marginTop: 4,
            fontStyle: 'italic'
          }}>{g.note}</div>
        ) : null}
      </div>
    </Link>
  );
}
