# Hướng Dẫn Từ A–Z: Tự Tay Build & Deploy Trang Chủ MangaDex (HTML, CSS, JavaScript)

> Tài liệu này được viết dành riêng cho **sinh viên năm nhất** mới làm quen với lập trình Web. Bạn không cần biết framework phức tạp (React, Vue, Next.js...) — chỉ cần **HTML, CSS, JavaScript thuần** là đủ để tạo ra một trang web đẹp, có tương tác và đưa lên Internet miễn phí!

---

## 1. Hiểu nhanh dự án này gồm những gì?

Hãy tưởng tượng một trang web giống như **một con người**:

| File | Vai trò | Ví dụ dễ hiểu |
| :--- | :--- | :--- |
| `index.html` | **Khung xương & nội dung** | Đầu, tay, chân — quyết định trên trang có Sidebar, Thanh tìm kiếm, Danh sách truyện... |
| `styles.css` | **Quần áo & ngoại hình** | Màu sắc (nền tối, màu cam `#FF6740`), font chữ, khoảng cách, bố cục 4 cột, co giãn trên điện thoại. |
| `app.js` | **Bộ não & hành động** | Bấm nút chuyển slide, gõ tìm kiếm truyện, đổi giao diện Dark/Light, lưu truyện vào thư viện. |

Cấu trúc thư mục dự án cực kỳ gọn nhẹ:

```text
dump_project/
├── index.html      # Giao diện khung HTML
├── styles.css      # Toàn bộ CSS (màu sắc, layout, responsive)
├── app.js          # Dữ liệu truyện mẫu + code xử lý tương tác
└── README.md       # File hướng dẫn bạn đang đọc
```

---

## 2. Chuẩn bị công cụ (Mất 5 phút)

