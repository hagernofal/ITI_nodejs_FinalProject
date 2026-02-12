const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, required: true, enum: ['admin', 'user'], default: 'user' },
    age: { type: Number, required: true, min: 18, max: 150 },
    profilePicture: {
    url: String,
    full: String,
    thumb: String,
    fileId: String,
    filePath: String
}
,
    passwordResetToken: { type: String },         
    passwordResetExpires: { type: Date } 
}, { timestamps: true });

userSchema.index({ email: 1 }, { unique: true });

const User = mongoose.model('User', userSchema);


module.exports = User;