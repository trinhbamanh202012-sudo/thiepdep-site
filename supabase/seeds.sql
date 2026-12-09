INSERT INTO website_settings (setting_key, setting_value) VALUES
('site_name', 'THIEPDEP'),
('site_slogan', 'THIEPDEP – Nơi lưu giữ khoảnh khắc ngày chung đôi.'),
('zalo_link', 'https://zalo.me/0900000000'),
('support_hours', '06:00 – 00:00')
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO templates (slug, name, category, style_tag, description, primary_color, secondary_color, bg_color, layout_key, default_config_json, is_featured, sort_order) VALUES
('luxury-bordeaux', 'Rượu Vang & Vàng Champagne', 'Sang trọng', 'Đỏ rượu vang', 'Thiết kế thiệp cưới cao cấp kết hợp sắc đỏ rượu vang và ánh kim champagne.', '#7A1C33', '#D4AF37', '#FAF7F2', 'envelope_3d', '{"effect":"petals","effect_3d":true,"density":24}', TRUE, 1),
('cream-silk', 'Lụa Trắng Kem Tinh Khôi', 'Trắng kem', 'Tối giản', 'Phong cách tối giản thanh lịch trên nền trắng kem dịu mắt.', '#5C3A21', '#C8A96A', '#FAF7F2', 'classic_luxury', '{"effect":"sparkles","effect_3d":true,"density":20}', TRUE, 2),
('blush-romance', 'Hồng Pastel Mộng Mơ', 'Hồng pastel', 'Hàn Quốc', 'Tông hồng phấn nhẹ nhàng, lãng mạn theo phong cách Hàn Quốc.', '#9D4B5E', '#E8B4BC', '#FFF7F9', 'korean_minimal', '{"effect":"cherry_blossom","effect_3d":true,"density":24}', TRUE, 3),
('vietnam-heritage', 'Son Sắt Truyền Thống Việt', 'Truyền thống Việt Nam', 'Đỏ truyền thống', 'Họa tiết song hỷ, hoa đào và sắc đỏ son truyền thống trang trọng.', '#9B1B30', '#D4AF37', '#FFF8F0', 'traditional_vn', '{"effect":"peach_blossom","effect_3d":true,"density":24}', TRUE, 4),
('royal-champagne', 'Hoàng Gia Champagne', 'Luxury', 'Vàng champagne', 'Bố cục tạp chí cưới sang trọng với viền ánh kim và lật trang 3D.', '#4A2C2A', '#D4AF37', '#FBF8F1', 'book_3d', '{"effect":"gold_dust","effect_3d":true,"density":24}', TRUE, 5),
('minimalist-ivory', 'Tối Giản Hiện Đại', 'Tối giản', 'Hiện đại', 'Typography sắc nét, tối ưu trải nghiệm đọc trên điện thoại.', '#2D2926', '#A68A64', '#FFFFFF', 'modern_editorial', '{"effect":"none","effect_3d":false,"density":15}', FALSE, 6),
('botanical-garden', 'Vườn Hoa Thảo Mộc', 'Hoa lá', 'Thiên nhiên', 'Cảm hứng khu vườn tiệc cưới ngoài trời với lá ô liu và cánh hoa.', '#2E5A44', '#C9A96E', '#F6F9F6', 'botanical', '{"effect":"leaves","effect_3d":true,"density":22}', TRUE, 7),
('vintage-letter', 'Bức Thư Tình Cổ Điển', 'Vintage', 'Cổ điển', 'Giấy thư cổ điển, dấu sáp niêm phong phong cách châu Âu.', '#6B4226', '#B8860B', '#F5EFE6', 'vintage_letter', '{"effect":"gold_dust","effect_3d":true,"density":20}', FALSE, 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO cms_sections (section_key, title, draft_content_json, published_content_json, status, version, published_at) VALUES
('hero', 'Hero Banner Trang Chủ',
'{"headline":"Tạo thiệp cưới online miễn phí","subheadline":"THIEPDEP – Nơi lưu giữ khoảnh khắc ngày chung đôi. Thiết kế thiệp cưới sang trọng với hiệu ứng 3D, hoa rơi, thiệp mời cá nhân hóa từng khách, VietQR mừng cưới và Google Maps.","cta_primary":"Bắt đầu tạo thiệp","cta_secondary":"Khám phá mẫu thiệp"}'::jsonb,
'{"headline":"Tạo thiệp cưới online miễn phí","subheadline":"THIEPDEP – Nơi lưu giữ khoảnh khắc ngày chung đôi. Thiết kế thiệp cưới sang trọng với hiệu ứng 3D, hoa rơi, thiệp mời cá nhân hóa từng khách, VietQR mừng cưới và Google Maps.","cta_primary":"Bắt đầu tạo thiệp","cta_secondary":"Khám phá mẫu thiệp"}'::jsonb,
'published', 1, NOW())
ON CONFLICT (section_key) DO NOTHING;
