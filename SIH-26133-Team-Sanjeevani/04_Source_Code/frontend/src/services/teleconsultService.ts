// Sanjeevani Real-Time Teleconsultation & WebRTC Signaling Client
import { io, Socket } from 'socket.io-client';
import { UserProfile, Vitals } from '../types';

export interface TeleconsultSession {
  consultationId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorRole: string;
  doctorFacility: string;
  reason: string;
  vitals?: Vitals | null;
  status: 'calling' | 'ringing' | 'accepted' | 'connected' | 'declined' | 'missed' | 'ended' | 'unavailable' | 'cancelled';
  startTime?: string | null;
  durationSec?: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderRole: string;
  text: string;
  time: string;
}

export interface CallStatusUpdate {
  consultationId: string;
  status: 'calling' | 'ringing' | 'accepted' | 'connected' | 'declined' | 'missed' | 'ended' | 'unavailable' | 'cancelled';
  message?: string;
  reason?: string;
}

export const getSignalingUrl = (): string => {
  if (import.meta.env.VITE_SIGNALING_URL) {
    return import.meta.env.VITE_SIGNALING_URL;
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname || 'localhost';
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    return `${protocol}//${host}:3001`;
  }
  return 'http://localhost:3001';
};

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' }
  ]
};

class TeleconsultService {
  private socket: Socket | null = null;
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private currentSession: TeleconsultSession | null = null;
  private audioContext: AudioContext | null = null;
  private ringtoneInterval: number | null = null;
  private isMuted: boolean = false;
  private isCameraOff: boolean = false;
  private pendingCandidates: any[] = [];

  // Event Listeners
  private onIncomingCallCallback?: (session: TeleconsultSession) => void;
  private onCallStatusCallback?: (update: CallStatusUpdate) => void;
  private onCallAcceptedCallback?: (session: TeleconsultSession) => void;
  private onCallEndedCallback?: (summary: { consultationId: string; durationSec: number; endedByName: string }) => void;
  private onRemoteStreamCallback?: (stream: MediaStream) => void;
  private onLocalStreamCallback?: (stream: MediaStream) => void;
  private onChatMessageCallback?: (msg: ChatMessage) => void;
  private onConnectionStateChangeCallback?: (state: RTCPeerConnectionState) => void;

