import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
import sys

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

sys.path.insert(0, str(Path(__file__).resolve().parent))
from simulation_engine import SimulationEngine

load_dotenv()

engine = SimulationEngine()
engine_lock = asyncio.Lock()

THINKING_SECONDS = 0.85
DECISION_HOLD_SECONDS = 1.6


async def simulation_loop() -> None:
    while True:
        await asyncio.sleep(0.25)

        # Phase 1: Execute any day currently in "Thinking" state after brief thinking pause
        should_execute = False
        async with engine_lock:
            if engine.status == "Running" and engine.pending_day is not None:
                should_execute = True

        if should_execute:
            await asyncio.sleep(THINKING_SECONDS)
            async with engine_lock:
                if engine.status == "Running" and engine.pending_day is not None:
                    engine.execute_pending_day()

            # Hold decision visibly before starting next day's Thinking phase
            await asyncio.sleep(DECISION_HOLD_SECONDS)
            async with engine_lock:
                if engine.status == "Running" and engine.current_day is not None and engine.current_day > 0:
                    engine.begin_thinking(engine.current_day - 1)


@asynccontextmanager
async def lifespan(_: FastAPI):
    task = asyncio.create_task(simulation_loop())
    try:
        yield
    finally:
        task.cancel()


app = FastAPI(title="RMK TECHFEST Autonomous Simulation API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"ok": True, "status": engine.status}


@app.get("/api/simulation/state")
async def get_state():
    async with engine_lock:
        return engine.get_snapshot()


@app.get("/api/simulation/status")
async def get_status():
    async with engine_lock:
        return engine.get_snapshot()["lifecycle"]


@app.post("/api/simulation/start")
async def start_simulation():
    async with engine_lock:
        return engine.start()


@app.post("/api/simulation/pause")
async def pause_simulation():
    async with engine_lock:
        return engine.pause()


@app.post("/api/simulation/resume")
async def resume_simulation():
    async with engine_lock:
        return engine.resume()


@app.post("/api/simulation/reset")
async def reset_simulation():
    async with engine_lock:
        return engine.reset("Simulation reset to ₹10,00,000 Day 15 baseline.")