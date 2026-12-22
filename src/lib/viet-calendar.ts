// Dùng đúng bản CommonJS mà iztro và lunar-lite cùng nạp, trước khi LunarYear tạo cache.
// shortcut: lunar-typescript 1.8.8 dùng chung múi giờ toàn app, thay bằng API múi giờ khi thư viện hỗ trợ.
const { ShouXingUtil, Solar, LunarYear } = require("lunar-typescript") as typeof import("lunar-typescript");
ShouXingUtil.ONE_THIRD = 7 / 24;

// Trước JD 2436935 thư viện dùng bảng hiệu chỉnh lịch Trung Quốc. Dùng nhánh thiên văn
// của calcShuo/calcQi cho cả khoảng 1900–2100 để làm tròn Sóc và tiết khí theo giờ Việt.
ShouXingUtil.calcShuo = jd => {
  const lunation = Math.floor((jd + Solar.J2000 + 14 - 2451551) / 29.5306);
  return Math.floor(ShouXingUtil.shuoHigh(lunation * 2 * Math.PI) + 0.5);
};
ShouXingUtil.calcQi = jd => {
  const term = Math.floor((jd + Solar.J2000 + 7 - 2451259) / 365.2422 * 24);
  return Math.floor(ShouXingUtil.qiHigh(term * Math.PI / 12) + 0.5);
};

export { solar2lunar } from "lunar-lite";

export function lunarMonthDays(year: number, month: number, leap: boolean) {
  return LunarYear.fromYear(year).getMonth(leap ? -month : month)?.getDayCount() ?? 0;
}
