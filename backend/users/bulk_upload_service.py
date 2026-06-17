import csv
from io import StringIO
from django.utils import timezone
from .models import User, BulkUploadHistory

class BulkUserUploadService:
    
    @staticmethod
    def process_bulk_upload(file_obj, admin_user):
        print("=== PROCESSING BULK UPLOAD ===")
        
        try:
            # Read the file
            content = file_obj.read().decode('utf-8')
            print(f"File content length: {len(content)}")
            
            # Parse CSV
            csv_reader = csv.DictReader(StringIO(content))
            rows = list(csv_reader)
            
            if not rows:
                return {'success': False, 'error': 'CSV file is empty'}
            
            print(f"Found {len(rows)} rows")
            print(f"Columns: {list(rows[0].keys())}")
            
            successful = 0
            failed = 0
            password_list = []
            
            for index, row in enumerate(rows):
                try:
                    username = row.get('username', '').strip()
                    email = row.get('email', '').strip()
                    first_name = row.get('first_name', '').strip()
                    last_name = row.get('last_name', '').strip()
                    phone = row.get('phone_number', '').strip()
                    
                    print(f"Processing row {index + 1}: {username}")
                    
                    if not username or not email:
                        print(f"  Skipped: missing username or email")
                        failed += 1
                        continue
                    
                    # Check for duplicates
                    if User.objects.filter(user_id=username).exists():
                        print(f"  Skipped: username already exists")
                        failed += 1
                        continue
                    
                    if User.objects.filter(email_id=email).exists():
                        print(f"  Skipped: email already exists")
                        failed += 1
                        continue
                    
                    # Generate password
                    password = f"{username}@{phone[-4:]}"
                    
                    # Create user with correct field names
                    user = User(
                        user_id=username,
                        email_id=email,
                        institution_id=admin_user.institution_id,
                        institution_name=admin_user.institution_name,
                        user_name=f"{first_name} {last_name}",
                        mobile_number=phone,  # Correct field name
                        role='user',
                        user_status='Active',
                        is_active=True,
                        cr_by=admin_user.user_id,
                        cr_date_time=timezone.now(),
                        password_reset_flag=True
                    )
                    user.set_password(password)
                    user.save()
                    
                    successful += 1
                    password_list.append({
                        'username': username,
                        'email': email,
                        'password': password
                    })
                    print(f"  Created user: {username}")
                    
                except Exception as e:
                    print(f"  Error: {str(e)}")
                    failed += 1
            
            # Save history
            BulkUploadHistory.objects.create(
                admin_user=admin_user,
                file_name=file_obj.name,
                total_records=len(rows),
                successful_records=successful,
                failed_records=failed,
                status='completed',
                institution_id=admin_user.institution_id
            )
            
            print(f"Done: {successful} successful, {failed} failed")
            
            return {
                'success': True,
                'total_records': len(rows),
                'successful': successful,
                'failed': failed,
                'generated_passwords': password_list
            }
            
        except Exception as e:
            print(f"Error: {str(e)}")
            import traceback
            traceback.print_exc()
            return {'success': False, 'error': str(e)}
import csv
from io import StringIO
from django.utils import timezone
from .models import User, BulkUploadHistory
from django.contrib.auth.hashers import make_password

class BulkUserUploadService:
    
    @staticmethod
    def process_bulk_upload(file_obj, admin_user):
        print("=== PROCESSING BULK UPLOAD ===")
        
        try:
            # Read the file
            content = file_obj.read().decode('utf-8')
            print(f"File content length: {len(content)}")
            
            # Parse CSV
            csv_reader = csv.DictReader(StringIO(content))
            rows = list(csv_reader)
            
            if not rows:
                return {'success': False, 'error': 'CSV file is empty'}
            
            print(f"Found {len(rows)} rows")
            print(f"Columns: {list(rows[0].keys()) if rows else 'None'}")
            
            successful = 0
            failed = 0
            password_list = []
            
            for index, row in enumerate(rows):
                try:
                    # Get values from CSV (handle different column names)
                    username = row.get('username', row.get('user_id', row.get('user_name', ''))).strip()
                    email = row.get('email', row.get('email_id', '')).strip()
                    first_name = row.get('first_name', row.get('fname', '')).strip()
                    last_name = row.get('last_name', row.get('lname', '')).strip()
                    phone = row.get('phone_number', row.get('mobile_number', row.get('phone', ''))).strip()
                    
                    print(f"Processing row {index + 1}: {username}")
                    
                    if not username or not email:
                        print(f"  Skipped: missing username or email")
                        failed += 1
                        continue
                    
                    # Check for duplicates
                    if User.objects.filter(username=username).exists():
                        print(f"  Skipped: username already exists")
                        failed += 1
                        continue
                    
                    if User.objects.filter(email=email).exists():
                        print(f"  Skipped: email already exists")
                        failed += 1
                        continue
                    
                    # Generate password
                    if phone and len(phone) >= 4:
                        password = f"{username}@{phone[-4:]}"
                    else:
                        password = f"{username}@123"
                    
                    # Create user with correct field names for your User model
                    user = User(
                        username=username,  # Try 'username' first
                        email=email,
                        institution_id=getattr(admin_user, 'institution_id', 'INST001'),
                        user_designation='USER',
                        is_active=True,
                    )
                    user.set_password(password)
                    user.save()
                    
                    successful += 1
                    password_list.append({
                        'username': username,
                        'email': email,
                        'password': password
                    })
                    print(f"  Created user: {username}")
                    
                except Exception as e:
                    print(f"  Error: {str(e)}")
                    failed += 1
            
            print(f"Done: {successful} successful, {failed} failed")
            
            return {
                'success': True,
                'total_records': len(rows),
                'successful': successful,
                'failed': failed,
                'generated_passwords': password_list
            }
            
        except Exception as e:
            print(f"Error: {str(e)}")
            import traceback
            traceback.print_exc()
            return {'success': False, 'error': str(e)}