from typing import Annotated
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])

# TODO: GET /matkul dan POST /matkul memakai basis data (409 bila kode sudah ada)
# Dependency untuk session database
DB = Annotated[Session, Depends(get_db)]

# Model Pydantic
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None

class MatkulOut(MatkulIn):
    # from_attributes=True wajib ada agar Pydantic bisa membaca objek SQLAlchemy
    model_config = ConfigDict(from_attributes=True)
    id: int

# Endpoint GET
@app.get("/matkul", response_model=list[MatkulOut])
def daftar(db: DB):
    # Mengambil semua data dari tabel matkul
    return db.scalars(select(Matkul)).all()

# Endpoint POST
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(m: MatkulIn, db: DB):
    # Membuat objek model SQLAlchemy dari input Pydantic
    baru = Matkul(**m.model_dump())
    db.add(baru)
    
    try:
        db.commit()
        db.refresh(baru)
        return baru
    except IntegrityError:
        db.rollback() # Batalkan jika error
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah terdaftar")