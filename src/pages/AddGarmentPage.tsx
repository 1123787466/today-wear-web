import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ACCESSORY_SLOTS,
  BAG_SLOTS,
  COLORS,
  CORE_SLOTS,
  EXTRA_TAGS,
  SEASONS,
  STYLES,
  THICKNESS,
} from "../lib/constants";
import { addGarment } from "../lib/db";
import type { GarmentRecord } from "../lib/db";

export function AddGarmentPage() {
  const nav = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [slot, setSlot] = useState<string>("上衣");
  const [extra, setExtra] = useState<Set<string>>(new Set());
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState<string>("");
  const [customCategory, setCustomCategory] = useState<string>("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setPreviewUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  function toggle(tag: string, mode: "single" | "multi", group?: readonly string[]) {
    setExtra((prev) => {
      const next = new Set(prev);
      if (mode === "single" && group) {
        for (const x of group) next.delete(x);
        next.add(tag);
      } else {
        if (next.has(tag)) next.delete(tag);
        else next.add(tag);
      }
      return next;
    });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      alert("请先选择或拍摄图片");
      return;
    }
    const id = crypto.randomUUID();
    const blob = file;
    const record: GarmentRecord = {
      id,
      createdAt: Date.now(),
      slot: customCategory || slot,
      extraTags: Array.from(extra),
      imageBlob: blob,
      note: note.trim() || undefined,
      customCategory: customCategory.trim() || undefined
    };
    await addGarment(record);
    nav("/wardrobe", { replace: true });
  }

  return (
    <div className="app-shell page-pad">
      <div className="topbar">
        <Link to="/wardrobe" className="back-btn" aria-label="返回">
          ←
        </Link>
        <h1>添加衣物</h1>
        <span style={{ width: 40 }} />
      </div>

      <form onSubmit={onSubmit}>
        {previewUrl ? (
          <img src={previewUrl} alt="预览" className="preview-img" />
        ) : (
          <div
            className="preview-img"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-muted)",
            }}
          >
            选择一张衣物照片
          </div>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          <label className="btn btn-tonal" style={{ flex: 1, cursor: "pointer" }}>
            📷 拍照
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setFile(f ?? null);
              }}
            />
          </label>
          <label className="btn btn-tonal" style={{ flex: 1, cursor: "pointer" }}>
            🖼 相册
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setFile(f ?? null);
              }}
            />
          </label>
        </div>

        <div style={{ marginTop: 20 }}>
          <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 8 }}>
            📝 备注
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="添加一些备注，比如品牌、购买时间、搭配建议等..."
            style={{
              width: "100%",
              minHeight: 80,
              padding: 12,
              border: "1px solid rgba(0, 0, 0, 0.1)",
              borderRadius: 12,
              fontSize: "0.9rem",
              resize: "vertical",
              background: "rgba(255, 255, 255, 0.8)",
              backdropFilter: "blur(10px)"
            }}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 8 }}>
            🏷️ 自定义分类
          </label>
          <input
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="输入自定义分类名称，如：工作服、运动装等"
            style={{
              width: "100%",
              padding: 12,
              border: "1px solid rgba(0, 0, 0, 0.1)",
              borderRadius: 12,
              fontSize: "0.9rem",
              background: "rgba(255, 255, 255, 0.8)",
              backdropFilter: "blur(10px)"
            }}
          />
          <p className="muted" style={{ fontSize: "0.75rem", marginTop: 4 }}>
            留空则使用下方选择的默认分类
          </p>
        </div>

        <p style={{ marginTop: 24, fontSize: "0.95rem", fontWeight: 600 }}>默认分类（单选）</p>

        <SlotGroup title="主体" slots={CORE_SLOTS} current={slot} onSelect={setSlot} />
        <SlotGroup title="包袋" slots={BAG_SLOTS} current={slot} onSelect={setSlot} />
        <SlotGroup title="配饰" slots={ACCESSORY_SLOTS} current={slot} onSelect={setSlot} />

        <p className="muted" style={{ marginTop: 20 }}>
          厚度与季节有助于首页根据天气搭配
        </p>

        <TagBlock
          title="厚度"
          options={THICKNESS}
          selected={extra}
          onPick={(t) => toggle(t, "single", THICKNESS)}
        />
        <TagBlock
          title="季节"
          options={SEASONS}
          selected={extra}
          onToggle={(t) => toggle(t, "multi")}
        />
        <TagBlock
          title="颜色"
          options={COLORS}
          selected={extra}
          onPick={(t) => toggle(t, "single", COLORS)}
        />
        <TagBlock
          title="风格"
          options={STYLES}
          selected={extra}
          onToggle={(t) => toggle(t, "multi")}
        />
        <TagBlock
          title="其它"
          options={EXTRA_TAGS}
          selected={extra}
          onToggle={(t) => toggle(t, "multi")}
        />

        <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 24 }}>
          保存到衣橱
        </button>
      </form>
    </div>
  );
}

function SlotGroup({
  title,
  slots,
  current,
  onSelect,
}: {
  title: string;
  slots: readonly string[];
  current: string;
  onSelect: (s: string) => void;
}) {
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 6 }}>{title}</div>
      <div className="chips">
        {slots.map((s) => (
          <button
            key={s}
            type="button"
            className={`chip ${current === s ? "selected" : ""}`}
            onClick={() => onSelect(s)}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function TagBlock({
  title,
  options,
  selected,
  onPick,
  onToggle,
}: {
  title: string;
  options: readonly string[];
  selected: Set<string>;
  onPick?: (t: string) => void;
  onToggle?: (t: string) => void;
}) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-muted)" }}>
        {title}
      </div>
      <div className="chips" style={{ marginTop: 6 }}>
        {options.map((s) => (
          <button
            key={s}
            type="button"
            className={`chip ${selected.has(s) ? "selected" : ""}`}
            onClick={() => (onPick ? onPick(s) : onToggle?.(s))}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
