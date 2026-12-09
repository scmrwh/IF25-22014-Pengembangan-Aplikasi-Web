"use client";
import { useState, useRef } from "react";

const API_URL = "http://localhost:8000";

// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [hasilEdit, setHasilEdit] = useState("");
  const [kategori, setKategori] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");

  // useRef untuk menyimpan AbortController agar bisa dibatalkan
  const kendali = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    kendali.current = new AbortController(); // Siapkan pembatalan
    setMemuat(true);
    setGalat("");
    setHasilEdit("");

    try {
      const res = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal, // Hubungkan dengan AbortController
      });

      if (!res.ok) throw new Error(`Gagal meringkas (kode ${res.status})`);
      
      const data = await res.json();
      setKategori(data.kategori);
      // Gabungkan list poin menjadi teks yang dipisah enter
      setHasilEdit(data.poin.map((p) => `- ${p}`).join("\n"));
      
    } catch (err) {
      // Jika error karena dibatalkan (AbortError), jangan tampilkan pesan error merah
      if (err.name !== "AbortError") {
        setGalat("Server tidak terjangkau atau AI gagal. Coba lagi.");
      }
    } finally {
      setMemuat(false);
    }
  }

  return (
    <main style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
    <h1>Ringkas pengumuman</h1>

    <form onSubmit={handleRingkas}>
        <textarea
          rows={6}
          style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          placeholder="Masukkan teks pengumuman (minimal 50 karakter)..."
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          disabled={memuat}
        />
        
        <div>
          {/* Tombol Ringkas mati saat memuat atau teks kurang dari 50 */}
          <button type="submit" disabled={memuat || teks.length < 50}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>
          
          {/* Tombol Batalkan hanya muncul saat memuat */}
          {memuat && (
            <button 
              type="button" 
              onClick={() => kendali.current?.abort()} 
              style={{ marginLeft: "10px", color: "red" }}
            >
              Batalkan
            </button>
          )}
        </div>
      </form>

      {/* Pesan memuat dengan role="status" */}
      {memuat && <p role="status">Sedang memproses... (perkiraan waktu 5-10 detik)</p>}
      
      {/* Pesan galat dengan role="alert" */}
      {galat && <p role="alert" style={{ color: "red", fontWeight: "bold" }}>{galat}</p>}

      {/* Hasil Ringkasan */}
      {hasilEdit && (
        <div style={{ marginTop: "20px" }}>
          <p><strong>Kategori:</strong> {kategori}</p>
          <label style={{ fontStyle: "italic", fontSize: "14px" }}>
            Dibuat AI, periksa sebelum dipakai:
          </label>
          {/* Hasil ditaruh di textarea agar bisa diedit */}
          <textarea
            rows={5}
            style={{ width: "100%", padding: "10px", marginTop: "5px" }}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
          />
        </div>
      )}
    </main>
  );
}

