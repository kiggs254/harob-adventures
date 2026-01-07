# Migration Summary: Supabase to PHP Backend

## What Changed

The application has been successfully migrated from Supabase to a PHP backend. All database operations, authentication, and file uploads now go through the PHP API.

## Files Created

1. **`api.php`** - Main PHP backend API with all endpoints
   - Authentication (JWT-based)
   - CRUD operations
   - File uploads
   - Email notifications
   - Auto-creating database tables

2. **`lib/apiClient.ts`** - New API client replacing Supabase client
   - Handles all API communication
   - Manages authentication tokens
   - Provides clean interface for all operations

3. **`BACKEND_SETUP.md`** - Setup instructions for the PHP backend

## Files Modified

1. **`context/DataContext.tsx`**
   - Replaced all Supabase calls with PHP API calls
   - Removed realtime subscriptions (replaced with polling)
   - Updated all CRUD operations

2. **`pages/Admin.tsx`**
   - Updated authentication to use PHP backend
   - Removed Supabase auth dependencies
   - Updated password change functionality

3. **`lib/storageService.ts`**
   - Added PHP backend file upload support
   - Removed Supabase storage dependency

4. **`vite.config.ts`**
   - Added VITE_API_URL environment variable support

## Key Differences

### Authentication
- **Before**: Supabase Auth with email/password
- **After**: JWT tokens stored in localStorage
- Default credentials: `admin` / `admin123`

### Database
- **Before**: Supabase PostgreSQL
- **After**: MySQL/MariaDB (auto-creates tables)

### File Storage
- **Before**: Supabase Storage buckets
- **After**: Local `uploads/` directory

### Realtime Updates
- **Before**: Supabase realtime subscriptions
- **After**: Polling every 10 seconds (when authenticated)

## Environment Variables

Add to your `.env` file:
```env
VITE_API_URL=/api.php
# Or for different domain:
# VITE_API_URL=http://your-api-domain.com/api.php
```

## Next Steps

1. Set up MySQL database (see `BACKEND_SETUP.md`)
2. Update database credentials in `api.php`
3. Change JWT secret in `api.php` for production
4. Ensure `uploads/` directory is writable
5. Configure SMTP settings in admin panel
6. Change default admin password

## Testing

1. Start PHP server: `php -S localhost:8000`
2. Build frontend: `npm run build`
3. Test login with: `admin` / `admin123`
4. Verify CRUD operations work
5. Test file uploads

## Notes

- The backend auto-creates database tables on first use
- All Supabase dependencies remain in `package.json` but are no longer used
- You can remove `@supabase/supabase-js` if desired
- The `lib/supabaseClient.ts` file is no longer used but kept for reference

