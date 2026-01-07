# PHP Backend Setup Guide

This application now uses a PHP backend instead of Supabase. Follow these steps to set it up.

## Prerequisites

- PHP 7.4 or higher
- MySQL/MariaDB database
- Web server (Apache/Nginx) or PHP built-in server

## Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE harob_adventures;
```

2. Update database credentials in `api.php`:
```php
$host = "localhost";
$db_user = "your_username"; 
$db_pass = "your_password";     
$db_name = "harob_adventures";
```

3. Initialize the database and create admin user:
   
   **Option A: Via Browser/API**
   Visit: `http://your-domain.com/api.php?action=init`
   
   **Option B: Via Command Line**
   ```bash
   curl http://localhost:8000/api.php?action=init
   ```
   
   This will create the `admins` table and the default admin user.

4. The backend will automatically create other tables when first accessed.

## Configuration

1. **Update JWT Secret** (IMPORTANT for production):
   Edit `api.php` and change:
   ```php
   $jwt_secret = "HAROB_SECRET_KEY_123_CHANGE_IN_PRODUCTION";
   ```
   Use a strong, random secret key in production.

2. **File Upload Directory**:
   The backend will create an `uploads/` directory automatically. Make sure it's writable:
   ```bash
   chmod 755 uploads
   ```

## Server Setup

### Option 1: PHP Built-in Server (Development)
```bash
php -S localhost:8000
```
Then access your app at `http://localhost:8000`

### Option 2: Apache
1. Place files in your web root (e.g., `/var/www/html`)
2. Ensure mod_rewrite is enabled
3. Access via your domain

### Option 3: Nginx
Configure Nginx to serve PHP files through PHP-FPM.

## Environment Variables

Create a `.env` file or update `vite.config.ts` to set:
```env
VITE_API_URL=http://localhost:8000/api.php
```

Or if using the same domain:
```env
VITE_API_URL=/api.php
```

## Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

**IMPORTANT**: 
- First, initialize the database by calling `/api.php?action=init`
- Then login with the default credentials
- Change the default password immediately after first login!

## Features

- ✅ JWT-based authentication
- ✅ Auto-creating database tables
- ✅ File uploads (stored in `uploads/` directory)
- ✅ Email notifications via SMTP
- ✅ CRUD operations for all content types
- ✅ Booking management
- ✅ Subscriber management
- ✅ AI plan tracking

## Email Configuration

Configure SMTP settings in the admin panel (Settings > Email):
- SMTP Server
- SMTP Port (587 for TLS, 465 for SSL)
- SMTP Username
- SMTP Password
- Admin Email (for notifications)

## Troubleshooting

1. **Database Connection Error**:
   - Check database credentials in `api.php`
   - Ensure MySQL is running
   - Verify database exists

2. **File Upload Fails**:
   - Check `uploads/` directory permissions
   - Ensure PHP `upload_max_filesize` is adequate

3. **CORS Errors**:
   - Update `$allowed_origin` in `api.php` if needed
   - Ensure frontend URL matches allowed origin

4. **Authentication Issues**:
   - Clear browser localStorage
   - Check JWT secret matches
   - Verify token expiration (default: 24 hours)

## Security Notes

- Change default admin password
- Use strong JWT secret in production
- Keep PHP and MySQL updated
- Use HTTPS in production
- Restrict file upload types if needed
- Regularly backup database

