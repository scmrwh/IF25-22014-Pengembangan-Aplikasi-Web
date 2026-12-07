from fastapi import FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware # menambahkan
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

# Tambahan CORS (BAGIAN 1 SOAL 3)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
@app.get("/matkul") # # BAGIAN 2 SOAL 1: GET /matkul 
def daftar(sks: int | None = None, batas: int = 6):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]

# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}") # BAGIAN 2 SOAL 2: GET /matkul/{kode}
def detail(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

@app.get("/halo/{nama}") # BAGIAN 2 SOAL 4: GET /halo/{nama}
def sapaan(nama: str):
    return {"pesan": f"Halo, {nama}!"}

# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
class MatkulIn(BaseModel): # BAGIAN 3 SOAL 1: Model Pydantic
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
class MatkulOut(MatkulIn):
    pass

@app.post("/matkul", response_model=MatkulOut, status_code=201) # BAGIAN 3 SOAL 2: POST /matkul
def tambah_matkul(m: MatkulIn):
    for item in DATA: # cek apakah kode sudah ada di List DATA
        if item["kode"] == m.kode:
            raise HTTPException(status_code=409, detail="Kode mata kuliah sudah terdaftar")
    baru = m.model_dump() # kalau belum ubah input dan masukkan list
    DATA.append(baru)
    return baru # mengembalikan data yang baru dibuat

@app.put("/matkul/{kode}", response_model=MatkulOut) # BAGIAN 3 SOAL 4: PUT /matkul/{kode}
def update_matkul(kode: str, m: MatkulIn):  
    for i, item in enumerate(DATA):
        if item["kode"] == kode:
           DATA[i] = m.model_dump()
           return DATA[i] 
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_matkul(kode: str):
    for i, item in enumerate(DATA):
        if item["kode"] == kode:
            DATA.pop(i)
            return Response(status_code=status.HTTP_204_NO_CONTENT)
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
