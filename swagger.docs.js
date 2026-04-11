/**
 * @swagger
 * components:
 *   schemas:
 *     Admin:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         email:
 *           type: string
 *           example: admin@ssc.com
 *         name:
 *           type: string
 *           example: John Doe
 *         role:
 *           type: string
 *           example: admin
 *         lastLogin:
 *           type: string
 *           format: date-time
 *
 *     Officer:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *           example: Jane Doe
 *         position:
 *           type: string
 *           example: Chairman
 *         bio:
 *           type: string
 *         image:
 *           type: string
 *           example: https://res.cloudinary.com/...
 *         type:
 *           type: string
 *           enum: [bot, principal]
 *
 *     Event:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *         location:
 *           type: string
 *         image:
 *           type: string
 *         category:
 *           type: string
 *         maxAttendees:
 *           type: number
 *         currentAttendees:
 *           type: number
 *         status:
 *           type: string
 *           enum: [upcoming, ongoing, completed]
 *         registrationOpen:
 *           type: boolean
 *
 *     PastEvent:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *         location:
 *           type: string
 *         coverImage:
 *           type: string
 *         images:
 *           type: array
 *           items:
 *             type: string
 *         videos:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               url:
 *                 type: string
 *               description:
 *                 type: string
 *         activities:
 *           type: array
 *           items:
 *             type: string
 *         highlights:
 *           type: array
 *           items:
 *             type: string
 *         impact:
 *           type: string
 *         attendees:
 *           type: number
 *         category:
 *           type: string
 *         testimonials:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               message:
 *                 type: string
 *               image:
 *                 type: string
 *
 *     Quote:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         text:
 *           type: string
 *         author:
 *           type: string
 *           example: SSC Team
 *         date:
 *           type: string
 *           format: date-time
 *         image:
 *           type: string
 *
 *     CommunityMember:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         email:
 *           type: string
 *         phone:
 *           type: string
 *         age:
 *           type: number
 *         occupation:
 *           type: string
 *         location:
 *           type: string
 *         interests:
 *           type: array
 *           items:
 *             type: string
 *         motivation:
 *           type: string
 *         howDidYouHear:
 *           type: string
 *         status:
 *           type: string
 *           enum: [pending, approved, rejected]
 *
 *     Registration:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         eventId:
 *           type: string
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         phone:
 *           type: string
 *         organization:
 *           type: string
 *         registrationDate:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Admin authentication
 *   - name: Officers
 *     description: Officer management
 *   - name: Events
 *     description: Upcoming event management
 *   - name: Past Events
 *     description: Past event management
 *   - name: Registrations
 *     description: Event registration management
 *   - name: Quotes
 *     description: Daily quote management
 *   - name: Community
 *     description: Community member management
 *   - name: Dashboard
 *     description: Admin dashboard stats
 */

// ─── AUTH ─────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new admin
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, name]
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@ssc.com
 *               password:
 *                 type: string
 *                 example: password123
 *               name:
 *                 type: string
 *                 example: John Doe
 *     responses:
 *       201:
 *         description: Admin registered, returns token
 *       400:
 *         description: Admin already exists
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login as admin
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@ssc.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 admin:
 *                   $ref: '#/components/schemas/Admin'
 *       400:
 *         description: Invalid credentials
 */

/**
 * @swagger
 * /api/auth/me:
 *   put:
 *     summary: Update own admin profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 *       404:
 *         description: Admin not found
 *   delete:
 *     summary: Delete own admin account
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account deleted
 */

// ─── DASHBOARD ───────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/dashboard-stats:
 *   get:
 *     summary: Get admin dashboard statistics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard stats
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalAdmins:
 *                   type: number
 *                 signupGraph:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                       signups:
 *                         type: number
 *                 loginGraph:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                       logins:
 *                         type: number
 *                 recentUsers:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Admin'
 */

