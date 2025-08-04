# Blog Frontend

A modern, responsive blog application built with Next.js 14, featuring user authentication, post management, and a clean, aesthetic design.

## Features

- 🔐 **User Authentication** - Login and registration with JWT tokens
- 📝 **Post Management** - Create, read, update, and delete blog posts
- 🎨 **Modern UI** - Clean, responsive design with Tailwind CSS
- 🔒 **Protected Routes** - Secure pages requiring authentication
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile
- ⚡ **Real-time Feedback** - Toast notifications for user actions
- 📖 **Reading Time** - Estimated reading time for posts
- 🔍 **Pagination** - Navigate through multiple pages of posts

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Redux Toolkit
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── posts/             # Post-related pages
│   │   ├── [id]/         # Post detail and edit pages
│   │   └── create/       # Create post page
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/            # Reusable components
│   ├── AuthInitializer.tsx
│   ├── Navbar.tsx
│   └── ProtectedRoute.tsx
├── hooks/                 # Custom hooks
│   └── redux.ts          # Redux hooks
├── store/                 # Redux store
│   ├── authSlice.ts      # Authentication state
│   ├── postsSlice.ts     # Posts state
│   └── index.ts          # Store configuration
├── utils/                 # Utility functions
│   ├── api.ts            # API configuration
│   ├── authService.ts    # Authentication services
│   └── postsService.ts   # Posts services
└── types/                 # TypeScript type definitions
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API server running (see backend repository)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd blog-frontend
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Create environment variables:
```bash
cp .env.local.example .env.local
```

4. Update environment variables in `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

5. Start the development server:
```bash
npm run dev
# or
yarn dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:8000/api` |

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Features Overview

### Authentication
- User registration with email validation
- Secure login with JWT tokens
- Automatic token refresh
- Protected routes for authenticated users

### Post Management
- Create new blog posts with rich text content
- Edit existing posts (author only)
- Delete posts (author only)
- View all posts with pagination
- Individual post detail pages

### User Experience
- Responsive design for all screen sizes
- Loading states and error handling
- Toast notifications for user feedback
- Reading time estimation
- Clean, modern interface

## API Integration

The frontend communicates with a REST API backend. Key endpoints:

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /posts` - Get paginated posts
- `POST /posts` - Create new post
- `GET /posts/:id` - Get single post
- `PUT /posts/:id` - Update post
- `DELETE /posts/:id` - Delete post

## Styling

The project uses Tailwind CSS with a custom color scheme:

- **Primary Colors**: Slate (neutral grays)
- **Accent Colors**: Red for errors, Green for success
- **Typography**: Inter font family
- **Components**: Custom styled with Tailwind utilities

## State Management

Redux Toolkit is used for state management with two main slices:

- **Auth Slice**: User authentication state
- **Posts Slice**: Blog posts and pagination state

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push to main branch

### Other Platforms

Build the project and deploy the `out` folder:

```bash
npm run build
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- **Lighthouse Score**: 90+ on all metrics
- **Core Web Vitals**: Optimized for performance
- **Bundle Size**: Optimized with Next.js automatic splitting
- **Images**: Optimized with Next.js Image component

## Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check if backend server is running
   - Verify `NEXT_PUBLIC_API_URL` in environment variables

2. **Build Errors**
   - Run `npm run type-check` to identify TypeScript errors
   - Ensure all dependencies are installed

3. **Authentication Issues**
   - Clear browser localStorage
   - Check token expiration in Network tab

### Getting Help

- Check the Issues section for known problems
- Create a new issue with reproduction steps
- Contact the development team

---

Built with ❤️ using Next.js and TypeScript