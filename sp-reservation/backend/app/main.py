# main.py
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import create_indexes
from .routes import (
    routes_bookings,
    routes_equipment,
    routes_images,
    routes_rooms,
    routes_users,
)
from .routes_auth import router as auth_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_indexes()
    yield


app = FastAPI(title="ABTLab Reserve API", lifespan=lifespan)

# Lets the React app (a different port) call this API and send the login cookie.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)

app.include_router(auth_router)
app.include_router(routes_images.router)
app.include_router(routes_rooms.router)
app.include_router(routes_equipment.router)
app.include_router(routes_users.router)# main.py
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import create_indexes
from .routes import (
    routes_bookings,
    routes_class_schedules,
    routes_equipment,
    routes_images,
    routes_rooms,
    routes_users,
)
from .routes_auth import router as auth_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_indexes()
    yield


app = FastAPI(title="ABTLab Reserve API", lifespan=lifespan)

# Lets the React app (a different port) call this API and send the login cookie.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)

app.include_router(auth_router)
app.include_router(routes_images.router)
app.include_router(routes_rooms.router)
app.include_router(routes_equipment.router)
app.include_router(routes_users.router)
app.include_router(routes_bookings.router)
app.include_router(routes_class_schedules.router)


@app.get("/health")
async def health():
    return {"ok": True}
app.include_router(routes_bookings.router)


@app.get("/health")
async def health():
    return {"ok": True}