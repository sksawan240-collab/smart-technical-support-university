import smtplib
from email.message import EmailMessage
from app.config import settings
import random
import string

def generate_otp() -> str:
    return ''.join(random.choices(string.digits, k=6))

def send_email(to_email: str, subject: str, html_content: str):
    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = settings.SMTP_USER
    msg['To'] = to_email
    msg.set_content("Please enable HTML to view this email.")
    msg.add_alternative(html_content, subtype='html')

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
    except Exception as e:
        print(f"SMTP Error: {e}")

def get_welcome_email_template(name: str, ticket_id: str) -> str:
    return f"""
    <div style="background: #101828; color: white; padding: 40px; border-radius: 16px;">
        <h1 style="color: #3B82F6;">Welcome to STSU!</h1>
        <p>Hello {name}, your account is active.</p>
        <div style="background: #172554; padding: 20px; border-radius: 8px;">
            <h3>Your First Ticket</h3>
            <p style="font-size: 18px; font-weight: bold;">{ticket_id}</p>
        </div>
    </div>
    """