import json
import os
import re
from io import BytesIO
from datetime import datetime
from typing import Any

from flask import current_app

from app.services.pdf_service import render_resume_pdf


class ExportService:
    @staticmethod
    def _sanitize_filename(title: str) -> str:
        return re.sub(r'[^A-Za-z0-9._-]+', '_', (title or 'resume').strip()) or 'resume'

    @staticmethod
    def _build_resume_text(resume: Any) -> str:
        content = resume.content or {}
        lines = [resume.title or 'Resume']
        if content.get('full_name'):
            lines.append(content['full_name'])
        if content.get('email'):
            lines.append(content['email'])
        if content.get('phone'):
            lines.append(content['phone'])
        if content.get('location'):
            lines.append(content['location'])
        if content.get('summary'):
            lines.append('')
            lines.append(content['summary'])

        if content.get('skills'):
            lines.append('')
            lines.append('Skills: ' + ', '.join(content['skills']))

        if content.get('experience'):
            lines.append('')
            lines.append('Experience:')
            for item in content['experience']:
                lines.append(f"- {item.get('position', '')} at {item.get('company', '')} ({item.get('duration', '')})")
                if item.get('description'):
                    lines.append(f"  {item.get('description')}")

        if content.get('education'):
            lines.append('')
            lines.append('Education:')
            for item in content['education']:
                lines.append(f"- {item.get('degree', '')} at {item.get('institution', '')} ({item.get('year', '')})")

        if content.get('projects'):
            lines.append('')
            lines.append('Projects:')
            for item in content['projects']:
                lines.append(f"- {item.get('title', '')}: {item.get('description', '')}")

        if content.get('certifications'):
            lines.append('')
            lines.append('Certifications:')
            for item in content['certifications']:
                lines.append(f"- {item.get('certificate_name', '')} ({item.get('organization', '')})")

        return '\n'.join(lines)

    @staticmethod
    def _build_resume_html(resume: Any) -> str:
        content = resume.content or {}
        text = ExportService._build_resume_text(resume)
        title = resume.title or 'Resume'
        return f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>{title}</title></head><body><pre>{text}</pre></body></html>"""

    @staticmethod
    def _build_resume_json(resume: Any) -> str:
        payload = {
            'title': resume.title,
            'template': resume.template,
            'summary': resume.summary,
            'content': resume.content or {},
            'generated_at': datetime.utcnow().isoformat(),
        }
        return json.dumps(payload, indent=2)

    @staticmethod
    def _build_docx_bytes(resume: Any) -> bytes:
        try:
            from docx import Document
        except ImportError:
            return b''

        document = Document()
        document.add_heading(resume.title or 'Resume', level=1)
        content = resume.content or {}
        if content.get('full_name'):
            document.add_paragraph(content['full_name'])
        if content.get('email'):
            document.add_paragraph(content['email'])
        if content.get('phone'):
            document.add_paragraph(content['phone'])
        if content.get('location'):
            document.add_paragraph(content['location'])
        if content.get('summary'):
            document.add_paragraph(content['summary'])

        if content.get('skills'):
            document.add_heading('Skills', level=2)
            document.add_paragraph(', '.join(content['skills']))

        if content.get('experience'):
            document.add_heading('Experience', level=2)
            for item in content['experience']:
                document.add_paragraph(f"{item.get('position', '')} at {item.get('company', '')} ({item.get('duration', '')})")
                document.add_paragraph(item.get('description', ''))

        if content.get('education'):
            document.add_heading('Education', level=2)
            for item in content['education']:
                document.add_paragraph(f"{item.get('degree', '')} at {item.get('institution', '')} ({item.get('year', '')})")

        buffer = BytesIO()
        document.save(buffer)
        buffer.seek(0)
        return buffer.getvalue()

    @staticmethod
    def _build_pptx_bytes(resume: Any) -> bytes:
        try:
            from pptx import Presentation
        except ImportError:
            return b''

        prs = Presentation()
        title_slide_layout = prs.slide_layouts[0] if prs.slide_layouts else None
        if title_slide_layout:
            slide = prs.slides.add_slide(title_slide_layout)
            title = slide.shapes.title
            subtitle = slide.placeholders[1] if len(slide.placeholders) > 1 else None
            title.text = resume.title or 'Resume'
            if subtitle:
                subtitle.text = resume.content.get('full_name', '')

        content = resume.content or {}
        bullet_slide_layout = prs.slide_layouts[1] if len(prs.slide_layouts) > 1 else None
        if bullet_slide_layout:
            slide = prs.slides.add_slide(bullet_slide_layout)
            shapes = slide.shapes
            title_shape = shapes.title
            title_shape.text = 'Resume Summary'
            body_shape = shapes.placeholders[1]
            tf = body_shape.text_frame
            if content.get('summary'):
                tf.text = content.get('summary')
            if content.get('skills'):
                p = tf.add_paragraph()
                p.text = 'Skills: ' + ', '.join(content['skills'])
                p.level = 1
        else:
            slide = prs.slides.add_slide(prs.slide_layouts[0])
            shapes = slide.shapes
            shapes.title.text = 'Resume Summary'
            body_shape = shapes.placeholders[1] if len(shapes.placeholders) > 1 else None
            if body_shape:
                tf = body_shape.text_frame
                tf.text = content.get('summary', '')

        if content.get('experience'):
            slide = prs.slides.add_slide(bullet_slide_layout or prs.slide_layouts[0])
            shapes = slide.shapes
            shapes.title.text = 'Experience'
            body_shape = shapes.placeholders[1] if len(shapes.placeholders) > 1 else None
            if body_shape:
                tf = body_shape.text_frame
                for item in content['experience']:
                    p = tf.add_paragraph()
                    p.text = f"{item.get('position', '')} at {item.get('company', '')} ({item.get('duration', '')})"
                    p.level = 1
                    if item.get('description'):
                        q = tf.add_paragraph()
                        q.text = item.get('description')
                        q.level = 2

        if content.get('education'):
            slide = prs.slides.add_slide(bullet_slide_layout or prs.slide_layouts[0])
            shapes = slide.shapes
            shapes.title.text = 'Education'
            body_shape = shapes.placeholders[1] if len(shapes.placeholders) > 1 else None
            if body_shape:
                tf = body_shape.text_frame
                for item in content['education']:
                    p = tf.add_paragraph()
                    p.text = f"{item.get('degree', '')} at {item.get('institution', '')} ({item.get('year', '')})"
                    p.level = 1

        buffer = BytesIO()
        prs.save(buffer)
        buffer.seek(0)
        return buffer.getvalue()

    @classmethod
    def generate_export(cls, resume: Any, export_format: str) -> tuple[bytes, str]:
        export_format = (export_format or 'pdf').lower()
        if export_format == 'pdf':
            html = cls._build_resume_html(resume)
            pdf_bytes = render_resume_pdf(html)
            return pdf_bytes, 'application/pdf'
        if export_format == 'docx':
            docx_bytes = cls._build_docx_bytes(resume)
            if not docx_bytes:
                raise RuntimeError('DOCX generation requires python-docx')
            return docx_bytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        if export_format == 'pptx':
            pptx_bytes = cls._build_pptx_bytes(resume)
            if not pptx_bytes:
                raise RuntimeError('PowerPoint export requires python-pptx')
            return pptx_bytes, 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        if export_format == 'html':
            html = cls._build_resume_html(resume)
            return html.encode('utf-8'), 'text/html'
        if export_format == 'txt':
            text = cls._build_resume_text(resume)
            return text.encode('utf-8'), 'text/plain'
        if export_format == 'json':
            payload = cls._build_resume_json(resume)
            return payload.encode('utf-8'), 'application/json'
        raise ValueError(f'Unsupported export format: {export_format}')

    @classmethod
    def get_download_filename(cls, resume: Any, export_format: str) -> str:
        base = cls._sanitize_filename(resume.title or 'resume')
        return f'{base}.{export_format.lower()}'
