from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
import uuid
import uvicorn
from datetime import datetime
from typing import Optional
import mimetypes

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Создаем директорию uploads ДО монтирования статики
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Подключение статики
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ============== НОВОСТИ ==============
news_db = [
    {
        "id": 1,
        "name": "Update 1.0 — The Liminal Awakening",
        "image": "https://via.placeholder.com/400x200/6d09f0/ffffff?text=Update+1.0",
        "description": "The first major update has arrived.",
        "date": "2026-08-05",
        "items": [
            "New Map: The Abandoned Office",
            "New Hunter Ability: 'Shadow Step'",
            "Fixed bug with portals not spawning",
            "New 5 skins added to the shop"
        ]
    },
    {
        "id": 2,
        "name": "New Skin Collection: 'Neon Void'",
        "image": "https://via.placeholder.com/400x200/00093b/6d09f0?text=Neon+Void",
        "description": "Unlock the new Neon Void skin set in the store.",
        "date": "2026-08-04",
        "items": [
            "Neon Void Knife",
            "Neon Void Survivor Outfit",
            "Neon Void Hunter Mask",
            "Special Neon Portal Effect"
        ]
    },
    {
        "id": 3,
        "name": "Liminal League — Season 1 Begins",
        "image": "https://via.placeholder.com/400x200/6d09f0/ffffff?text=Season+1",
        "description": "Compete in the first official Liminal League.",
        "date": "2026-08-03",
        "items": [
            "New ranked system",
            "Exclusive Season 1 rewards",
            "Top 100 leaderboard",
            "Special trophy for the winner"
        ]
    }
]

# ============== ВСЕ ПРЕДМЕТЫ ИЗ ИГРЫ ==============
items_db = {
    "knives": [
        {"id": 1, "name": "Knife", "image": "https://via.placeholder.com/300x300/6d09f0/ffffff?text=Knife", "description": "Default knife for the hunter.", "rarity": "Common", "trading_value": 10},
        {"id": 2, "name": "Green Knife", "image": "https://via.placeholder.com/300x300/00ff41/000000?text=Green+Knife", "description": "A sharp green blade.", "rarity": "Common", "trading_value": 25},
        {"id": 3, "name": "Purple Knife", "image": "https://via.placeholder.com/300x300/6d09f0/000000?text=Purple+Knife", "description": "Royal purple.", "rarity": "Common", "trading_value": 30}
    ],
    "hunters": [
        {"id": 1, "name": "You", "image": "https://via.placeholder.com/300x300/6d09f0/ffffff?text=You", "description": "The default hunter. Just you.", "rarity": "Common", "trading_value": 0},
        {"id": 2, "name": "Clown", "image": "https://via.placeholder.com/300x300/ff0000/ffffff?text=Clown", "description": "Laughter hides the madness.", "rarity": "Common", "trading_value": 50},
        {"id": 3, "name": "Butcher", "image": "https://via.placeholder.com/300x300/8b0000/ffffff?text=Butcher", "description": "Fresh meat.", "rarity": "Rare", "trading_value": 750}
    ],
    "hunter_abilities": [
        {"id": 1, "name": "Throw Knife", "image": "https://via.placeholder.com/300x300/6d09f0/ffffff?text=Throw+Knife", "description": "Throw a knife at survivors.", "rarity": "Rare", "trading_value": 1000},
        {"id": 2, "name": "Vine", "image": "https://via.placeholder.com/300x300/00ff41/000000?text=Vine", "description": "Summon vines to stop survivors.", "rarity": "Epic", "trading_value": 7500}
    ],
    "survivor_abilities": [
        {"id": 1, "name": "Double Jump", "image": "https://via.placeholder.com/300x300/6d09f0/ffffff?text=Double+Jump", "description": "Jump twice. Always active.", "rarity": "Legendary", "trading_value": 450},
        {"id": 2, "name": "Invisibility", "image": "https://via.placeholder.com/300x300/6d09f0/ffffff?text=Invisibility", "description": "Become invisible for 4 seconds.", "rarity": "Epic", "trading_value": 5000}
    ]
}

# ============== БАГ-РЕПОРТЫ ==============
reports = []

# Разрешенные типы изображений
ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"]
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

@app.post("/api/reports")
async def create_report(
    title: str = Form(...),
    description: str = Form(...),
    file: Optional[UploadFile] = File(None)
):
    """Создание баг-репорта с возможностью прикрепить фото"""
    
    print(f"Received form data - Title: {title}, Description: {description}")
    
    if not title or not description:
        raise HTTPException(status_code=400, detail="Title and description are required")
    
    file_url = None
    file_type = None
    file_size = 0
    
    # Если файл был загружен, обрабатываем его
    if file and file.filename:
        try:
            # Проверяем тип файла
            content_type = file.content_type or mimetypes.guess_type(file.filename)[0]
            print(f"File content type: {content_type}")
            
            # Проверяем, что файл - изображение
            if content_type not in ALLOWED_IMAGE_TYPES:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Only images are allowed. Got: {content_type}"
                )
            
            file_type = "image"
            
            # Определяем расширение
            file_extension = os.path.splitext(file.filename)[1].lower()
            if not file_extension:
                file_extension = mimetypes.guess_extension(content_type) or '.jpg'
            
            # Нормализуем расширение
            if file_extension not in ['.jpg', '.jpeg', '.png', '.gif', '.webp']:
                file_extension = '.jpg'
            
            filename = f"{uuid.uuid4()}{file_extension}"
            filepath = os.path.join(UPLOAD_DIR, filename)
            
            # Сохраняем файл с проверкой размера
            chunk_size = 1024 * 1024  # 1 MB chunks
            
            with open(filepath, "wb") as buffer:
                while True:
                    chunk = await file.read(chunk_size)
                    if not chunk:
                        break
                    file_size += len(chunk)
                    
                    if file_size > MAX_FILE_SIZE:
                        buffer.close()
                        os.remove(filepath)
                        raise HTTPException(
                            status_code=400,
                            detail=f"File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)} MB"
                        )
                    
                    buffer.write(chunk)
            
            file_url = f"/uploads/{filename}"
            print(f"Image saved: {file_url} (size: {file_size / (1024*1024):.2f} MB)")
            
        except HTTPException:
            raise
        except Exception as e:
            print(f"File upload error: {e}")
            raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")
    
    # Создаем репорт
    report = {
        "id": len(reports) + 1,
        "title": title,
        "description": description,
        "file": file_url,
        "file_type": file_type,
        "file_size_mb": round(file_size / (1024*1024), 2) if file_size else None,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "status": "open"
    }
    
    reports.append(report)
    print(f"Report added: {report}")
    
    return {
        "status": "ok", 
        "message": "Report sent successfully",
        "report": report
    }

@app.get("/api/reports")
async def get_reports():
    """Получение всех баг-репортов"""
    print(f"Returning {len(reports)} reports")
    return reports

# ============== API ==============
@app.get("/api/news")
async def get_news():
    return news_db

@app.get("/api/items")
async def get_items():
    return items_db

if __name__ == "__main__":
    print("Server starting...")
    print("Server running at http://localhost:8000")
    print(f"Max image size: {MAX_FILE_SIZE // (1024*1024)} MB")
    uvicorn.run(app, host="0.0.0.0", port=8000)