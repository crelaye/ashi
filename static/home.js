const sec1=document.getElementById('sec1');
const videoContainer = document.getElementById('video-container');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let videos = [];     
let currentIndex = 0;
const arew = document.getElementById('arew');
const photo = document.getElementById('photo');

arew.addEventListener('input', () => {
    const text = arew.value.trim();
    photo.style.display = text ? 'block' : 'none';
});

async function fetchVideos() {
  try {
    const res = await fetch('/videos');
    const data = await res.json();
    videos = data.spp || []; 
    renderVideo(currentIndex);
  } catch (error) {
    videoContainer.innerHTML = '<p>Failed to load videos.</p>';
  }
}

function renderVideo(index) {
  videoContainer.innerHTML = ''; 

  if (videos.length === 0) {
    videoContainer.innerHTML = '<p>No videos available.</p>';
    return;
  }

  const video = videos[index];

  const videoCard = document.createElement('div');
  videoCard.className = 'video-card';

  const title = document.createElement('h3');
  title.textContent = video.title || 'Untitled Video';
  title.id='titleV'

  const vid = document.createElement('video');
  vid.controls = true;
  vid.src = video.video_url;
  vid.style.width = '100%';

  videoCard.appendChild(title);
  videoCard.appendChild(vid);
  videoContainer.appendChild(videoCard);
}

prevBtn.addEventListener('click', () => {
  if (videos.length === 0) return;
  currentIndex = (currentIndex - 1 + videos.length) % videos.length;
  renderVideo(currentIndex);
});

nextBtn.addEventListener('click', () => {
  if (videos.length === 0) return;
  currentIndex = (currentIndex + 1) % videos.length;
  renderVideo(currentIndex);
});

fetchVideos();

let form = document.getElementById('testimony-form');

form.addEventListener('submit', async (e) => {
  //e.preventDefault(); 

  const email = localStorage.getItem('email');
  const textarea = document.getElementById('arew');
  const fileInput = document.getElementById('photo');
  const arew = textarea.value;
  const photo = fileInput.files[0];
    const res=await fetch(`/data?email=${email}`);
    const resDats=await res.json();
    console.log(resDats);
  if (!arew) {
    document.getElementById('doi').textContent = 'Please write a testimony';
    setTimeout(() => {
      document.getElementById('doi').textContent = '';
    }, 5000);
    return;
  }

  const formData = new FormData();
  formData.append('arew', arew);
  formData.append('email', email);
  formData.append('fname',resDats.emailD.fname);
  if (photo) {
    formData.append('photo', photo);
  }

  try {
    const secres = await fetch('/testimony', {
      method: 'POST',
      body: formData
    });
//    form.reset(); 

    const secresRes = await secres.json();
    arew.value='';
    fileInput.value='';
    if (!secres.ok) {
      console.error('Error in sending testimony');
      return;
    }

    document.getElementById('mss').textContent = secresRes.msg;
    setTimeout(() => {
      document.getElementById('mss').textContent = '';
    }, 5000);

  } catch (error) {
    console.error("Error sending testimony:", error);
  }
});

const speakName=async()=>{
    const email = localStorage.getItem('email');
    const expiry = localStorage.getItem('emailExpiry');
    if(!email || !expiry){
        console.warn("Not available");
    }

    console.log(email,expiry);
    const res=await fetch(`/data?email=${email}`);
    const resDats=await res.json();
    console.log(resDats);
    const nameO=document.getElementById('name');
    nameO.textContent=resDats.emailD.fname;
    let oik=document.getElementById('tal').value
    let utterance=new SpeechSynthesisUtterance(`Welcome,${resDats.emailD.fname}`);
    utterance.lang='en-US';
    utterance.rate=0.75; 
    utterance.pitch=0.4;
    utterance.volume=1;
    speechSynthesis.speak(utterance);
}
speakName();

async function postComment(videoId) {
  const content = document.getElementById(`comment-${videoId}`).value;
  const email = localStorage.getItem('email');
  const res=await fetch(`/data?email=${email}`);
  const resDats=await res.json();
  let fname='';
  fname=resDats.emailD.fname || 'Anonymous'
    await fetch('/comments', {
    method: "POST",
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ video_id: videoId, content, email,fname })
  }).then(() => {
    document.getElementById(`comment-${videoId}`).value = '';
    console.log("Comment posted!");
  })
}

function deleteVideo(videoId) {
  if (!confirm('Are you sure you want to delete this video?')) return;

  fetch(`/videos/${videoId}`, {
    method: 'DELETE'
  }).then(res => res.json())
    .then(data => {
      console.log(data);
      fetchVideos(); 
    });
}

async function loadComments(videoId) {
  try {
    const res = await fetch(`/comments/${videoId}`);
    const data = await res.json();
    const container = document.getElementById(`comments-${videoId}`);
    container.innerHTML = '';

    if (!data.comments || data.comments.length === 0) {
      container.innerHTML = `<p>No comments yet.</p>`;
      return;
    }

    data.comments.forEach(comment => {
      const commentItem = document.createElement('p');
      commentItem.textContent = `${comment.fname || comment.email}: ${comment.content}`;
      container.appendChild(commentItem);
    });
  } catch (err) {
    console.error("Failed to load comments:", err);
  }
}

