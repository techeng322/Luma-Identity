import os
import uuid
from werkzeug.utils import secure_filename
from flask import current_app
from typing import Optional, Tuple

# Maximum file size: 3MB
MAX_FILE_SIZE = 3 * 1024 * 1024  # 3MB in bytes

# Maximum avatar size: 2MB
MAX_AVATAR_SIZE = 2 * 1024 * 1024  # 2MB in bytes

# Allowed image extensions for avatars
ALLOWED_AVATAR_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

# Allowed file extensions (you can expand this list)
ALLOWED_EXTENSIONS = {
    'image': {'png', 'jpg', 'jpeg', 'gif', 'webp'},
    'document': {'pdf', 'doc', 'docx', 'txt', 'rtf'},
    'video': {'mp4', 'webm', 'ogg'},
    'audio': {'mp3', 'wav', 'ogg', 'm4a'},
    'archive': {'zip', 'rar', '7z'},
    'other': {'csv', 'xls', 'xlsx', 'ppt', 'pptx'}
}

ALLOWED_EXTENSIONS_FLAT = set()
for ext_set in ALLOWED_EXTENSIONS.values():
    ALLOWED_EXTENSIONS_FLAT.update(ext_set)


def get_file_category(filename: str) -> str:
    """Determine file category based on extension"""
    ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
    for category, extensions in ALLOWED_EXTENSIONS.items():
        if ext in extensions:
            return category
    return 'other'


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS_FLAT


def validate_file_size(file_size: int) -> Tuple[bool, Optional[str]]:
    """Validate file size (max 3MB)"""
    if file_size > MAX_FILE_SIZE:
        max_size_mb = MAX_FILE_SIZE / (1024 * 1024)
        return False, f'File size exceeds maximum allowed size of {max_size_mb}MB'
    return True, None


def save_uploaded_file(file, user_id: str, chat_id: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Save uploaded file and return (file_url, error_message)
    Returns (None, error_message) on error, (file_url, None) on success
    """
    if not file or file.filename == '':
        return None, 'No file provided'
    
    if not allowed_file(file.filename):
        return None, 'File type not allowed'
    
    # Check file size
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    is_valid, error = validate_file_size(file_size)
    if not is_valid:
        return None, error
    
    # Create uploads directory structure: uploads/user_id/chat_id/
    upload_dir = os.path.join('uploads', user_id, chat_id)
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    file_ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
    unique_filename = f"{uuid.uuid4()}.{file_ext}"
    secure_name = secure_filename(unique_filename)
    
    file_path = os.path.join(upload_dir, secure_name)
    
    try:
        file.save(file_path)
        # Return path relative to uploads directory (user_id/chat_id/filename)
        # This will be used to construct the full URL in the route
        file_url = f"{user_id}/{chat_id}/{secure_name}"
        return file_url, None
    except Exception as e:
        return None, f'Failed to save file: {str(e)}'


def get_file_info(file) -> Tuple[Optional[str], Optional[int], Optional[str]]:
    """Extract file name, size, and type from file object"""
    if not file or file.filename == '':
        return None, None, None
    
    file_name = secure_filename(file.filename)
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    file_ext = file_name.rsplit('.', 1)[1].lower() if '.' in file_name else ''
    file_type = get_file_category(file_name)
    
    return file_name, file_size, file_type


def save_avatar_file(file, user_id: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Save uploaded avatar file and return (file_url, error_message)
    Returns (None, error_message) on error, (file_url, None) on success
    Avatar files are stored in uploads/user_id/avatar/
    """
    if not file or file.filename == '':
        return None, 'No file provided'
    
    # Check if it's an image file
    file_ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
    if file_ext not in ALLOWED_AVATAR_EXTENSIONS:
        return None, 'Only image files are allowed for avatars (png, jpg, jpeg, gif, webp)'
    
    # Check file size
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    if file_size > MAX_AVATAR_SIZE:
        max_size_mb = MAX_AVATAR_SIZE / (1024 * 1024)
        return None, f'Avatar size exceeds maximum allowed size of {max_size_mb}MB'
    
    # Create uploads directory structure: uploads/user_id/avatar/
    upload_dir = os.path.join('uploads', user_id, 'avatar')
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    unique_filename = f"{uuid.uuid4()}.{file_ext}"
    secure_name = secure_filename(unique_filename)
    
    file_path = os.path.join(upload_dir, secure_name)
    
    try:
        file.save(file_path)
        # Return path relative to uploads directory (user_id/avatar/filename)
        file_url = f"{user_id}/avatar/{secure_name}"
        return file_url, None
    except Exception as e:
        return None, f'Failed to save avatar: {str(e)}'

