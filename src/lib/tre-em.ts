import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";

/** Dưới tuổi này là trẻ em, theo Luật Trẻ em 2016 (ADR 0019). */
export const CHILD_UNDER = 16;

/** Tuổi tròn theo ngày sinh dương lịch, tính ở hôm nay của Việt Nam. */
export function ageOn([d, m, y]: [number, number, number], now = Date.now()): number {
  const t = new Date(now + 7 * 3_600_000);
  const [mm, dd] = [t.getUTCMonth() + 1, t.getUTCDate()];
  return t.getUTCFullYear() - y - (mm < m || (mm === m && dd < d) ? 1 : 0);
}
export function ageOf(input: BirthInput, now?: number): number {
  const [y, m, d] = String(input.calendar === "solar" ? input.date : computeAstrolabe(input).solarDate).split("-").map(Number);
  return ageOn([d, m, y], now);
}
export const isChild = (input: BirthInput, now?: number) => ageOf(input, now) < CHILD_UNDER;

/** Năm sinh âm lịch muộn nhất được ghép cặp: ai sinh trong năm ấy cũng đã đủ 16 tuổi. Năm âm kết thúc muộn nhất vào khoảng 20/2, nên lùi 51 ngày rồi mới lấy năm. */
export const latestAdultYear = (now = Date.now()) => new Date(now + 7 * 3_600_000 - 51 * 86_400_000).getUTCFullYear() - CHILD_UNDER - 1;

/** Thêm vào cuối system prompt khi luận hồ sơ trẻ. Đổi chữ ở đây thì tăng CHILD_PROMPT_VERSION để bài cũ không bị dùng lại. */
export const CHILD_PROMPT_VERSION = "tre-em-1";
export const childPrompt = (age: number) => `

## HỒ SƠ TRẺ EM (ưu tiên hơn mọi quy tắc phía trên khi hai bên khác nhau)

Người có lá số này là trẻ em, ${age < 1 ? "chưa tròn 1 tuổi" : `${age} tuổi`}. Người đọc là cha mẹ hoặc người lớn trong nhà. Giữ nguyên các mục và chip căn cứ, nhưng đổi điều được nói tới:
- Nói về nếp tính, cách em học và chơi, lúc em buồn, sợ hay giận, điều làm em thấy yên, và cách người lớn đi cùng.
- KHÔNG nói chuyện yêu đương, hôn nhân, con cái, ái ân, chức quyền, làm giàu, nợ nần của em. Cung Phu Thê đọc thành cách em kết thân và giữ lời với bạn; Tử Nữ là óc sáng tạo và cách em đối với em nhỏ, con vật; Quan Lộc là việc học, việc nhà vừa sức; Tài Bạch là cách em giữ đồ, dùng tiền tiêu vặt.
- KHÔNG đoán nghề, học lực, bệnh tật, tai nạn, hay vận của cha mẹ qua lá số của em. KHÔNG gán nhãn em ngoan hay hư, giỏi hay kém.
- Mục xu hướng phía trước: chỉ nói vài năm gần, theo cách người lớn đi cùng ("nếu được … thì em dễ …; nếu bị … thì em hay …").
- Nhắc một lần rằng trẻ còn đổi nhiều, đọc để quan sát chứ không để dán nhãn.
- Xưng "em" hoặc "trẻ", không gọi người đọc là "bạn".`;
