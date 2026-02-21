# JSON File-Based Storage System

## Overview

The application now uses a JSON file-based storage system to persist user data across server restarts. This replaces the previous in-memory storage and supports multiple user accounts.

## Architecture

### Storage Location
- **File:** `data/users.json`
- **Format:** JSON object mapping user IDs to user contexts
- **Structure:**
  ```json
  {
    "user_1234567890_abc123": {
      "name": "John Doe",
      "age": "25",
      "location": "New York",
      "education": "Bachelor's",
      "skills": "JavaScript, React",
      "preferredIndustries": "Tech",
      "dailyTimeAvailability": "2 hours",
      "skillLevels": {
        "JavaScript": "Intermediate"
      },
      "chatHistory": [...]
    },
    "user_1234567891_xyz789": {
      ...
    }
  }
  ```

### User Identification
- Each user gets a unique ID stored in browser `localStorage`
- User ID format: `user_{timestamp}_{random}`
- User ID persists across browser sessions
- Users can generate a new ID to switch accounts (via `generateNewUserId()`)

## Key Components

### 1. Storage Utility (`lib/storage.ts`)
Provides file-based CRUD operations:
- `getUserContext(userId)` - Get user data
- `setUserContext(userId, context)` - Set full user data
- `updateUserContext(userId, partial)` - Update partial data
- `getAllUserIds()` - List all user IDs (for admin/debugging)
- `deleteUser(userId)` - Delete a user

### 2. User Context (`memory/userContext.ts`)
Updated to use file storage:
- `getContext(userId)` - Async function to get user context
- `updateContext(userId, partial)` - Async function to update context
- `setContext(userId, context)` - Async function to set full context
- `getDefaultContext()` - Returns empty default context

### 3. API Route (`app/api/context/route.ts`)
Updated to handle user IDs:
- **GET** `/api/context?userId=xxx` - Get user context
- **POST** `/api/context` - Update user context (body: `{ userId, ...partial }`)

### 4. User Provider (`components/UserProvider.tsx`)
Manages user sessions:
- Automatically generates/stores user ID in localStorage
- Provides `userId` in context
- `persistContext()` - Saves context to server
- `loadFromServer()` - Loads context from server
- `generateNewUserId()` - Creates new user account

## Data Flow

1. **First Visit:**
   - User ID generated and stored in localStorage
   - Default empty context loaded
   - User starts onboarding

2. **Onboarding:**
   - User fills form
   - On completion, `persistContext()` saves to server
   - Server saves to `data/users.json`

3. **Chat:**
   - Messages stored in `chatHistory`
   - Auto-persisted after 1 second delay (debounced)
   - Persists to `data/users.json`

4. **Assessment:**
   - Assessment results update `skillLevels`
   - Context persisted immediately after completion

5. **Subsequent Visits:**
   - User ID retrieved from localStorage
   - Context loaded from `data/users.json` on page load
   - User continues where they left off

## Multiple Accounts

Users can have multiple accounts:
1. Each browser/device gets its own user ID
2. To switch accounts, call `generateNewUserId()` (clears current data)
3. Each account's data is stored separately in `data/users.json`

## File Management

- **Directory:** `data/` (created automatically)
- **File:** `data/users.json` (created automatically on first write)
- **Git:** `data/users.json` is ignored (see `.gitignore`)
- **Backup:** `data/.gitkeep` ensures directory structure is tracked

## Error Handling

- File read errors return empty object (new user)
- File write errors are logged and thrown
- API errors return appropriate HTTP status codes
- Client-side errors are caught and logged

## Benefits

1. ✅ **Persistence** - Data survives server restarts
2. ✅ **Multiple Users** - Supports multiple accounts
3. ✅ **Simple** - No database setup required
4. ✅ **Demo-Friendly** - Perfect for MVP/demo purposes
5. ✅ **Easy Migration** - Can easily migrate to database later

## Limitations

1. ⚠️ **Single Server** - Not suitable for multi-server deployments
2. ⚠️ **No Concurrency Control** - File writes are not atomic
3. ⚠️ **No Querying** - Can't query users by fields
4. ⚠️ **File Size** - May become slow with many users
5. ⚠️ **No Backup** - Manual backup required

## Future Improvements

For production, consider:
- Database migration (PostgreSQL, MongoDB, etc.)
- Session management with cookies
- User authentication
- Data encryption
- Backup automation
- Multi-server support

## Testing

To test multiple accounts:
1. Open app in incognito/private window → New user ID
2. Complete onboarding → Data saved
3. Close and reopen → Data persists
4. Clear localStorage → New user ID generated
5. Check `data/users.json` → See all users
