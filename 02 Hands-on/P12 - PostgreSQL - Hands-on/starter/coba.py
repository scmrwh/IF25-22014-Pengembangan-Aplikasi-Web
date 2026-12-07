from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    # Membuat query: pilih Matkul, filter sks=3, urutkan berdasarkan nama
    q = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    
    # Eksekusi query dan cetak hasilnya
    for m in db.scalars(q):
        print(m.kode, "-", m.nama)

    # --- Bagian 2 Soal 3: Menambah data baru ---
    baru = Matkul(kode="IF25-21030", nama="Kecerdasan Buatan", sks=3)
    db.add(baru)
    # --- Bagian 2 Soal 4: Tanpa db.commit() ---
    # db.commit()
    # db.refresh(baru)
    print("Data berhasil ditambahkan:", baru.kode, baru.nama)