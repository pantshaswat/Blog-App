import json
from django.http import JsonResponse
from django.contrib.auth import authenticate
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.core.paginator import Paginator
from django.db import IntegrityError
from django.conf import settings
from .models import User, Post
from .auth import generate_tokens, jwt_required, decode_jwt, blacklist_token
from .validators import AuthValidator, PostValidator

@csrf_exempt
@require_http_methods(["POST"])
def register(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    
    # Validate input
    errors = AuthValidator.validate_registration(data)
    if errors:
        return JsonResponse({'errors': errors}, status=400)
    
    username = data.get('username').strip()
    password = data.get('password')
    email = data.get('email', '').strip()
    
    try:
        user = User.objects.create_user(
            username=username, 
            password=password, 
            email=email
        )
        access_token, refresh_token = generate_tokens(user)
        
        return JsonResponse({
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': {'id': user.id, 'username': user.username, 'email': user.email}
        }, status=201)
    except IntegrityError:
        return JsonResponse({'error': 'Username or email already exists'}, status=400)

@csrf_exempt
@require_http_methods(["POST"])
def login(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return JsonResponse({'error': 'Username and password required'}, status=400)
    
    user = authenticate(username=username, password=password)
    if user:
        access_token, refresh_token = generate_tokens(user)
        return JsonResponse({
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': {'id': user.id, 'username': user.username, 'email': user.email}
        })
    
    return JsonResponse({'error': 'Invalid credentials'}, status=401)

@csrf_exempt
@require_http_methods(["POST"])
def refresh_token(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    
    refresh_token = data.get('refresh_token')
    if not refresh_token:
        return JsonResponse({'error': 'Refresh token required'}, status=400)
    
    payload = decode_jwt(refresh_token)
    if not payload or payload.get('type') != 'refresh':
        return JsonResponse({'error': 'Invalid refresh token'}, status=401)
    
    try:
        user = User.objects.get(id=payload['user_id'])
        access_token, new_refresh_token = generate_tokens(user)
        
        # Blacklist old refresh token
        blacklist_token(refresh_token)
        
        return JsonResponse({
            'access_token': access_token,
            'refresh_token': new_refresh_token
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=401)

@csrf_exempt
@jwt_required
@require_http_methods(["POST"])
def logout(request):
    blacklist_token(request.token)
    return JsonResponse({'message': 'Logged out successfully'})

@require_http_methods(["GET"])
def get_posts(request):
    posts = Post.objects.all()
    
    # Pagination
    page = int(request.GET.get('page', 1))
    page_size = int(request.GET.get('page_size', settings.DEFAULT_PAGE_SIZE))
    
    paginator = Paginator(posts, page_size)
    page_obj = paginator.get_page(page)
    
    return JsonResponse({
        'posts': [{
            'id': post.id,
            'title': post.title,
            'content': post.content,
            'author': post.author.username,
            'created_at': post.created_at.isoformat(),
            'updated_at': post.updated_at.isoformat()
        } for post in page_obj],
        'pagination': {
            'current_page': page_obj.number,
            'total_pages': paginator.num_pages,
            'total_items': paginator.count,
            'has_next': page_obj.has_next(),
            'has_previous': page_obj.has_previous()
        }
    })

@require_http_methods(["GET"])
def get_post(request, post_id):
    try:
        post = Post.objects.get(id=post_id)
        return JsonResponse({
            'id': post.id,
            'title': post.title,
            'content': post.content,
            'author': post.author.username,
            'created_at': post.created_at.isoformat(),
            'updated_at': post.updated_at.isoformat()
        })
    except Post.DoesNotExist:
        return JsonResponse({'error': 'Post not found'}, status=404)

@csrf_exempt
@jwt_required
@require_http_methods(["POST"])
def create_post(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    
    # Validate input
    errors = PostValidator.validate_post(data)
    if errors:
        return JsonResponse({'errors': errors}, status=400)
    
    title = data.get('title').strip()
    content = data.get('content').strip()
    
    post = Post.objects.create(
        title=title,
        content=content,
        author=request.user
    )
    
    return JsonResponse({
        'id': post.id,
        'title': post.title,
        'content': post.content,
        'author': post.author.username,
        'created_at': post.created_at.isoformat(),
        'updated_at': post.updated_at.isoformat()
    }, status=201)

@csrf_exempt
@jwt_required
@require_http_methods(["PUT"])
def update_post(request, post_id):
    try:
        post = Post.objects.get(id=post_id)
        if post.author != request.user:
            return JsonResponse({'error': 'Not authorized'}, status=403)
        
        data = json.loads(request.body)
        
        # Validate input
        errors = PostValidator.validate_post(data)
        if errors:
            return JsonResponse({'errors': errors}, status=400)
        
        post.title = data.get('title', post.title).strip()
        post.content = data.get('content', post.content).strip()
        post.save()
        
        return JsonResponse({
            'id': post.id,
            'title': post.title,
            'content': post.content,
            'author': post.author.username,
            'created_at': post.created_at.isoformat(),
            'updated_at': post.updated_at.isoformat()
        })
    except Post.DoesNotExist:
        return JsonResponse({'error': 'Post not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

@csrf_exempt
@jwt_required
@require_http_methods(["DELETE"])
def delete_post(request, post_id):
    try:
        post = Post.objects.get(id=post_id)
        if post.author != request.user:
            return JsonResponse({'error': 'Not authorized'}, status=403)
        
        post.delete()
        return JsonResponse({'message': 'Post deleted'})
    except Post.DoesNotExist:
        return JsonResponse({'error': 'Post not found'}, status=404)