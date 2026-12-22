"use client";

import { useSettings } from "@/lib/settings-context";
import { useKnowledge } from "@/lib/knowledge-context";
import { Section } from "@/components/agent/agent-ui";
import { Markdown } from "../Markdown";
import { FRAMES, FRAME_NAME, LAYERS, LAYER_NAME } from "../nav/lens-labels";

function Pick({ checked, onPick, name, tag, desc }: { checked: boolean; onPick: () => void; name: string; tag?: string; desc?: string }) {
  return (
    <button type="button" role="radio" aria-checked={checked} onClick={onPick} className="pg-pick">
      <span className="pg-dot" aria-hidden="true" />
      <span>
        <b>{name}{tag && <span className="pg-badge">{tag}</span>}</b>
        {desc && <span className="md-inline"><Markdown text={desc} inline /></span>}
      </span>
    </button>
  );
}

/** isOwner: chủ lá số → cách luận lưu vào tài khoản (mọi thiết bị); người xem → chỉ trên máy này. */
export function LensSettings({ isOwner }: { isOwner: boolean }) {
  const { frame, layer, setFrame, setLayer } = useSettings();
  const { index } = useKnowledge();

  return (
    <>
      <Section title="Tầng luận" desc="Lớp nghĩa mà bài luận đi vào.">
        <div role="radiogroup" aria-label="Tầng luận" style={{ display: "grid", gap: 10 }}>
          {LAYERS.map((l) => (
            <Pick key={l} checked={layer === l} onPick={() => setLayer(l)} name={LAYER_NAME[l]} tag={l === "truyenthong" ? "Mặc định" : undefined} desc={index?.layerFrameByCombo.get(`${frame}|${l}`)?.description} />
          ))}
        </div>
      </Section>

      <Section title="Khung luận" desc="Góc nhìn dùng để diễn giải các sao và cung.">
        <div role="radiogroup" aria-label="Khung luận" className="pg-cols">
          {FRAMES.map((f) => (
            <Pick key={f} checked={frame === f} onPick={() => setFrame(f)} name={FRAME_NAME[f]} desc={index?.frameByKey.get(f)?.description} />
          ))}
        </div>
      </Section>

      <Section title="Đang chọn">
        <h3>{index?.layerFrameByCombo.get(`${frame}|${layer}`)?.vi_label ?? `${LAYER_NAME[layer]} · ${FRAME_NAME[frame]}`}</h3>
        <p>Mọi luận giải mới của hồ sơ này sẽ luận theo {LAYER_NAME[layer].toLowerCase()} · {FRAME_NAME[frame].toLowerCase()}.</p>
        <p className="pg-dim">{isOwner ? "Đã lưu cho hồ sơ này, đồng bộ trên mọi thiết bị bạn đăng nhập." : "Chỉ lưu trên máy này, không ảnh hưởng chủ hồ sơ."}</p>
      </Section>
    </>
  );
}
