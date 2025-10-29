const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const authRoutes = require('./routes/authroutes');
const addressRoutes = require('./routes/addressRoute');
const routes = require("./routes/foodSystemRoute");
const restaurantProduc = require("./routes/restaurantProductRoute");
const categorieRestaurantProduct = require('./routes/categorieRestaurantProductRoutes');
const cartController = require('./routes/cartRoute');
const deliveryboyRoute = require('./routes/deliveryboyRoute');
const Admin = require('./routes/adminRoutes');
const vendorRoutes = require("./routes/vendorRoute");

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = require('socket.io')(server, {
  cors: { origin: "*" }
});

// Attach io instance to app so controllers can access it
app.set('io', io);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
  })
  .catch((err) => {
    console.error('Mongo Error:', err);
  });

// Routes
app.use('/api', addressRoutes);
app.use('/api', authRoutes);
app.use('/api', routes);
app.use('/api', restaurantProduc);
app.use('/api', categorieRestaurantProduct);
app.use('/api', cartController);
app.use('/api/delivery-boy', deliveryboyRoute);
app.use('/api/admin', Admin);
app.use('/api/vendor', vendorRoutes);

// Socket.IO setup
io.on('connection', (socket) => {
  console.log('🔌 Socket connected:', socket.id);

  // Listen for joinRoom event: client asks to join a chat room
  socket.on('joinRoom', ({ userId, deliveryBoyId }) => {
    const roomId = `${deliveryBoyId}_${userId}`;
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  // Optionally handle leaving room
  socket.on('leaveRoom', ({ userId, deliveryBoyId }) => {
    const roomId = `${deliveryBoyId}_${userId}`;
    socket.leave(roomId);
    console.log(`Socket ${socket.id} left room ${roomId}`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Socket disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 5050;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
