  const form = document.getElementById('uploadForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const res = await fetch('/upload', {
      method: 'POST',
      body: data
    });
    const result = await res.json();
    alert(result.message);
    fetchVideos();
  });  

let allVideos = [];     
let currentPage = 0;    
const videosPerPage = 2;

async function fetchVideos() {
  const sec = document.getElementById('sed');
  sec.innerHTML = '<p>Loading videos...</p>';

  try {
    const res = await fetch('/videos');
    const videos = await res.json();

    allVideos = videos.spp || [];
    currentPage = 0; 
    renderVideos();  
  } catch (err) {
    sec.innerHTML = '<p>Error loading videos.</p>';
    console.error(err);
  }
}

let oik=document.getElementById("oik").value;
let utterance=new SpeechSynthesisUtterance("Welcome,Ajibade Bello");
utterance.lang='en-US';
utterance.rate=0.85;
utterance.volume=1.2;
speechSynthesis.speak(utterance);

function renderVideos() {
  const sec = document.getElementById('sed');
  sec.innerHTML = '';

  const start = currentPage * videosPerPage;
  const end = start + videosPerPage;
  const visibleVideos = allVideos.slice(start, end);

  visibleVideos.forEach(video => {
    const videoItem = document.createElement('div');
    videoItem.innerHTML = `
      <h3 id="vidtitle">${video.title}</h3>
      <video width="300" controls src="${video.video_url}"></video><br>
      <p id="vidpost">Posted: ${video.uploaded_at}</p>
      <button onclick="deleteVideo(${video.id})" id="delBtn">Delete</button>
      <hr>
    `;
    sec.appendChild(videoItem);
  });

  document.getElementById('prevBtn').disabled = currentPage === 0;
  document.getElementById('nextBtn').disabled = end >= allVideos.length;
}

document.getElementById('prevBtn').addEventListener('click', () => {
  if (currentPage > 0) {
    currentPage--;
    renderVideos();
  }
});

document.getElementById('nextBtn').addEventListener('click', () => {
  if ((currentPage + 1) * videosPerPage < allVideos.length) {
    currentPage++;
    renderVideos();
  }
});

fetchVideos(); 

  async function deleteVideo(id) {
    if (!confirm('Are you sure you want to delete this video?')) return;

    const res = await fetch(`/videos/${id}`, {
      method: 'DELETE'
    });

    const data = await res.json();
    alert(data.message);
    fetchVideos(); 
  }

const prayDiv = document.getElementById("prayDiv");
const questDiv = document.getElementById("questDiv");

let questions = [];
let prayers = [];
let currentQuestionPage = 0;
let currentPrayerPage = 0;
const ITEMS_PER_PAGE = 5;

const getData = async () => {
  const res = await fetch('/questPray');
  if (!res.ok) {
    return console.error("Error fetching questions");
  }

  const { data } = await res.json();

  // Separate and store prayers and questions
  questions = data.filter(item => item.quest);
  prayers = data.filter(item => item.pray);

  // Display only 5 per section
  renderQuestions();
  renderPrayers();
};

function renderQuestions() {
  questDiv.innerHTML = '';

  const start = currentQuestionPage * ITEMS_PER_PAGE;
  const pageItems = questions.slice(start, start + ITEMS_PER_PAGE);

  pageItems.forEach(item => {
    const html = `
      <p>${item.quest}</p>
      <p><em>Already answered:</em> <span id="view-${item.id}">${item.response}</span></p>
      <button onclick="startEditing(${item.id}, \`${(item.response || '').replace(/`/g, '\\`')}\`)" class="safer">Edit</button>
      <div id="edit-section-${item.id}" style="display:none;" >
        <textarea id="edit-${item.id}" rows="3" cols="50">${item.response}</textarea><br>
        <button onclick="submitEdit(${item.id})" class="safer">Save</button>
        <button onclick="cancelEdit(${item.id})" class="safer">Cancel</button>
      </div>
    `;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    questDiv.appendChild(wrapper);
  });
}

function renderPrayers() {
  prayDiv.innerHTML = '';

  const start = currentPrayerPage * ITEMS_PER_PAGE;
  const pageItems = prayers.slice(start, start + ITEMS_PER_PAGE);

  pageItems.forEach(item => {
    const p = document.createElement('p');
    p.textContent = item.pray;
    prayDiv.appendChild(p);
  });
}

// Optional: Pagination controls
function nextQuestionPage() {
  const maxPages = Math.ceil(questions.length / ITEMS_PER_PAGE);
  if (currentQuestionPage < maxPages - 1) {
    currentQuestionPage++;
    renderQuestions();
  }
}

