from typing import Optional


def _simple_pdf_bytes(text: str) -> bytes:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    content_lines = []
    y = 760

    for line in lines:
        escaped = line.replace('(', '\\(').replace(')', '\\)')
        content_lines.append(f'BT /F1 12 Tf 72 {y} Td ({escaped}) Tj ET')
        y -= 18

    contents = '\n'.join(content_lines).encode('latin-1')
    objects = [
        b'1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
        b'2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
        b'3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n',
        b'4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
        b'5 0 obj << /Length %d >> stream\n' % len(contents) + contents + b'\nendstream endobj\n',
    ]

    pdf_body = b''.join(objects)
    xref = [b'xref\n0 %d\n' % (len(objects) + 1), b'0000000000 65535 f \n']
    offset = 0
    for obj in objects:
        xref.append(b'%010d 00000 n \n' % offset)
        offset += len(obj)

    trailer = b'trailer << /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n' % (len(objects) + 1, len(pdf_body))
    return pdf_body + b''.join(xref) + trailer


def render_resume_pdf(html_content: str, output_path: Optional[str] = None):
    """Generate a PDF file from resume HTML content."""
    try:
        from weasyprint import HTML
    except (ImportError, OSError):
        pdf_bytes = _simple_pdf_bytes(html_content)
        if output_path:
            with open(output_path, 'wb') as f:
                f.write(pdf_bytes)
            return output_path
        return pdf_bytes

    document = HTML(string=html_content)
    if output_path:
        document.write_pdf(output_path)
        return output_path

    return document.write_pdf()
