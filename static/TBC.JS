/**
 *   document.getElementById("join").addEventListener('click',()=>{
    const ROOM_ID = 'main';
    const socket = io('https://7b2d095e2496.ngrok-free.app');
console.log("I fired");
let hostId = null;
let peerConnections = {}; 

socket.on('connect', () => {
  console.log(" Guest socket connected:", socket.id);
});

socket.on('connect_error', (err) => {
  console.error(" Socket connect error:", err);
});

socket.emit('join-room', { roomId: ROOM_ID, asHost: false });

// Guest waits to find the host
socket.on('all-users', (users) => {
  if (users.length === 0) {
    console.warn('No users in room yet.');
    return;
  }

  hostId = users[0];

  if (!peerConnections[hostId]) {
    const peer = createPeer(hostId, false);
    peerConnections[hostId] = peer;
    socket.emit('request-offer', { to: hostId });
  }
});

// Handle incoming signaling data
socket.on('signal', async ({ userId, signalData }) => {
  let peer = peerConnections[userId];
  console.log('Signalling is working...',userId,signalData);
  if (!peer) {
    peer = createPeer(userId, false);
    peerConnections[userId] = peer;
  }

  if (signalData.sdp) {
    await peer.setRemoteDescription(new RTCSessionDescription(signalData.sdp));

    if (signalData.sdp.type === 'offer') {
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      socket.emit('signal', {
        userId,
        signalData: { sdp: peer.localDescription }
      });
    }
  }

  if (signalData.candidate) {
    await peer.addIceCandidate(new RTCIceCandidate(signalData.candidate));
  }
});

// Creates a new peer connection to receive media from the host
function createPeer(userId, asHost = false) {
const peer = new RTCPeerConnection({
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' }
  ]
});
console.log("ICE connection state:", peer.iceConnectionState);
console.log("ICE gathering state:", peer.iceGatheringState);


peer.ontrack = (event) => {
  const [stream] = event.streams;
  console.log("Received track from host:", stream);
   if (!stream) {
    console.warn(" No stream received");
    return;
  }
  const remoteVideo = document.getElementById('remoteVideo');

  // Set the stream only once
  if (!remoteVideo.srcObject) {
    remoteVideo.srcObject = stream;
    remoteVideo.srcObject?.getTracks().forEach(t => console.log(t.kind, t.readyState));


    // Temporarily mute to ensure autoplay is allowed
    remoteVideo.muted = true;

    // Explicitly call play()
  }
  setTimeout(()=>{
      const remoteVideo = document.getElementById('remoteVideo');
      if(remoteVideo && remoteVideo.srcObject){
        remoteVideo
      .play()
      .then(() => {
        console.log(" Remote video is playing.");
      })
      .catch(err => {
        console.warn(' Autoplay failed:', err);
      });
  }
  },3000);

  setInterval(() => {
  const remote = document.getElementById('remoteVideo');
  if (remote) {
    console.log('Paused:', remote.paused);
    console.log('Ready state:', remote.readyState); // 4 = HAVE_ENOUGH_DATA
    console.log('Current time:', remote.currentTime); // should increase
  }
}, 2000);

const stram = document.getElementById('remoteVideo').srcObject;
console.log("Guest received tracks:", stram.getVideoTracks().map(t => t.readyState));
};


  peer.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit('signal', {
        userId,
        signalData: { candidate: event.candidate }
      });
    }
  };
peer.oniceconnectionstatechange = () => {
  console.log("ICE connection state:", peer.iceConnectionState);
};

  return peer;
}
  })
 */