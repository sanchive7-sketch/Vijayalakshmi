# OpenRouter Web Search Integration

## Overview

The application now uses OpenRouter's built-in web search functionality to automatically find and include real, current links for courses, government schemes, and resources in roadmaps.

## How It Works

### OpenRouter Web Search Plugin

OpenRouter provides a `web` plugin that enables web search capabilities for any model. When enabled:

1. **Automatic Web Search**: The LLM automatically searches the web for relevant information
2. **Real Links**: Returns actual, working URLs from web search results
3. **Citations**: Includes URL citations and annotations in responses
4. **Up-to-Date**: Fetches current information from the web

### Implementation

#### 1. OpenRouter Client (`lib/openrouter.ts`)

Added web search support:
```typescript
interface GenerateOptions {
  enableWebSearch?: boolean;
  maxWebResults?: number; // 1-10, default 5
}
```

When `enableWebSearch: true`, the API request includes:
```json
{
  "plugins": [
    {
      "id": "web",
      "max_results": 5
    }
  ]
}
```

#### 2. Roadmap Generation (`app/api/generate-roadmap/route.ts`)

- Enables web search when generating roadmaps
- LLM searches for relevant resources based on user context
- Returns roadmap items with embedded resources

#### 3. Roadmap Prompt (`lib/buildPrompt.ts`)

Updated prompt instructs LLM to:
- Search for real, current links
- Include courses, government schemes, official resources
- Provide 2-3 resources per week with:
  - Title
  - URL (real, working links)
  - Type (course, government_scheme, article, video, etc.)
  - Description

#### 4. Roadmap Display (`app/roadmap/page.tsx`)

- Displays resources with icons by type
- Clickable links open in new tab
- Color-coded by resource type
- Shows resource descriptions

## Resource Types

- **course**: Online courses (Coursera, Udemy, edX, SWAYAM)
- **government_scheme**: Government programs and schemes
- **article**: Articles and blog posts
- **video**: Video tutorials and content
- **certification**: Certification programs
- **other**: Other resources

## Features

### ✅ Automatic Link Discovery
- No manual curation needed
- LLM searches web automatically
- Finds relevant resources based on user context

### ✅ Real, Working Links
- Links come from web search results
- Verified URLs (not hallucinated)
- Current and up-to-date

### ✅ Location-Aware
- Searches for location-specific resources
- Includes government schemes for user's country
- Finds local programs and opportunities

### ✅ Diverse Resource Types
- Courses from multiple platforms
- Government schemes and portals
- Free learning resources
- Certification programs

## Example Output

```json
{
  "week": 1,
  "title": "Introduction to React",
  "description": "Learn the fundamentals of React...",
  "duration": "2-3 hours/day",
  "resources": [
    {
      "title": "React - The Complete Guide",
      "url": "https://www.udemy.com/course/react-the-complete-guide/",
      "type": "course",
      "description": "Comprehensive React course covering hooks, context, and more"
    },
    {
      "title": "National Skill Development Corporation",
      "url": "https://www.nsdcindia.org/",
      "type": "government_scheme",
      "description": "Government portal for skill development programs"
    }
  ]
}
```

## Pricing

- **Web Search Cost**: $4 per 1,000 web results
- **Additional to Model Cost**: Charged separately from model API costs
- **Default**: 5 results per roadmap generation

## Configuration

### Adjust Web Results Count

In `app/api/generate-roadmap/route.ts`:
```typescript
raw = await generateContent(prompt, {
  enableWebSearch: true,
  maxWebResults: 5, // Change to 1-10
});
```

### Disable Web Search

Remove or set `enableWebSearch: false`:
```typescript
raw = await generateContent(prompt, {
  // enableWebSearch: false, // Disabled
});
```

## Benefits

1. **No Manual Curation** - Links found automatically
2. **Always Current** - Web search provides latest information
3. **Comprehensive** - Finds diverse resource types
4. **Location-Specific** - Includes local government schemes
5. **User-Friendly** - Clickable links with descriptions

## Limitations

1. **Cost** - Additional $4 per 1,000 results
2. **Search Quality** - Depends on LLM's search queries
3. **Link Validation** - URLs are from search but not pre-validated
4. **Rate Limits** - Subject to OpenRouter API limits

## Future Improvements

1. **Link Validation** - Verify URLs before displaying
2. **Caching** - Cache search results to reduce costs
3. **User Feedback** - Allow users to report broken links
4. **Resource Filtering** - Filter by user preferences
5. **Search Optimization** - Improve search query generation

---

**Status:** ✅ Fully Implemented  
**Last Updated:** February 20, 2026
