/**
 * 4 lá số mẫu in trong Vân Đằng Thái Thứ Lang, "Tử Vi Đẩu Số Tân Biên" (Sài Gòn 1956), Phần 3 mục 6 "Phụ lục",
 * trang 272-275 của bản scan https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf.
 * Chép theo TÊN CUNG (không theo ô vị trí, vì sơ đồ in trong sách xoay/đặt nhãn chi không nhất quán).
 * Bỏ: chính tinh + độ sáng (agent độ sáng lo), Tuần/Triệt (hình vẽ trong sách không khớp bảng 8.37),
 * Lưu Hà (lá số 2 và 4 vẽ ở Thìn, lệch bảng 8.31 Tân → Mão: lỗi dàn trang bản gõ lại, chủ dự án chốt theo bảng), hai sao "Quan Phù/Quan Phủ" (sách in lẫn tên vòng Thái Tuế và vòng Bác Sĩ), "Thiếu Dương" lặp ở lá số 4.
 * Tên sao theo cách viết của app (Bác Sĩ, Lực Sĩ, "Lưu Niên" → "Lưu Niên Văn Tinh").
 */
export interface TanBienChart {
  id: number;
  input: { gender: "male" | "female"; lunarDate: string; timeIndex: number };
  chinese: string; // can chi năm
  cuc: string;
  stars: Record<string, string[]>; // tên cung → danh sách sao (phụ tinh + 4 vòng)
}

const L = (s: string) => s.split(" - ").map((x) => x.trim());

