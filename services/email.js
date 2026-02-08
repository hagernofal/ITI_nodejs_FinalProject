const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const loadTemplate = (file, variables) => {
  let template = fs.readFileSync(
    path.join(__dirname, "../templates/emails", file),
    "utf-8"
  );

  Object.keys(variables).forEach(key => {
    template = template.replace(
      new RegExp(`{{${key}}}`, "g"),
      variables[key]
    );
  });

  return template;
};

const sendEmail = async (to, subject, html) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
};

// welcome
const sendWelcomeEmail = async user => {
  const html = loadTemplate("welcome.html", {
    name: user.name,
  });

  await sendEmail(user.email, "Welcome 🎉", html);
};

// password reset
const sendPasswordResetEmail = async (user, token) => {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password.html?token=${encodeURIComponent(token)}`;

  const html = loadTemplate("passwordReset.html", {
    name: user.name,
    resetLink,
  });

  await sendEmail(user.email, "Reset Password", html);
};

// reset confirmation
const sendPasswordResetConfirmation = async user => {
  const html = loadTemplate("passwordResetConfirmation.html", {
    name: user.name,
  });

  await sendEmail(user.email, "Password Updated", html);
};

// comment notification
const sendCommentNotification = async (postAuthor, commenter, post, comment) => {
  const html = loadTemplate("commentNotification.html", {
    authorName: postAuthor.name,
    commenterName: commenter.name,
    postTitle: post.title,
    commentContent: comment.content,
  });

  await sendEmail(postAuthor.email, "New Comment", html);
};

// reply notification
const sendReplyNotification = async (commentAuthor, replier, comment, reply) => {
  const html = loadTemplate("replyNotification.html", {
    authorName: commentAuthor.name,
    replierName: replier.name,
    replyContent: reply.content,
  });

  await sendEmail(commentAuthor.email, "New Reply", html);
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
  sendCommentNotification,
  sendReplyNotification,
};
