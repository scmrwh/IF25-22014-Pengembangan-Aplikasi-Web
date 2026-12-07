"use client"; // Wajib ditambahkan karena kita akan pakai useState

import { useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

export default function Beranda() {
  // 1. State untuk menyimpan isi ketikan form
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });
  
  // 2. State untuk menyimpan pesan error dari FastAPI
  const [galat, setGalat] = useState(null); 
  
  // 3. State untuk pesan sukses
  const [pesan, setPesan] = useState(null);

  // Fungsi yang dijalankan saat tombol Simpan diklik
  const handleSubmit = async (e) => {
    e.preventDefault();
    setGalat(null); // Reset error setiap kali mau simpan
    setPesan(null);

    try {
      const res = await fetch("http://localhost:8000/matkul", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: form.kode,
          nama: form.nama,
          sks: parseInt(form.sks) // Ubah string dari input jadi angka
        }),
      });

      // --- INI BAGIAN YANG DIMINTA DI SOAL 4 ---
      if (res.status === 422) {
        const data = await res.json();
        // Ambil pesan error pertama dari FastAPI (misal: "String should match pattern...")
        setGalat(data.detail[0].msg); 
        return;
      }
      // -----------------------------------------

      if (!res.ok) {
        setGalat("Gagal menyimpan data. Mungkin kode sudah ada.");
        return;
      }

      // Kalau berhasil (201)
      setPesan("Mata kuliah berhasil ditambahkan!");
      setForm({ kode: "", nama: "", sks: "" }); // Kosongkan form lagi
      
    } catch (error) {
      setGalat("Terjadi kesalahan jaringan.");
    }
  };

  return (
    <main style={{ padding: "20px" }}>
      <h1>Mata kuliah</h1>

      {/* --- FORMULIR TAMBAH --- */}
      <div style={{ marginBottom: "30px", padding: "20px", border: "1px solid #ccc" }}>
        <h3>Tambah Mata Kuliah</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "300px" }}>
          
          <div>
            <label>Kode: </label>
            <input 
              type="text" 
              value={form.kode} 
              onChange={(e) => setForm({ ...form, kode: e.target.value })} 
              placeholder="Contoh: IF25-12345"
            />
          </div>

          <div>
            <label>Nama: </label>
            <input 
              type="text" 
              value={form.nama} 
              onChange={(e) => setForm({ ...form, nama: e.target.value })} 
            />
          </div>

          <div>
            <label>SKS: </label>
            <input 
              type="number" 
              value={form.sks} 
              onChange={(e) => setForm({ ...form, sks: e.target.value })} 
            />
          </div>

          {/* MENAMPILKAN PESAN ERROR 422 DI SINI */}
          {galat && <p style={{ color: "red", margin: 0, fontSize: "14px" }}>⚠️ {galat}</p>}
          {pesan && <p style={{ color: "green", margin: 0, fontSize: "14px" }}>{pesan}</p>}

          <button type="submit" style={{ padding: "8px", cursor: "pointer" }}>
            Simpan Data
          </button>
        </form>
      </div>

    </main>
  );
}