"""
Samcomm Platform — Custom Authentication Backend

Supports authentication with institution_id for multi-institution setups.
"""

from django.contrib.auth.backends import BaseBackend
from django.contrib.auth import get_user_model

User = get_user_model()


class InstitutionBackend(BaseBackend):
    """
    Custom authentication backend that supports institution_id.
    
    This backend allows users to authenticate using:
    - user_id + password (for users with unique user_ids)
    - user_id + institution_id + password (for users with duplicate user_ids across institutions)
    """
    
    def authenticate(self, request, user_id=None, password=None, **kwargs):
        """
        Authenticate a user based on user_id, password, and optionally institution_id.
        """
        institution_id = kwargs.get('institution_id')
        
        if not user_id or not password:
            return None
        
        try:
            if institution_id:
                # Authenticate with institution (for super admins or users in specific institution)
                user = User.objects.get(
                    user_id=user_id,
                    institution_id=institution_id,
                    user_status=User.UserStatus.ACTIVE
                )
            else:
                # Try without institution (for users with globally unique user_ids)
                # This works for students with ST-prefixed IDs
                user = User.objects.get(user_id=user_id, user_status=User.UserStatus.ACTIVE)
            
            # Check password
            if user.check_password(password):
                return user
                
        except User.DoesNotExist:
            return None
        except User.MultipleObjectsReturned:
            # Multiple users with same ID across different institutions
            # Return None to force client to provide institution_id
            return None
        
        return None
    
    def get_user(self, user_id):
        """
        Get user by primary key (UUID).
        """
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None