function prevQuestionPage() {
  if (currentQuestionPage > 0) {
    currentQuestionPage--;
    renderQuestions();
  }
}

function nextPrayerPage() {
  const maxPages = Math.ceil(prayers.length / ITEMS_PER_PAGE);
  if (currentPrayerPage < maxPages - 1) {
    currentPrayerPage++;
    renderPrayers();
  }
}

function prevPrayerPage() {
  if (currentPrayerPage > 0) {
    currentPrayerPage--;
    renderPrayers();
  }
}

getData();

const submitResponse = async (id) => {
  const textarea = document.getElementById(`resp-${id}`);
  const responseText = textarea.value.trim();

  if (!responseText) {
    return alert("Please enter a response.");
   }

  const res = await fetch('/respond', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id, response: responseText })
  });

  const result = await res.json();
  alert(result.msg || "Response submitted");
  getData();
};

const startEditing = (id, existingResponse) => {
  document.getElementById(`view-${id}`).parentElement.style.display = 'none';
  document.getElementById(`edit-section-${id}`).style.display = 'block';
};

const cancelEdit = (id) => {
  document.getElementById(`edit-section-${id}`).style.display = 'none';
  document.getElementById(`view-${id}`).parentElement.style.display = 'block';
};

const submitEdit = async (id) => {
  const newResponse = document.getElementById(`edit-${id}`).value.trim();

  if (!newResponse) {
    return alert("Response cannot be empty.");
  }

  const res = await fetch('/respond', {
    method: 'POST', 
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id, response: newResponse })
  });

  const result = await res.json();
  alert(result.msg || "Response updated");
  getData();
};

getData();


goGet=()=>{
    const token = localStorage.getItem('tokenGepa');
  if (!token) {
    window.location.href = '/owner.html';
  } else {
    fetch('/upload.html', {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    }).then(res => {
      if (res.status === 403) {
        alert('Session expired. Please log in again.');
        localStorage.clear(); 
        window.location.href = '/owner.html';
      }
    });
  }
}

goGet()

//WEBSOCKET

const checkBtn = document.getElementById('checkHostBtn');
const check=async()=>{
      const room = roomIdInput.value.trim();
  if (!room) return alert('Enter a room ID to check.');

  fetch(`https://7b2d095e2496.ngrok-free.app/check-host/${room}`)
    .then(res => res.json())
    .then(data => {
      if (data.hostExists) {
        joinBtn.disabled = false;
        statusMessage.textContent = 'You can join this room.';
      } else {
        joinBtn.disabled = true;
        statusMessage.textContent = 'Waiting for host to start the call.';
      }
    });
}

checkBtn.addEventListener('click',check);
const socket = io('https://7b2d095e2496.ngrok-free.app');
const ROOM_ID = 'main';
let isHost = true; // Host is hardcoded, can be dynamic later
let localStream = null;
let peerConnections = {};
let roomId = null;

// ✅ UI Elements
const joinBtn = document.getElementById('joinBtn');
const leaveBtn = document.getElementById('leaveBtn');
const muteBtn = document.getElementById('muteBtn');
const camBtn = document.getElementById('camBtn');
const statusMessage = document.getElementById('statusMessage');
const roomIdInput = document.getElementById('roomIdInput');
const endCallBtn = document.getElementById('endCallBtn');
let isAudioEnabled = true;
let isVideoEnabled = true;

joinBtn.addEventListener('click', async () => {
  if (!isHost) return;

  try {
localStream = await navigator.mediaDevices.getUserMedia({
  video: true, 
  audio: true
});
console.log("Tracks from getUserMedia:", localStream.getTracks().map(t => ({
  kind: t.kind,
  readyState: t.readyState
})));

    document.getElementById('localVideo').srcObject = localStream;

    roomId = ROOM_ID;
    socket.emit('join-room', { roomId, asHost: true });

    statusMessage.textContent = 'You are now streaming as host.';
//    roomIdInput.disabled = true;
  } catch (err) {
    console.error('Failed to get local stream:', err);
    alert('Camera or microphone access denied.',err.name);
  }
});

socket.on('user-connected', (userId) => {
  if (!localStream) {
    console.warn("Local stream not ready yet.");
    return;
  }

  if (!peerConnections[userId]) {
    const peer = createPeer(userId, true);
    peerConnections[userId] = peer;
  }
});

socket.on('signal', async ({ userId, signalData }) => {
  const peer = peerConnections[userId];

  if (!peer) {
    console.warn('No peer for user:', userId);
    return;
  }

  if (signalData.sdp) {
    await peer.setRemoteDescription(new RTCSessionDescription(signalData.sdp));
  }

  if (signalData.candidate) {
    await peer.addIceCandidate(new RTCIceCandidate(signalData.candidate));
  }
});

