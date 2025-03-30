from datetime import datetime


def generate_datetime_now():
    now = datetime.now()
    return int(now.timestamp())
