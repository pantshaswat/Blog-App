# Blog Backend

A robust Django REST API backend for a modern blog application, featuring JWT authentication, post management, and comprehensive security features.

## Features

- 🔐 **JWT Authentication** - Secure login, registration, and token management
- 📝 **Post Management** - Full CRUD operations for blog posts
- 🛡️ **Security** - Token blacklisting, CORS support, and request logging
- 📊 **Pagination** - Efficient post retrieval with pagination
- 🔍 **Validation** - Comprehensive input validation and error handling
- 📝 **Logging** - Request logging middleware for debugging
- 🐳 **Docker Support** - Containerized deployment ready
- ⚡ **Performance** - Optimized database queries and caching

## Tech Stack

- **Framework**: Django 5.2.4
- **Language**: Python 3.11+
- **Database**: SQLite (development) 
- **Authentication**: JWT (JSON Web Tokens)
- **Package Manager**: uv (fast Python package manager)
- **CORS**: django-cors-headers
- **Environment**: python-dotenv
- **Containerization**: Docker

## Project Structure

```
blog-backend/
├── blog/                   # Main Django app
│   ├── migrations/        # Database migrations
│   ├── __init__.py
│   ├── admin.py          # Django admin configuration
│   ├── apps.py           # App configuration
│   ├── auth.py           # Authentication utilities
│   ├── middleware.py     # Custom middleware
│   ├── models.py         # Database models
│   ├── tests.py          # Test cases
│   ├── urls.py           # URL routing
│   ├── validators.py     # Custom validators
│   └── views.py          # API views
├── blog_project/          # Django project settings
│   ├── __init__.py
│   ├── asgi.py           # ASGI configuration
│   ├── settings.py       # Django settings
│   ├── urls.py           # Main URL configuration
│   └── wsgi.py           # WSGI configuration
├── .env                   # Environment variables
├── .gitignore            # Git ignore rules
├── .python-version       # Python version specification
├── db.sqlite3            # SQLite database
├── Dockerfile            # Docker configuration
├── manage.py             # Django management script
├── pyproject.toml        # Project dependencies
├── README.md             # This file
└── uv.lock               # Dependency lock file
```

## Getting Started

### Prerequisites

- Python 3.11+
- uv package manager
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd blog-backend
```

2. Install uv (if not already installed):
```bash
pip install uv
```

3. Create and activate virtual environment:
```bash
uv venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
```

4. Install dependencies:
```bash
uv sync
```

5. Create environment variables:
```bash
cp .env.example .env
```

6. Update environment variables in `.env`:
```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
JWT_SECRET_KEY=your-jwt-secret-key
```

7. Run database migrations:
```bash
uv run python manage.py migrate
```

8. Create a superuser (optional):
```bash
uv run python manage.py createsuperuser
```

9. Start the development server:
```bash
uv run python manage.py runserver
```

10. The API will be available at [http://localhost:8000/api/](http://localhost:8000/api/)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SECRET_KEY` | Django secret key | Auto-generated |
| `DEBUG` | Debug mode | `False` |
| `ALLOWED_HOSTS` | Comma-separated list of allowed hosts | `localhost,127.0.0.1` |
| `JWT_SECRET_KEY` | JWT signing key | Same as SECRET_KEY |
| `DATABASE_URL` | Database connection URL | SQLite (development) |

## Available Scripts

- `python manage.py runserver` - Start development server
- `python manage.py migrate` - Apply database migrations
- `python manage.py makemigrations` - Create new migrations
- `python manage.py collectstatic` - Collect static files
- `python manage.py test` - Run test suite
- `python manage.py shell` - Open Django shell

## API Endpoints

### Authentication
- `POST /api/register/` - User registration
- `POST /api/login/` - User login
- `POST /api/refresh/` - Refresh JWT token
- `POST /api/logout/` - User logout (blacklist token)

### Posts
- `GET /api/posts/` - Get paginated posts
- `POST /api/posts/create/` - Create new post
- `GET /api/posts/{id}/` - Get single post
- `PUT /api/posts/{id}/update/` - Update post
- `DELETE /api/posts/{id}/delete/` - Delete post

## Data Models

### User Model
- Extends Django's AbstractUser
- Email field (unique)
- Standard Django user fields

### Post Model
- Title (3+ characters)
- Content (10+ characters)
- Author (ForeignKey to User)
- Created/Updated timestamps
- Ordered by creation date (newest first)

### BlacklistedToken Model
- Stores blacklisted JWT tokens
- Automatic timestamp tracking
- Prevents token reuse after logout

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Token Blacklisting**: Prevents reuse of logged-out tokens
- **CORS Support**: Configurable cross-origin requests
- **Input Validation**: Comprehensive field validation
- **Request Logging**: Middleware for request tracking
- **Password Validation**: Django's built-in password validators

## Configuration

### JWT Settings
- Access token lifetime: 1 hour
- Refresh token lifetime: 7 days
- Configurable secret keys

### Pagination
- Default page size: 10 posts
- Configurable via settings

### CORS
- Development: Allow all origins
- Production: Configure specific origins

## Testing

Run the test suite:
```bash
python manage.py test
```

The project includes comprehensive tests for:
- User authentication
- Post CRUD operations
- Input validation
- API endpoints

## Docker Deployment

### Build and Run
```bash
# Build the image
docker build -t blog-backend .

# Run the container
docker run -p 8000:8000 blog-backend
```


## Production Deployment

### Environment Setup
1. Set `DEBUG=False`
2. Configure production database 
3. Set secure `SECRET_KEY` and `JWT_SECRET_KEY`
4. Configure `ALLOWED_HOSTS`
5. Set up static file serving

### Database Migration
```bash
python manage.py migrate
python manage.py collectstatic
```

### WSGI Server
Use Gunicorn for production:
```bash
pip install gunicorn
gunicorn blog_project.wsgi:application
```

## API Documentation

### Authentication Flow
1. Register: `POST /api/register/`
2. Login: `POST /api/login/` → Receive access and refresh tokens
3. Use access token in Authorization header: `Bearer <token>`
4. Refresh: `POST /api/refresh/` when access token expires
5. Logout: `POST /api/logout/` → Blacklist token

### Request/Response Examples

#### Register User
```json
POST /api/register/
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

#### Create Post
```json
POST /api/posts/create/
Authorization: Bearer <access_token>
{
  "title": "My First Post",
  "content": "This is the content of my first blog post."
}
```

#### Get Posts (Paginated)
```json
GET /api/posts/?page=1
{
  "count": 25,
  "next": "http://localhost:8000/api/posts/?page=2",
  "previous": null,
  "results": [...]
}
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.



### Getting Help

- Check the Issues section for known problems
- Create a new issue with reproduction steps
- Contact the development team

## Performance

- **Database**: Optimized queries with select_related
- **Caching**: Ready for Redis integration
- **Pagination**: Efficient post retrieval
- **Logging**: Minimal overhead request logging

## Monitoring

- Request logging middleware
- Django debug toolbar (development)
- Ready for production monitoring tools

---

Built using Django and Python
