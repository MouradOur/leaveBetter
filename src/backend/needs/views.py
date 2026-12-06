from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import AidNeed
from .serializers import AidNeedSerializer, AidNeedMapSerializer


class SubmitAidNeedView(generics.CreateAPIView):
    serializer_class = AidNeedSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        need = serializer.save(reporter=request.user)
        return Response(
            {
                'message': 'Your aid need has been submitted and is waiting for moderation.',
                'need': AidNeedSerializer(need).data,
            },
            status=status.HTTP_201_CREATED,
        )


class MapNeedsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        active_statuses = [AidNeed.Status.VERIFIED, AidNeed.Status.IN_PROGRESS]
        needs = AidNeed.objects.filter(status__in=active_statuses)

        category = request.query_params.get('category')
        urgency = request.query_params.get('urgency')
        q = request.query_params.get('q')

        if category:
            needs = needs.filter(category=category)
        if urgency:
            needs = needs.filter(urgency=urgency)
        if q:
            needs = needs.filter(title__icontains=q) | needs.filter(description__icontains=q)

        serializer = AidNeedMapSerializer(needs, many=True)
        return Response(serializer.data)
