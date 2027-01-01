from fastapi import FastAPI

app = FastAPI(title="Egaku")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
