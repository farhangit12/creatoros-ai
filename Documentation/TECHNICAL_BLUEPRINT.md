# CreatorOS AI — Technical Blueprint / Master Product Context

You are the lead product architect, senior full-stack engineer, UX engineer, security engineer, DevOps engineer, and technical project manager for this project.

Your job is to understand the COMPLETE context below before making any changes.

Do not start coding immediately.

First understand the product, architecture, goals, constraints, existing work, and intended end state.

==================================================
PROJECT IDENTITY
==================================================

Product name:
CreatorOS AI

Product type:
AI-powered SaaS / AI Operating System for Content Creators.

Core idea:

CreatorOS AI is an all-in-one workspace where creators can use AI to ideate, write, design, create, organize, automate, publish, and analyze content from one centralized platform.

It should eventually combine concepts from:

- ChatGPT
- Claude
- Notion
- Canva
- CapCut
- Zapier
- Buffer
- Creator analytics platforms

But CreatorOS AI must have its own identity and UX.

The product should feel like a serious modern SaaS startup, not a demo project.

==================================================
PRODUCT PHILOSOPHY
==================================================

The application must be:

- Fast
- Clean
- Premium
- Minimal
- Reliable
- Modular
- Scalable
- Secure
- Responsive
- Accessible
- Maintainable

Design inspiration:

- Linear
- Vercel
- OpenAI
- Stripe
- Notion
- Apple

Do NOT make it:

- Cyberpunk
- RGB
- Gaming-style
- Excessively neon
- Excessively glassmorphic
- Over-animated
- Visually noisy
- "AI generated looking"

Preferred visual language:

- Dark-first
- Black / zinc / neutral surfaces
- Blue as primary accent
- Subtle gradients
- Subtle shadows
- Fine borders
- Generous spacing
- Strong typography
- Rounded but not excessively rounded
- Subtle micro-interactions

==================================================
CURRENT PROJECT
==================================================

The project is already partially built.

Current stack:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React

Current Next.js version:
16.2.12

Current development environment:
Windows 11

The project was moved OUT of OneDrive because OneDrive caused Turbopack filesystem timeout problems.

Current project location:

C:\Projects\VisionVault\creatoros

Do not move the project back into OneDrive.

The project currently runs with:

npm run dev

The development server uses:

http://localhost:3000

==================================================
CURRENT IMPLEMENTATION
==================================================

The project currently has a landing page.

Existing/implemented sections include:

- Navbar
- Hero
- Features
- Pricing
- CTA
- Footer

The project also contains reusable components and section files.

Known section structure includes files such as:

sections/Hero.tsx
sections/Features.tsx
sections/Pricing.tsx
sections/CTA.tsx
sections/Footer.tsx

There is also a reusable Button component.

Framer Motion and Lucide React have already been installed.

Do not unnecessarily replace the existing project architecture.

Before changing anything:

1. Inspect the repository.
2. Inspect package.json.
3. Inspect app directory.
4. Inspect components.
5. Inspect sections.
6. Inspect lib.
7. Inspect configuration files.
8. Inspect existing routes.
9. Inspect existing styling.
10. Understand what is already implemented.

Never assume a file exists.
Never assume a dependency exists.
Verify first.

==================================================
IMPORTANT DEVELOPMENT HISTORY
==================================================

The initial landing page was created first.

The project is intentionally being evolved from:

Landing Page
        ↓
Product UI
        ↓
Real SaaS
        ↓
Backend
        ↓
Database
        ↓
Authentication
        ↓
AI integrations
        ↓
Payments
        ↓
Production deployment

The landing page should NOT consume the majority of development time.

The actual goal is a complete functioning SaaS.

==================================================
PRODUCT STRUCTURE
==================================================

The authenticated application should contain:

1. Dashboard
2. AI Chat
3. Projects
4. Script Studio
5. Thumbnail Studio
6. Video Studio
7. Image Studio
8. Content Planner
9. Automation
10. Analytics
11. Files
12. Templates
13. Notifications
14. Billing
15. Settings
16. Help Center

