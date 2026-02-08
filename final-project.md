4. [File Upload with Multer & ImageKit](#4-file-upload-with-multer--imagekit)
6. [Additional Blog Features](#6-additional-blog-features)
7. [Advanced Enhancements](#7-advanced-enhancements)

## 4. File Upload with Multer & ImageKit

### Overview
Add image upload functionality for user profile pictures and post images.

### Requirements

#### 4.1 Install Dependencies
```bash
npm install multer @imagekit/nodejs
```

#### 4.2 Environment Variables
Add to `.env`:
```env
IMAGEKIT_PUBLIC_KEY=your-imagekit-public-key
IMAGEKIT_PRIVATE_KEY=your-imagekit-private-key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your-imagekit-id
```

#### 4.3 Multer Configuration
- Create `middlewares/upload.js`
- Configure multer for:
  - Profile pictures (single file, max 2MB, jpg/png only)
  - Post images (multiple files, max 5MB each, jpg/png/webp)
- Add file validation (size, type)

#### 4.4 ImageKit Service
- Create `services/imageKit.js`
- Configure ImageKit client
- Functions:
  - `uploadImage(file, folder, fileName)` - Upload image to ImageKit
  - `deleteImage(fileId)` - Delete image from ImageKit
  - `getImageUrl(fileId, transformations)` - Get optimized image URL

#### 4.5 Update Models
- **User Model:** Add `profilePicture` field (String - URL)
- **Post Model:** Add `images` array field (Array of Strings - URLs)

#### 4.6 Upload Endpoints
- Add to user routes:
  - `POST /users/profile-picture` - Upload profile picture (authenticated, with multer middleware)
  - `DELETE /users/profile-picture` - Delete profile picture
- Add to post routes:
  - `POST /posts/:id/images` - Upload images to post (post author only, with multer middleware)
  - `DELETE /posts/:id/images/:imageId` - Delete post image (post author only)

#### 4.7 Image Optimization
- Use ImageKit transformations for thumbnails, resizing
- Implement lazy loading for frontend
- Add image compression before upload


## 6. Additional Blog Features

### 6.1 Search Functionality

#### Requirements
- Implement full-text search using MongoDB text indexes
- Add text index to Post model on `title` and `content` fields
- Endpoints:
  - `GET /posts/search?q=:query` - Search posts by title/content
  - `GET /users/search?q=:query` - Search users by name/email
- Add search filters (date range, tags)
- Add validation schema for search queries

### 6.2 Post Drafts & Scheduling

#### Requirements
- Update Post model (already has `status` field with 'draft' and 'published')
- Add `publishedAt` field for scheduled posts
- Update `status` enum to include 'scheduled'
- Endpoints:
  - `GET /posts/drafts` - Get user's draft posts (authenticated)
  - `POST /posts/:id/publish` - Publish draft (post author only)
  - `POST /posts/:id/schedule` - Schedule post for future publication (post author only)
- Implement cron job or scheduled task to publish scheduled posts (optional)

### 6.3 Post Views

#### Requirements
- Add `views` field to Post model (Number, default: 0)
- Endpoint:
  - `POST /posts/:id/view` - Increment view count (public or authenticated)
- Prevent duplicate views from same user/IP (optional enhancement)

### 6.4 User Follow System

#### Requirements
- Create `models/follows.js`
- Fields: `followerId` (ref: 'User'), `followingId` (ref: 'User'), `timestamps`
- Compound unique index on `followerId` and `followingId`
- Create `services/follows.js` with CRUD operations
- Create `controllers/follows.js`
- Create `routers/follows.js`:
  - `POST /users/:userId/follow` - Follow a user (authenticated)
  - `DELETE /users/:userId/follow` - Unfollow a user (authenticated)
  - `GET /users/:userId/followers` - Get user's followers
  - `GET /users/:userId/following` - Get users being followed
- Add follower/following counts to user model (virtual fields or separate fields)

### 6.5 Bookmarks System

#### Requirements
- Create `models/bookmarks.js`
- Fields: `userId` (ref: 'User'), `postId` (ref: 'Post'), `timestamps`
- Compound unique index on `userId` and `postId`
- Create `services/bookmarks.js` with CRUD operations
- Create `controllers/bookmarks.js`
- Add routes to post router:
  - `POST /posts/:postId/bookmark` - Bookmark a post (authenticated)
  - `DELETE /posts/:postId/bookmark` - Remove bookmark (authenticated)
- Add route to user router:
  - `GET /users/bookmarks` - Get user's bookmarked posts (authenticated)

### 6.6 Notifications System

#### Requirements
- Create `models/notifications.js`
- Fields:
  - `userId` (ObjectId, ref: 'User', recipient)
  - `type` (String, enum: ['comment', 'like', 'follow', 'reply'], required)
  - `relatedUserId` (ObjectId, ref: 'User', who triggered the notification)
  - `relatedPostId` (ObjectId, ref: 'Post', optional)
  - `relatedCommentId` (ObjectId, ref: 'Comment', optional)
  - `read` (Boolean, default: false)
  - `timestamps`
- Create `services/notifications.js`:
  - `createNotification(notificationData)` - Create notification
  - `getUserNotifications(userId, query)` - Get user's notifications (paginated)
  - `markAsRead(notificationId, userId)` - Mark notification as read
  - `markAllAsRead(userId)` - Mark all notifications as read
- Create `controllers/notifications.js`
- Create `routers/notifications.js`:
  - `GET /notifications` - Get user's notifications (authenticated, paginated)
  - `PATCH /notifications/:id/read` - Mark as read (authenticated)
  - `PATCH /notifications/read-all` - Mark all as read (authenticated)
- Create notifications when:
  - Someone comments on your post
  - Someone likes your post/comment
  - Someone follows you
  - Someone replies to your comment

---

## 7. Advanced Enhancements

### 7.1 Logging & Monitoring

#### Requirements
```bash
npm install winston morgan
```

- Create `config/logger.js` or `utils/logger.js`
- Implement structured logging with Winston
- Add request logging with Morgan
- Log levels: error, warn, info, debug
- Log to files and console
- Integrate logging in error handler middleware
- (Optional) Add error tracking (consider Sentry integration)

### 7.2 API Versioning

#### Requirements
- Implement API versioning: `/api/v1/posts`, `/api/v2/posts`
- Create versioned route structure:
  - `routers/v1/posts.js`
  - `routers/v1/users.js`
  - etc.
- Support multiple versions simultaneously
- Document version differences
- Update `index.js` to register versioned routes

### 7.3 Rate Limiting Per Endpoint

#### Requirements
- Create multiple rate limiters in `middlewares/rateLimiter.js`:
  - Authentication rate limiter: 5 requests per 15 minutes
  - Password reset rate limiter: 3 requests per hour
  - General API rate limiter: 100 requests per 15 minutes
  - File upload rate limiter: 10 requests per hour
- Apply appropriate rate limiters to specific routes
- Update existing rate limiter implementation

### 7.4 Input Validation Enhancement

#### Requirements
- Use custom Joi validators
- Sanitize HTML content (for rich text posts)
- Validate file uploads (size, type, dimensions)
- Add request size limits in `index.js`
- Enhance existing validation middleware

### 7.5 Database Indexing

#### Requirements
- Add indexes to models for:
  - Frequently queried fields
  - Foreign keys (userId, postId)
  - Search fields (title, content)
  - Date fields (for sorting)
- Use compound indexes where appropriate
- Monitor query performance
- Add indexes to:
  - User model: email (already exists), name
  - Post model: user, status, createdAt, title (for search)
  - Comment model: postId, userId, parentCommentId
  - Like model: userId, targetType, targetId (already unique index)
  - Follow model: followerId, followingId
  - Bookmark model: userId, postId
  - Notification model: userId, read

### 7.6 Docker & Deployment (Optional)

#### Requirements
- Create `Dockerfile`
- Create `docker-compose.yml` (app, MongoDB, Redis if using)
- Add `.dockerignore`
- Document deployment process
- Consider CI/CD pipeline

---

## Project Structure

Your final project should follow this structure:

```
blog-server/
├── config/
│   └── logger.js (optional)
├── controllers/
│   ├── comments.js
│   ├── donations.js
│   ├── likes.js
│   ├── notifications.js
│   ├── posts.js
│   └── users.js
├── middlewares/
│   ├── authenticate.js
│   ├── errorHandler.js
│   ├── rateLimiter.js
│   ├── restrictTo.js
│   ├── upload.js
│   └── validate.js
├── models/
│   ├── bookmarks.js
│   ├── comments.js
│   ├── donations.js
│   ├── follows.js
│   ├── likes.js
│   ├── notifications.js
│   ├── posts.js
│   └── users.js
├── routers/
│   ├── bookmarks.js (or integrated into posts router)
│   ├── comments.js
│   ├── donation.js
│   ├── follows.js (or integrated into users router)
│   ├── likes.js
│   ├── notifications.js
│   ├── posts.js
│   └── users.js
├── schemas/
│   ├── comments/
│   ├── donations/
│   ├── likes/
│   ├── notifications/
│   ├── posts/
│   └── users/
├── services/
│   ├── comments.js
│   ├── donations.js
│   ├── email.js
│   ├── follows.js
│   ├── imageKit.js
│   ├── likes.js
│   ├── notifications.js
│   ├── passwordReset.js (or in users.js)
│   ├── posts.js
│   └── users.js
├── templates/
│   └── emails/
│       ├── welcome.html
│       ├── passwordReset.html
│       ├── passwordResetConfirmation.html
│       ├── commentNotification.html
│       └── replyNotification.html
├── utils/
│   ├── APIError.js
│   └── logger.js (optional)
├── .env.example
├── .gitignore
├── index.js
├── package.json
└── README.md
```

---

## Submission Checklist

Before submitting your project, ensure:

- [ ] All features from sections 1-6 are implemented
- [ ] Code follows MVC architecture pattern
- [ ] All endpoints are properly authenticated and authorized
- [ ] Error handling is comprehensive
- [ ] Input validation is implemented for all endpoints
- [ ] Security middleware is properly configured
- [ ] Database indexes are added for performance
- [ ] Email templates are professional and functional
- [ ] File uploads work correctly with ImageKit
- [ ] Password reset flow is secure and functional
- [ ] All routes are tested and working
- [ ] README.md is comprehensive with setup instructions
- [ ] Environment variables are documented in `.env.example`
- [ ] Code is clean, well-organized, and commented where necessary

---

## Resources

### Documentation
- [Nodemailer Docs](https://nodemailer.com/about/)
- [Multer Docs](https://github.com/expressjs/multer)
- [ImageKit Docs](https://docs.imagekit.io/)
- [Winston Docs](https://github.com/winstonjs/winston)
- [MongoDB Text Search](https://www.mongodb.com/docs/manual/text-search/)

### Tutorials
- Email integration tutorials
- File upload best practices
- API security best practices
- Docker deployment guides

---

## Final Notes

This project is designed to demonstrate your understanding of:
- RESTful API design
- MVC architecture
- Authentication and authorization
- Third-party API integration
- File handling
- Email services
- Database design and optimization
- Security best practices

**Remember:** Quality over quantity. It's better to have fewer features implemented well than many features implemented poorly. Focus on clean code, proper error handling, and following best practices.

Good luck with your final project! 🚀
