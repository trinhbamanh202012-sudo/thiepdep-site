# THIEPDEP – Hướng dẫn triển khai lên Vercel + Supabase + Tên miền riêng `thiepdep.site`

## Bước 1: Tạo Database miễn phí trên Supabase
1. Truy cập https://supabase.com -> đăng nhập -> **New Project**.
2. Vào **SQL Editor** -> copy toàn bộ nội dung file `supabase/schema.sql` và bấm **Run**.
3. Tiếp tục mở query mới -> copy toàn bộ nội dung file `supabase/seeds.sql` và bấm **Run** để nạp 8 mẫu thiệp & nội dung trang chủ.
4. Vào **Project Settings -> API**, copy:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public` (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `service_role secret` (`SUPABASE_SERVICE_ROLE_KEY`)

## Bước 2: Deploy lên Vercel
1. Tạo repo GitHub (hoặc dùng Vercel CLI), đẩy thư mục dự án lên.
2. Truy cập https://vercel.com -> **Add New Project** -> chọn repo vừa tạo.
3. Trong phần **Environment Variables**, thêm các biến từ `.env.example`:
   - `NEXT_PUBLIC_SITE_URL` = `https://thiepdep.site`
   - `NEXT_PUBLIC_SUPABASE_URL` = *(URL từ Supabase)*
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(anon key từ Supabase)*
   - `SUPABASE_SERVICE_ROLE_KEY` = *(service_role key từ Supabase)*
   - `AUTH_SECRET` = *(chuỗi ngẫu nhiên dài tối thiểu 32 ký tự)*
   - `TELEGRAM_BOT_TOKEN` = *(tùy chọn)*
   - `TELEGRAM_CHAT_ID` = *(tùy chọn)*
4. Bấm **Deploy**.

## Bước 3: Gắn tên miền riêng `thiepdep.site`
1. Trong Vercel Project -> **Settings -> Domains** -> nhập `thiepdep.site` -> bấm **Add**.
2. Vào trang quản lý DNS của nhà cung cấp tên miền `thiepdep.site`, cấu hình:
   - Bản ghi **A**: Host `@` -> Value `76.76.21.21`
   - Bản ghi **CNAME**: Host `www` -> Value `cname.vercel-dns.com`
3. Chờ 5–15 phút để DNS cập nhật và Vercel tự động cấp chứng chỉ SSL HTTPS miễn phí.

## Bước 4: Nâng quyền Super Admin cho tài khoản đầu tiên
1. Truy cập `https://thiepdep.site/dang-ky` để tạo tài khoản của bạn.
2. Vào Supabase -> **SQL Editor**, chạy lệnh:
   ```sql
   UPDATE users SET role = 'super_admin', plan_code = 'PRO' WHERE username = 'ten_dang_nhap_cua_ban';
   ```
3. Đăng nhập lại và truy cập `https://thiepdep.site/admin`.
