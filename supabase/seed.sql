INSERT INTO suppliers (id, name, contact_person, email, phone, address, notes)
VALUES
(uuid_generate_v4(), 'PT Sumber Makmur Abadi', 'Budi Santoso', 'budi@sumbermakmur.co.id', '021-55667788', 'Jakarta Barat', 'Supplier bahan bangunan'),
(uuid_generate_v4(), 'CV Jaya Sentosa', 'Andi Wijaya', 'andi@jayasentosa.co.id', '022-77889900', 'Bandung', 'Supplier alat listrik'),
(uuid_generate_v4(), 'PT Nusantara Elektronik', 'Rina Kurniawati', 'rina@nusantaraelek.co.id', '031-88990011', 'Surabaya', 'Distributor elektronik'),
(uuid_generate_v4(), 'PT Tani Sejahtera', 'Hendra Saputra', 'hendra@tanisejahtera.co.id', '0274-667788', 'Sleman, Yogyakarta', 'Produk pertanian'),
(uuid_generate_v4(), 'CV Mega Plastik', 'Dewi Lestari', 'dewi@megaplastik.co.id', '061-4455667', 'Medan', 'Kemasan plastik'),
(uuid_generate_v4(), 'PT Indo Kimia Jaya', 'Fajar Pratama', 'fajar@indokimia.co.id', '021-99887766', 'Bekasi', 'Bahan kimia industri'),
(uuid_generate_v4(), 'PT Cahaya Teknik', 'Agus Salim', 'agus@cahayateknik.co.id', '024-33445566', 'Semarang', 'Peralatan teknik'),
(uuid_generate_v4(), 'CV Berkah Logam', 'Slamet Riyadi', 'slamet@berkahlogam.co.id', '0271-556677', 'Solo', 'Besi dan logam'),
(uuid_generate_v4(), 'PT Mitra Office Indonesia', 'Yuni Astuti', 'yuni@mitraoffice.co.id', '021-44556677', 'Jakarta Selatan', 'Perlengkapan kantor'),
(uuid_generate_v4(), 'PT Surya Abadi Food', 'Rizky Maulana', 'rizky@suryabadi.co.id', '031-77665544', 'Sidoarjo', 'Bahan makanan');

INSERT INTO products (
  id,
  supplier_id,
  name,
  sku,
  description,
  buy_price,
  sell_price,
  current_stock,
  min_stock_level
)
VALUES
-- PT Sumber Makmur Abadi
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Sumber Makmur Abadi'),
 'Semen Portland 40kg',
 'SMA-SEM-40',
 'Semen Portland kualitas tinggi',
 52000, 65000, 100, 20),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Sumber Makmur Abadi'),
 'Pasir Bangunan 1m3',
 'SMA-PAS-01',
 'Pasir bangunan ayak',
 180000, 230000, 50, 10),

-- CV Jaya Sentosa
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'CV Jaya Sentosa'),
 'Kabel NYM 2x1.5mm',
 'JS-KBL-215',
 'Kabel listrik standar SNI',
 850000, 990000, 40, 5),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'CV Jaya Sentosa'),
 'Stop Kontak 4 Lubang',
 'JS-STP-04',
 'Stop kontak arde',
 35000, 50000, 150, 20),

-- PT Nusantara Elektronik
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Nusantara Elektronik'),
 'Monitor LED 24 Inch',
 'NE-MON-24',
 'Monitor Full HD',
 1750000, 2150000, 25, 5),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Nusantara Elektronik'),
 'Keyboard Mechanical',
 'NE-KBD-MEC',
 'Keyboard mechanical RGB',
 450000, 650000, 30, 5),

-- PT Tani Sejahtera
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Tani Sejahtera'),
 'Pupuk NPK 25kg',
 'TS-NPK-25',
 'Pupuk NPK seimbang',
 280000, 350000, 60, 10),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Tani Sejahtera'),
 'Benih Jagung Hibrida',
 'TS-BNJ-01',
 'Benih jagung hasil tinggi',
 75000, 95000, 120, 20),

-- CV Mega Plastik
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'CV Mega Plastik'),
 'Plastik PE 1kg',
 'MP-PE-01',
 'Plastik PE bening',
 32000, 45000, 200, 30),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'CV Mega Plastik'),
 'Kantong Plastik Sampah',
 'MP-KPS-90',
 'Ukuran 90x120 cm',
 40000, 60000, 180, 25),

-- PT Indo Kimia Jaya
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Indo Kimia Jaya'),
 'Alkohol 70%',
 'IKJ-ALK-70',
 'Alkohol antiseptik',
 18000, 30000, 300, 50),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Indo Kimia Jaya'),
 'Sodium Hypochlorite',
 'IKJ-SHC-01',
 'Bahan disinfektan',
 22000, 35000, 150, 30),

-- PT Cahaya Teknik
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Cahaya Teknik'),
 'Bor Listrik 500W',
 'CT-BOR-500',
 'Bor listrik serbaguna',
 420000, 550000, 35, 5),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Cahaya Teknik'),
 'Gerinda Tangan',
 'CT-GRD-04',
 'Gerinda 4 inch',
 380000, 520000, 40, 5),

-- CV Berkah Logam
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'CV Berkah Logam'),
 'Besi Hollow 4x4',
 'BL-HLW-44',
 'Besi hollow galvanis',
 95000, 120000, 80, 15),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'CV Berkah Logam'),
 'Plat Besi 1.2mm',
 'BL-PLT-12',
 'Plat besi hitam',
 210000, 260000, 60, 10),

-- PT Mitra Office Indonesia
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Mitra Office Indonesia'),
 'Kertas A4 80gsm',
 'MO-KRT-A4',
 'Kertas fotokopi',
 52000, 65000, 500, 100),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Mitra Office Indonesia'),
 'Pulpen Gel Hitam',
 'MO-PLP-01',
 'Pulpen tinta gel',
 3500, 6000, 1000, 200),

-- PT Surya Abadi Food
(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Surya Abadi Food'),
 'Gula Pasir 1kg',
 'SAF-GLP-01',
 'Gula pasir premium',
 13500, 16000, 300, 50),

(uuid_generate_v4(),
 (SELECT id FROM suppliers WHERE name = 'PT Surya Abadi Food'),
 'Tepung Terigu 1kg',
 'SAF-TPG-01',
 'Tepung serbaguna',
 12000, 15000, 280, 50);
