from typing import Tuple
import re


def get_initials(display_name: str) -> str:
    """Extract initials from display name"""
    if not display_name or not display_name.strip():
        return "?"
    
    # Split by spaces and get first letter of each word
    words = display_name.strip().split()
    if len(words) == 0:
        return "?"
    
    # Get first letter of first word
    first_initial = words[0][0].upper() if words[0] else ""
    
    # Get first letter of last word if there are multiple words
    if len(words) > 1:
        last_initial = words[-1][0].upper() if words[-1] else ""
        return f"{first_initial}{last_initial}"
    
    return first_initial


def generate_avatar_svg(initials: str, size: int = 200) -> str:
    """Generate an SVG avatar with initials as a data URL"""
    # Generate a color based on initials for consistency
    colors = [
        "#3B82F6", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981",
        "#EF4444", "#06B6D4", "#F97316", "#84CC16", "#6366F1"
    ]
    color_index = sum(ord(c) for c in initials) % len(colors)
    bg_color = colors[color_index]
    
    # Create SVG
    svg = f'''<svg width="{size}" height="{size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="{size}" height="{size}" fill="{bg_color}"/>
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="{size * 0.4}" 
        font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="central">
    {initials}
  </text>
</svg>'''
    
    # Convert to data URL
    import base64
    svg_bytes = svg.encode('utf-8')
    base64_svg = base64.b64encode(svg_bytes).decode('utf-8')
    return f"data:image/svg+xml;base64,{base64_svg}"