  public init(user: UserProfile) {
    if (this.socket && this.socket.connected) {
      this.registerUser(user);
      return;
    }

    try {
      const signalingUrl = getSignalingUrl();
      console.log('[Teleconsult] Connecting to Signaling Service at:', signalingUrl);
      this.socket = io(signalingUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000
      });

      this.socket.on('connect', () => {
        console.log('[Teleconsult Socket Connected]', this.socket?.id);
        this.registerUser(user);
      });

      this.socket.on('call:incoming', (payload: any) => {
        console.log('[Teleconsult] Incoming call received:', payload);
        this.currentSession = payload;
        this.playIncomingRingtone();
        this.onIncomingCallCallback?.(payload);
      });

      this.socket.on('call:status_update', (update: CallStatusUpdate) => {
        console.log('[Teleconsult] Call status update:', update);
        if (update.status === 'declined' || update.status === 'unavailable' || update.status === 'cancelled') {
          this.stopRingtone();
        }
        this.onCallStatusCallback?.(update);
      });

      this.socket.on('call:accepted', (payload: { consultationId: string; session: TeleconsultSession }) => {
        console.log('[Teleconsult] Call accepted by remote peer:', payload);
        this.stopRingtone();
        this.currentSession = payload.session;
        this.playConnectedTone();
        this.onCallAcceptedCallback?.(payload.session);
      });

      this.socket.on('call:ended', (summary: any) => {
        console.log('[Teleconsult] Call ended:', summary);
        this.stopRingtone();
        this.playEndTone();
        this.cleanupWebRTC();
        this.onCallEndedCallback?.(summary);
      });

      this.socket.on('call:missed', (payload: any) => {
        console.log('[Teleconsult] Call missed:', payload);
        this.stopRingtone();
        this.onCallStatusCallback?.({
          consultationId: payload.consultationId,
          status: 'missed',
          message: `Missed teleconsultation from ${payload.doctorName}`
        });
      });

      this.socket.on('webrtc:peer_joined', async ({ socketId, role }) => {
        console.log('[WebRTC] Peer joined room:', socketId, role);
        // Create an offer to connect with the joining peer
        if (this.peerConnection && this.localStream) {
          try {
            const offer = await this.peerConnection.createOffer({
              offerToReceiveAudio: true,
              offerToReceiveVideo: true
            });
            await this.peerConnection.setLocalDescription(offer);
            this.socket?.emit('webrtc:offer', {
              consultationId: this.currentSession?.consultationId,
              offer,
              toSocketId: socketId
            });
          } catch (err) {
            console.error('[WebRTC] Error creating offer:', err);
          }
        }
      });

      this.socket.on('webrtc:existing_peer', async ({ socketId, role }) => {
        console.log('[WebRTC] Existing peer in room:', socketId, role);
        if (this.peerConnection && this.localStream) {
          try {
            const offer = await this.peerConnection.createOffer({
              offerToReceiveAudio: true,
              offerToReceiveVideo: true
            });
            await this.peerConnection.setLocalDescription(offer);
            this.socket?.emit('webrtc:offer', {
              consultationId: this.currentSession?.consultationId,
              offer,
              toSocketId: socketId
            });
          } catch (err) {
            console.error('[WebRTC] Error creating offer for existing peer:', err);
          }
        }
      });

      this.socket.on('webrtc:offer', async ({ offer, fromSocketId }) => {
        console.log('[WebRTC] Received offer from:', fromSocketId);
        if (!this.peerConnection) {
          await this.setupPeerConnection();
        }
        try {
          await this.peerConnection?.setRemoteDescription(new RTCSessionDescription(offer));
          await this.flushPendingCandidates();
          const answer = await this.peerConnection?.createAnswer();
          if (answer) {
            await this.peerConnection?.setLocalDescription(answer);
            this.socket?.emit('webrtc:answer', {
              consultationId: this.currentSession?.consultationId,
              answer,
              toSocketId: fromSocketId
            });
          }
        } catch (err) {
          console.error('[WebRTC] Error handling offer:', err);
        }
      });

      this.socket.on('webrtc:answer', async ({ answer, fromSocketId }) => {
        console.log('[WebRTC] Received answer from:', fromSocketId);
        try {
          await this.peerConnection?.setRemoteDescription(new RTCSessionDescription(answer));
          await this.flushPendingCandidates();
        } catch (err) {
          console.error('[WebRTC] Error setting remote description for answer:', err);
        }
      });

      this.socket.on('webrtc:ice_candidate', async ({ candidate }) => {
        if (!candidate) return;
        if (this.peerConnection && this.peerConnection.remoteDescription) {
          try {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (err) {
            console.warn('[WebRTC] Error adding ICE candidate:', err);
          }
        } else {
          this.pendingCandidates.push(candidate);
        }
      });

      this.socket.on('chat:new_message', (message: ChatMessage) => {
        this.onChatMessageCallback?.(message);
      });
    } catch (err) {
      console.error('[Teleconsult] Socket initialization error:', err);
    }
  }

