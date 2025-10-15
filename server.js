const dotenv=require('dotenv').config();
const express=require('express');
const paystack=require('paystack')(process.env.PAYSTACK_KEY);
const cron=require('node-cron');
const cors=require('cors');
const http = require('http');
const app = express();
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: 'https://7b2d095e2496.ngrok-free.app',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
}));

const path = require('path'); 
const multer=require('multer');
const socket=require('socket.io');
const SECRET = process.env.SECRET;
const {Pool}=require('pg');
const bcrypt=require('bcrypt');
const cache=require('memory-cache');
const bodyParser=require('body-parser');
const jwt=require('jsonwebtoken');
let pool= new Pool({
    host:process.env.DB_HOST,
    database:process.env.DB_NAME,
    user:process.env.DB_USER,
    password:process.env.DB_PASS,
    port:process.env.DB_PORT
});
app.use(express.json());

app.use(express.static(path.join(__dirname, 'static')));

app.get('/',async (req,res)=>{
  res.sendFile(path.join(__dirname,'static','Registration.html'));
})

const createTable=async()=>{
    await pool.connect();
    await pool.query('begin');
    let tab1=`create table if not exists regUsers(
    id serial primary key,
    Fname varchar(50),
    Lname varchar(50),
    Email varchar(50) unique not null, 
    Telephone varchar(50) unique not null,
    password varchar(60) unique not null
    )`

    let tab2=`create table if not exists videoData(
    id SERIAL PRIMARY KEY,
    title TEXT,
    description TEXT,
    video_url TEXT NOT NULL,
    duration INTERVAL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
    let tab3=`create table if not exists testimonies(
    id serial primary key,
    email text unique not null,
    comment text,
    photo BYTEA,
    uploaded_at timestamp default current_timestamp
    )    
    `
    let tab4=`create table if not exists comments(
    id SERIAL PRIMARY KEY,
    video_id INTEGER,
    email TEXT unique not null,
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    `
    let tab5=`create table if not exists prayQuest(
    id serial primary key,
    email text unique not null,
    pray text,
    quest text,
    fname text,
    uploaded_at timestamp default current_timestamp
    )
    `
    await pool.query(tab1);
    await pool.query(tab2);
    await pool.query(tab3);
    await pool.query(tab4);
    await pool.query(tab5)
    await pool.query('commit');
}

createTable();

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; 

  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

app.get('/home.html', authenticateToken, (req, res) => {
  res.sendFile(path.join(__dirname, 'static', 'home.html'));
});

app.get('/upload.html', authenticateToken, (req, res) => {
  res.sendFile(path.join(__dirname, 'static', 'upload.html'));
});

app.post('/reg',async(req,res)=>{
    const {fname,lname,email,pass,tele}=req.body;
    console.log(fname,lname,email,pass,tele);
    try {
    let rew= await pool.query('select * from regUsers where email=$1 or password=$2 or telephone=$3',[email,pass,tele])
    if(rew.rows.length > 0){
        res.json({ill:"This email or phone number has already been used."});
        return console.log('Email is used already');
    }
    let hash=await bcrypt.hash(pass,10);
    let olp=await pool.query('insert into regUsers(fname,lname,email,password,telephone) values($1,$2,$3,$4,$5)',[fname,lname,email,hash,tele]);
    cache.put('regData',{fname,lname,email,tele});
    res.json({olp:'Registration Successful',red:'./login.html'});
    } catch (error) {
        if(error){
            console.error("Error from registration: ",error);
        }
    }
});

app.post('/login', async (req, res) => {
  const { tele, email, pass } = req.body;

  try {
    const userQuery = await pool.query(
      'SELECT * FROM regusers WHERE email = $1 OR telephone = $2',
      [email, tele]
    );

    if (userQuery.rows.length === 0) {
      return res.json({ errInLogin: 'No user found with this email or phone.' });
    }

    const user = userQuery.rows[0];

    const match = await bcrypt.compare(pass, user.password);
    if (!match) {
      return res.json({ errInLogin: 'Incorrect password. Please try again.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, telephone: user.telephone },
      SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      rep: user,
      msg: 'Login Successful',
      red: './home.html',
      token 
    });

  } catch (error) {
    console.error('Error in login endpoint:', error);
    res.status(500).json({ err: 'Internal server error.' });
  }
});

app.post('/gepa',async(req,res)=>{
  const {pass} =req.body;
  console.log(pass);
  console.log("Process: " ,process.env.HISP)
  if(pass === process.env.HISP){
    console.log("Correct password");
    const token = jwt.sign(
      { pass },
      SECRET,
      { expiresIn: '1h' }
    );
    return res.json({
      msg:"Login successful",
      red:'./upload.html',
      token:token
    })
  }else{
    console.error("Wrong password for AJibade")
  }
})
const photoStorage = multer.diskStorage({
  destination: 'uploads/photos/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});

const storage = multer.diskStorage({
  destination: 'uploads/', 
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});

const upload = multer({ storage });
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.post('/upload', upload.single('video'), async (req, res) => {
  const { title, description, duration } = req.body;
  const video_url = `/uploads/${req.file.filename}`;

  try {
    await pool.query(
      `INSERT INTO videodata (title, description, video_url, duration)
       VALUES ($1, $2, $3, $4)`,
      [title, description, video_url, duration]
    );
    res.json({ success: true, message: 'Video uploaded successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'DB insert failed.' });
  }
});

const fs = require('fs');
app.get('/videos',async(req,res)=>{
    let spoon=await pool.query('select * from videodata');
    res.json({spp:spoon.rows});
});

app.delete('/videos/:id', async (req, res) => {
  const videoId = req.params.id;

  try {
    const result = await pool.query('SELECT video_url FROM videodata WHERE id = $1', [videoId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const videoPath = path.join(__dirname, result.rows[0].video_url);

    fs.unlink(videoPath, (err) => {
      if (err) {
        console.error('File deletion error:', err);
      }
    });

    await pool.query('DELETE FROM videodata WHERE id = $1', [videoId]);

    res.json({ success: true, message: 'Video deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Something went wrong' });
  }
});

app.post('/comments', async (req, res) => {
  const { video_id, content, email,fname } = req.body;
  try {
    await pool.query(
      `INSERT INTO comments (video_id, content, email,fname) VALUES ($1, $2, $3,$4)`,
      [video_id, content, email,fname]
    );
    let oik=await pool.query('select * from comments where email=$1',[email]);
    res.json({ msg: 'Comment posted' ,olp:oik.rows});
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error posting comment' });
  }
});

app.get('/comments/:videoId', async (req, res) => {
  const { videoId } = req.params;
  const result = await pool.query('SELECT * FROM comments WHERE video_id = $1 ORDER BY created_at DESC', [videoId]);
  res.json({ comments: result.rows });
});

app.delete('/comments/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM comments WHERE id = $1', [id]);
  res.json({ msg: 'Comment deleted' });
});

app.put('/comments/:id', async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  await pool.query('UPDATE comments SET content = $1 WHERE id = $2', [content, id]);
  res.json({ msg: 'Comment updated' });
});


//const jwt = require('jsonwebtoken');
app.get('/data',async(req,res)=>{
    const {email}=req.query;
    let oka=await pool.query('select * from regUsers where email=$1',[email]);
    res.json({emailD:oka.rows[0]});
})

const photoUpload = multer({ storage: photoStorage });

app.use('/uploads/photos', express.static('uploads/photos'));

app.post('/testimony',photoUpload.single('photo'),async(req,res)=>{
    const {arew,email,fname} = req.body;
    const photo =  req.file ? `/uploads/photos/${req.file.filename}` : null;
    console.log(arew,email,photo);
    await pool.query('insert into testimonies(email,comment,photo,fname) values($1,$2,$3,$4)',[email,arew,photo,fname]);
})

/**
 * const io = require('socket.io')(server, {
  cors: { origin: '*' }
});
 */

const rooms = {};
const hosts = {}; 

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', ({ roomId, asHost }) => {
    if (!rooms[roomId]) rooms[roomId] = new Set();

    // Prevent multiple hosts
    if (asHost) {
      if (hosts[roomId]) {
        socket.emit('host-exists', true);
        return;
      }
      hosts[roomId] = socket.id;
      socket.emit('host-confirmed');
    } else {
      // Check if a host exists before joining
      if (!hosts[roomId]) {
        socket.emit('no-host', true);
        return;
      }
    }

    rooms[roomId].add(socket.id);
    socket.join(roomId);

    console.log(`${socket.id} joined room ${roomId} ${asHost ? '(as host)' : '(as guest)'}`);

    const otherUsers = Array.from(rooms[roomId]).filter(id => id !== socket.id);
    socket.emit('all-users', otherUsers);
    socket.to(roomId).emit('user-connected', socket.id);

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      rooms[roomId].delete(socket.id);
      socket.to(roomId).emit('user-disconnected', socket.id);

      if (socket.id === hosts[roomId]) {
        delete hosts[roomId];
        socket.to(roomId).emit('host-left');
      }

      if (rooms[roomId].size === 0) delete rooms[roomId];
    });

    socket.on('signal', (data) => {
      const { userId, signalData } = data;
      io.to(userId).emit('signal', {
        userId: socket.id,
        signalData
      });
    });
  });
});

app.get('/check-host/:roomId', (req, res) => {
  const roomId = req.params.roomId;
  res.json({ hostExists: !!hosts[roomId] });
});

app.post('/pay', async (req, res) => {
    const { email, amount, refer } = req.body;

    const transactionData = {
        email,
        amount: parseInt(amount) * 100, 
        reference: refer,
        currency: 'NGN'
    };
    cache.put(refer, { email, amount });

    paystack.transaction.initialize(transactionData, (err, response) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error in payment initialization" });
        } else {
            return res.json({
                data: response.data,
                rece: refer
            });
        }
    });
});

app.get('/verify-pay', async (req, res) => {
    const { reference, email } = req.query;
    try {
        const paymentStatus = await new Promise((resolve, reject) => {
            paystack.transaction.verify(reference, (err, response) => {
                if (err || !response || !response.data) {
                    reject('Verification error');
                } else {
                    resolve(response.data);
                }
            });
        });
        if (paymentStatus.status === 'success') {
            return res.json({ suc: "Payment complete and successful" });
        } else {
            return res.json({ payErr: "Payment failed or not verified" });
        }
    } catch (error) {
        console.error("Verification failed:", error);
        return res.status(500).json({ Errtr: "Error verifying payment" });
    }
});

app.post('/getIt',async(req,res)=>{
  const {email} = req.body;
  const prayReq=req.body?.prayReq ? req.body.prayReq : null;
  const quest=req.body?.quest ? req.body.quest : null;
  const fname=req.body?.fname ? req.body.fname : 'Anonymous';

  let see=await pool.query('insert into prayQuest(email,pray,quest,fname) values($1,$2,$3,$4)',[email,prayReq,quest,fname]);
  res.json({
    msg:'sent successfully'
  });
});

app.get('/questPray', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM prayQuest ORDER BY id DESC');
    res.json({ data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});
app.post('/respond', async (req, res) => {
  const { id, response } = req.body;

  if (!id || !response) {
    return res.status(400).json({ msg: 'Missing id or response' });
  }

  try {
    await pool.query(
      'UPDATE prayQuest SET response = $1 WHERE id = $2',
      [response, id]
    );

    res.json({ msg: 'Response saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.get('/answered', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id,fname, quest, response FROM prayQuest WHERE response IS NOT NULL ORDER BY id DESC'
    );
    res.json({ data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch responses' });
  }
});

app.get('/getTest',async(req,res)=>{
  try {
    let wed= await pool.query('select * from testimonies')
 res.json({
  wed:wed.rows
 })
  } catch (error) {
    console.error("Error in getting testimonies. ",error);
  }
})

app.delete('/deleteTestimony/:id', async (req, res) => {
  const { id } = req.params;
  const userEmail = req.headers['user-email'];

  if (!userEmail) {
    return res.status(401).json({ error: 'Unauthorized: Email required' });
  }

  try {

    const result = await pool.query(
      'SELECT * FROM testimonies WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Testimony not found' });
    }

    const testimony = result.rows[0];

    if (testimony.email !== userEmail) {
      return res.status(403).json({ error: 'Forbidden: Not your testimony' });
    }

    await pool.query('DELETE FROM testimonies WHERE id = $1', [id]);

    return res.status(200).json({ message: 'Testimony deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/updatePass',async(req,res)=>{
  const {email,password,telephone} = req.body;
  try {
     const rey=bcrypt.hash(password,10);
     await pool.query('update regusers password=$1 where email=$2 or telephone=$3',[rey,email,telephone]);
  } catch (error) {
    console.error("Error handling update");
  }
})
let port=process.env.PORT || 3000;

server.listen(port,() => {
  console.log(`Server running on port ${port}`);
});

/**
 * 
const WebSocket = require('ws');

const serve = new WebSocket.Server({ host: '172.20.10.5', port: 3000 });

serve.on('connection', socket => {
  console.log('Client connected');

  socket.on('message', message => {
    console.log(`Received: ${message}`);
    socket.send(`You said: ${message}`);
  });

  socket.on('close', () => {
    console.log('Client disconnected');
  });
});

console.log('WebSocket server is running on ws://172.20.10.5:8080');

 */
/**
 * app.listen(port,(err)=>{
    console.error(err)
}).on('error',(err)=>{
    process.exit(1)
});
 */