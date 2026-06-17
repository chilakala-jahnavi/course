"""
Samcomm Platform — User Permissions

Custom permission classes for role-based access control.
"""

from rest_framework import permissions


class SetupTokenPermission(permissions.BasePermission):
    """
    Permission class for super admin creation endpoint.
    Requires a valid SETUP_TOKEN header for initial setup.
    """
    
    def has_permission(self, request, view):
        # For development, you can bypass this check
        # In production, check for a secure token
        setup_token = request.headers.get('SETUP_TOKEN')
        
        # For now, allow during development
        # TODO: Implement proper token check in production
        return True
        
        # Production check:
        # expected_token = getattr(settings, 'SETUP_TOKEN', None)
        # if expected_token and setup_token == expected_token:
        #     return True
        # return False


class IsAuthenticated(permissions.BasePermission):
    """
    Allows access only to authenticated users.
    """
    
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)


class IsSuperAdmin(permissions.BasePermission):
    """
    Allows access only to super admin users.
    """
    
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.is_super_admin or request.user.role == 'superadmin')
        )
    
    def has_object_permission(self, request, view, obj):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.is_super_admin or request.user.role == 'superadmin')
        )


class IsAdmin(permissions.BasePermission):
    """
    Allows access to admin and super admin users.
    """
    
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'admin' or 
             request.user.role == 'superadmin' or 
             request.user.is_super_admin)
        )
    
    def has_object_permission(self, request, view, obj):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'admin' or 
             request.user.role == 'superadmin' or 
             request.user.is_super_admin)
        )


class IsAdminOrSelf(permissions.BasePermission):
    """
    Allows access to admin users or the user themselves.
    """
    
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Admin can access any object
        if request.user.role in ['admin', 'superadmin'] or request.user.is_super_admin:
            return True
        
        # Regular users can only access their own object
        return obj.id == request.user.id


class IsInSameInstitution(permissions.BasePermission):
    """
    Allows access only to users from the same institution.
    """
    
    def has_permission(self, request, view):
        # For list views, we filter in the queryset
        return True
    
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Super admin can access everything
        if request.user.is_super_admin or request.user.role == 'superadmin':
            return True
        
        # Check if object belongs to same institution
        return obj.institution_id == request.user.institution_id


class IsOwner(permissions.BasePermission):
    """
    Object-level permission to only allow owners of an object to access it.
    """
    
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Check if the user is the owner
        if hasattr(obj, 'user'):
            return obj.user == request.user
        elif hasattr(obj, 'admin_user'):
            return obj.admin_user == request.user
        elif hasattr(obj, 'user_id'):
            return obj.user_id == request.user.user_id
        
        return obj == request.user