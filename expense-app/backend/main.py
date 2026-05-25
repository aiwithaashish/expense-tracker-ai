from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv
from datetime import datetime

import firebase_admin
from firebase_admin import credentials, firestore

load_dotenv()

FIREBASE_CREDENTIALS_PATH = os.getenv("FIREBASE_CREDENTIALS_PATH")
FIRESTORE_COLLECTION = os.getenv("FIRESTORE_COLLECTION", "expenses")

if not FIREBASE_CREDENTIALS_PATH:
    raise RuntimeError(
        "backend/.env must contain FIREBASE_CREDENTIALS_PATH pointing to your Firebase service account JSON file."
    )

if not os.path.exists(FIREBASE_CREDENTIALS_PATH):
    raise RuntimeError(
        f"Firebase credentials file not found: {FIREBASE_CREDENTIALS_PATH}"
    )

cred = credentials.Certificate(FIREBASE_CREDENTIALS_PATH)
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()
collection = db.collection(FIRESTORE_COLLECTION)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Expense(BaseModel):
    description: str
    category: str
    amount: float
    date: Optional[str] = None

@app.get("/")
def root():
    return {"status": "Expense Tracker API is running"}

def serialize_doc(doc):
    data = doc.to_dict() or {}
    created_at = data.get("created_at")
    if hasattr(created_at, "isoformat"):
        created_at = created_at.isoformat()
    return {
        "id": doc.id,
        "description": data.get("description", ""),
        "category": data.get("category", "Other"),
        "amount": float(data.get("amount", 0) or 0),
        "date": data.get("date", ""),
        "created_at": created_at,
    }

@app.get("/expenses")
def get_expenses():
    docs = collection.order_by("created_at", direction=firestore.Query.DESCENDING).stream()
    return [serialize_doc(doc) for doc in docs]

@app.post("/expenses")
def add_expense(expense: Expense):
    data = {
        "description": expense.description,
        "category": expense.category,
        "amount": expense.amount,
        "date": expense.date or datetime.utcnow().strftime("%Y-%m-%d"),
        "created_at": firestore.SERVER_TIMESTAMP,
    }
    _, doc_ref = collection.add(data)
    doc = doc_ref.get()
    return serialize_doc(doc)

@app.delete("/expenses/{expense_id}")
def delete_expense(expense_id: str):
    doc_ref = collection.document(expense_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Expense not found")
    doc_ref.delete()
    return {"message": "Deleted successfully"}

@app.get("/summary")
def get_summary():
    docs = collection.stream()
    expenses = []
    for doc in docs:
        data = doc.to_dict() or {}
        try:
            amount = float(data.get("amount", 0) or 0)
        except (TypeError, ValueError):
            amount = 0.0
        expenses.append({
            "category": data.get("category", "Other"),
            "amount": amount,
            "date": data.get("date", ""),
        })
    total = sum(e["amount"] for e in expenses)
    by_category = {}
    for e in expenses:
        cat = e["category"]
        by_category[cat] = by_category.get(cat, 0) + e["amount"]
    return {
        "total": round(total, 2),
        "count": len(expenses),
        "by_category": by_category,
        "daily_average": round(total / 30, 2),
    }
