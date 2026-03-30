import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { geocodeCity, saveFallbackCity } from "../lib/weather";
import { getPetType, setPetType } from "../lib/petService";
import { PET_TYPES, type PetType } from "../lib/constants";

export function SettingsPage() {
  const [city, setCity] = useState("");
  const [saving, setSaving] = useState(false);
  const [selectedPetType, setSelectedPetType] = useState<PetType>(getPetType());

  async function onSaveCity(e: FormEvent) {
    e.preventDefault();
    const q = city.trim();
    if (!q) {
      alert("请输入城市名，例如：上海");
      return;
    }
    setSaving(true);
    try {
      const geo = await geocodeCity(q);
      if (!geo) {
        alert("未找到该城市，请换关键词试试");
        return;
      }
      saveFallbackCity(geo.lat, geo.lon, geo.name);
      alert(`已保存备选城市：${geo.name}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app-shell page-pad">
      <div className="topbar">
        <Link to="/profile" className="back-btn" aria-label="返回">
          ←
        </Link>
        <h1>设置</h1>
        <span style={{ width: 40 }} />
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>天气备选城市</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          未开启定位或定位失败时，将使用此处保存的城市获取天气。
        </p>
        <form onSubmit={onSaveCity}>
          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="city">城市名称</label>
            <input
              id="city"
              className="input"
              placeholder="例如：北京、上海、广州"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: "100%" }}>
            {saving ? "查询中…" : "保存为备选城市"}
          </button>
        </form>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>陪伴宠物</h2>
        <p className="muted" style={{ marginTop: 0, marginBottom: 12 }}>
          选择你喜欢的宠物陪伴你一起管理衣橱
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {PET_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`btn ${selectedPetType === type ? 'btn-primary' : 'btn-tonal'}`}
              style={{ padding: '12px 8px' }}
              onClick={() => {
                setSelectedPetType(type);
                setPetType(type);
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>权限与隐私</h2>
        <p className="muted" style={{ margin: 0 }}>
          浏览器会请求定位用于当地天气；衣物照片仅保存在本机浏览器（IndexedDB），不会上传到服务器。
        </p>
      </div>

    </div>
  );
}
