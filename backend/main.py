from contextlib import asynccontextmanager
import sqlite3
import os
import secrets

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pastes.db")

def get_db() -> sqlite3.Connection:
    """Return a new database connection (one per request)."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Create the pastes table if it doesn't exist."""
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS pastes (
            id    INTEGER PRIMARY KEY AUTOINCREMENT,
            hash  TEXT    UNIQUE NOT NULL,
            text  TEXT    NOT NULL
        )
    """)
    conn.commit()
    conn.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: ensure the database & table exist
    init_db()
    yield
    # Shutdown: nothing to clean up

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
def generate_hash(length: int = 9) -> str:
    return ''.join(secrets.choice(CHARS) for _ in range(length))
@app.get("/{hash1}")
def get_item(hash1: str):
    conn = get_db()
    row = conn.execute("SELECT hash, text FROM pastes WHERE hash = ?", (hash1,)).fetchone()
    conn.close()
    if row:
        return {
            "id": row["hash"],
            "text": row["text"]
        }
    else:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paste does not exist"
        )
@app.post("/data")
def create_paste(data: dict):
    text = data.get("text")
    if not text or not text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Text cannot be empty"
        )
    conn = get_db()
    
    for _ in range(10):
        hash1 = generate_hash()
        try:
            conn.execute("INSERT INTO pastes (hash, text) VALUES (?, ?)", (hash1, text))
            conn.commit()
            break
        except sqlite3.IntegrityError:
            continue
    else:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not generate a unique paste ID"
        )
        
    conn.close()
    return {
        "url": f"http://localhost:8000/{hash1}"
    }