1. **Trình soạn thảo code**: Tải và cài [Visual Studio Code (VS Code)](https://code.visualstudio.com/).
2. **Extension nên cài trong VS Code**: Mở mục Extensions (`Ctrl + Shift + X` hoặc `Cmd + Shift + X`), tìm và cài **Live Server** (của Ritwick Dey) để xem web tự động reload khi lưu code.
3. **Trình duyệt**: Chrome, Edge hoặc Safari (ưu tiên Chrome để bấm `F12` xem DevTools).
4. **Git** (chỉ cần khi deploy bằng GitHub Pages / Vercel): Kiểm tra máy đã có Git chưa bằng cách mở Terminal và gõ:
   ```bash
   git --version
   ```

---

## 3. Hướng dẫn BUILD từng bước (Step-by-Step)

Khi muốn "clone" (làm lại) một trang web thật như `mangadex.org`, đừng nhảy vào code ngay. Hãy làm theo đúng **5 bước** sau:

### Bước 1: Phân tích bố cục (Layout Breakdown)
Trước khi gõ dòng code nào, hãy chia trang chủ MangaDex thành các khối lớn:

```text
┌──────────────┬──────────────────────────────────────────────────┐
│              │  [ Topbar: Thanh tìm kiếm (Ctrl K) + Profile ]   │
│   SIDEBAR    ├──────────────────────────────────────────────────┤
│  (256px)     │  1. HERO CAROUSEL: Popular New Titles            │
│              │     (Ảnh nền mờ + Bìa truyện + Tóm tắt + Nút <>) │
│  - Home      ├──────────────────────────────────────────────────┤
│  - Follows   │  2. LATEST UPDATES (Lưới 4 cột, lọc EN/VI/JP)    │
│  - Titles    ├──────────────────────────────────────────────────┤
│  - Community │  3. SELF-PUBLISHED (Thanh trượt ngang)           │
│  - MangaDex  ├──────────────────────────────────────────────────┤
│              │  4. SEASONAL: WINTER 2026 (Thanh trượt ngang)    │
│  [Social]    ├──────────────────────────────────────────────────┤
│              │  5. RECENTLY ADDED (Thanh trượt ngang)           │
└──────────────┴──────────────────────────────────────────────────┘
```

### Bước 2: Dựng khung HTML (`index.html`)
1. Tạo file `index.html`, gõ dấu `!` rồi nhấn `Tab` trong VS Code để tạo khung HTML5 chuẩn.
2. Liên kết file CSS trong thẻ `<head>`:
   ```html
   <link rel="stylesheet" href="styles.css" />
   ```
3. Liên kết file JS ở **cuối thẻ `<body>`** (để trình duyệt tải xong HTML rồi mới chạy JS, tránh lỗi không tìm thấy phần tử):
   ```html
   <script src="app.js"></script>
   ```
4. Chia bố cục bằng các thẻ ngữ nghĩa (Semantic HTML):
   - `<aside class="sidebar">`: Menu bên trái.
   - `<header class="topbar">`: Thanh tìm kiếm và nút tài khoản/đổi theme.
   - `<main class="page-content">`: Chứa các `<section>` cho Hero, Latest Updates và 3 thanh trượt ngang.
   - `<div class="modal-overlay" id="mangaModal">`: Hộp thoại xem nhanh thông tin truyện khi click vào bất kỳ bìa nào.

### Bước 3: Thiết kế giao diện & đổi Theme bằng CSS (`styles.css`)
Có 3 kỹ thuật CSS quan trọng nhất được dùng trong bài này mà sinh viên năm nhất nên nắm:

1. **CSS Variables (`--ten-bien`) để làm Dark / Light / Slate Mode**:
   Thay vì viết cứng mã màu `#191a1c` ở 50 chỗ, ta định nghĩa biến ở đầu file:
   ```css
   html[data-theme="dark"] {
     --bg-main: #191a1c;
     --text-primary: #ffffff;
   }
   html[data-theme="light"] {
     --bg-main: #ffffff;
     --text-primary: #242424;
   }
   ```
   Khi JavaScript đổi `data-theme="light"`, toàn bộ trang web tự đổi màu ngay lập tức!

2. **CSS Grid & Flexbox cho bố cục**:
   - `display: flex`: Dùng cho thanh menu ngang, hàng nút bấm, sidebar.
   - `display: grid`: Dùng cho lưới **Latest Updates** (`grid-template-columns: repeat(4, minmax(0, 1fr))`) và thanh trượt ngang (`grid-auto-flow: column`).

3. **Responsive với `@media`**:
   Trên màn hình nhỏ hơn `1280px`, lưới 4 cột tự giảm còn 2 cột. Dưới `960px`, Sidebar ẩn đi và hiện nút 3 gạch (Hamburger Menu). Dưới `720px` (điện thoại), lưới giảm còn 1 cột để dễ đọc.

### Bước 4: Viết logic tương tác bằng JavaScript (`app.js`)
Thay vì copy-paste 24 thẻ HTML giống hệt nhau cho mục *Latest Updates*, ta lưu dữ liệu thành **mảng Object** trong `app.js` rồi dùng JS render tự động ra HTML:

1. **Tạo ảnh bìa SVG (`createCoverSvg`)**: Tự vẽ ảnh bìa bằng code SVG để trang web chạy **100% offline** mà không bao giờ bị lỗi vỡ ảnh.
2. **Hero Carousel (`renderHeroSlide`, `goToHeroSlide`)**: Lưu chỉ số slide hiện tại (`state.heroIndex`), khi bấm nút `Next` / `Prev` hoặc sau 6.5 giây thì cập nhật lại ảnh bìa, nền mờ và thông tin truyện.
3. **Lọc ngôn ngữ & Tìm kiếm tức thì**: Dùng hàm `.filter()` của mảng JS để lọc truyện theo từ khóa người dùng gõ hoặc theo nút `All / EN / VI / JP`.
4. **Lưu dữ liệu bằng `localStorage`**: Khi bạn đổi Theme hoặc bấm **+ Add to Library**, trạng thái được lưu vào `localStorage` của trình duyệt — tải lại trang (`F5`) vẫn không bị mất!

### Bước 5: Chạy thử trên máy tính (Run Local)
Dự án HTML/CSS/JS thuần **không cần bước compile hay cài `node_modules`**. Bạn có 3 cách để chạy:

- **Cách 1 (Nhanh nhất)**: Nhấp đúp chuột vào file `index.html` để mở thẳng bằng trình duyệt.
- **Cách 2 (Khuyên dùng khi đang code)**: Mở thư mục dự án bằng VS Code → chuột phải vào `index.html` → chọn **Open with Live Server**.
- **Cách 3 (Dùng Terminal)**:
  ```bash
  cd /Users/nam/Downloads/dump_project
  python3 -m http.server 8000
  ```
  Sau đó mở trình duyệt và vào địa chỉ: `http://localhost:8000`

---

## 4. Hướng dẫn DEPLOY đưa web lên Internet (Miễn phí 100%)

Sau khi web chạy ổn trên máy, bạn cần **Deploy** (đưa lên máy chủ) để có đường link `https://...` gửi cho thầy cô, bạn bè hoặc gắn vào CV. Dưới đây là 3 cách dễ nhất cho sinh viên:

### Cách 1: Netlify Drop (Siêu dễ — 30 giây, không cần biết Git)
Phù hợp nếu bạn cần nộp bài gấp hoặc chưa học Git:

1. Truy cập [https://app.netlify.com/drop](https://app.netlify.com/drop) (đăng nhập miễn phí bằng tài khoản GitHub hoặc Google).
2. Kéo thả **cả thư mục `dump_project`** từ máy tính vào ô *"Drag and drop your site output folder here"*.
3. Đợi 10–20 giây, Netlify sẽ cấp cho bạn một đường link dạng `https://ten-ngau-nhien.netlify.app`.
4. Bạn có thể vào **Site configuration → Change site name** để đổi thành tên đẹp hơn (ví dụ: `mangadex-clone-tenban.netlify.app`).

---

### Cách 2: GitHub Pages (Chuẩn sinh viên IT — nên thực hành!)
Đây là kỹ năng rất quan trọng khi đi học và đi làm.

**Bước 1: Tạo Repository trên GitHub**
1. Đăng nhập [https://github.com](https://github.com), bấm nút **+** ở góc phải trên → **New repository**.
2. Đặt tên repo (ví dụ: `mangadex-homepage-clone`), chọn chế độ **Public**, rồi bấm **Create repository**.

**Bước 2: Đẩy code từ máy lên GitHub**
Mở Terminal trong VS Code (`Ctrl + ~`), chạy lần lượt các lệnh sau:
```bash
# 1. Di chuyển vào thư mục dự án
cd /Users/nam/Downloads/dump_project

# 2. Khởi tạo Git
git init

# 3. Thêm toàn bộ file vào danh sách chuẩn bị lưu
git add .

# 4. Tạo commit đầu tiên
git commit -m "Build MangaDex homepage clone"

# 5. Đổi tên nhánh chính thành main
git branch -M main

# 6. Kết nối với repo GitHub (thay YOUR_USERNAME bằng tên GitHub của bạn)
git remote add origin https://github.com/YOUR_USERNAME/mangadex-homepage-clone.git

# 7. Đẩy code lên
git push -u origin main
```

**Bước 3: Bật GitHub Pages**
1. Vào lại repo trên GitHub → chọn tab **Settings** → mục **Pages** (ở menu bên trái).
2. Ở phần **Build and deployment → Branch**, chọn nhánh `main`, thư mục `/ (root)` → bấm **Save**.
3. Đợi khoảng 1–2 phút rồi F5 lại trang Settings → GitHub sẽ hiện đường link web của bạn:
   ```text
   https://YOUR_USERNAME.github.io/mangadex-homepage-clone/
   ```

> **Mẹo cập nhật web sau này**: Mỗi khi sửa code xong, bạn chỉ cần chạy 3 lệnh:
> ```bash
> git add .
> git commit -m "Cap nhat giao dien"
> git push
> ```
> Web trên GitHub Pages sẽ tự động cập nhật sau ~1 phút!

---

### Cách 3: Vercel (Nhanh, chuyên nghiệp)
1. Đẩy code lên GitHub giống **Bước 1 & 2 của Cách 2**.
2. Vào [https://vercel.com](https://vercel.com), đăng nhập bằng tài khoản **GitHub**.
3. Bấm **Add New... → Project** → chọn repo `mangadex-homepage-clone` → bấm **Import**.
4. Giữ nguyên cấu hình mặc định (vì là web tĩnh HTML/CSS/JS) → bấm **Deploy**.
5. Sau ~30 giây, bạn có ngay link `https://mangadex-homepage-clone.vercel.app`.

---

## 5. Các lỗi sinh viên năm nhất hay gặp & Cách sửa

| Lỗi gặp phải | Nguyên nhân phổ biến | Cách khắc phục |
| :--- | :--- | :--- |
| Mở web thấy toàn chữ đen trắng, không có giao diện | Sai tên file CSS hoặc file `styles.css` không nằm cùng thư mục với `index.html` | Kiểm tra đúng tên `styles.css` (có chữ `s`), đảm bảo nằm chung thư mục. |
| Bấm nút không chạy, danh sách truyện trống trơn | Code JS bị lỗi cú pháp hoặc quên gắn `<script src="app.js"></script>` | Bấm **F12** trên Chrome → chọn tab **Console** để xem dòng báo lỗi màu đỏ. |
| Sửa code xong nhưng F5 không thấy thay đổi | Quên bấm lưu file (`Ctrl + S` / `Cmd + S`) hoặc trình duyệt lưu cache cũ | Kiểm tra dấu chấm tròn trắng trên tab VS Code (chưa lưu). Trên trình duyệt bấm `Ctrl + Shift + R` (hoặc `Cmd + Shift + R`) để tải lại sạch cache. |
| Deploy lên GitHub Pages bị lỗi **404 Not Found** | Chưa có file tên chính xác là `index.html` ở thư mục gốc, hoặc chữ hoa `Index.html` | Đổi tên thành chữ thường `index.html` (server Linux phân biệt chữ hoa/thường!). |

---

## 6. Thử thách nhỏ để bạn tự luyện thêm

Nếu bạn đã hiểu cách chạy và deploy, hãy thử tự nâng cấp trang web này:
1. **Thêm truyện yêu thích của bạn**: Mở `app.js`, thêm 1 object mới vào mảng `POPULAR_TITLES` hoặc `LATEST_UPDATES` và xem nó tự động xuất hiện trên trang.
2. **Đổi màu thương hiệu**: Mở `styles.css`, thử đổi `--md-primary: #ff6740;` thành màu xanh `#3b82f6` hoặc tím `#8b5cf6`.
3. **Thay ảnh bìa thật**: Thay thuộc tính `cover: createCoverSvg(...)` bằng đường dẫn ảnh thật trong thư mục `images/` của bạn.
4. **Nâng cao (khi đã học `fetch` API)**: Thử dùng `fetch('https://api.mangadex.org/manga?limit=10')` để lấy dữ liệu truyện trực tiếp từ MangaDex thật!
