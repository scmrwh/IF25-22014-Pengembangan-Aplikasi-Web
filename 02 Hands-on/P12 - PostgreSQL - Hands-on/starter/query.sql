-- Bagian 1 Soal 1: Membuat database dan menjalankan schema & seed
CREATE DATABASE krs_124140161;

-- Perintah schema.sql dan seed.sql dijalankan via terminal psql
-- psql -d krs_124140161 -f schema.sql
-- psql -d krs_124140161 -f seed.sql

-- Bagian 1 Soal 2: Tambah data diri & ambil 3 matkul
INSERT INTO mahasiswa (nim, nama) VALUES --Memasukkan data ke tabel mahasiswa  
('124140161', 'Suci Marwah Anissa');

INSERT INTO krs (mahasiswa_id, matkul_id, semester) VALUES -- Mengambil 3 matkul untuk Suci di semester 3
((SELECT id FROM mahasiswa WHERE nim = '124140161'), 1, 3),
((SELECT id FROM mahasiswa WHERE nim = '124140161'), 2, 3),
((SELECT id FROM mahasiswa WHERE nim = '124140161'), 3, 3);

-- Bagian 1 Soal 3: Query KRS lengkap semester 3 (JOIN 3 tabel)
SELECT 
    m.nim, 
    m.nama AS nama_mahasiswa, 
    mk.kode, 
    mk.nama AS nama_matkul, 
    mk.sks
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
WHERE k.semester = 3;

-- Bagian 1 Soal 4: Total SKS per mahasiswa di atas 6 (GROUP BY & HAVING)
SELECT 
    m.nim, 
    m.nama, 
    SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
GROUP BY m.nim, m.nama
HAVING SUM(mk.sks) > 6;