socket.on('request-offer', ({ to }) => {
  let peer = peerConnections[to];

  if (!peer) {
    peer = createPeer(to, true);
    peerConnections[to] = peer;
  }

  peer.createOffer()
    .then(offer => peer.setLocalDescription(offer))
    .then(() => {
      socket.emit('signal', {
        userId: to,
        signalData: { sdp: peer.localDescription }
      });
    })
    .catch(err => console.error('Failed to create/send offer:', err));
});
socket.on('connect_error', (err) => {
  console.error('❌ Socket connection failed:', err.message);
});

socket.on('connect', () => {
  console.log('✅ Connected to socket server');
});

// ✅ Handle guest disconnection
socket.on('user-disconnected', (userId) => {
  if (peerConnections[userId]) {
    peerConnections[userId].close();
    delete peerConnections[userId];
    removeRemoteVideo(userId);
  }
});

// ✅ Host has left (used by guests, triggered when host closes)
socket.on('host-left', () => {
  alert('Host has ended the call.');
  endCallBtn?.click(); // Optional: simulate call end
});

function createPeer(userId, asHost = false) {
  const peer = new RTCPeerConnection({
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' }
  ]
});


  // Only add tracks once (and only if you're the host)
  if (asHost && localStream) {
    const senders = peer.getSenders().map(sender => sender.track);
    localStream.getTracks().forEach(track => {
      if (!senders.includes(track)) {
        console.log("🔗 Adding track:", track.kind);
        peer.addTrack(track, localStream);
      } else {
        console.warn("⚠️ Track already added:", track.kind);
      }
    });

  console.log("Host video tracks:", localStream.getVideoTracks().map(t => t.readyState));
console.log("Host senders:", peer.getSenders().map(s => s.track?.kind));
console.log("Tracks from getUserMedia:", localStream.getTracks().map(t => ({
  kind: t.kind,
  readyState: t.readyState
})));

  }

  peerConnections[userId] = peer;

  peer.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit('signal', {
        userId,
        signalData: { candidate: event.candidate }
      });
    }
  };

  peer.onnegotiationneeded = async () => {
    try {
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      socket.emit('signal', {
        userId,
        signalData: { sdp: peer.localDescription }
      });
    } catch (err) {
      console.error("Negotiation failed:", err);
    }
  };

  peer.oniceconnectionstatechange = () => {
  console.log("ICE connection state:", peer.iceConnectionState);
};

  return peer;
}


// ✅ Add video stream for remote peer
function addRemoteVideo(peerId, stream) {
  const videoGrid = document.getElementById('video-grid');
  let video = document.getElementById(`remoteVideo-${peerId}`);

  if (!video) {
    video = document.createElement('video');
    video.id = `remoteVideo-${peerId}`;
    video.autoplay = true;
    video.playsInline = true;
    video.controls = true;
    videoGrid.appendChild(video);
  }

  video.srcObject = stream;

  video.onloadedmetadata = () => {
    video.play().catch(err => console.warn('Autoplay failed:', err));
  };
}

// ✅ Remove remote peer video
function removeRemoteVideo(peerId) {
  const video = document.getElementById(`remoteVideo-${peerId}`);
  if (video) {
    video.srcObject = null;
    video.remove();
  }
}

// ✅ Leave room / clean up
leaveBtn.addEventListener('click', () => {
  for (const peerId in peerConnections) {
    peerConnections[peerId].close();
    delete peerConnections[peerId];
  }

  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }

  const videoGrid = document.getElementById('video-grid');
  videoGrid.innerHTML = '';

  if (roomId) {
    socket.emit('leave-room', { roomId });
    roomId = null;
  }

  joinBtn.disabled = false;
  roomIdInput.disabled = false;
  statusMessage.textContent = 'You have left the room.';
});

// ✅ Mute / Unmute audio
muteBtn.addEventListener('click', () => {
  if (!localStream) return;
  isAudioEnabled = !isAudioEnabled;
  localStream.getAudioTracks().forEach(track => (track.enabled = isAudioEnabled));
  muteBtn.textContent = isAudioEnabled ? 'Mute' : 'Unmute';
});

// ✅ Toggle camera
camBtn.addEventListener('click', () => {
  if (!localStream) return;
  isVideoEnabled = !isVideoEnabled;
  localStream.getVideoTracks().forEach(track => (track.enabled = isVideoEnabled));
  camBtn.textContent = isVideoEnabled ? 'Camera Off' : 'Camera On';
});
