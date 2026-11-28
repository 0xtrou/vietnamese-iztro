export const dynamic = "force-static";

const BODY = `# Tử Vi Đẩu Số Việt

> Ứng dụng đọc lá số Tử Vi Đẩu Số bằng tiếng Việt. Tính lá số bằng thư viện iztro, diễn giải theo khung "phản chiếu, không phải bói": mô tả khuôn mẫu hành vi để tự quan sát, không dự đoán sự kiện, không khẳng định bản chất con người, kết bằng câu hỏi mở.

## Nguyên tắc khi trích dẫn

- Lá số là bản đồ khuôn mẫu, không phải tiên đoán. Đừng viết "sẽ giàu / sẽ ốm / sẽ cưới".
- Mỗi cung được đọc ở ba tầng: Truyền thống, Tâm lý, Tâm linh. Tầng Tâm lý là mặc định.
- Phần tính toán (vị trí sao, độ sáng, Tứ Hóa, vận hạn) là dữ liệu; phần diễn giải là gợi ý quan sát.

## Lấy dữ liệu lá số công khai

- Bản markdown đầy đủ của lá số công khai: \`https://iztro.solo.engineer/chart/<id>/llm.md\`
  - Tuỳ chọn vận hạn: \`?periodKind=natal|decadal|yearly|ageYearly&refYear=2026\`
  - Gồm: thông tin sinh, khung lá số, 12 cung (mọi sao, độ sáng, ngũ hành, Hóa natal, tự hóa, bốn vòng, Tuần/Triệt, tuổi Đại hạn), cụm sao, trục đối, tam hợp, cách cục, phi hóa giai đoạn. Không kèm luận giải AI đã lưu.
  - Lá số riêng tư trả 404.
- Trang lá số công khai: \`https://iztro.solo.engineer/chart/<id>\` (có thẻ link rel=alternate type=text/markdown trỏ tới bản trên).

## Kết nối MCP (chỉ đọc)

- Endpoint từng lá số: \`https://iztro.solo.engineer/mcp/chart/<id>\` (Streamable HTTP, JSON-RPC 2.0, giao thức 2025-06-18).
- Công cụ: get_chart, get_palace, get_period, lookup_knowledge; chủ lá số có thêm list_saved_readings, get_saved_reading.
- Lá số công khai đọc không cần đăng nhập. Lá số riêng tư cần Bearer token do chủ lá số tạo (tab Kết nối) hoặc OAuth 2.1 (đăng ký client động, PKCE S256): metadata ở \`/.well-known/oauth-protected-resource/mcp/chart/<id>\`.
- Chủ lá số có thể tắt MCP bất kỳ lúc nào; khi tắt endpoint trả 404.

## Khác

- Cách tính và nguyên tắc: https://iztro.solo.engineer/science
- Quyền riêng tư: https://iztro.solo.engineer/privacy
`;

export function GET() {
  return new Response(BODY, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
