

## Features
- **Stateless Ingestion**: Cursor-paginated ingestion from MongoDB to Qdrant.
- **High-Dim Embeddings**: Powered by Google Gemini `gemini-embedding-001`.
- **LLM Generation**: Powered by DeepSeek-V3 (`deepseek-chat`).
- **Validation**: Strict input validation using `class-validator`.
- **Security**: Includes `helmet` security headers and `cors`.

---

## Prerequisites
- **Node.js**: v20 or higher.
- **MongoDB**: A running local or Atlas instance.
- **Qdrant**: A running Qdrant instance.

---

## Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Environment Setup
Create a `.env` file in the root directory and configure the following variables:
```ini
PORT=3000
NODE_ENV=development

# MongoDB Connection String
MONGO_URI=mongodb://localhost:27017/rag_db

# Qdrant URL
QDRANT_URL=http://your-qdrant-ip:6333

# API Keys
GEMINI_API_KEY=your_google_gemini_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key
```

### 3. Running the Application
Start the development server with hot-reload:
```bash
npm run dev
```

---

## API Documentation

### 1. Ingestion
Processes documents from MongoDB, generates embeddings, and stores them in Qdrant.

#### **Full Ingestion**
Ingest all documents from the database.
- **Endpoint**: `POST /api/ingest`
- **Body**: `{}`
- **Example**:
  ```bash
  curl -X POST http://localhost:3000/api/ingest -H "Content-Type: application/json" -d '{}'
  ```

#### **Incremental Ingestion**
Ingest only documents created after a specific date.
- **Endpoint**: `POST /api/ingest`
- **Body**: `{ "since": "2024-01-01T00:00:00Z" }`
- **Example**:
  ```bash
  curl -X POST http://localhost:3000/api/ingest -H "Content-Type: application/json" -d '{"since": "2024-01-01T00:00:00Z"}'
  ```

### 2. Query (RAG)
Asks a question using the retrieved context from Qdrant and generates an answer via DeepSeek.
- **Endpoint**: `POST /api/query`
- **Body**: `{ "query": "Your question here" }`
- **Example**:
  ```bash
  curl -X POST http://localhost:3000/api/query -H "Content-Type: application/json" -d '{"query": "What is RAG?"}'
  ```

---

## Project Structure
- `src/app.ts`: Application entry point.
- `src/config/`: Configuration for DB, Qdrant, and AI clients.
- `src/modules/ingestion/`: Ingestion logic (MongoDB -> Gemini -> Qdrant).
- `src/modules/queries/`: Query logic (Qdrant -> DeepSeek).
- `src/models/`: Mongoose schemas.
- `src/types/`: TypeScript interfaces and DTOs.

## Postman Collection
A pre-configured Postman collection is available in the root folder: `RAG_Pipeline.postman_collection.json`. Import it into Postman to start testing immediately.