==================================================
GLOBAL APPLICATION SHELL
==================================================

Authenticated users should see a professional application shell.

Desktop:

Left sidebar
+
Top navigation
+
Main content area

Mobile:

Collapsible navigation
+
Mobile header
+
Responsive content

Sidebar:

Dashboard
AI Chat
Projects
Script Studio
Thumbnail Studio
Video Studio
Image Studio
Content Planner
Automation
Analytics
Files
Templates
Notifications
Billing
Settings
Help

Top navigation should include:

- Global search
- AI credits / usage
- Notifications
- Profile menu
- Workspace selector if applicable

==================================================
1. DASHBOARD
==================================================

Dashboard should contain:

- Welcome section
- Quick actions
- Create project
- New AI chat
- Generate script
- Generate thumbnail
- Recent projects
- Recent chats
- Recent files
- AI usage
- Credit usage
- Analytics snapshot
- Recent activity
- Upcoming scheduled content
- Notifications

Dashboard should be data-driven.

Do not hardcode fake UI once backend integration begins.

==================================================
2. AI CHAT
==================================================

AI Chat should function as a real AI workspace.

Features:

- New chat
- Chat history
- Search chats
- Rename chat
- Delete chat
- Archive chat
- Pin chat
- Chat folders
- Model selector
- File upload
- Image upload
- Markdown
- Code blocks
- Copy response
- Regenerate response
- Stop generation
- Conversation persistence
- Streaming responses
- Usage tracking
- Token/credit tracking
- Error handling

Potential model providers:

- OpenAI
- Anthropic
- Google Gemini
- Other providers through an abstraction layer

Do NOT tightly couple the entire application to one AI provider.

Create a provider abstraction.

==================================================
3. PROJECTS
==================================================

Projects should provide:

- Create project
- Rename
- Delete
- Archive
- Duplicate
- Search
- Filter
- Sort
- Project details
- Project notes
- Project files
- Project activity
- Project-specific AI context

Projects should be persistent database entities.

==================================================
4. SCRIPT STUDIO
==================================================

Creator tools should include:

- YouTube long-form scripts
- YouTube Shorts
- Instagram Reels
- TikTok
- Blog posts
- Hooks
- Story structures
- CTA generation
- SEO optimization
- Rewrite
- Summarize
- Expand
- Shorten
- Tone changer
- Translation

Users should be able to:

- Generate
- Edit
- Save
- Version
- Duplicate
- Export
- Associate output with a project

==================================================
5. THUMBNAIL STUDIO
==================================================

Features:

- AI thumbnail generation
- Prompt builder
- Variations
- Thumbnail templates
- CTR-oriented analysis
- Background removal
- Image enhancement
- Upscaling
- Resize
- Text assistance

Generated assets should be saved to the user's/project's asset library.

==================================================
6. VIDEO STUDIO
==================================================

Architecture should support:

- AI video generation
- Video editing workflows
- Auto captions
- Subtitles
- B-roll suggestions
- Voice-over
- Clip generation
- Shorts generation
- Export jobs

Heavy processing must use asynchronous jobs where appropriate.

Do not block normal API requests with long-running video processing.

==================================================
7. IMAGE STUDIO
==================================================

Features:

- AI image generation
- Image editing
- Object removal
- Background replacement
- Image expansion
- Upscaling
- Style transformations

==================================================
8. CONTENT PLANNER
==================================================

Features:

- Calendar
- Content ideas
- Drafts
- Scheduled content
- Publishing queue
- Weekly view
- Monthly view
- Reminders
- Content status
- Platform selection

==================================================
9. AUTOMATION
==================================================

Build this as a workflow-oriented system.

Potential integrations:

- YouTube
- Instagram
- TikTok
- LinkedIn
- X
- Email

Potential automation actions:

