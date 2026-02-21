# LLM Memory & Conversation Persistence System

## Overview

The application now implements a comprehensive memory system for the LLM (via OpenRouter) that maintains conversation context across sessions. All chat messages are stored persistently, allowing the LLM to remember previous conversations and respond accurately.

## Key Features

### ✅ Persistent Conversation Memory
- All chat messages are stored in `data/users.json`
- Conversation history persists across server restarts
- LLM maintains context from previous conversations

### ✅ Native Chat Format
- Uses OpenRouter's native message array format
- System message includes user profile context
- Full conversation history sent to LLM on each request

### ✅ Automatic History Management
- Chat history automatically loaded from storage
- History merged intelligently (avoids duplicates)
- Limited to last 50 messages to prevent token overflow

### ✅ Server-Side Persistence
- Chat history saved automatically after each message
- No client-side persistence needed (handled by API)
- Server is source of truth for conversation history

## Architecture

### Message Flow

```
1. User sends message
   ↓
2. Client sends: { userId, messages, userContext }
   ↓
3. API loads full chat history from storage
   ↓
4. API merges stored history + new messages
   ↓
5. API builds OpenRouter message array:
   - System message (user profile context)
   - Full conversation history
   - New user message
   ↓
6. API calls OpenRouter with message array
   ↓
7. API receives AI response
   ↓
8. API saves updated history to storage
   ↓
9. API returns: { message, chatHistory }
   ↓
10. Client updates UI with response
```

### Storage Structure

Chat history is stored in `userContext.chatHistory`:

```typescript
chatHistory: Array<{
  role: 'user' | 'ai';
  message: string;
}>
```

Example:
```json
{
  "chatHistory": [
    { "role": "ai", "message": "Hi! I'm your career mentor..." },
    { "role": "user", "message": "What skills should I learn?" },
    { "role": "ai", "message": "Based on your profile..." },
    { "role": "user", "message": "Tell me more about React" },
    { "role": "ai", "message": "React is a great choice..." }
  ]
}
```

## Implementation Details

### 1. Chat API (`app/api/chat/route.ts`)

**Key Features:**
- Requires `userId` for proper memory management
- Loads full chat history from storage
- Merges stored history with new messages
- Uses OpenRouter's `generateChat()` with message arrays
- Saves updated history after each response
- Returns updated history to client

**Request Format:**
```json
{
  "userId": "user_1234567890_abc123",
  "messages": [
    { "role": "user", "message": "Hello" },
    { "role": "ai", "message": "Hi there!" },
    { "role": "user", "message": "What should I learn?" }
  ],
  "userContext": { ... }
}
```

**Response Format:**
```json
{
  "message": "AI response text",
  "chatHistory": [
    // Full updated conversation history
  ]
}
```

### 2. Prompt Building (`lib/buildPrompt.ts`)

**`buildSystemMessage(userContext)`**
- Creates system message with user profile
- Includes guidelines for LLM behavior
- Instructs LLM to remember previous conversations

**`buildChatMessages(userContext, history, newMessage)`**
- Converts chat history to OpenRouter format
- Adds system message with user context
- Includes full conversation history
- Adds new user message
- Returns array of `OpenRouterMessage[]`

**Message Format:**
```typescript
[
  {
    role: 'system',
    content: 'You are a career mentor. User profile: {...}'
  },
  {
    role: 'user',
    content: 'Previous user message'
  },
  {
    role: 'assistant',
    content: 'Previous AI response'
  },
  {
    role: 'user',
    content: 'New user message'
  }
]
```

### 3. OpenRouter Integration (`lib/openrouter.ts`)

Uses `generateChat()` function which:
- Accepts array of messages
- Sends to OpenRouter API
- Returns AI response
- Maintains conversation context naturally

### 4. Client-Side (`app/chatbot/page.tsx`)

**Updates:**
- Sends `userId` with each request
- Syncs with server's chat history
- Loads stored history on page load
- Updates context when history changes

## Memory Management

### History Limits
- **Max History:** 50 messages (configurable via `MAX_HISTORY_MESSAGES`)
- **Reason:** Prevent token overflow and API costs
- **Behavior:** Keeps most recent messages, discards older ones

### History Merging
- Stored history is source of truth
- New messages merged intelligently
- Duplicates avoided
- Most recent messages prioritized

### Persistence
- History saved after each message exchange
- Automatic save (no manual persistence needed)
- Server-side storage ensures consistency
- Survives server restarts

## Benefits

1. **Persistent Memory** - LLM remembers previous conversations
2. **Context Awareness** - Can reference past discussions
3. **Accurate Responses** - Better understanding of user needs
4. **Natural Conversations** - Maintains flow across sessions
5. **User Profile Integration** - Combines profile + conversation history

## Example Conversation Flow

**Session 1:**
```
User: "I want to learn React"
AI: "Great! React is excellent for frontend development..."
[History saved]
```

**Session 2 (next day):**
```
[History loaded from storage]
User: "What about the roadmap you mentioned?"
AI: "Based on our previous conversation about React, here's a roadmap..."
[LLM remembers previous discussion]
```

## Technical Notes

### Token Management
- System message: ~200-300 tokens
- Each message: ~10-50 tokens
- Max history (50 messages): ~500-2500 tokens
- Total per request: ~700-2800 tokens

### Performance
- File reads/writes are fast for JSON storage
- History merging is O(n) where n = message count
- API calls are async and non-blocking

### Error Handling
- Storage errors logged but don't fail requests
- API errors return appropriate status codes
- Client handles errors gracefully

## Future Improvements

1. **Conversation Summarization**
   - Summarize old messages instead of truncating
   - Maintain key points while reducing tokens

2. **Semantic Search**
   - Search conversation history by meaning
   - Retrieve relevant past discussions

3. **Multi-Topic Memory**
   - Separate memory for different topics
   - Better organization of conversation history

4. **Memory Compression**
   - Compress old conversations
   - Keep important details, remove redundancy

5. **Database Migration**
   - Move to proper database for better querying
   - Add indexes for faster history retrieval

## Testing

To test memory persistence:

1. **Start conversation:**
   - Send message: "I want to learn Python"
   - Get response about Python

2. **Close browser/reload:**
   - Chat history should load automatically
   - Previous messages visible

3. **Continue conversation:**
   - Send: "What about the roadmap?"
   - LLM should remember Python discussion

4. **Check storage:**
   - Open `data/users.json`
   - Verify `chatHistory` contains all messages

## Configuration

### Adjust History Limit

In `app/api/chat/route.ts`:
```typescript
const MAX_HISTORY_MESSAGES = 50; // Change this value
```

### Adjust System Message

In `lib/buildPrompt.ts`:
```typescript
export function buildSystemMessage(userContext: UserContext): string {
  // Modify system message content
}
```

---

**Status:** ✅ Fully Implemented  
**Last Updated:** February 20, 2026
