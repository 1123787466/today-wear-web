import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CompanionPet } from "../components/CompanionPet";
import { NewUserGuide } from "../components/NewUserGuide";
import { PET_NAME_KEY } from "../lib/constants";
import type { GarmentRecord } from "../lib/db";
import { listGarments } from "../lib/db";
import {
  greetHour,
  seasonName,
  slotLabelForDisplay,
  suggestOutfit,
} from "../lib/outfitEngine";
import type { WeatherSnapshot } from "../lib/weather";
import { loadWeatherForUser } from "../lib/weather";

function weatherIcon(code: number): string {
  if (code === 0 || code === 1) return "☀️";
  if (code >= 51 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 95) return "⛈️";
  return "☁️";
}

function weatherLabel(code: number): string {
  if (code === 0) return "晴朗";
  if (code <= 3) return "多云";
  if (code >= 51 && code <= 57) return "有雨";
  if (code >= 61 && code <= 67) return "降雨";
  if (code >= 71 && code <= 77) return "降雪";
  if (code >= 95) return "雷暴";
  return "阴晴";
}

export function HomePage() {
  const nav = useNavigate();
  const [garments, setGarments] = useState<GarmentRecord[]>([]);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherErr, setWeatherErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [seed, setSeed] = useState(() => Date.now() & 0x7fffffff);
  const [petName, setPetName] = useState("");
  const [showNewUserGuide, setShowNewUserGuide] = useState(false);

  const refreshGarments = useCallback(() => {
    listGarments().then(setGarments);
  }, []);

  useEffect(() => {
    refreshGarments();
  }, [refreshGarments]);

  useEffect(() => {
    try {
      setPetName(localStorage.getItem(PET_NAME_KEY) ?? "");
      // 检查是否是首次登录
      const hasSeenGuide = localStorage.getItem('hasSeenNewUserGuide');
      if (!hasSeenGuide) {
        setShowNewUserGuide(true);
      }
    } catch {
      setPetName("");
    }
  }, []);

  useEffect(() => {
    function onVis() {
      if (document.visibilityState !== "visible") return;
      try {
        setPetName(localStorage.getItem(PET_NAME_KEY) ?? "");
      } catch {
        setPetName("");
      }
    }
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadWeatherForUser()
      .then((w) => {
        if (!cancelled) {
          setWeather(w);
          setWeatherErr(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setWeatherErr(e instanceof Error ? e.message : String(e));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const suggestion = useMemo(() => {
    if (!weather) return null;
    return suggestOutfit(garments, weather, seed);
  }, [garments, weather, seed]);

  const now = new Date();
  const dateStr = new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(now);

  function onRefresh() {
    setLoading(true);
    loadWeatherForUser()
      .then((w) => {
        setWeather(w);
        setWeatherErr(null);
      })
      .catch((e: unknown) =>
        setWeatherErr(e instanceof Error ? e.message : String(e)),
      )
      .finally(() => setLoading(false));
    refreshGarments();
  }

  function handleNewUserGuideComplete() {
    try {
      localStorage.setItem('hasSeenNewUserGuide', 'true');
      setShowNewUserGuide(false);
    } catch {
      // 忽略存储错误
    }
  }

  return (
    <div className="app-shell page-pad" style={{ 
      position: 'relative',
      background: 'linear-gradient(135deg, #e8f4f8 0%, #f8f0f4 50%, #f0f8f4 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite',
      minHeight: '100vh',
      overflow: 'hidden'
    }}>
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        .floating-element {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
      
      {/* 装饰元素 */}
      <div style={{ 
        position: 'absolute', 
        top: '10%', 
        left: '5%', 
        width: 60, 
        height: 60, 
        background: 'rgba(240, 184, 168, 0.2)',
        borderRadius: '50%',
        animation: 'float 4s ease-in-out infinite',
        zIndex: 0
      }} />
      <div style={{ 
        position: 'absolute', 
        bottom: '20%', 
        right: '8%', 
        width: 80, 
        height: 80, 
        background: 'rgba(168, 216, 200, 0.2)',
        borderRadius: '50%',
        animation: 'float 5s ease-in-out infinite 1s',
        zIndex: 0
      }} />
      
      <div style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        right: 0,
        bottom: 0,
        zIndex: 100, 
        pointerEvents: 'none'
      }}>
        <CompanionPet garmentCount={garments.length} weather={weather} petName={petName} />
      </div>

      {/* 天气和时间模块 */}
      <div style={{ 
        padding: '16px',
        margin: '16px',
        transition: 'all 0.3s ease',
        zIndex: 2,
        position: 'relative'
      }}>
        {/* 时间和问候 */}
        <div style={{ marginBottom: 16 }}>
          <h1 style={{ 
            fontSize: "1.2rem",
            background: 'linear-gradient(135deg, #5a8a7a 0%, #c98a7a 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: 4,
            fontWeight: 700
          }}>{greetHour(now.getHours())}</h1>
          <p className="muted" style={{ margin: "0", fontSize: '0.85rem' }}>
            {dateStr} · {seasonName(now)}
          </p>
        </div>

        {weatherErr && (
          <p className="muted" style={{ marginBottom: 12, textAlign: 'center', fontSize: '0.85rem' }}>
            天气暂不可用：{weatherErr}
          </p>
        )}

        {weather && (
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: 12
          }}>
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'float 3s ease-in-out infinite'
            }}>
              <span style={{ fontSize: "2rem" }}>{weatherIcon(weather.weatherCode)}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ 
                fontWeight: 600, 
                fontSize: "1rem",
                color: '#5a7a7a',
                marginBottom: 4
              }}>
                {weather.temperatureC.toFixed(0)}°C · {weatherLabel(weather.weatherCode)}
              </div>
              <div className="muted" style={{ fontSize: "0.75rem" }}>
                风速 {weather.windKmh.toFixed(0)} km/h
                {weather.cityLabel ? ` · ${weather.cityLabel}` : ""}
              </div>
            </div>
          </div>
        )}
      </div>

      {!weather && loading && (
        <div style={{ 
          textAlign: 'center', 
          padding: '20px',
          background: 'rgba(255, 255, 255, 0.7)',
          borderRadius: 16,
          margin: '0 16px'
        }}>
          <p className="muted">正在获取天气…</p>
        </div>
      )}

      <div className="card" style={{ 
        background: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(15px)',
        borderRadius: 24,
        padding: '28px',
        margin: '16px',
        boxShadow: '0 12px 40px rgba(240, 184, 168, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.9)',
        transition: 'all 0.3s ease',
        zIndex: 2,
        position: 'relative'
      }}>
        <h2 style={{ 
          fontSize: "1.2rem", 
          marginBottom: 20,
          color: '#5a7a7a',
          textAlign: 'center',
          fontWeight: 700
        }}>今日推荐</h2>
        {!suggestion && loading ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '30px 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: 12 }}>✨</div>
            <p className="muted">生成搭配中…</p>
          </div>
        ) : suggestion && suggestion.garments.length === 0 ? (
          <div style={{ 
            textAlign: "center", 
            padding: "30px 0",
            background: 'rgba(248, 248, 248, 0.7)',
            borderRadius: 16,
            margin: '0 -8px'
          }}>
            {suggestion.hints.map((h) => (
              <p key={h} style={{ 
                margin: "8px 0", 
                color: "var(--text-muted)",
                fontSize: '0.9rem',
                lineHeight: 1.5
              }}>
                💡 {h}
              </p>
            ))}
          </div>
        ) : suggestion ? (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 24,
                padding: '16px',
                background: 'rgba(248, 248, 248, 0.5)',
                borderRadius: 16,
                justifyContent: 'center'
              }}
            >
              {suggestion.garments.map((g, index) => (
                <div key={g.id} style={{ 
                  animation: `float 3s ease-in-out infinite ${index * 0.5}s`,
                  display: 'flex',
                  justifyContent: 'center',
                  padding: '8px'
                }}>
                  <GarmentThumb key={g.id} g={g} />
                </div>
              ))}
            </div>
            {suggestion.hints.length > 0 && (
              <div style={{ 
                marginTop: 16, 
                padding: '16px',
                background: 'rgba(240, 184, 168, 0.1)',
                borderRadius: 12
              }}>
                {suggestion.hints.map((h) => (
                  <p
                    key={h}
                    style={{
                      margin: "6px 0",
                      fontSize: "0.9rem",
                      color: "#c98a7a",
                      lineHeight: 1.5
                    }}
                  >
                    💡 {h}
                  </p>
                ))}
              </div>
            )}
          </>
        ) : null}

        <button
          type="button"
          className="btn btn-primary"
          style={{ 
            width: "100%", 
            marginTop: 20,
            padding: '16px',
            borderRadius: 20,
            background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)',
            boxShadow: '0 6px 20px rgba(168, 216, 200, 0.4)',
            fontSize: '1.1rem',
            fontWeight: 600,
            transition: 'all 0.3s ease',
            border: 'none'
          }}
          disabled={!weather}
          onClick={() =>
            setSeed((s) => s + 17 + (Date.now() % 100000))
          }
        >
          换一套
        </button>
        {suggestion && suggestion.garments.length > 0 && (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ 
              width: "100%", 
              marginTop: 16,
              padding: '14px',
              borderRadius: 20,
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid rgba(168, 216, 200, 0.4)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
              fontSize: '1rem',
              transition: 'all 0.3s ease'
            }}
            onClick={() =>
              nav("/community", {
                state: { outfitIds: suggestion.garments.map((g) => g.id) },
              })
            }
          >
            📷 分享到社区
          </button>
        )}
      </div>

      <div style={{ margin: '16px' }}>
        <Link to="/wardrobe" className="btn btn-tonal" style={{ 
          width: "100%",
          padding: '16px',
          borderRadius: 20,
          background: 'rgba(255, 255, 255, 0.85)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
          fontSize: '1.1rem',
          fontWeight: 600,
          color: '#5a7a7a',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          transition: 'all 0.3s ease',
          border: '1px solid rgba(255, 255, 255, 0.9)'
        }}>
          🧥 打开衣橱
        </Link>
      </div>

      <p className="muted" style={{ textAlign: "center", marginTop: 24, marginBottom: 32 }}>
        <button
          type="button"
          onClick={onRefresh}
          className="btn btn-ghost"
          style={{ 
            padding: '10px 20px',
            borderRadius: 16,
            background: 'rgba(255, 255, 255, 0.7)',
            transition: 'all 0.3s ease'
          }}
        >
          🔄 刷新天气与衣橱
        </button>
      </p>

      {/* 新手导航 */}
      {showNewUserGuide && (
        <NewUserGuide onComplete={handleNewUserGuideComplete} />
      )}
    </div>
  );
}

function GarmentThumb({ g }: { g: GarmentRecord }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(g.imageBlob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [g.imageBlob]);

  const label = slotLabelForDisplay(g.slot);

  return (
    <div style={{ textAlign: "center", width: 108 }}>
      <div
        style={{
          borderRadius: 16,
          overflow: "hidden",
          background: "var(--sage)",
          aspectRatio: "1",
        }}
      >
        {url ? (
          <img src={url} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : null}
      </div>
      <div style={{ fontSize: "0.8rem", marginTop: 6, fontWeight: 500 }}>{label}</div>
    </div>
  );
}