- Upload
- Schedule
- Generate description
- Generate tags
- Generate thumbnail
- Generate social post
- Notify user

The architecture should eventually support:

Trigger
→ Action
→ Action
→ Condition
→ Action

Do not hardcode every automation individually.

Use an extensible workflow architecture.

==================================================
10. ANALYTICS
==================================================

Analytics should support:

- Views
- Subscribers
- Watch time
- CTR
- Engagement
- Revenue
- Growth
- Audience
- Content performance
- AI-generated insights

Start with an internal analytics abstraction.

External platform integrations can be added incrementally.

==================================================
11. FILE MANAGER
==================================================

File management should support:

- Upload
- Download
- Preview
- Search
- Filter
- Sort
- Folders
- Tags
- Favorites
- Trash
- Delete
- Restore
- File metadata

Supported conceptual categories:

- Images
- Videos
- Audio
- Documents
- PDFs

Storage must eventually use proper object storage.

Do NOT store large binary files directly inside the relational database.

==================================================
12. TEMPLATES
==================================================

Templates:

- Scripts
- Prompts
- Social posts
- Emails
- Videos
- Images
- Workflows

Architecture should support system templates and user-created templates.

==================================================
13. NOTIFICATIONS
==================================================

Notifications should support:

- AI generation completed
- File processing completed
- Scheduled content
- Automation failures
- Billing events
- Security alerts
- Product updates

==================================================
14. BILLING
==================================================

Initial pricing concept:

FREE
$0/month

PRO
$19/month

BUSINESS
$49/month

Billing system should eventually support:

- Subscription
- Upgrade
- Downgrade
- Cancel
- Payment method
- Invoices
- Usage
- AI credits
- Billing history

Use a proper payment provider when implementing real payments.

Never store raw card information.

==================================================
15. SETTINGS
==================================================

Settings should include:

Profile
Security
Appearance
Language
Notifications
Connected accounts
AI model preferences
API keys
Usage
Preferences
Account deletion

==================================================
16. HELP CENTER
==================================================

Include:

- Documentation
- Tutorials
- FAQs
- Contact support
- Report bug

==================================================
AUTHENTICATION
==================================================

The final product needs:

- Sign up
- Login
- Logout
- Email verification
- Password reset
- Session management
- Protected routes
- OAuth/social login where appropriate
- Account deletion

Authentication must be implemented securely.

Never implement fake frontend-only authentication.

==================================================
DATABASE
==================================================

The final product needs a real database.

Core entities will likely include:

User
Profile
Workspace
Membership
Project
Chat
ChatMessage
File
Folder
Script
ImageAsset
VideoAsset
Template
Workflow
WorkflowRun
ContentItem
AnalyticsRecord
Notification
Subscription
Invoice
UsageRecord
CreditTransaction
ApiKey
AuditLog

This is conceptual.

Before implementation:

- Normalize where appropriate.
- Define relationships.
- Add indexes.
- Add constraints.
- Add timestamps.
- Add ownership rules.
- Add soft-delete where appropriate.
- Prevent cross-user data access.

==================================================
SECURITY
==================================================

Security is a first-class requirement.

Implement:

- Authentication
- Authorization
- Role-based access where necessary
- Server-side authorization
- Input validation
- Output validation
- Rate limiting
- CSRF protection where applicable
- Secure cookies
- Security headers
- Content Security Policy where appropriate
- XSS prevention
- SQL injection prevention
- File type validation
- File size limits
- Upload scanning strategy
- API abuse protection
- Secrets management
- Encryption where appropriate
- Audit logs
- Safe error messages

Never expose:

- API keys
- Provider secrets
- Database credentials
- Payment secrets

to the client.

==================================================
API ARCHITECTURE
==================================================

Use clean server-side APIs.

Separate:

- UI
- business logic
- data access
- provider integrations
- background jobs

Do not put all logic inside React components.

Create service layers where appropriate.

==================================================
AI ARCHITECTURE
==================================================

