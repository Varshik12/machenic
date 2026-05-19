import mongoose from 'mongoose';

const mechanicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  workshopBranch: { type: String, required: true },
}, { timestamps: true });

export const Mechanic = mongoose.model('Mechanic', mechanicSchema);
