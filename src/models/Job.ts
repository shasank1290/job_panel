import mongoose, { Schema, model, models } from "mongoose";

const JobSchema = new Schema(
  {
    title: { type: String, required: true },
    companyName: { type: String, required: true }, // 👈 new field
    companyLogo: { type: String },
    requirements: { type: String },
    location: { type: String, required: true },
    level: { type: String },
    jobType: { type: String }, // 👈 optional
    pay: { type: String },
    applyUrl: { type: String },
  },
  { timestamps: true }
);

const Job = models.Job || model("Job", JobSchema);
export default Job;