function editVideo(videoId) {
  const newTitle = prompt("Enter new video title:");
  if (!newTitle) return;

  fetch(`/videos/${videoId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: newTitle })
  }).then(res => res.json())
    .then(data => {
      console.log(data);
      fetchVideos(); // re-render
    });
}

document.addEventListener('DOMContentLoaded', () => {
  const seetBtn = document.getElementById('seet');
  const secT = document.getElementById('secT');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  let testimonies = [];
  let commentsShown = 0;
  const COMMENTS_PER_BATCH = 5;
  let isVisible = false;

  const email = localStorage.getItem('email');
  if (!email) {
    console.warn("Email not available in localStorage");
  }

  const getTestimonies = async () => {
    try {
      const response = await fetch('/getTest');
      if (!response.ok) throw new Error('Failed to fetch testimonies');

      const data = await response.json();
      testimonies = data.wed || [];
      commentsShown = 0;

      if (testimonies.length === 0) {
        secT.innerHTML = '<p>No testimonies found.</p>';
        loadMoreBtn.style.display = 'none';
        return;
      }

      secT.innerHTML = ''; 
      showNextBatch(); 
    } catch (err) {
      console.error(err);
      secT.innerHTML = '<p>Error loading testimonies.</p>';
    }
  };

  const showNextBatch = async () => {
    secT.innerHTML=''
    const nextBatch = testimonies.slice(commentsShown, commentsShown + COMMENTS_PER_BATCH);

    const email = localStorage.getItem('email');
    if (!email) {
      console.warn("Email not found in localStorage.");
      return;
    }

    let resData = {};
    try {
      const res = await fetch(`/data?email=${email}`);
      resData = await res.json();
    } catch (err) {
      console.warn("Could not fetch user data");
    }

    nextBatch.forEach(comment => {
      const isOwner = email === comment.email;

      const div = document.createElement('div');
      div.className = 'testimony-box';
      div.innerHTML = `
        <strong>${comment.fname || 'Anonymous'}</strong><br>
        <span>${comment.comment}</span><br>
        <small>${new Date(comment.uploaded_at).toLocaleString()}</small><br>
        ${isOwner ? `<button class="delete-btn" data-id="${comment.id}"><i class="fa-solid fa-trash"></i></button>` : ''}
        <hr>
      `;
      secT.appendChild(div);
    });

    commentsShown += nextBatch.length;

    if (commentsShown >= testimonies.length) {
      loadMoreBtn.style.display = 'none';
    } else {
      loadMoreBtn.style.display = 'inline-block';
    }
  };

  seetBtn.addEventListener('click', async () => {
    if (!isVisible) {
      await getTestimonies();
      seetBtn.textContent = 'Hide Testimonies';
      isVisible = true;
    } else {
      secT.innerHTML = '';
      loadMoreBtn.style.display = 'none';
      seetBtn.textContent = 'See Testimonies';
      isVisible = false;
      commentsShown = 0;
    }
  });

  loadMoreBtn.addEventListener('click', showNextBatch);

  secT.addEventListener('click', async (e) => {
    const target = e.target.closest('.delete-btn');
    if (target) {
      const id = target.getAttribute('data-id');
      const email = localStorage.getItem('email');

      if (!email) {
        alert('You must be logged in to delete your testimony.');
        return;
      }

      if (confirm('Are you sure you want to delete this testimony?')) {
        try {
          const res = await fetch(`/deleteTestimony/${id}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'user-email': email
            }
          });

          if (res.ok) {
            alert('Deleted successfully');
            secT.innerHTML = '';
            commentsShown = 0;
            await getTestimonies(); 
          } else {
            alert('Failed to delete. You may not be authorized.');
          }
        } catch (err) {
          console.error(err);
          alert('An error occurred while deleting.');
        }
      }
    }
  });
});

  const token = localStorage.getItem('authToken');

  if (!token) {
    window.location.href = '/login.html';
  } else {
    fetch('/home.html', {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    }).then(res => {
      if (res.status === 403) {
        alert('Session expired. Please log in again.');
        localStorage.clear(); 
        window.location.href = '/login.html';
      }
    });
  }

function toggleNav() {
  const nav = document.querySelector("nav ul");
  const hamburger = document.getElementById("hamburger");
  const btn = hamburger.querySelector('button i');
  nav.classList.toggle("show");

  if (nav.classList.contains("show")) {
    btn.classList.remove('fa-bars');
    btn.classList.add('fa-x');
    document.getElementById('weq').style.display='block'
  } else {
    btn.classList.remove('fa-x');
    btn.classList.add('fa-bars');
        document.getElementById('weq').style.display='none'
  }
}
