import mongoose, { Schema, Document, models } from "mongoose";



const ApplicationSchema: Schema = new Schema({
  jobId: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});


const Application = models.Application || mongoose.model("Application", ApplicationSchema);
export default Application;