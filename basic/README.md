# Prepwise Interview Coach

Prepwise uses the OpenAI API to generate personalized interview questions and review student answers. Students choose Technical or HR practice, a difficulty, and a topic; they can also enter a target role. Feedback includes a practice score, strengths, actionable improvements, and a response framework. Scores are coaching guidance, not a hiring assessment.

## Configure OpenAI

The backend sends the selected interview context and the student's answer to OpenAI. Avoid entering sensitive personal information. The API key stays on the server and is read from `.env`; it is never sent to the browser.

```bash
cp .env.example .env
```

Set `OPENAI_API_KEY` in `.env`. `OPENAI_MODEL` is optional and defaults to `gpt-4o-mini`.

## Run locally

From this directory:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Interactive API documentation is available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## API

- `GET /api/student/options` — interview categories, difficulty levels, and suggested topics.
- `POST /api/student/session/question` — generate a question. Example body:

  ```json
  {
    "category": "Technical",
    "difficulty": "Intermediate",
    "topic": "Python",
    "role": "Junior software engineer"
  }
  ```

- `POST /api/student/session/evaluate` — evaluate an answer using its question ID:

  ```json
  {
    "question_id": "id-from-question-response",
    "answer": "Your practice answer, with enough detail to review."
  }
  ```

Generated question IDs are held in process memory and are cleared when the server restarts.
Legacy `/api/options`, `/api/session/question`, and `/api/session/evaluate` aliases remain available.
