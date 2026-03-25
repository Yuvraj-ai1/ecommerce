import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB, { stopMemoryServer } from "./config/db.js";
import User from "./models/User.js";
import Product from "./models/Product.js";
import Cart from "./models/Cart.js";
import Order from "./models/Order.js";
import sampleProducts from "./data/sampleProducts.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Order.deleteMany();
    await Cart.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const adminUser = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "admin123",
      isAdmin: true
    });

    const demoUser = await User.create({
      name: "Demo User",
      email: "user@example.com",
      password: "user123"
    });

    await Product.insertMany(sampleProducts);
    await Cart.create({ user: adminUser._id, items: [] });
    await Cart.create({ user: demoUser._id, items: [] });

    console.log("Sample data inserted");
    console.log("Admin login: admin@example.com / admin123");
    console.log("User login: user@example.com / user123");
    await mongoose.connection.close();
    await stopMemoryServer();
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    await mongoose.connection.close();
    await stopMemoryServer();
    process.exit(1);
  }
};

seedData();
