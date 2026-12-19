import mongoose, { Schema, Model, Document } from "mongoose";

export type UserRole = "buyer" | "supplier" | "both";

export interface ITeamMember {
  name: string;
  email: string;
  role: "buyer" | "approver" | "supplier";
}

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  passwordHash: string;
  companyName: string;
  zone: string;
  role: UserRole;
  gstin?: string;
  spendLimitInr?: number;
  teamMembers?: ITeamMember[];
  createdAt: Date | string;
}

export interface IUserDocument extends Omit<IUser, "_id">, Document {}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: {
      type: String,
      enum: ["buyer", "approver", "supplier"],
      default: "buyer",
    },
  },
  { _id: false }
);

const UserSchema = new Schema<IUserDocument>({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  passwordHash: { type: String, required: true },
  companyName: { type: String, required: true, trim: true },
  zone: { type: String, required: true, trim: true },
  role: {
    type: String,
    enum: ["buyer", "supplier", "both"],
    default: "buyer",
  },
  gstin: { type: String, default: "", trim: true, uppercase: true },
  spendLimitInr: { type: Number, default: 50000, min: 0 },
  teamMembers: { type: [TeamMemberSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
});

export const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);
