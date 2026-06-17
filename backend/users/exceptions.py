"""
Samcomm Platform — Custom Exception Handler

Normalises all DRF error responses into the envelope defined in spec §8:

  {
    "success": false,
    "message": "Validation failed.",
    "errors": [
      { "field": "institutionId", "message": "..." }
    ]
  }

This prevents leaking internal framework error structures to clients.
"""

from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import ValidationError
from django.db import IntegrityError


def custom_exception_handler(exc, context):
    """
    Calls DRF's default handler first, then reshapes the response body.
    """
    response = exception_handler(exc, context)
    
    # Handle Django ValidationError
    if isinstance(exc, ValidationError):
        errors = []
        if hasattr(exc, 'message_dict'):
            for field, messages in exc.message_dict.items():
                for msg in messages:
                    errors.append({"field": field, "message": str(msg)})
        elif hasattr(exc, 'messages'):
            for msg in exc.messages:
                errors.append({"field": "general", "message": str(msg)})
        else:
            errors.append({"field": "general", "message": str(exc)})
        
        return Response({
            "success": False,
            "message": "Validation failed.",
            "errors": errors
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Handle IntegrityError (duplicate keys, etc.)
    if isinstance(exc, IntegrityError):
        return Response({
            "success": False,
            "message": "Database integrity error.",
            "errors": [{"field": "general", "message": str(exc)}]
        }, status=status.HTTP_409_CONFLICT)

    if response is None:
        # Unhandled exception — let Django's 500 handler deal with it.
        return None

    errors = []
    data = response.data

    if isinstance(data, dict):
        for field, messages in data.items():
            if field == "non_field_errors":
                field = "general"
            if isinstance(messages, list):
                for msg in messages:
                    errors.append({"field": field, "message": str(msg)})
            else:
                errors.append({"field": field, "message": str(messages)})
    elif isinstance(data, list):
        for msg in data:
            errors.append({"field": "general", "message": str(msg)})
    else:
        errors.append({"field": "general", "message": str(data)})

    # Determine appropriate message based on status code
    if response.status_code == 400:
        message = "Validation failed."
    elif response.status_code == 401:
        message = "Authentication required."
    elif response.status_code == 403:
        message = "Permission denied."
    elif response.status_code == 404:
        message = "Resource not found."
    else:
        message = "Request failed."

    response.data = {
        "success": False,
        "message": message,
        "errors": errors,
    }

    return response