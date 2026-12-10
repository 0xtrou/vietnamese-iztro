export const dynamic = "force-static";

const BODY = `# Tử Vi Đẩu Số Việt

> Ứng dụng đọc lá số Tử Vi Đẩu Số bằng tiếng Việt. Tính lá số bằng thư viện iztro, diễn giải theo khung "phản chiếu, không phải bói": mô tả khuôn mẫu hành vi để tự quan sát, không dự đoán sự kiện, không khẳng định bản chất con người, kết bằng câu hỏi mở.

## Nguyên tắc khi trích dẫn

- Lá số là bản đồ khuôn mẫu, không phải tiên đoán. Đừng viết "sẽ giàu / sẽ ốm / sẽ cưới".
- Mỗi cung được đọc ở ba tầng: Truyền thống, Tâm lý, Tâm linh. Tầng Tâm lý là mặc định.
- Phần tính toán (vị trí sao, độ sáng, Tứ Hóa, vận hạn) là dữ liệu; phần diễn giải là gợi ý quan sát.

## Lấy dữ liệu lá số công khai

- Bản markdown đầy đủ của lá số công khai: \`https://opensource.solo.engineer/iztro/chart/<id>/llm.md\`
  - Tuỳ chọn vận hạn: \`?periodKind=natal|decadal|yearly|ageYearly&refYear=2026\`
  - Gồm: thông tin sinh, khung lá số, 12 cung (mọi sao, độ sáng, ngũ hành, Hóa natal, tự hóa, bốn vòng, Tuần/Triệt, tuổi Đại hạn), cụm sao, trục đối, tam hợp, cách cục, phi hóa giai đoạn. Không kèm luận giải AI đã lưu.
  - Lá số riêng tư trả 404.
- Trang lá số công khai: \`https://opensource.solo.engineer/iztro/chart/<id>\` (có thẻ link rel=alternate type=text/markdown trỏ tới bản trên).

## Kết nối MCP

- Một endpoint cho cả tài khoản: \`https://opensource.solo.engineer/iztro/mcp\` (Streamable HTTP, JSON-RPC 2.0, giao thức 2025-11-25 / 2025-06-18).
- Luôn cần Bearer token: OAuth 2.1 (đăng ký client động hoặc Client ID Metadata Document, PKCE S256; metadata ở \`/iztro/.well-known/oauth-protected-resource/mcp\`) hoặc token thủ công chủ tài khoản tạo ở Tài khoản → Kết nối agent (\`/iztro/tai-khoan/ket-noi\`).
- Scope: \`charts:read\` (list_charts, get_chart, get_palace, get_period, get_timeline, get_can_xuong, get_lens, list_chart_history, list_saved_readings, get_saved_reading, lookup_knowledge, search_knowledge, list_hidden_charts) và \`charts:write\` (create_chart, update_chart, set_lens, hide_chart, unhide_chart). Lá số đã ẩn không hiện ở list_charts / get_*; mở lại bằng unhide_chart. Không có thao tác xoá.
- Mỗi lần sửa tạo một phiên bản lá số; chủ khôi phục được. Chủ có thể ẩn từng lá số khỏi agent.

## Khác

- Cách tính và nguyên tắc: https://opensource.solo.engineer/iztro/science
- Quyền riêng tư: https://opensource.solo.engineer/iztro/privacy
`;

export function GET() {
  return new Response(BODY, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
