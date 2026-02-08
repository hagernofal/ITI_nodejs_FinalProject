module.exports = {
    signUpSchema: require('./signUpSchema'),
    signInSchema: require('./signInSchema'),    
    getAllUsersSchema: require('./getAllUsersSchema'),
    updateUserSchema: require('./updateUser'),
    createPostSchema: require("./createpostSchema"),
    getAllPostsSchema: require("./getAllPostsSchema"),
    updatePostSchema: require("./updatePostSchema"),
    donations: require('./donations'),
    comments: require('./comments'),
    likes: require('./likes'),
    forgotPasswordSchema: require('./forgotPasswordSchema'),
    resetPasswordSchema: require('./resetPasswordSchema'),
    changePasswordSchema: require('./changePasswordSchema')
}

