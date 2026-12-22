import type { BirthInput } from "./iztro-service";

/** Giờ đồng hồ và nơi sinh, chỉ Hoàng Đạo cần tới. Không đổi lá số Tử Vi. */
export interface BirthMoment {
  /** HH:MM theo đồng hồ nơi sinh. */
  clock: string;
  place: string;
  lat: number;
  lon: number;
  /** Lệch so với UTC, giờ. Bỏ trống = nơi sinh ở Việt Nam, tính theo lịch sử múi giờ (vietnamOffset). */
  offset?: number;
}

/** Trên vĩ độ này cách chia nhà Placidus không dùng được. */
export const MAX_LATITUDE = 66;

/** Tỉnh thành theo tên trước 2025 (tên trên giấy khai sinh), toạ độ tỉnh lỵ: GeoNames, CC BY 4.0. */
export const PROVINCES: [name: string, lat: number, lon: number][] = [
  ["An Giang", 10.39, 105.44], ["Bà Rịa - Vũng Tàu", 10.5, 107.17], ["Bạc Liêu", 9.29, 105.73], ["Bắc Giang", 21.27, 106.19],
  ["Bắc Kạn", 22.15, 105.83], ["Bắc Ninh", 21.19, 106.08], ["Bến Tre", 10.24, 106.38], ["Bình Dương", 10.98, 106.65],
  ["Bình Định", 13.78, 109.22], ["Bình Phước", 11.53, 106.88], ["Bình Thuận", 10.93, 108.1], ["Cà Mau", 9.18, 105.15],
  ["Cao Bằng", 22.67, 106.26], ["Cần Thơ", 10.04, 105.79], ["Đà Nẵng", 16.07, 108.22], ["Đắk Lắk", 12.67, 108.04],
  ["Đắk Nông", 12.0, 107.69], ["Điện Biên", 21.39, 103.02], ["Đồng Nai", 10.94, 106.82], ["Đồng Tháp", 10.46, 105.63],
  ["Gia Lai", 13.98, 108.0], ["Hà Giang", 22.82, 104.98], ["Hà Nam", 20.55, 105.91], ["Hà Nội", 21.02, 105.84],
  ["Hà Tĩnh", 18.34, 105.91], ["Hải Dương", 20.94, 106.33], ["Hải Phòng", 20.86, 106.68], ["Hậu Giang", 9.78, 105.47],
  ["Hòa Bình", 20.82, 105.34], ["Hưng Yên", 20.65, 106.05], ["Khánh Hòa", 12.25, 109.19], ["Kiên Giang", 10.01, 105.08],
  ["Kon Tum", 14.35, 108.01], ["Lai Châu", 22.4, 103.46], ["Lạng Sơn", 21.85, 106.76], ["Lào Cai", 22.49, 103.97],
  ["Lâm Đồng", 11.95, 108.44], ["Long An", 10.54, 106.41], ["Nam Định", 20.43, 106.18], ["Nghệ An", 18.67, 105.69],
  ["Ninh Bình", 20.26, 105.98], ["Ninh Thuận", 11.56, 108.99], ["Phú Thọ", 21.32, 105.4], ["Phú Yên", 13.1, 109.32],
  ["Quảng Bình", 17.47, 106.62], ["Quảng Nam", 15.57, 108.47], ["Quảng Ngãi", 15.12, 108.79], ["Quảng Ninh", 20.95, 107.07],
  ["Quảng Trị", 16.82, 107.1], ["Sóc Trăng", 9.6, 105.97], ["Sơn La", 21.33, 103.92], ["Tây Ninh", 11.31, 106.1],
  ["Thái Bình", 20.45, 106.34], ["Thái Nguyên", 21.59, 105.85], ["Thanh Hóa", 19.8, 105.77], ["Thừa Thiên Huế", 16.46, 107.6],
  ["Tiền Giang", 10.36, 106.36], ["TP. Hồ Chí Minh", 10.82, 106.63], ["Trà Vinh", 9.95, 106.34], ["Tuyên Quang", 21.82, 105.21],
  ["Vĩnh Long", 10.25, 105.97], ["Vĩnh Phúc", 21.31, 105.6], ["Yên Bái", 21.72, 104.91],
];

const at = (y: number, m: number, d: number, h = 0) => Date.UTC(y, m - 1, d, h);
/** Giờ chính thức ở Việt Nam, [bắt đầu theo đồng hồ địa phương, lệch UTC]. Nguồn: tzdb Asia/Ho_Chi_Minh; miền Bắc 1947 đến 1954 theo bảng backzone Asia/Hanoi. */
const SOUTH: [number, number][] = [
  [-Infinity, 7 + 6 / 60 + 30 / 3600], [at(1911, 5, 1), 7], [at(1942, 12, 31, 23), 8], [at(1945, 3, 14, 23), 9], [at(1945, 9, 2), 7],
  [at(1947, 4, 1), 8], [at(1955, 7, 1, 1), 7], [at(1959, 12, 31, 23), 8], [at(1975, 6, 13), 7],
];
const NORTH: [number, number][] = [...SOUTH.slice(0, 6), [at(1954, 10, 1), 7]];

/** `local`: thời điểm theo đồng hồ địa phương, viết như UTC. Từ vĩ tuyến 17 trở ra tính theo miền Bắc. */
export function vietnamOffset(local: number, lat: number): number {
  return (lat >= 17 ? NORTH : SOUTH).filter(([from]) => local >= from).pop()![1];
}

/**
 * Thời điểm sinh theo UTC. Không có giờ đồng hồ thì lấy giữa khung giờ của hồ sơ, giờ GMT+7.
 * Giờ Tý (chỉ số 0 và 12) chỉ dài một tiếng trong ngày sinh. `solarDate`: astrolabe.solarDate, YYYY-M-D dương lịch.
 */
export function birthInstant(solarDate: string, input: Pick<BirthInput, "timeIndex" | "moment">): { utc: Date; offset: number } {
  const [y, m, d] = solarDate.split("-").map(Number);
  if (!input.moment) {
    const hour = input.timeIndex === 0 ? 0.5 : input.timeIndex === 12 ? 23.5 : input.timeIndex * 2;
    return { utc: new Date(at(y, m, d) + (hour - 7) * 3_600_000), offset: 7 };
  }
  const { clock, lat, offset } = input.moment;
  const local = at(y, m, d) + (Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3))) * 60_000;
  const used = offset ?? vietnamOffset(local, lat);
  return { utc: new Date(local - used * 3_600_000), offset: used };
}

/** Chỉ giữ trường đã biết, đúng kiểu, đúng khoảng; sai thì trả câu lỗi. */
export function parseBirthMoment(raw: unknown): BirthMoment | string {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const within = (v: unknown, max: number): v is number => typeof v === "number" && Math.abs(v) <= max;
  if (typeof r.clock !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.clock)) return "Giờ sinh phải dạng 08:30";
  if (typeof r.place !== "string" || !r.place.trim()) return "Cần nhập nơi sinh";
  if (!within(r.lat, MAX_LATITUDE)) return `Vĩ độ phải từ -${MAX_LATITUDE} đến ${MAX_LATITUDE}`;
  if (!within(r.lon, 180)) return "Kinh độ phải từ -180 đến 180";
  if (r.offset !== undefined && !within(r.offset, 14)) return "Múi giờ phải từ -14 đến 14";
  return { clock: r.clock, place: r.place.trim().slice(0, 120), lat: r.lat, lon: r.lon, ...(r.offset !== undefined && { offset: r.offset }) };
}
