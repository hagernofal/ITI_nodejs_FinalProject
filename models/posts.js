const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        content: { type: String, required: true },
        author: { type: String, required: true }, 
        userId: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User', 
            required: true 
        },
        tags: { type: [String], default: [] },
        published: { type: Boolean, default: false },
        likes: { type: Number, default: 0 },
        images: [
    {
        url: String,
        fileId: String,
        filePath: String,
        full: String,
    thumb: String,
    }
]

    },
    { timestamps: true }
);

postSchema.methods.incrementLikes = async function() {
    this.likes += 1;
    await this.save();
};


postSchema.methods.decrementLikes = async function() {
    if (this.likes > 0) this.likes -= 1;
    await this.save();
};

postSchema.index({ title:1 }, { unique: true });
module.exports = mongoose.model("Post", postSchema);
