from django.urls import path
from .views import MapNeedsView, SubmitAidNeedView

urlpatterns = [
    path('needs/', SubmitAidNeedView.as_view(), name='submit-need'),
    path('needs/map/', MapNeedsView.as_view(), name='map-needs'),
]
