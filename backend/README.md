# Group7 Tools Hub API

Python FastAPI backend for the frontend API stubs in `src/services`.

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## Database (MySQL)

Create a MySQL database named `mantle` and ensure your credentials match:

```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=mantle
DB_USER=root
DB_PASSWORD=
```

You can set these as environment variables before running the API. The server will create tables automatically on startup.

## Run

```bash
uvicorn main:app --reload --port 8000
```

The frontend calls `http://localhost:8000` by default. Update `VITE_API_BASE_URL` if needed.

## PageSpec Generator (LocalAI / Ollama)

Configure the LLM settings as environment variables:

```
LLM_PROVIDER=ollama        # ollama | localai
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama3
LLM_API_KEY=
LLM_TIMEOUT=60
```

The PageSpec generator endpoint is:

```
POST /pagespec/generate
```
