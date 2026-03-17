from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import httpx

app = FastAPI(title="Symbion API", description="生物物种查询数据库")

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 模拟数据 - 后续对接真实数据源
SPECIES_DATA = [
    {
        "id": 1,
        "scientific_name": "Camelus ferus",
        "common_name": "野骆驼",
        "english_name": "Wild Bactrian Camel",
        "kingdom": "Animalia",
        "phylum": "Chordata",
        "class": "Mammalia",
        "order": "Artiodactyla",
        "family": "Camelidae",
        "genus": "Camelus",
        "description": "野双峰驼，国家一级保护动物，主要分布在中国新疆和蒙古。",
    },
    {
        "id": 2,
        "scientific_name": "Magnolia denudata",
        "common_name": "玉兰",
        "english_name": "Yulan Magnolia",
        "kingdom": "Plantae",
        "phylum": "Tracheophyta",
        "class": "Magnoliopsida",
        "order": "Magnoliales",
        "family": "Magnoliaceae",
        "genus": "Magnolia",
        "description": "落叶乔木，早春开花，白色或淡紫色花瓣。",
    },
    {
        "id": 3,
        "scientific_name": "Panthera tigris",
        "common_name": "虎",
        "english_name": "Tiger",
        "kingdom": "Animalia",
        "phylum": "Chordata",
        "class": "Mammalia",
        "order": "Carnivora",
        "family": "Felidae",
        "genus": "Panthera",
        "description": "大型猫科动物，顶级捕食者，国家一级保护动物。",
    },
]

class SpeciesSearch(BaseModel):
    keyword: Optional[str] = None
    kingdom: Optional[str] = None
    language: str = "zh"

@app.get("/")
async def root():
    return {"message": "Symbion API", "version": "1.0.0"}

@app.get("/api/species")
async def search_species(
    q: Optional[str] = None,
    kingdom: Optional[str] = None,
    language: str = "zh"
):
    """搜索物种"""
    results = SPECIES_DATA
    
    if q:
        q_lower = q.lower()
        results = [
            s for s in results 
            if q_lower in s.get("scientific_name", "").lower()
            or q_lower in s.get("common_name", "").lower()
            or q_lower in s.get("english_name", "").lower()
        ]
    
    if kingdom:
        results = [s for s in results if s.get("kingdom") == kingdom]
    
    return {
        "total": len(results),
        "data": results
    }

@app.get("/api/species/{species_id}")
async def get_species(species_id: int, language: str = "zh"):
    """获取物种详情"""
    for species in SPECIES_DATA:
        if species["id"] == species_id:
            return species
    raise HTTPException(status_code=404, detail="Species not found")

@app.get("/api/kingdoms")
async def get_kingdoms():
    """获取所有界"""
    kingdoms = list(set(s.get("kingdom", "") for s in SPECIES_DATA))
    return {"data": kingdoms}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)