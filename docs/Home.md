
# Home — Implementation Guide

## Purpose
The Home page is the public landing page for StoryPress. It introduces the publication, highlights featured articles, displays the latest stories, and allows visitors to search and filter content.

## Related Files
- `src/Views/Home.jsx` — Main Home page.
- `src/Assets/css/Home.css` — Page styling.
- `src/Assets/ApiRequest.js` — Shared API request utility.
- `src/Layouts/` — Shared application layout.
- `src/Components/` — Reusable application components.

## Implementation
The page uses React hooks:
- `useState` for search and category selection.
- `useMemo` for filtering displayed articles.

It contains the introduction, featured stories, latest stories, editorial banner, and newsletter sections. Existing styling and layout should be preserved when updating functionality.

## Routing and Theme Export
- **Standalone route:** `/`
- **LifeTechOCMS:** Assign the exported Home View to the intended public landing page.

## MdBlog API Integration
The page uses the public endpoint:

```http
GET /blogs/filter/posts
```

Supported parameters include `page`, `limit`, `category`, `q`, and `sort`.

Successful responses contain articles in `responseData.data` and pagination details in `responseData.pagination`.

Requests use `src/Assets/ApiRequest.js` and must include `Accept: application/json`. The endpoint must be published for the Anonymous role to allow public access.

## Testing
1. Run `npm run dev` and test the standalone Home page.
2. Verify article loading, search, category filtering, and pagination.
3. Run `npm run lt-export` and import the theme into LifeTechOCMS.
4. Confirm the Home View assignment, API access, and article images.

## Known Limitations
- Newsletter submission is not yet connected to a backend.
- Article links must match the registered detail-page route.
- Dynamic content requires the public MdBlog endpoint and Anonymous permissions to be configured correctly.