// ─── OFFICERS ─────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/officers:
 *   get:
 *     summary: Get all officers
 *     tags: [Officers]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [bot, principal]
 *         description: Filter by officer type
 *     responses:
 *       200:
 *         description: List of officers
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Officer'
 *   post:
 *     summary: Create a new officer
 *     tags: [Officers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, position, type]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Doe
 *               position:
 *                 type: string
 *                 example: Chairman
 *               bio:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [bot, principal]
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Officer created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Officer'
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/officers/{id}:
 *   put:
 *     summary: Update an officer
 *     tags: [Officers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f7a8b9c0d1
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               position:
 *                 type: string
 *               bio:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [bot, principal]
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Officer updated
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Officer not found
 *   delete:
 *     summary: Delete an officer
 *     tags: [Officers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Officer deleted
 *       401:
 *         description: Unauthorized
 */

// ─── EVENTS ──────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/events:
 *   get:
 *     summary: Get all events
 *     tags: [Events]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [upcoming, ongoing, completed]
 *     responses:
 *       200:
 *         description: List of events
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Event'
 *   post:
 *     summary: Create a new event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, description, date, location, category]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *               category:
 *                 type: string
 *               maxAttendees:
 *                 type: number
 *               registrationOpen:
 *                 type: boolean
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Event created
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/events/upcoming:
 *   get:
 *     summary: Get upcoming events only
 *     tags: [Events]
 *     responses:
 *       200:
 *         description: List of upcoming events
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Event'
 */

/**
 * @swagger
 * /api/events/{id}:
 *   put:
 *     summary: Update an event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *               category:
 *                 type: string
 *               maxAttendees:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [upcoming, ongoing, completed]
 *               registrationOpen:
 *                 type: boolean
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Event updated
 *       401:
 *         description: Unauthorized
 *   delete:
 *     summary: Delete an event and its registrations
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event deleted
 *       401:
 *         description: Unauthorized
 */

// ─── PAST EVENTS ─────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/past-events:
 *   get:
 *     summary: Get all past events with attendee counts
 *     tags: [Past Events]
 *     responses:
 *       200:
 *         description: List of past events
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PastEvent'
 *   post:
 *     summary: Create a past event
 *     tags: [Past Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, description, date, location, category]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *               category:
 *                 type: string
 *               impact:
 *                 type: string
 *               attendees:
 *                 type: number
 *               activities:
 *                 type: string
 *                 description: Comma-separated e.g. "Workshop, Panel"
 *               highlights:
 *                 type: string
 *                 description: Comma-separated e.g. "Award, Keynote"
 *               videos:
 *                 type: string
 *                 description: JSON stringified array [{title, url, description}]
 *               testimonials:
 *                 type: string
 *                 description: JSON stringified array [{name, message, image}]
 *               coverImage:
 *                 type: string
 *                 format: binary
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Past event created
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/past-events/{id}:
 *   put:
 *     summary: Update a past event
 *     tags: [Past Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *               category:
 *                 type: string
 *               impact:
 *                 type: string
 *               attendees:
 *                 type: number
 *               activities:
 *                 type: string
 *               highlights:
 *                 type: string
 *               keepExistingImages:
 *                 type: string
 *                 enum: ["true", "false"]
 *               keepExistingVideos:
 *                 type: string
 *                 enum: ["true", "false"]
 *               videos:
 *                 type: string
 *                 description: JSON stringified array
 *               coverImage:
 *                 type: string
 *                 format: binary
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Past event updated
 *       404:
 *         description: Past event not found
 *   delete:
 *     summary: Delete a past event
 *     tags: [Past Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Past event deleted
 */

// ─── QUOTES ──────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/quotes:
 *   get:
 *     summary: Get all quotes (latest first)
 *     tags: [Quotes]
 *     responses:
 *       200:
 *         description: List of quotes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Quote'
 *   post:
 *     summary: Create a new quote
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *                 description: Required if no image
 *               author:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Required if no text
 *     responses:
 *       201:
 *         description: Quote created
 *       400:
 *         description: Must provide text or image
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/quotes/today:
 *   get:
 *     summary: Get today's quote (falls back to latest)
 *     tags: [Quotes]
 *     responses:
 *       200:
 *         description: Today's quote
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quote'
 */

/**
 * @swagger
 * /api/quotes/{id}:
 *   put:
 *     summary: Update a quote
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *               author:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Quote updated
 *       404:
 *         description: Quote not found
 *   delete:
 *     summary: Delete a quote
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Quote deleted
 */

// ─── COMMUNITY ───────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/community/join:
 *   post:
 *     summary: Join the SSC community
 *     tags: [Community]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, email, phone, age, occupation, location, motivation, howDidYouHear, agreeToTerms]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               age:
 *                 type: number
 *               occupation:
 *                 type: string
 *               location:
 *                 type: string
 *               interests:
 *                 type: array
 *                 items:
 *                   type: string
 *               motivation:
 *                 type: string
 *               howDidYouHear:
 *                 type: string
 *               agreeToTerms:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Joined community successfully
 *       400:
 *         description: Already a member
 */

/**
 * @swagger
 * /api/community/members:
 *   get:
 *     summary: Get community members with pagination and filter
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *     responses:
 *       200:
 *         description: Paginated list of members
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 members:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CommunityMember'
 *                 totalPages:
 *                   type: number
 *                 currentPage:
 *                   type: number
 *                 total:
 *                   type: number
 */

/**
 * @swagger
 * /api/community/members/{id}/status:
 *   put:
 *     summary: Update a community member's status
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, approved, rejected]
 *     responses:
 *       200:
 *         description: Status updated
 *       404:
 *         description: Member not found
 */

/**
 * @swagger
 * /api/community/members/{id}:
 *   delete:
 *     summary: Delete a community member
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Member removed
 */

// ─── REGISTRATIONS ───────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/events/{id}/register:
 *   post:
 *     summary: Register for an event
 *     tags: [Registrations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Event ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, phone]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               organization:
 *                 type: string
 *     responses:
 *       201:
 *         description: Registration successful
 *       400:
 *         description: Already registered / Event full / Registration closed
 *       404:
 *         description: Event not found
 */

/**
 * @swagger
 * /api/registrations:
 *   get:
 *     summary: Get all registrations
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all registrations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Registration'
 */

/**
 * @swagger
 * /api/events/{id}/registrations:
 *   get:
 *     summary: Get registrations for a specific event
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of registrations for the event
 */

/**
 * @swagger
 * /api/events/{id}/registrations/export:
 *   get:
 *     summary: Export event registrations as CSV
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: CSV file download
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */

/**
 * @swagger
 * /api/events/{id}/send-bulk-email:
 *   post:
 *     summary: Send bulk email to event attendees
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subject, message]
 *             properties:
 *               subject:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       200:
 *         description: Bulk email prepared
 */

/**
 * @swagger
 * /api/registrations/{id}:
 *   delete:
 *     summary: Delete a registration
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Registration deleted
 */
