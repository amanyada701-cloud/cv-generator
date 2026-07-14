from typing import Any

KEYWORDS = {
    'software': ['Python', 'JavaScript', 'React', 'Node.js', 'API', 'Git', 'Docker'],
    'design': ['UX', 'UI', 'Figma', 'prototyping', 'wireframes', 'customer experience'],
    'marketing': ['SEO', 'content', 'analytics', 'campaign', 'lead generation', 'social media'],
    'data': ['data analysis', 'SQL', 'machine learning', 'statistics', 'visualization'],
}


def calculate_ats_score(content: dict[str, Any], field: str) -> int:
    if not isinstance(content, dict):
        return 0

    keywords = set(KEYWORDS.get(field.lower(), []))
    text = ' '.join([
        content.get('title', ''),
        content.get('summary', ''),
        ' '.join(content.get('skills', [])),
        ' '.join([proj.get('title', '') + ' ' + proj.get('description', '') for proj in content.get('projects', [])]),
    ]).lower()
    matched = sum(1 for keyword in keywords if keyword.lower() in text)
    coverage = int((matched / max(len(keywords), 1)) * 100)
    return min(max(coverage, 0), 100)


def find_missing_ats_keywords(content: dict[str, Any], field: str) -> list[str]:
    keywords = set(KEYWORDS.get(field.lower(), []))
    text = ' '.join([
        content.get('title', ''),
        content.get('summary', ''),
        ' '.join(content.get('skills', [])),
        ' '.join([proj.get('title', '') + ' ' + proj.get('description', '') for proj in content.get('projects', [])]),
    ]).lower()
    return [keyword for keyword in keywords if keyword.lower() not in text]


def detect_formatting_issues(content: dict[str, Any]) -> list[str]:
    issues = []
    if not content.get('summary'):
        issues.append('Missing professional summary.')
    if len(content.get('skills', [])) < 5:
        issues.append('Fewer than 5 skills listed.')
    if len(content.get('projects', [])) < 2:
        issues.append('Fewer than 2 projects included.')
    if not content.get('title'):
        issues.append('Missing resume title.')
    return issues


def suggest_ats_improvements(content: dict[str, Any], field: str) -> list[str]:
    suggestions = []
    if not content.get('summary'):
        suggestions.append('Add a professional summary with keywords related to your field.')
    if len(content.get('skills', [])) < 5:
        suggestions.append('Expand your skills section with both technical and soft skills.')
    if len(content.get('projects', [])) < 2:
        suggestions.append('Add more project examples with measurable results.')
    missing_keywords = find_missing_ats_keywords(content, field)
    if missing_keywords:
        suggestions.append(f"Include keywords: {', '.join(missing_keywords[:5])}.")
    return suggestions
