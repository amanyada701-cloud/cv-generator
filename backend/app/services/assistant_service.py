from typing import Any


def generate_resume_summary(profile_overview: str, field: str) -> str:
    if not profile_overview:
        profile_overview = 'Experienced professional with relevant accomplishments and a strong background.'
    return (
        f'{field} professional with proven experience in {field.lower()} and a record of delivering measurable results. '
        f'{profile_overview.strip()} Skilled at driving successful outcomes through strong communication, collaboration, and technical expertise.'
    )


def suggest_skills_for_field(field: str) -> list[str]:
    field = (field or '').lower()
    suggestions = {
        'software': ['Python', 'JavaScript', 'React', 'Node.js', 'Agile methodologies'],
        'design': ['Figma', 'Adobe XD', 'Sketch', 'User research', 'Prototyping'],
        'marketing': ['SEO', 'Content strategy', 'Google Analytics', 'Campaign management', 'Social media'],
        'data': ['SQL', 'Python', 'Machine Learning', 'Data visualization', 'Statistics'],
    }
    return suggestions.get(field, ['Communication', 'Teamwork', 'Problem solving', 'Time management'])


def improve_project_description(description: str, technologies: list[str] | None = None) -> str:
    if not description:
        return 'Led a successful project with clear business impact, collaborating across teams to deliver high-quality results.'

    extra = ''
    if technologies:
        extra = ' Technologies used include ' + ', '.join(technologies) + '.'
    return (
        f'{description.strip()} This project delivered measurable value through strong execution and attention to detail.{extra}'
    )


def generate_achievement_statement(metric: str, action: str, impact: str) -> str:
    return f'{action.strip()} resulting in {metric.strip()} {impact.strip()}.'
