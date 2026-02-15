# PULSE – Health Care AI

An intelligent healthcare triage platform that helps patients assess symptom severity, identify the correct medical department, and receive hospital recommendations before visiting a facility.

## Overview

PULSE combines AI-based symptom analysis with automated triage to provide early risk assessment. Climate data from Copernicus satellites serves as a supporting factor to enhance disease awareness.

## Problem Statement

Traditional triage systems only evaluate patients upon hospital arrival, resulting in:

- Overcrowded departments
- Misallocated medical resources
- Long waiting times
- Delayed critical case identification
- Time-consuming manual processes
- Lack of early-stage decision support

## Objectives

- Provide early risk assessment for patients
- Automate symptom-based triage
- Recommend appropriate medical departments
- Suggest hospitals based on specialization and availability
- Enhance awareness using Copernicus climate information

## Features

- AI-based symptom analysis (text, voice, manual selection)
- Severity level prediction (Low / Medium / High)
- Department and hospital recommendations
- Copernicus satellite climate-aware health insights
- Responsive user interface

## Architecture

1. User enters symptoms (text, voice, or selection)
2. Speech-to-text conversion (if applicable)
3. AI model extracts symptoms and predicts severity
4. Optional Copernicus climate data retrieval
5. System generates triage results with severity level, department, and hospital suggestions

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Material UI, Web Speech API |
| Backend | Node.js, Express/NestJS |
| AI/Data | Ollama LLM, PostgreSQL, Copernicus Climate Data, Weather API |
| Infrastructure | Docker |

## Installation

### Docker Setup

Run Ollama:
```bash
docker run -d -p 11434:11434 ollama/ollama
```

Run PostgreSQL:
```bash
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:latest
```

### Frontend
```bash
npm install
npm start
```

### Backend
```bash
npm install
npm run dev
```

## Environment Variables

Create `.env` in the backend directory:
```
PORT=4000
OLLAMA_API_URL=http://localhost:11434
DATABASE_URL=postgresql://postgres:password@localhost:5432/pulse
COPERNICUS_API_KEY=your_api_key_here
WEATHER_API_KEY=your_api_key_here
```

## Security & Privacy

- Input validation
- Secure API communication
- No sensitive data storage by default

## Future Enhancements

- Multilingual support
- Mobile app
- Appointment booking
- Hospital system integration

## License

MIT License

## Author

V. Dhanush

