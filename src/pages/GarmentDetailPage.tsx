import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import { deleteGarment, getGarment, updateGarment } from "../lib/db";
import type { GarmentRecord } from "../lib/db";
import { normalizeSlot } from "../lib/slotUtils";

export function GarmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [g, setG] = useState<GarmentRecord | null | undefined>(undefined);
  const [slot, setSlot] = useState("");
  const [extra, setExtra] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [customCategory, setCustomCategory] = useState("");

  useEffect(() => {
    if (!id) return;
    getGarment(id).then((row) => {
      if (row) {
        setG(row);
        setSlot(normalizeSlot(row.slot));
        setExtra(new Set(row.extraTags));
        setNote(row.note || "");
        setCustomCategory(row.customCategory || "");
      } else {
        setG(null);
      }
    });
  }, [id]);

  const [imgUrl, setImgUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!g) return;
    const u = URL.createObjectURL(g.imageBlob);
    setImgUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [g]);

  if (g === undefined) {
    return (
      <div className="app-shell page-pad" style={{ paddingTop: 48 }}>
        <p className="muted">加载中…</p>
      </div>
    );
  }

  if (g === null) {
    return (
      <div className="app-shell page-pad" style={{ paddingTop: 48 }}>
        <p>未找到该衣物</p>
        <Link to="/wardrobe">返回衣橱</Link>
      </div>
    );
  }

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

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!g) return;
    const updated: GarmentRecord = {
      ...g,
      slot,
      extraTags: Array.from(extra),
      note,
      customCategory,
    };
    await updateGarment(updated);
    alert("已保存");
  }

  async function onDelete() {
    if (!g) return;
    if (!confirm("确定从衣橱中删除这件衣物吗？")) return;
    await deleteGarment(g.id);
    nav("/wardrobe", { replace: true });
  }

  return (
    <div className="app-shell page-pad">
      <div className="topbar">
        <Link to="/wardrobe" className="back-btn" aria-label="返回">
          ←
        </Link>
        <h1>衣物详情</h1>
        <button
          type="button"
          className="back-btn"
          onClick={onDelete}
          style={{ color: "var(--rose-deep)", fontSize: "0.9rem" }}
        >
          删除
        </button>
      </div>

      <form onSubmit={onSave}>
        {imgUrl ? (
          <img src={imgUrl} alt="" className="preview-img" />
        ) : null}

        <p style={{ marginTop: 20, fontSize: "0.95rem", fontWeight: 600 }}>类别</p>

        <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 6 }}>主体</div>
          <div className="chips">
            {CORE_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                className={`chip ${slot === s ? "selected" : ""}`}
                onClick={() => setSlot(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 6 }}>包袋</div>
          <div className="chips">
            {BAG_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                className={`chip ${slot === s ? "selected" : ""}`}
                onClick={() => setSlot(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 6 }}>配饰</div>
          <div className="chips">
            {ACCESSORY_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                className={`chip ${slot === s ? "selected" : ""}`}
                onClick={() => setSlot(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-muted)" }}>
            备注
          </div>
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
          <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-muted)" }}>
            自定义分类
          </div>
          <input
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="输入自定义分类名称..."
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid rgba(0, 0, 0, 0.1)",
              borderRadius: 12,
              fontSize: "0.9rem",
              background: "rgba(255, 255, 255, 0.8)",
              backdropFilter: "blur(10px)"
            }}
          />
        </div>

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
          保存修改
        </button>
      </form>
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
