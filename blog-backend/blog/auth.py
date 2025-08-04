import jwt
from datetime import datetime, timedelta
from django.conf import settings
from django.contrib.auth import get_user_model
from django.http import JsonResponse
from .models import BlacklistedToken
import functools

User = get_user_model()

def generate_tokens(user):
    access_payload = {
        'user_id': user.id,
        'username': user.username,
        'exp': datetime.utcnow() + timedelta(seconds=settings.JWT_ACCESS_TOKEN_LIFETIME),
        'type': 'access'
    }
    
    refresh_payload = {
        'user_id': user.id,
        'exp': datetime.utcnow() + timedelta(seconds=settings.JWT_REFRESH_TOKEN_LIFETIME),
        'type': 'refresh'
    }
    
    access_token = jwt.encode(access_payload, settings.JWT_SECRET_KEY, algorithm='HS256')
    refresh_token = jwt.encode(refresh_payload, settings.JWT_SECRET_KEY, algorithm='HS256')
    
    return access_token, refresh_token

def decode_jwt(token):
    try:
        # Check if token is blacklisted
        if BlacklistedToken.objects.filter(token=token).exists():
            return None
            
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def blacklist_token(token):
    BlacklistedToken.objects.get_or_create(token=token)

def jwt_required(view_func):
    @functools.wraps(view_func)
    def wrapper(request, *args, **kwargs):
        auth_header = request.META.get('HTTP_AUTHORIZATION')
        if not auth_header or not auth_header.startswith('Bearer '):
            return JsonResponse({'error': 'Token required'}, status=401)
        
        token = auth_header.split(' ')[1]
        payload = decode_jwt(token)
        
        if not payload or payload.get('type') != 'access':
            return JsonResponse({'error': 'Invalid or expired token'}, status=401)
        
        try:
            user = User.objects.get(id=payload['user_id'])
            request.user = user
            request.token = token
        except User.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=401)
        
        return view_func(request, *args, **kwargs)
    return wrapper