# Requirements Document

## Introduction

Insta Rewriter is a production-ready web application that allows users to analyze Instagram accounts and generate rewritten content suggestions. The system integrates with existing n8n backend workflows through webhooks and provides a secure, multi-user interface with Firebase Authentication and Firestore for run tracking. Users can input Instagram usernames, monitor processing progress, and view detailed results including reels analysis, content suggestions, and rewritten scripts.

## Requirements

### Requirement 1

**User Story:** As a content creator, I want to authenticate securely using email/password or Google Sign-In, so that I can access my personal content rewriting runs and data.

#### Acceptance Criteria

1. WHEN a user visits any /app* route without authentication THEN the system SHALL redirect them to /login
2. WHEN a user successfully signs in THEN the system SHALL create or update a users/{uid} document with email, displayName, createdAt, and lastLoginAt
3. WHEN a user signs in THEN the system SHALL redirect them to /app (dashboard)
4. IF a user chooses Google Sign-In THEN the system SHALL authenticate using Firebase Google provider
5. IF a user chooses email/password THEN the system SHALL authenticate using Firebase email/password provider

### Requirement 2

**User Story:** As a user, I want to start a new Instagram analysis run by entering a username, so that I can get content rewriting suggestions for that account.

#### Acceptance Criteria

1. WHEN a user enters an Instagram username THEN the system SHALL validate it matches the pattern ^[A-Za-z0-9_.]{2,30}$
2. WHEN a user submits a valid username THEN the system SHALL strip any @ symbol and normalize the input
3. WHEN the start button is clicked THEN the system SHALL call the n8n start webhook with the username
4. WHEN the n8n webhook returns a runId THEN the system SHALL create a runs/{runId} document with ownerUid, username, status:'queued', progress:5, message:'Queued', createdAt, and updatedAt
5. WHEN a run is successfully created THEN the system SHALL navigate to /app/run/[runId]

### Requirement 3

**User Story:** As a user, I want to view my dashboard with recent runs, so that I can track the status of my content analysis requests.

#### Acceptance Criteria

1. WHEN a user accesses /app THEN the system SHALL display a "Start new run" form
2. WHEN a user accesses /app THEN the system SHALL display a table of their recent runs
3. WHEN displaying runs THEN the system SHALL show columns for Username, Status (with badge), Progress (bar), Created, Updated, and View
4. WHEN displaying runs THEN the system SHALL sort by updatedAt in descending order
5. WHEN a user clicks View on a run THEN the system SHALL navigate to /app/run/[runId]

### Requirement 4

**User Story:** As a user, I want to monitor the real-time progress of my analysis run, so that I know when my results are ready.

#### Acceptance Criteria

1. WHEN viewing a run detail page THEN the system SHALL poll the n8n status endpoint every 1500ms
2. WHEN polling status THEN the system SHALL update the runs/{runId} document with status, progress, message, and updatedAt
3. WHEN status becomes 'success' THEN the system SHALL call the n8n result endpoint and store the payload in Firestore
4. WHEN status becomes 'success' or 'error' THEN the system SHALL stop polling
5. IF the browser tab is hidden for more than 2 minutes THEN the system SHALL stop polling
6. WHEN the tab regains focus after being hidden THEN the system SHALL resume polling if the run is not complete

### Requirement 5

**User Story:** As a user, I want to view detailed results of my analysis including reels data, suggestions, and rewritten scripts, so that I can use the generated content.

#### Acceptance Criteria

1. WHEN viewing a completed run THEN the system SHALL display a status badge and progress bar
2. WHEN results are available THEN the system SHALL display a reels table with media_id, reel_url, video preview (if video_url exists), likes, comments, and caption
3. WHEN results include suggestions THEN the system SHALL display the idea and improvements with a copy JSON button
4. WHEN results include a script THEN the system SHALL display hooks, script text, shots, on-screen text, and CTA with individual copy buttons
5. WHEN a user clicks any copy button THEN the system SHALL copy the content to their clipboard

### Requirement 6

**User Story:** As a user, I want to manage my profile settings and API configuration, so that I can customize my experience and potentially use different n8n instances.

#### Acceptance Criteria

1. WHEN a user accesses /settings THEN the system SHALL display their profile information
2. WHEN a user accesses /settings THEN the system SHALL allow them to override the API base URL
3. WHEN a user updates the API base URL THEN the system SHALL persist this setting in their user document
4. WHEN making API calls THEN the system SHALL use the user's custom base URL if set, otherwise use the default environment variable

### Requirement 7

**User Story:** As a system administrator, I want to ensure data security and user isolation, so that users can only access their own runs and data.

#### Acceptance Criteria

1. WHEN any Firestore operation is attempted THEN the system SHALL enforce that users can only read/write their own user document
2. WHEN creating a run THEN the system SHALL enforce that the ownerUid matches the authenticated user's uid
3. WHEN accessing run data THEN the system SHALL enforce that only the owner can read, update, or delete their runs
4. WHEN a user is not authenticated THEN the system SHALL deny all Firestore operations
5. IF a user attempts to access another user's data THEN the system SHALL reject the operation

### Requirement 8

**User Story:** As a developer, I want the application to be production-ready and deployable, so that it can be reliably hosted and maintained.

#### Acceptance Criteria

1. WHEN the application is built THEN it SHALL compile without errors using Next.js App Router and TypeScript
2. WHEN deployed to Vercel THEN the application SHALL work with only environment variables configured
3. WHEN switching n8n hosts THEN no code changes SHALL be required, only environment variable updates
4. WHEN the application loads THEN it SHALL be responsive and work on mobile and desktop devices
5. WHEN using the application THEN it SHALL support both light and dark modes appropriately