"use client";

import type { CSSProperties } from "react";
import { useSettings } from "@/lib/settings-context";
import { useKnowledge } from "@/lib/knowledge-context";
import { Markdown } from "../Markdown";
import { FRAMES, FRAME_NAME, LAYERS, LAYER_NAME } from "../nav/lens-labels";

export const clamp2: CSSProperties = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
};
const eyebrow: CSSProperties = { fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", fontWeight: 600, color: "var(--ink-faint)", whiteSpace: "nowrap" };

function Radio({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 18,
        height: 18,
        borderRadius: 999,
        border: `2px solid ${checked ? "var(--accent)" : "var(--ink-faint)"}`,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        marginTop: 2,
      }}
    >
      {checked && <span style={{ width: 8, height: 8, borderRadius: 999, background: "var(--accent)" }} />}
    </span>
  );
}

/** isOwner: chủ lá số → cách luận lưu vào tài khoản (mọi thiết bị); người xem → chỉ trên máy này. */
export function LensSettings({ isOwner }: { isOwner: boolean }) {
  const { frame, layer, setFrame, setLayer } = useSettings();
  const { index } = useKnowledge();
  const comboRow = index?.layerFrameByCombo.get(`${frame}|${layer}`);

  const card = (checked: boolean): CSSProperties => ({
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    textAlign: "left",
    width: "100%",
    minHeight: 56,
    padding: "10px 12px",
    borderRadius: checked ? 0 : 10,
    border: `1px solid ${checked ? "var(--accent)" : "var(--rule)"}`,
    background: checked ? "var(--accent-soft)" : "transparent",
    color: "var(--ink)",
    fontFamily: "var(--sans)",
    cursor: "pointer",
    boxSizing: "border-box",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <section role="radiogroup" aria-label="Tầng luận" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={eyebrow}>Tầng luận</span>
        {LAYERS.map((l) => {
          const checked = layer === l;
          const desc = index?.layerFrameByCombo.get(`${frame}|${l}`)?.description;
          return (
            <button key={l} type="button" role="radio" aria-checked={checked} onClick={() => setLayer(l)} style={card(checked)}>
              <Radio checked={checked} />
              <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" }}>{LAYER_NAME[l]}</span>
                  {l === "truyenthong" && (
                    <span style={{ fontSize: 11, padding: "1px 8px", borderRadius: 999, background: "var(--paper-band)", color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
                      Mặc định
                    </span>
                  )}
                </span>
                {desc && (
                  <span className="md-inline" style={{ ...clamp2, fontSize: 12, lineHeight: 1.45, color: "var(--ink-soft)" }}>
                    <Markdown text={desc} inline />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </section>

      <section role="radiogroup" aria-label="Khung luận" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={eyebrow}>Khung luận</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {FRAMES.map((f) => {
            const checked = frame === f;
            const desc = index?.frameByKey.get(f)?.description;
            return (
              <button key={f} type="button" role="radio" aria-checked={checked} onClick={() => setFrame(f)} style={{ ...card(checked), flexDirection: "column", gap: 4, minWidth: 0 }}>
                <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" }}>{FRAME_NAME[f]}</span>
                {desc && (
                  <span className="md-inline" style={{ ...clamp2, fontSize: 12, lineHeight: 1.45, color: "var(--ink-soft)" }}>
                    <Markdown text={desc} inline />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 6, padding: "12px 14px", borderRadius: 10, background: "var(--paper-deep)", border: "1px dashed var(--rule)" }}>
        <span style={eyebrow}>Xem trước</span>
        <span style={{ fontFamily: "var(--serif)", fontSize: 15, fontWeight: 500, overflowWrap: "anywhere" }}>
          {comboRow?.vi_label ?? `${LAYER_NAME[layer]} · ${FRAME_NAME[frame]}`}
        </span>
        <span style={{ ...clamp2, fontSize: 12, lineHeight: 1.45, color: "var(--ink-soft)" }}>
          Mọi luận giải mới của lá số này sẽ luận theo {LAYER_NAME[layer].toLowerCase()} · {FRAME_NAME[frame].toLowerCase()}.
        </span>
        <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>
          {isOwner ? "Đã lưu cho lá số này, đồng bộ trên mọi thiết bị bạn đăng nhập." : "Chỉ lưu trên máy này, không ảnh hưởng chủ lá số."}
        </span>
      </section>
    </div>
  );
}
