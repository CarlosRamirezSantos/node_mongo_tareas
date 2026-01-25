import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    duration: { type: Number, required: true },
    difficulty: { 
        type: String, 
        required: true,
        enum: ['XS', 'S', 'M', 'L', 'XL']
    },
    status: { 
        type: String, 
        default: 'PENDIENTE',
        enum: ['PENDIENTE', 'EN_CURSO', 'HECHA']
    },
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        default: null 
    }
}, { 
    collection: 'tasks', 
    versionKey: false  
});

const Task = mongoose.model('Task', taskSchema);

export default Task;