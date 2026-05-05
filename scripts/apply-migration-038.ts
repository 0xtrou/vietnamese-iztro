#!/usr/bin/env -S npx tsx
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

(async () => {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const rows = [
    {
      frame_key: "nature",
      layer_key: "tuvi",
      vi_label: "Tử Vi cổ điển",
      description: "Đọc theo Tử Vi Đẩu Số phái cổ — Hán-Việt, đối ngẫu, miếu vượng đắc hãm chuyên sâu, cách cục có tên (Tử Phủ Vũ Tướng, Sát Phá Liêm Tham, Cơ Nguyệt Đồng Lương, ...). Khung Bản chất: cách cục cổ điển = cấu hình khí sẵn có, đất phát huy + đất nén.",
    },
    {
      frame_key: "lesson",
      layer_key: "tuvi",
      vi_label: "Tử Vi cổ điển",
      description: "Đọc theo Tử Vi Đẩu Số phái cổ — Hán-Việt, đối ngẫu, miếu vượng đắc hãm chuyên sâu, cách cục có tên. Khung Bài học: cách cục cổ điển = khảo nghiệm linh hồn cần thấy + chấp nhận + chuyển hóa.",
    },
  ];

  const { error } = await sb.from("tuvi_layer_frames").upsert(rows, {
    onConflict: "frame_key,layer_key",
  });
  if (error) {
    console.error("upsert error:", JSON.stringify(error, null, 2));
    process.exit(1);
  }
  console.log("✓ Inserted/updated 2 rows for layer 'tuvi' in tuvi_layer_frames");

  // Verify
  const { data } = await sb.from("tuvi_layer_frames").select("frame_key,layer_key,vi_label").eq("layer_key", "tuvi");
  console.log("Rows:", data);
})();
