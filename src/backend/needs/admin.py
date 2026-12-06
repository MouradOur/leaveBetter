from django.contrib import admin
from .models import AidCommitment, AidNeed, BlockedUser, Flag, ModerationLog

admin.site.register(AidNeed)
admin.site.register(ModerationLog)
admin.site.register(Flag)
admin.site.register(AidCommitment)
admin.site.register(BlockedUser)
