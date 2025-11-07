# **App Name**: Karnataka News Buzz

## Core Features:

- Homepage Newsfeed: Display a blended feed of Firestore articles and articles fetched from Newsdata.io and GNews, with a 'Top Story' card.
- External API Integration: Fetch news articles from Newsdata.io and GNews APIs, filter for relevance to India/Karnataka, and deduplicate results.
- Firestore Article Management: Store articles created via the Admin Dashboard in Firestore and prioritize them in the main news feed.
- Image Upload: Utilize Cloudinary Upload API for uploading images associated with articles and user profiles.
- Sticky Header: Implement a sticky header with the logo, navigation links, and a search bar.
- Authentication: Allow users to register, log in, and manage their profiles using Firebase Authentication.
- Search Functionality: Enable users to search for news articles using keywords. Consider integrating a generative AI tool that can refine the query in order to return better results.

## Style Guidelines:

- Primary color: Deep Red (#A00000) for primary accents.
- Secondary color: Gold/Yellow (#FFD700) for headers, highlights, and the site logo.
- Background color: White (#FFFFFF) for optimal readability.
- Body and headline font: 'Inter' sans-serif for readability and a modern feel.
- Implement a clean, grid-based, responsive layout.
- Use modern, minimalist icons to represent different news categories.
- Add subtle transitions and hover effects to improve user engagement.