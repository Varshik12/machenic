import mongoose from 'mongoose';

const serviceRecordSchema = new mongoose.Schema({
  mechanicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mechanic', required: true },
  carNumber: { type: String, required: true, uppercase: true, trim: true },
  carModel: { type: String, required: true },
  lastServiceDate: { type: Date, required: true },
  workDone: { type: String, required: true },
  status: { type: String, enum: ['In Progress', 'Completed'], default: 'In Progress' },
}, { timestamps: true });

export const ServiceRecord = mongoose.model('ServiceRecord', serviceRecordSchema);
