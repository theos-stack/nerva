from fastapi import FastAPI, Request, Form
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.llm import run_study_task

app = FastAPI(title="StuddyBuddy AI")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(
        "index.html",
        {"request": request, "answer": "", "task": "summary", "text": ""}
    )

@app.post("/", response_class=HTMLResponse)
def generate(
    request: Request,
    task: str = Form(...),
    text: str = Form(...),
):
    answer = run_study_task(task, text)
    return templates.TemplateResponse(
        "index.html",
        {"request": request, "answer": answer, "task": task, "text": text}
    )

# Optional: JSON API endpoint too
@app.post("api/study")
def api_study(payload: dict):
    task = payload.get("task", "summary")
    text = payload.get("text", "")
    answer = run_study_task(task, text)
    return {"answer": answer}
