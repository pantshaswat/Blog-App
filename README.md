# Blog Application (Monorepo)

A full-stack blog application comprising a modern Next.js 14 frontend and a robust Django REST API backend. This project is structured as a single monorepo to facilitate development and deployment.

## Features

- 🔐 **User Authentication** - Secure login, registration, and token management with JWT
- 📝 **Post Management** - Full CRUD operations (Create, Read, Update, Delete) for blog posts
- 🎨 **Modern UI** - Clean, responsive design built with Next.js and Tailwind CSS
- 🛡️ **Security** - Token blacklisting, protected routes, and comprehensive input validation
- 📱 **Responsive Design** - Seamless experience on desktop and mobile devices
- 📊 **Pagination** - Efficiently navigate through posts on both frontend and backend
- ⚡ **Real-time Feedback** - Toast notifications for user actions and a modern user experience
- 🐳 **Docker Support** - Containerized deployment ready for the backend

## Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Redux Toolkit
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

### Backend
- **Framework**: Django 5.2.4
- **Language**: Python 3.11+
- **Database**: SQLite (development)
- **Authentication**: JWT (JSON Web Tokens)
- **CORS**: django-cors-headers
- **Environment**: python-dotenv
- **Package Manager**: uv (fast Python package manager)
- **Containerization**: Docker

## Project Structure

```
├── blog-frontend/          # Next.js frontend application
│   ├── src/
│   ├── public/
│   ├── .env.local.example
│   ├── package.json
│   └── ...
├── blog-backend/           # Django REST API backend
│   ├── blog/
│   ├── blog_project/
│   ├── .env.example
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── ...
├── .gitignore
└── README.md               # This combined README file
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Python 3.11+
- uv package manager (for backend)
- Git

### 1. Backend Setup

Navigate to the blog-backend directory:

```bash
cd blog-backend
```

Install uv if you don't have it:

```bash
pip install uv
```

Create and activate a virtual environment:

```bash
uv venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
```

Install dependencies:

```bash
uv sync
```

Configure environment variables:

```bash
cp .env.example .env
# Update SECRET_KEY and JWT_SECRET_KEY in .env
```

Run database migrations and start the server:

```bash
uv run python manage.py migrate
uv run python manage.py runserver
```

The backend API will be available at http://localhost:8000.

### 2. Frontend Setup

Open a new terminal and navigate to the blog-frontend directory:

```bash
cd blog-frontend
```

Install dependencies:

```bash
npm install
# or
yarn install
```

Configure environment variables:

```bash
cp .env.local.example .env.local
# Ensure NEXT_PUBLIC_API_URL points to your backend
```

The default value `NEXT_PUBLIC_API_URL=http://localhost:8000/api` should work if the backend is running.

Start the development server:

```bash
npm run dev
# or
yarn dev
```

The frontend application will be available at http://localhost:3000.

## API Endpoints

The frontend and backend communicate through the following REST API endpoints:

### Authentication
- `POST /api/register/` - User registration
- `POST /api/login/` - User login
- `POST /api/refresh/` - Refresh JWT token
- `POST /api/logout/` - User logout

### Posts
- `GET /api/posts/` - Get paginated posts
- `POST /api/posts/create/` - Create new post (authentication required)
- `GET /api/posts/{id}/` - Get a single post
- `PUT /api/posts/{id}/update/` - Update a post (author only)
- `DELETE /api/posts/{id}/delete/` - Delete a post (author only)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature-name`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature-name`)
5. Open a Pull Request

## Deployment

### Frontend (Vercel)

1. Push your `blog-frontend` directory to a GitHub repository
2. Connect the repository to Vercel
3. Set the `NEXT_PUBLIC_API_URL` environment variable in the Vercel dashboard to point to your deployed backend API URL

### Backend (Docker & Cloud Provider)

Build the Docker image from the `blog-backend` directory:

```bash
docker build -t blog-backend .
```

1. Push the image to a container registry (e.g., Docker Hub, AWS ECR)
2. Deploy the container to a cloud provider (e.g., AWS, GCP, Azure, or a service like Heroku)
3. Configure environment variables for production, including setting `DEBUG=False` and a secure `SECRET_KEY`

