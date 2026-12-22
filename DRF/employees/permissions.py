from rest_framework.permissions import BasePermission

'''
class isAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.groups.filter(
                name='Admin'
            ).exists()
        )

class isHR(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.groups.filter(
                name='HR'
            ).exists()
        )

class isEmployee(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.groups.filter(
                name='Employee'
            ).exists()
        )
'''
class IsInRole(BasePermission):

    
    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        user_groups = request.user.groups.values_list(
            'name',
            flat=True
        )

        if view.action in ['list', 'retrieve']:
            allowed_groups = ['Admin', 'HR', 'Employee']

        elif view.action in ['create', 'update', 'partial_update']:
            allowed_groups = ['Admin', 'HR']

        elif view.action == 'destroy':
            allowed_groups = ['Admin']

        else:
            allowed_groups = []

        return any(
            group in allowed_groups
            for group in user_groups
        )

class IsAdmin(IsInRole):
    allowed_roles=['Admin']

class IsHR(IsInRole):
    allowed_roles=['HR']

class IsEmployee(IsInRole):
    allowed_roles=['Employee']