"""Utility functions for the Task CRUD Backend API"""

from datetime import datetime
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def get_current_timestamp():
    """Get current UTC timestamp"""
    return datetime.utcnow()

def sanitize_input(text: str) -> str:
    """Basic input sanitization"""
    if text:
        # Remove leading/trailing whitespace
        text = text.strip()
        # You can add more sanitization logic here as needed
    return text

def validate_title(title: str) -> bool:
    """Validate task title meets requirements"""
    if not title or len(title.strip()) == 0:
        return False
    if len(title) > 255:
        return False
    return True

def validate_description(description: str) -> bool:
    """Validate task description meets requirements"""
    if description and len(description) > 1000:
        return False
    return True