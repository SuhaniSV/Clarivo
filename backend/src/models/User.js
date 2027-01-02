import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  googleId: { type: String, sparse: true, unique: true },
  avatar: { type: String, default: "" },
  provider: { type: String, enum: ["local", "google"], default: "local" }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
