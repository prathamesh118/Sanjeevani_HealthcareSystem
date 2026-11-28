# Sanjeevani Backend Server

High-performance WebRTC Signaling & Clinical API Server for the Sanjeevani Rural Healthcare Platform.

## Features
- **WebRTC Peer-to-Peer Signaling**: Handles SDP offers, answers, and ICE candidate exchanges between Doctor and Patient portals.
- **Bi-directional Peer Discovery**: Auto-detects peer presence in consultation rooms (`webrtc:peer_joined` and `webrtc:existing_peer`).
- **Real-Time Call Dispatching**: Rings patient devices when a doctor initiates a video consultation.
- **In-Call Live Text Chat**: Encrypted chat routing between clinician and citizen.
- **REST APIs**: Endpoints for server health checks (`/api/health`), online user presence (`/api/users/online`), and consultation logs (`/api/consultations`).

## Quick Start

### Install Dependencies
```bash
npm install
```

### Run Server
```bash
npm start
```
Server will start and listen on `http://localhost:3001` (and `0.0.0.0:3001` across local Wi-Fi networks).

### Development Mode (Auto-Reload)
```bash
npm run dev
```

## API Endpoints
- `GET /` - Server status & welcome payload
- `GET /api/health` - Health check & active socket connections
- `GET /api/users/online` - List of active clinicians & patients
- `GET /api/consultations` - History of completed teleconsultations
- `POST /api/consultations` - Record a new teleconsultation outcome & prescription
- `GET /api/appointments` - List scheduled appointments
- `POST /api/appointments` - Schedule a new appointment
