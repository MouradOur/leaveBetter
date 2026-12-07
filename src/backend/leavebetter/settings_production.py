import os
import dj_database_url
from .settings import *  # noqa: F401, F403

DEBUG = False
SECRET_KEY = os.environ['SECRET_KEY']
ALLOWED_HOSTS = ['*']  # tighten to Railway domain after first deploy

DATABASES = {
    'default': dj_database_url.config(conn_max_age=600, ssl_require=True)
}

# Insert WhiteNoise after SecurityMiddleware
MIDDLEWARE.insert(1, 'whitenoise.middleware.WhiteNoiseMiddleware')  # noqa: F405
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'

CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOWED_ORIGINS = []  # frontend served from same origin — no CORS needed