export const TAN_BIEN_CHARTS: TanBienChart[] = [
  {
    id: 1,
    input: { gender: "male", lunarDate: "1913-9-23", timeIndex: 2 }, // Quý Sửu, Âm Nam, giờ Dần
    chinese: "Quý Sửu",
    cuc: "Mộc Tam Cục",
    stars: {
      "Tử Tức": L("Thiên Khốc - Thiên Hình - Hỷ Thần - Long Trì - Ân Quang - Thiên Việt - Đường Phù - Thiên Phúc - Bệnh"),
      "Phu Thê": L("Phi Liêm - Tử Phù - Văn Khúc - Nguyệt Đức - Đào Hoa - Thiên Quan - Hóa Lộc - Suy"),
      "Huynh Đệ": L("Tuế Phá - Thiên Hư - Tấu Thư - Đẩu Quân - Đế Vượng"),
      "Mệnh": L("Tướng Quân - Long Đức - Văn Xương - Quốc Ấn - Thiên Hỷ - Thai Phụ - Lâm Quan"),
      "Tài Bạch": L("Bệnh Phù - Thiên La - Thiếu Âm - Bát Tọa - Thiên Giải - Phong Cáo - Tử"),
      "Phụ Mẫu": L("Tiểu Hao - Bạch Hổ - Thiên Riêu - Địa Không - Phượng Các - Thiên Quý - Thiên Y - Giải Thần - Thiên Tài - Hóa Khoa - Quan Đới"),
      "Tật Ách": L("Đại Hao - Tang Môn - Thiên Sứ - Thiên Khôi - Địa Giải - Lưu Niên Văn Tinh - Mộ"),
      "Phúc Đức": L("Địa Võng - Quả Tú - Hóa Kỵ - Thanh Long - Phúc Đức - Tam Thai - Thiên Đức - Thiên Trù - Mộc Dục"),
      "Thiên Di": L("Phục Binh - Cô Thần - Kiếp Sát - Thiên Không - Thiếu Dương - Hữu Bật - Hồng Loan - Tuyệt"),
      "Nô Bộc": L("Thái Tuế - Thiên Thương - Phá Toái - Kình Dương - Địa Kiếp - Hỏa Tinh - Thiên Thọ - Hoa Cái - Thai"),
      "Quan Lộc": L("Trực Phù - Linh Tinh - Lộc Tồn - Bác Sĩ - Tả Phù - Dưỡng"),
      "Điền Trạch": L("Điếu Khách - Đà La - Lực Sĩ - Hóa Quyền - Thiên Mã - Tràng Sinh"),
    },
  },
  {
    id: 2,
    input: { gender: "male", lunarDate: "1891-6-6", timeIndex: 3 }, // Tân Mão, Âm Nam, giờ Mão
    chinese: "Tân Mão",
    cuc: "Thủy Nhị Cục",
    stars: {
      "Phụ Mẫu": L("Tang Môn - Cô Thần - Phá Toái - Tướng Quân - Hữu Bật - Quốc Ấn - Phong Cáo - Thiên Mã - Thiên Phúc - Lâm Quan"),
      "Phúc Đức": L("Tiểu Hao - Thiên Riêu - Hỏa Tinh - Thiếu Âm - Thiên Khôi - Thiên Y - Thiên Hỷ - Thiên Trù - Quan Đới"),
      "Điền Trạch": L("Hóa Kỵ - Thanh Long - Long Trì - Phượng Các - Văn Xương - Văn Khúc - Giải Thần - Thiên Tài - Hoa Cái - Hóa Khoa - Mộc Dục"),
      "Quan Lộc": L("Tử Phù - Kiếp Sát - Đà La - Địa Không - Lực Sĩ - Nguyệt Đức - Tràng Sinh"),
      "Nô Bộc": L("Tuế Phá - Thiên Hư - Thiên Thương - Lộc Tồn - Bác Sĩ - Tả Phù - Thai Phụ - Thiên Quan - Dưỡng"),
      "Thiên Di": L("Địa Võng - Kình Dương - Long Đức - Thai"),
      "Tật Ách": L("Phục Binh - Bạch Hổ - Thiên Sứ - Ân Quang - Tuyệt"),
      "Tài Bạch": L("Đại Hao - Phúc Đức - Bát Tọa - Thiên Đức - Đào Hoa - Hồng Loan - Địa Giải - Lưu Niên Văn Tinh - Mộ"),
      "Tử Tức": L("Bệnh Phù - Quả Tú - Điếu Khách - Linh Tinh - Thiên Giải - Thiên Thọ - Đẩu Quân - Hóa Quyền - Tử"),
      "Phu Thê": L("Trực Phù - Thiên Hình - Địa Kiếp - Hỷ Thần - Tam Thai - Thiên Việt - Đường Phù - Bệnh"),
      "Huynh Đệ": L("Phi Liêm - Thái Tuế - Thiên Khốc - Thiên Quý - Hóa Lộc - Suy"),
      "Mệnh": L("Thiên La - Thiên Không - Tấu Thư - Thiếu Dương - Đế Vượng"),
    },
  },
  {
    id: 3,
    input: { gender: "female", lunarDate: "1904-9-10", timeIndex: 6 }, // Giáp Thìn, Dương Nữ, giờ Ngọ
    chinese: "Giáp Thìn",
    cuc: "Mộc Tam Cục",
    stars: {
      "Phụ Mẫu": L("Đại Hao - Thiên Hình - Cô Thần - Kiếp Sát - Thiên Không - Địa Kiếp - Địa Không - Thiếu Dương - Bát Tọa - Thiên Hỷ - Lưu Niên Văn Tinh - Thiên Trù - Bệnh"),
      "Phúc Đức": L("Bệnh Phù - Tang Môn - Phượng Các - Giải Thần - Suy"),
      "Điền Trạch": L("Hỷ Thần - Thiếu Âm - Thiên Việt - Đường Phù - Thiên Quan - Hóa Quyền - Đế Vượng"),
      "Quan Lộc": L("Phi Liêm - Hỏa Tinh - Long Trì - Phong Cáo - Thiên Tài - Thiên Thọ - Lâm Quan"),
      "Nô Bộc": L("Tử Phù - Thiên Riêu - Thiên Thương - Tấu Thư - Tam Thai - Nguyệt Đức - Thiên Y - Đào Hoa - Thiên Phúc - Quan Đới"),
      "Thiên Di": L("Tuế Phá - Thiên Hư - Địa Võng - Tướng Quân - Văn Khúc - Quốc Ấn - Mộc Dục"),
      "Tật Ách": L("Tiểu Hao - Thiên Sứ - Long Đức - Hồng Loan - Hóa Lộc - Tràng Sinh"),
      "Tài Bạch": L("Bạch Hổ - Thanh Long - Tả Phù - Ân Quang - Thai Phụ - Dưỡng"),
      "Tử Tức": L("Quả Tú - Phá Toái - Đà La - Lực Sĩ - Phúc Đức - Thiên Khôi - Thiên Đức - Thai"),
      "Phu Thê": L("Điếu Khách - Thiên Khốc - Lộc Tồn - Bác Sĩ - Hữu Bật - Thiên Quý - Thiên Mã - Đẩu Quân - Tuyệt"),
      "Huynh Đệ": L("Trực Phù - Kình Dương - Địa Giải - Hóa Khoa - Mộ"),
      "Mệnh": L("Phục Binh - Thái Tuế - Thiên La - Linh Tinh - Hóa Kỵ - Văn Xương - Thiên Giải - Hoa Cái - Tử"),
    },
  },
  {
    id: 4,
    input: { gender: "male", lunarDate: "1931-11-30", timeIndex: 2 }, // Tân Mùi, Âm Nam, giờ Dần
    chinese: "Tân Mùi",
    cuc: "Mộc Tam Cục",
    stars: {
      "Tật Ách": L("Điếu Khách - Thiên Sứ - Tướng Quân - Quốc Ấn - Địa Giải - Thiên Tài - Thiên Mã - Thiên Phúc - Bệnh"),
      "Tài Bạch": L("Tiểu Hao - Trực Phù - Văn Khúc - Thiên Khôi - Thiên Giải - Thiên Trù - Hóa Khoa - Suy"),
      "Tử Tức": L("Thái Tuế - Thiên Hình - Hỏa Tinh - Thanh Long - Tam Thai - Bát Tọa - Hoa Cái - Đế Vượng"),
      "Phu Thê": L("Cô Thần - Kiếp Sát - Hóa Kỵ - Thiên Không - Đà La - Lực Sĩ - Văn Xương - Hồng Loan - Thai Phụ - Hóa Quyền - Hóa Lộc - Lâm Quan"),
      "Thiên Di": L("Thiên La - Quả Tú - Tấu Thư - Phúc Đức - Thiên Đức - Phong Cáo - Tử"),
      "Huynh Đệ": L("Tang Môn - Địa Không - Lộc Tồn - Bác Sĩ - Thiên Thọ - Thiên Quan - Quan Đới"),
      "Nô Bộc": L("Phi Liêm - Bạch Hổ - Thiên Thương - Phượng Các - Giải Thần - Mộ"),
      "Mệnh": L("Địa Võng - Kình Dương - Thiếu Âm - Mộc Dục"),
      "Quan Lộc": L("Hỷ Thần - Long Đức - Tả Phù - Thiên Quý - Thiên Việt - Đường Phù - Thiên Hỷ - Tuyệt"),
      "Điền Trạch": L("Bệnh Phù - Tuế Phá - Thiên Hư - Phá Toái - Địa Kiếp - Thai"),
      "Phúc Đức": L("Đại Hao - Tử Phù - Linh Tinh - Hữu Bật - Ân Quang - Nguyệt Đức - Đào Hoa - Lưu Niên Văn Tinh - Dưỡng"),
      "Phụ Mẫu": L("Phục Binh - Thiên Khốc - Thiên Riêu - Long Trì - Thiên Y - Đẩu Quân - Tràng Sinh"),
    },
  },
];