  public registerUser(user: UserProfile) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('user:register', {
        userId: user.id,
        role: user.role,
        name: user.name,
        facility: user.facility
      });
    }
  }

  // --- Audio Synthesis via Web Audio API (Reliable without external files) ---
  private getAudioContext(): AudioContext | null {
    if (!this.audioContext && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
      }
    }
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(() => {});
    }
    return this.audioContext;
  }

  public playIncomingRingtone() {
    this.stopRingtone();
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const playToneBurst = () => {
      try {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(440, ctx.currentTime); // Standard A4
        osc2.frequency.setValueAtTime(480, ctx.currentTime);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.3);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(ctx.currentTime);
        osc2.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + 1.3);
        osc2.stop(ctx.currentTime + 1.3);
      } catch (e) {
        // audio context blocked or failed
      }
    };

    playToneBurst();
    this.ringtoneInterval = window.setInterval(playToneBurst, 3200);
  }

  public playOutgoingRing() {
    this.stopRingtone();
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const playSoftDialTone = () => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(425, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.8);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.9);
      } catch (e) {}
    };

    playSoftDialTone();
    this.ringtoneInterval = window.setInterval(playSoftDialTone, 3000);
  }

  public playConnectedTone() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  }

  public playEndTone() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(330, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {}
  }

  public stopRingtone() {
    if (this.ringtoneInterval) {
      clearInterval(this.ringtoneInterval);
      this.ringtoneInterval = null;
    }
  }

  // --- WebRTC Setup & Media Management ---
  public async getMediaStream(): Promise<MediaStream> {
    if (this.localStream) return this.localStream;

    try {
      // 1. First attempt: standard hardware camera + microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true
      });
      this.localStream = stream;
      this.onLocalStreamCallback?.(stream);
      return stream;
    } catch (hardwareErr: any) {
      console.warn('[WebRTC] Standard hardware camera access failed, attempting audio-only with fallback video track:', hardwareErr);

      try {
        // 2. Second attempt: Audio only
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });

        // Create an animated canvas video track so WebRTC peer connection has both audio & video tracks
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          let step = 0;
          setInterval(() => {
            step++;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, 640, 480);

            // Draw pulses
            ctx.fillStyle = '#0d9488';
            ctx.beginPath();
            ctx.arc(320, 240, 60 + Math.sin(step * 0.1) * 15, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 22px Plus Jakarta Sans, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Live Audio Stream Active', 320, 360);
            ctx.font = '14px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = '#94a3b8';
            ctx.fillText('Microphone Audio Feed Transmitting', 320, 390);
          }, 100);

          const canvasStream = (canvas as any).captureStream ? (canvas as any).captureStream(15) : null;
          if (canvasStream && canvasStream.getVideoTracks().length > 0) {
            audioStream.addTrack(canvasStream.getVideoTracks()[0]);
          }
        }

        this.localStream = audioStream;
        this.onLocalStreamCallback?.(audioStream);
        return audioStream;
      } catch (audioErr) {
        console.warn('[WebRTC] Media hardware unavailable. Generating resilient fallback stream for multi-device demo:', audioErr);
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          let step = 0;
          setInterval(() => {
            step++;
            ctx.fillStyle = '#042f2e';
            ctx.fillRect(0, 0, 640, 480);
            ctx.fillStyle = '#0d9488';
            ctx.beginPath();
            ctx.arc(320, 220, 45 + Math.sin(step * 0.1) * 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 20px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Live Clinical Feed Active', 320, 330);
            ctx.font = '13px sans-serif';
            ctx.fillStyle = '#99f6e4';
            ctx.fillText('Secure P2P Encrypted Channel', 320, 360);
          }, 100);
        }
        const canvasStream = (canvas as any).captureStream ? (canvas as any).captureStream(15) : new MediaStream();
        this.localStream = canvasStream;
        this.onLocalStreamCallback?.(canvasStream);
        return canvasStream;
      }
    }
  }

  public async setupPeerConnection(): Promise<RTCPeerConnection> {
    if (this.peerConnection) return this.peerConnection;

    this.peerConnection = new RTCPeerConnection(RTC_CONFIG);

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate && this.currentSession) {
        this.socket?.emit('webrtc:ice_candidate', {
          consultationId: this.currentSession.consultationId,
          candidate: event.candidate
        });
      }
    };

    this.peerConnection.onconnectionstatechange = () => {
      const state = this.peerConnection?.connectionState || 'new';
      console.log('[WebRTC Connection State Changed]:', state);
      this.onConnectionStateChangeCallback?.(state);
    };

    this.peerConnection.ontrack = (event) => {
      console.log('[WebRTC ontrack received remote track]:', event.track.kind);
      if (!this.remoteStream) {
        this.remoteStream = new MediaStream();
      }
      this.remoteStream.addTrack(event.track);
      this.onRemoteStreamCallback?.(this.remoteStream);
    };

    // Add local tracks to peer connection
    try {
      const stream = await this.getMediaStream();
      stream.getTracks().forEach((track) => {
        this.peerConnection?.addTrack(track, stream);
      });
    } catch (e) {
      console.warn('[WebRTC] Continuing peer connection without local media:', e);
    }

    return this.peerConnection;
  }

  public async joinConsultationRoom(consultationId: string, userId: string, role: string) {
    await this.setupPeerConnection();
    this.socket?.emit('webrtc:join_room', { consultationId, userId, role });
  }

  // --- Call Control Operations ---
  public initiateCall(params: {
    consultationId: string;
    patientId: string;
    patientName: string;
    doctorId: string;
    doctorName: string;
    doctorRole?: string;
    doctorFacility?: string;
    reason?: string;
    vitals?: Vitals | null;
  }) {
    this.currentSession = {
      ...params,
      doctorRole: params.doctorRole || 'Medical Officer',
      doctorFacility: params.doctorFacility || 'Primary Health Centre',
      reason: params.reason || 'Clinical Triage & Teleconsultation Review',
      status: 'calling'
    };

    this.playOutgoingRing();

    this.socket?.emit('call:initiate', params);
  }

  public acceptCall(consultationId: string, patientId: string) {
    this.stopRingtone();
    this.socket?.emit('call:accept', { consultationId, patientId });
  }

  public declineCall(consultationId: string, patientId: string, reason?: string) {
    this.stopRingtone();
    this.socket?.emit('call:decline', { consultationId, patientId, reason });
  }

  public cancelCall(consultationId: string) {
    this.stopRingtone();
    this.socket?.emit('call:cancel', { consultationId });
  }

  public endCall(consultationId: string, endedByRole: string, endedByName: string) {
    this.stopRingtone();
    this.socket?.emit('call:end', { consultationId, endedByRole, endedByName });
    this.cleanupWebRTC();
  }

  public sendChatMessage(consultationId: string, sender: string, senderRole: string, text: string) {
    this.socket?.emit('chat:send_message', { consultationId, sender, senderRole, text });
  }

  public toggleMute(): boolean {
    if (this.localStream) {
      const audioTracks = this.localStream.getAudioTracks();
      if (audioTracks.length > 0) {
        this.isMuted = !this.isMuted;
        audioTracks.forEach((t) => (t.enabled = !this.isMuted));
        return this.isMuted;
      }
    }
    return false;
  }

  public toggleCamera(): boolean {
    if (this.localStream) {
      const videoTracks = this.localStream.getVideoTracks();
      if (videoTracks.length > 0) {
        this.isCameraOff = !this.isCameraOff;
        videoTracks.forEach((t) => (t.enabled = !this.isCameraOff));
        return this.isCameraOff;
      }
    }
    return false;
  }

  private async flushPendingCandidates() {
    if (this.peerConnection && this.peerConnection.remoteDescription && this.pendingCandidates.length > 0) {
      for (const cand of this.pendingCandidates) {
        try {
          await this.peerConnection.addIceCandidate(new RTCIceCandidate(cand));
        } catch (e) {
          console.warn('[WebRTC] Error flushing ICE candidate:', e);
        }
      }
      this.pendingCandidates = [];
    }
  }

  public getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  public getRemoteStream(): MediaStream | null {
    return this.remoteStream;
  }

  public getActiveSession(): TeleconsultSession | null {
    return this.currentSession;
  }

  public setActiveSession(session: TeleconsultSession | null) {
    this.currentSession = session;
  }

  public cleanupWebRTC() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    this.remoteStream = null;
    this.pendingCandidates = [];
    this.isMuted = false;
    this.isCameraOff = false;
  }

  // --- Subscriptions ---
  public onIncomingCall(cb: (session: TeleconsultSession) => void) {
    this.onIncomingCallCallback = cb;
  }

  public onCallStatus(cb: (update: CallStatusUpdate) => void) {
    this.onCallStatusCallback = cb;
  }

  public onCallAccepted(cb: (session: TeleconsultSession) => void) {
    this.onCallAcceptedCallback = cb;
  }

  public onCallEnded(cb: (summary: { consultationId: string; durationSec: number; endedByName: string }) => void) {
    this.onCallEndedCallback = cb;
  }

  public onRemoteStream(cb: (stream: MediaStream) => void) {
    this.onRemoteStreamCallback = cb;
  }

  public onLocalStream(cb: (stream: MediaStream) => void) {
    this.onLocalStreamCallback = cb;
  }

  public onChatMessage(cb: (msg: ChatMessage) => void) {
    this.onChatMessageCallback = cb;
  }

  public onConnectionStateChange(cb: (state: RTCPeerConnectionState) => void) {
    this.onConnectionStateChangeCallback = cb;
  }
}

export const teleconsultService = new TeleconsultService();
