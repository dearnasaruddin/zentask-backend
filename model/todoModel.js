const mongoose = require('mongoose')
const { Schema } = mongoose

const todoSchema = new Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // text: String,
    text: {
        type: String,
        required: true
    },
    mediaUrl: String,
    mediaType: {
        type: String,
        enum: ['image', 'video', null],
        default: null
    }
}, {timestamps: true})

module.exports = mongoose.model('Todo', todoSchema)