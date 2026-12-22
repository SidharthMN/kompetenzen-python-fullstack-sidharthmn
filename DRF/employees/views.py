from rest_framework.viewsets import ModelViewSet
from .models import Employee
from .serializers import EmployeeSerializer
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.permissions import IsAuthenticated
from .permissions import IsAdmin,IsHR,IsEmployee

# Create your views here.
class EmployeeViewSet(ModelViewSet):
    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]    
    #filtering
    filterset_fields = [
        'department',
        'designation'
    ]
    #searching
    search_fields = [
        'email',
        'department',
        'designation'
    ]
    #ordering
    ordering_fields = [
        'name',
        'salary',
        'joining_date',
        'department'
    ]
    #default ordering - for descending
    ordering = ['name']

    #permissions
'''
    def get_permissions(self):
        if self.action == 'list':
            permission_classes = [
                IsAdmin | IsHR | IsEmployee
            ]
        elif self.action == 'retrive':
                    permission_classes = [
                        IsAdmin | IsHR | IsEmployee
                    ]
        elif self.action == 'create':
                    permission_classes = [
                        IsAdmin | IsHR 
                    ]
        elif self.action == 'destroy':
                    permission_classes = [
                        IsAdmin
                    ]
        elif self.action in ['update','partial_update']:
                    permission_classes = [
                        IsAdmin | IsHR 
                    ]
        else:
                permission_classes=[IsAuthenticated]
        return [permission() for permission in permission_classes]
        '''