from io import BytesIO
from typing import Optional


def _simple_pdf_bytes(text: str) -> bytes:
    lines = [line.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)') for line in text.splitlines()]
    content_lines = []
    y = 760

    for line in lines:
        if y < 72:
            break
        content_lines.append(f'BT /F1 12 Tf 72 {y} Td ({line}) Tj ET')
        y -= 18

    contents = b'\n'.join(line.encode('latin-1') for line in content_lines)
    objects = [
        b'1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
        b'2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
        b'3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
        b'4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
        b'5 0 obj\n<< /Length %d >>\nstream\n' % len(contents) + contents + b'\nendstream\nendobj\n',
    ]

    pdf_body = b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n' + b''.join(objects)
    xref_entries = [b'0000000000 65535 f \n']
    offset = len(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')

    for obj in objects:
        xref_entries.append(b'%010d 00000 n \n' % offset)
        offset += len(obj)

    xref = b'xref\n0 %d\n' % (len(objects) + 1) + b''.join(xref_entries)
    startxref = len(pdf_body)
    trailer = b'trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%EOF\n' % (len(objects) + 1, startxref)

    return pdf_body + xref + trailer


def render_resume_pdf(html_content: str, output_path: Optional[str] = None):
    """Generate a PDF file from resume HTML content."""
    try:
        from weasyprint import HTML
    except (ImportError, OSError):
        import re
        import html
        match = re.search(r'<pre>(.*?)</pre>', html_content, re.DOTALL)
        if match:
            clean_text = match.group(1)
        else:
            clean_text = re.sub(r'<[^>]+>', '', html_content)
        clean_text = html.unescape(clean_text)

        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.pdfgen import canvas
        except ImportError:
            pdf_bytes = _simple_pdf_bytes(clean_text)
            if output_path:
                with open(output_path, 'wb') as f:
                    f.write(pdf_bytes)
                return output_path
            return pdf_bytes
        else:
            buffer = BytesIO()
            c = canvas.Canvas(buffer, pagesize=letter)
            text_object = c.beginText(72, 720)
            text_object.setFont('Helvetica', 12)
            for line in clean_text.splitlines():
                text_object.textLine(line)
                if text_object.getY() < 72:
                    c.drawText(text_object)
                    c.showPage()
                    text_object = c.beginText(72, 720)
                    text_object.setFont('Helvetica', 12)
            c.drawText(text_object)
            c.save()
            buffer.seek(0)
            if output_path:
                with open(output_path, 'wb') as f:
                    f.write(buffer.getvalue())
                return output_path
            return buffer.getvalue()

    document = HTML(string=html_content)
    if output_path:
        document.write_pdf(output_path)
        return output_path
    return document.write_pdf()
