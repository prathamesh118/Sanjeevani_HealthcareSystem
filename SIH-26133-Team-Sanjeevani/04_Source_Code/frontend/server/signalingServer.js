// Sanjeevani Teleconsultation Signaling & API Server
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(express.json());

// Enable CORS for all REST requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Storage directory for persistent consultation records
const DATA_DIR = path.join(__dirname, '../data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const CONSULTATIONS_FILE = path.join(DATA_DIR, 'teleconsultations.json');
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json');

const loadJson = (filePath, fallback = []) => {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return fallback;
};

const saveJson = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
};

// In-Memory Presence & Active Sessions
// userId -> Set of socketIds
const userSockets = new Map();
// socketId -> { userId, role, name, facility }
const socketUsers = new Map();
// consultationId -> CallSession
const activeSessions = new Map();

// REST Endpoints
app.get(['/', '/api'], (req, res) => {
  res.json({
    status: 'online',
    service: 'Sanjeevani Healthcare Backend & WebRTC Signaling Server',
    version: '1.0.0',
    methodsSupported: ['GET', 'POST', 'PUT', 'DELETE'],
    endpoints: {
      'GET /api/health': 'Health check & socket presence',
      'GET /api/users/online': 'Real-time online doctors & patients',
      'GET /api/consultations': 'Fetch consultation records',
      'POST /api/consultations': 'Create new consultation session record',
      'GET /api/appointments': 'List all scheduled appointments',
      'POST /api/appointments': 'Create a new appointment',
      'PUT /api/appointments/:id': 'Update appointment details or status',
      'DELETE /api/appointments/:id': 'Cancel / delete an appointment'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Sanjeevani Teleconsultation Signaling Service',
    onlineUsersCount: userSockets.size,
    activeSessionsCount: activeSessions.size,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/users/online', (req, res) => {
  const online = [];
  for (const [userId, sockets] of userSockets.entries()) {
    if (sockets.size > 0) {
      const anySocketId = Array.from(sockets)[0];
      const meta = socketUsers.get(anySocketId);
      online.push({
        userId,
        role: meta?.role,
        name: meta?.name,
        facility: meta?.facility
      });
    }
  }
  res.json({ onlineUsers: online });
});

app.get('/api/consultations', (req, res) => {
  const consultations = loadJson(CONSULTATIONS_FILE, []);
  res.json({ consultations });
});

app.post('/api/consultations', (req, res) => {
  const newConsult = req.body;
  if (!newConsult || !newConsult.id) {
    return res.status(400).json({ error: 'Invalid consultation payload' });
  }
  const consultations = loadJson(CONSULTATIONS_FILE, []);
  const index = consultations.findIndex(c => c.id === newConsult.id);
  if (index >= 0) {
    consultations[index] = { ...consultations[index], ...newConsult };
  } else {
    consultations.unshift(newConsult);
  }
  saveJson(CONSULTATIONS_FILE, consultations);
  res.json({ success: true, consultation: newConsult });
});

app.get('/api/appointments', (req, res) => {
  const appointments = loadJson(APPOINTMENTS_FILE, []);
  res.json({ appointments });
});

app.post('/api/appointments', (req, res) => {
  const newAppt = req.body;
  if (!newAppt || !newAppt.id) {
    return res.status(400).json({ error: 'Invalid appointment payload' });
  }
  const appointments = loadJson(APPOINTMENTS_FILE, []);
  appointments.unshift(newAppt);
  saveJson(APPOINTMENTS_FILE, appointments);
  res.json({ success: true, appointment: newAppt });
});

app.put('/api/appointments/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const appointments = loadJson(APPOINTMENTS_FILE, []);
  const index = appointments.findIndex(a => a.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Appointment ${id} not found` });
  }
  appointments[index] = { ...appointments[index], ...updates };
  saveJson(APPOINTMENTS_FILE, appointments);
  res.json({ success: true, message: `Appointment ${id} updated successfully`, appointment: appointments[index] });
});

app.delete('/api/appointments/:id', (req, res) => {
  const { id } = req.params;
  let appointments = loadJson(APPOINTMENTS_FILE, []);
  const initialLength = appointments.length;
  appointments = appointments.filter(a => a.id !== id);
  if (appointments.length === initialLength) {
    return res.status(404).json({ error: `Appointment ${id} not found` });
  }
  saveJson(APPOINTMENTS_FILE, appointments);
  res.json({ success: true, message: `Appointment ${id} deleted successfully` });
});

// Socket.IO Real-Time Signaling Handlers
io.on('connection', (socket) => {
  console.log(`[Socket Connected] ID: ${socket.id}`);

  // 1. User Registration / Presence
  socket.on('user:register', (userData) => {
    if (!userData || !userData.userId) return;
    const { userId, role, name, facility } = userData;

    socketUsers.set(socket.id, { userId, role, name, facility });

    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId).add(socket.id);

    console.log(`[User Registered] ${name} (${role}) [ID: ${userId}] on socket ${socket.id}`);

    // Broadcast presence update
    io.emit('presence:update', {
      userId,
      isOnline: true,
      role,
      name
    });
  });

  // 2. Doctor Initiates Call
  socket.on('call:initiate', (payload) => {
    const {
      consultationId,
      patientId,
      patientName,
      doctorId,
      doctorName,
      doctorRole,
      doctorFacility,
      reason,
      vitals
    } = payload;

    console.log(`[Call Initiate] Doctor ${doctorName} -> Patient ${patientName} (${patientId}) [Session: ${consultationId}]`);

    // Verify patient online status
    const targetSockets = userSockets.get(patientId);
    const isPatientOnline = targetSockets && targetSockets.size > 0;

    const session = {
      consultationId,
      patientId,
      patientName,
      doctorId,
      doctorName,
      doctorRole: doctorRole || 'Doctor',
      doctorFacility: doctorFacility || 'Primary Health Centre',
      reason: reason || 'Teleconsultation Review & Clinical Examination',
      vitals: vitals || null,
      status: isPatientOnline ? 'ringing' : 'unavailable',
      startTime: null,
      createdAt: new Date().toISOString(),
      messages: []
    };

    activeSessions.set(consultationId, session);

    if (!isPatientOnline) {
      console.log(`[Call Failed] Patient ${patientId} is offline`);
      socket.emit('call:status_update', {
        consultationId,
        status: 'unavailable',
        message: `Patient ${patientName} is currently not online. You can schedule an appointment for later.`
      });
      return;
    }

    // Notify caller that call is ringing
    socket.emit('call:status_update', {
      consultationId,
      status: 'ringing',
      message: `Ringing on ${patientName}'s device...`
    });

    // Notify patient on all their active sockets
    for (const pSocketId of targetSockets) {
      io.to(pSocketId).emit('call:incoming', {
        consultationId,
        doctorId,
        doctorName,
        doctorRole: session.doctorRole,
        doctorFacility: session.doctorFacility,
        reason: session.reason,
        patientId,
        patientName,
        vitals: session.vitals,
        timestamp: new Date().toISOString()
      });
    }
  });

  // 3. Patient Accepts Call
  socket.on('call:accept', ({ consultationId, patientId }) => {
    console.log(`[Call Accepted] Consultation ${consultationId} accepted by patient ${patientId}`);
    const session = activeSessions.get(consultationId);
    if (!session) {
      socket.emit('call:error', { message: 'Consultation session not found or already ended' });
      return;
    }

    session.status = 'accepted';
    session.startTime = new Date().toISOString();

    const roomName = `room_${consultationId}`;

    // Notify both Doctor and Patient that call was accepted
    const doctorSockets = userSockets.get(session.doctorId) || new Set();
    const patientSockets = userSockets.get(session.patientId) || new Set();

    for (const dSocket of doctorSockets) {
      io.to(dSocket).emit('call:accepted', {
        consultationId,
        roomName,
        session
      });
    }

    for (const pSocket of patientSockets) {
      io.to(pSocket).emit('call:accepted', {
        consultationId,
        roomName,
        session
      });
    }
  });

  // 4. Patient Declines Call
  socket.on('call:decline', ({ consultationId, patientId, reason }) => {
    console.log(`[Call Declined] Consultation ${consultationId} declined by patient ${patientId}. Reason: ${reason}`);
    const session = activeSessions.get(consultationId);
    if (session) {
      session.status = 'declined';
      const doctorSockets = userSockets.get(session.doctorId) || new Set();
      for (const dSocket of doctorSockets) {
        io.to(dSocket).emit('call:status_update', {
          consultationId,
          status: 'declined',
          reason: reason || 'Patient is unable to take the call right now.'
        });
      }
    }
  });

  // 5. Doctor Cancels / Missed Call
  socket.on('call:cancel', ({ consultationId }) => {
    console.log(`[Call Cancelled] Consultation ${consultationId} cancelled by caller`);
    const session = activeSessions.get(consultationId);
    if (session) {
      session.status = 'cancelled';
      const patientSockets = userSockets.get(session.patientId) || new Set();
      for (const pSocket of patientSockets) {
        io.to(pSocket).emit('call:status_update', {
          consultationId,
          status: 'cancelled',
          message: 'Call was cancelled by doctor.'
        });
      }
    }
  });

  socket.on('call:missed', ({ consultationId }) => {
    console.log(`[Call Missed] Consultation ${consultationId} timed out / missed`);
    const session = activeSessions.get(consultationId);
    if (session) {
      session.status = 'missed';
      const patientSockets = userSockets.get(session.patientId) || new Set();
      for (const pSocket of patientSockets) {
        io.to(pSocket).emit('call:missed', {
          consultationId,
          doctorName: session.doctorName,
          doctorFacility: session.doctorFacility,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        });
      }
    }
  });

  // 6. WebRTC Room Signaling (P2P Exchange)
  socket.on('webrtc:join_room', ({ consultationId, userId, role }) => {
    const roomName = `room_${consultationId}`;
    socket.join(roomName);
    console.log(`[WebRTC Join] Socket ${socket.id} (User: ${userId}, ${role}) joined ${roomName}`);

    // Notify other peers in this room that a new peer has joined
    socket.to(roomName).emit('webrtc:peer_joined', {
      socketId: socket.id,
      userId,
      role
    });

    // Also check if other peers already exist in the room and notify this socket
    const room = io.sockets.adapter.rooms.get(roomName);
    if (room && room.size > 1) {
      for (const peerSocketId of room) {
        if (peerSocketId !== socket.id) {
          const peerMeta = socketUsers.get(peerSocketId);
          socket.emit('webrtc:existing_peer', {
            socketId: peerSocketId,
            userId: peerMeta?.userId,
            role: peerMeta?.role
          });
        }
      }
    }
  });

  socket.on('webrtc:offer', ({ consultationId, offer, toSocketId }) => {
    const roomName = `room_${consultationId}`;
    console.log(`[WebRTC Offer] From ${socket.id} in ${roomName}`);
    if (toSocketId) {
      io.to(toSocketId).emit('webrtc:offer', { offer, fromSocketId: socket.id });
    } else {
      socket.to(roomName).emit('webrtc:offer', { offer, fromSocketId: socket.id });
    }
  });

  socket.on('webrtc:answer', ({ consultationId, answer, toSocketId }) => {
    const roomName = `room_${consultationId}`;
    console.log(`[WebRTC Answer] From ${socket.id} in ${roomName}`);
    if (toSocketId) {
      io.to(toSocketId).emit('webrtc:answer', { answer, fromSocketId: socket.id });
    } else {
      socket.to(roomName).emit('webrtc:answer', { answer, fromSocketId: socket.id });
    }
  });

  socket.on('webrtc:ice_candidate', ({ consultationId, candidate, toSocketId }) => {
    const roomName = `room_${consultationId}`;
    if (toSocketId) {
      io.to(toSocketId).emit('webrtc:ice_candidate', { candidate, fromSocketId: socket.id });
    } else {
      socket.to(roomName).emit('webrtc:ice_candidate', { candidate, fromSocketId: socket.id });
    }
  });

  // 7. Live In-Call Text Chat
  socket.on('chat:send_message', ({ consultationId, sender, senderRole, text }) => {
    const roomName = `room_${consultationId}`;
    const message = {
      id: `msg_${Date.now()}`,
      sender,
      senderRole,
      text,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    };

    const session = activeSessions.get(consultationId);
    if (session) {
      session.messages.push(message);
    }

    io.to(roomName).emit('chat:new_message', message);
  });

  // 8. End Consultation Call
  socket.on('call:end', ({ consultationId, endedByRole, endedByName }) => {
    const roomName = `room_${consultationId}`;
    console.log(`[Call Ended] Consultation ${consultationId} ended by ${endedByName} (${endedByRole})`);

    const session = activeSessions.get(consultationId);
    const durationSec = session && session.startTime
      ? Math.round((new Date().getTime() - new Date(session.startTime).getTime()) / 1000)
      : 0;

    io.to(roomName).emit('call:ended', {
      consultationId,
      endedByRole,
      endedByName,
      durationSec,
      timestamp: new Date().toISOString()
    });

    if (session) {
      session.status = 'ended';
      session.durationSec = durationSec;
    }
  });

  // 9. Disconnect & Cleanup
  socket.on('disconnect', () => {
    const userMeta = socketUsers.get(socket.id);
    if (userMeta) {
      const { userId, role, name } = userMeta;
      const set = userSockets.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) {
          userSockets.delete(userId);
          console.log(`[User Offline] ${name} (${userId})`);
          io.emit('presence:update', {
            userId,
            isOnline: false,
            role,
            name
          });
        }
      }
      socketUsers.delete(socket.id);
    }
    console.log(`[Socket Disconnected] ID: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`  Sanjeevani Teleconsultation Signaling Service Active`);
  console.log(`  Listening on: http://localhost:${PORT}`);
  console.log(`  Ready for WebRTC Signaling & Teleconsultation`);
  console.log(`=======================================================`);
});
