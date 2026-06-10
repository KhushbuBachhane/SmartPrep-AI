import dns from 'dns';
import mongoose from 'mongoose';

// Windows/ISP DNS often fails SRV lookups for mongodb+srv:// while 8.8.8.8 works.
// Use reliable DNS servers before connecting (fixes querySrv ECONNREFUSED).
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Error: ${error.message}`);
    if (error.code === 'ECONNREFUSED' && error.syscall === 'querySrv') {
      console.error(`
Fix options:
  1. Restart the server (this project now uses Google DNS for MongoDB SRV lookups).
  2. Set Windows DNS to 8.8.8.8 / 8.8.4.4, then run: ipconfig /flushdns
  3. In Atlas → Connect → Drivers, copy the "standard" mongodb:// connection string
     (not mongodb+srv) and set MONGODB_URI in .env
`);
    }
    return;
  }
};

export default connectDB;
