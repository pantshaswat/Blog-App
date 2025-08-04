from django.core.exceptions import ValidationError
import re

class AuthValidator:
    @staticmethod
    def validate_registration(data):
        errors = {}
        
        username = data.get('username', '').strip()
        password = data.get('password', '')
        email = data.get('email', '').strip()
        
        # Username validation
        if not username:
            errors['username'] = 'Username is required'
        elif len(username) < 3:
            errors['username'] = 'Username must be at least 3 characters'
        elif not re.match(r'^[a-zA-Z0-9_]+$', username):
            errors['username'] = 'Username can only contain letters, numbers, and underscores'
        
        # Password validation
        if not password:
            errors['password'] = 'Password is required'
        elif len(password) < 8:
            errors['password'] = 'Password must be at least 8 characters'
        elif not re.search(r'[A-Za-z]', password):
            errors['password'] = 'Password must contain at least one letter'
        elif not re.search(r'\d', password):
            errors['password'] = 'Password must contain at least one number'
        
        # Email validation
        if email:
            email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
            if not re.match(email_pattern, email):
                errors['email'] = 'Invalid email format'
        
        return errors

class PostValidator:
    @staticmethod
    def validate_post(data):
        errors = {}
        
        title = data.get('title', '').strip()
        content = data.get('content', '').strip()
        
        if not title:
            errors['title'] = 'Title is required'
        elif len(title) < 3:
            errors['title'] = 'Title must be at least 3 characters'
        elif len(title) > 200:
            errors['title'] = 'Title must not exceed 200 characters'
        
        if not content:
            errors['content'] = 'Content is required'
        elif len(content) < 10:
            errors['content'] = 'Content must be at least 10 characters'
        
        return errors