import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, 
    role: { 
        type: String, 
        enum: ['ADMIN', 'USER'], 
        default: 'USER' 
    }
}, { collection: 'users', versionKey: false });

const User = mongoose.model('User', userSchema);

export default User;