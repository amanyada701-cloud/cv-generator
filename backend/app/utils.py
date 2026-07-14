import os
from typing import Any
from flask import current_app


def save_upload(file_storage, filename):
    upload_dir = current_app.config.get('UPLOAD_FOLDER', 'uploads')
    os.makedirs(upload_dir, exist_ok=True)
    path = os.path.join(upload_dir, filename)
    file_storage.save(path)
    return path


def calculate_resume_score(resume_data: dict[str, Any]) -> int:
    if not isinstance(resume_data, dict):
        return 0

    score = 0
    score += 10 if resume_data.get('title') else 0
    score += 15 if resume_data.get('summary') else 0
    score += min(len(resume_data.get('education', [])) * 8, 24)
    score += min(len(resume_data.get('experience', [])) * 10, 30)
    score += min(len(resume_data.get('skills', [])) * 5, 15)
    score += min(len(resume_data.get('projects', [])) * 3, 9)
    score += min(len(resume_data.get('certifications', [])) * 2, 12)
    return min(int(score), 100)


def calculate_completion_percentage(resume_data: dict[str, Any]) -> int:
    if not isinstance(resume_data, dict):
        return 0

    sections = ['title', 'summary', 'education', 'experience', 'skills', 'projects', 'certifications']
    filled = 0
    for section in sections:
        value = resume_data.get(section)
        if isinstance(value, list):
            if value:
                filled += 1
        elif isinstance(value, str):
            if value.strip():
                filled += 1
        elif value is not None:
            filled += 1
    return int((filled / len(sections)) * 100) if sections else 0


def find_missing_sections(resume_data: dict[str, Any]) -> list[str]:
    required = ['summary', 'education', 'experience', 'skills']
    missing = []
    for section in required:
        value = resume_data.get(section)
        if not value or (isinstance(value, list) and len(value) == 0):
            missing.append(section.replace('_', ' ').title())
    return missing


def generate_improvement_suggestions(resume_data: dict[str, Any]) -> list[str]:
    suggestions: list[str] = []
    if not resume_data.get('summary'):
        suggestions.append('Add a professional resume summary to highlight your value.')
    if not resume_data.get('education'):
        suggestions.append('Include your education history for credibility.')
    if not resume_data.get('experience'):
        suggestions.append('Add work experience with measurable achievements.')
    if not resume_data.get('skills'):
        suggestions.append('List your top technical and soft skills clearly.')
    if resume_data.get('skills') and len(resume_data['skills']) < 5:
        suggestions.append('Expand your skills list to improve keyword coverage.')
    if resume_data.get('projects') and len(resume_data['projects']) < 2:
        suggestions.append('Add more projects to demonstrate real-world impact.')
    if not suggestions:
        suggestions.append('Your resume looks strong — keep refining descriptions and metrics.')
    return suggestions