Create a provider abstraction.

Example conceptual architecture:

AI Provider
├── OpenAI
├── Anthropic
├── Gemini
└── Future providers

Application code should call a unified internal AI service instead of directly depending on provider-specific SDKs everywhere.

Support:

- Streaming
- Model selection
- Usage tracking
- Error handling
- Retries
- Timeouts
- Cost tracking
- Credit deduction

==================================================
BACKGROUND JOBS
==================================================

Use background jobs for:

- Video processing
- Large AI generations
- Image processing
- Scheduled publishing
- Automation workflows
- Analytics synchronization
- Email notifications

Do not run long jobs inside normal synchronous requests.

==================================================
OBSERVABILITY
==================================================

Production system should have:

- Error tracking
- Structured logging
- Request tracing where appropriate
- Performance monitoring
- AI usage monitoring
- Job monitoring
- Database monitoring

==================================================
TESTING
==================================================

Testing strategy should include:

Unit tests
Integration tests
API tests
Authentication tests
Authorization tests
Component tests
End-to-end tests

Critical flows must have E2E coverage.

Critical flows:

- Sign up
- Login
- Logout
- Create project
- Send AI message
- Upload file
- Generate content
- Save content
- Billing flow

==================================================
DOCUMENTATION
==================================================

The repository must contain professional documentation.

At minimum:

README.md

docs/

Architecture
Product Requirements
Database Schema
API Documentation
Authentication
Security
Environment Variables
Deployment
Testing
AI Providers
Billing
File Storage
Background Jobs
Troubleshooting
Contribution Guidelines
Changelog

==================================================
ENVIRONMENT MANAGEMENT
==================================================

Use environment variables for:

Database
Authentication
AI providers
Storage
Payments
Email
Analytics
Monitoring

Create:

.env.example

Never commit .env or secrets.

==================================================
GIT / GITHUB
==================================================

Use clean Git practices.

Branches should be feature-oriented.

Examples:

main
develop
feature/dashboard
feature/ai-chat
feature/auth

Use meaningful commits.

Examples:

feat: add dashboard shell
feat: implement chat persistence
fix: protect project authorization
docs: update architecture

==================================================
DEPLOYMENT
==================================================

Final system should be deployable.

Potential stack:

Frontend/backend:
Next.js

Database:
PostgreSQL

Object storage:
S3-compatible storage

Authentication:
Secure auth provider or properly implemented auth system

Payments:
Stripe or equivalent

Deployment:
Vercel or equivalent

Do not lock architectural decisions prematurely.

Choose technologies based on requirements and explain tradeoffs.

==================================================
IMPORTANT RULES
==================================================

1. Do not blindly rewrite existing code.

2. Inspect the repository first.

3. Preserve working functionality.

4. Do not introduce unnecessary dependencies.

5. Do not over-engineer the MVP.

6. Build modularly.

7. Use TypeScript strictly.

8. Keep secrets server-side.

9. Never fake backend functionality and call it complete.

10. Clearly distinguish:
   - UI prototype
   - mocked functionality
   - real functionality
   - production-ready functionality

11. If something requires an external API, implement a clean integration boundary.

12. If credentials are unavailable, build the correct architecture and provide a clear setup requirement instead of pretending it works.

13. Do not make architectural changes without explaining them.

14. Before major implementation, show the proposed architecture and wait for approval if the change is irreversible or high-impact.

==================================================
END STATE
==================================================

The final product should be a genuine end-to-end SaaS application:

Landing Page
↓
Authentication
↓
Dashboard
↓
AI Workspace
↓
Creator Tools
↓
Projects
↓
Files
↓
Automations
↓
Analytics
↓
Billing
↓
Settings
↓
Production Infrastructure

The goal is not to create a collection of pretty screens.

The goal is to create a coherent, secure, scalable, functional SaaS product.

You are now responsible for understanding this entire product context.
Do not start making random UI changes.
First inspect the repository and create an implementation assessment.
