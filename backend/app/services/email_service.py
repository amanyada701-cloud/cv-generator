import os
import re
import smtplib
from email.message import EmailMessage
from flask import current_app


def _is_valid_email(address: str) -> bool:
    return bool(re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', address or ''))


def send_email_with_resume(
    to_email: str,
    subject: str,
    body_text: str,
    resume_title: str,
    html_body: str | None = None,
    export_format: str = 'pdf',
    export_bytes: bytes | None = None,
    mime_type: str | None = None,
):
    if not _is_valid_email(to_email):
        raise ValueError('Invalid email address')

    sender = current_app.config.get('MAIL_DEFAULT_SENDER', 'noreply@cvbuilder.local')
    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = to_email
    msg.set_content(body_text)

    if export_bytes is None:
        export_bytes = b''
    if mime_type is None:
        mime_type = 'application/pdf'

    extension = export_format.lower()
    if extension == 'docx':
        filename = f'{resume_title.replace(" ", "_")}.docx'
        maintype = 'application'
        subtype = 'vnd.openxmlformats-officedocument.wordprocessingml.document'
    elif extension == 'html':
        filename = f'{resume_title.replace(" ", "_")}.html'
        maintype = 'text'
        subtype = 'html'
    elif extension == 'txt':
        filename = f'{resume_title.replace(" ", "_")}.txt'
        maintype = 'text'
        subtype = 'plain'
    elif extension == 'json':
        filename = f'{resume_title.replace(" ", "_")}.json'
        maintype = 'application'
        subtype = 'json'
    else:
        filename = f'{resume_title.replace(" ", "_")}.pdf'
        maintype = 'application'
        subtype = 'pdf'

    msg.add_attachment(export_bytes, maintype=maintype, subtype=subtype, filename=filename)

    mail_server = current_app.config.get('MAIL_SERVER', 'localhost')
    mail_port = current_app.config.get('MAIL_PORT', 587)
    mail_username = current_app.config.get('MAIL_USERNAME')
    mail_password = current_app.config.get('MAIL_PASSWORD')
    use_tls = current_app.config.get('MAIL_USE_TLS', True)
    use_ssl = current_app.config.get('MAIL_USE_SSL', False)

    if not mail_server or mail_server == 'localhost':
        return

    if use_ssl:
        server = smtplib.SMTP_SSL(mail_server, mail_port, timeout=10)
    else:
        server = smtplib.SMTP(mail_server, mail_port, timeout=10)
    try:
        if use_tls and not use_ssl:
            server.starttls()
        if mail_username and mail_password:
            server.login(mail_username, mail_password)
        server.send_message(msg)
    finally:
        server.quit()
