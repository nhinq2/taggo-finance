# Collaborative Task Manager

A secure, collaborative task management application with user authentication and team invitations.

## Features

### Authentication
- **Email/Password Login**: Secure authentication using Supabase Auth
- **User Registration**: Create new accounts with name and email
- **Automatic Profile Creation**: User profiles are created automatically on signup
- **Session Management**: Persistent sessions with automatic token refresh

### Task Management
- **Multiple Task Lists**: Organize tasks into different lists with custom colors
- **Task Details**: Add assignees, due dates, and tags to tasks
- **Privacy Controls**: Make lists private or shared with team members
- **Collapsible Lists**: Expand/collapse lists to manage screen space
- **Progress Tracking**: See completion status for each list

### Team Collaboration
- **User Invitations**: Invite team members via email
- **Invitation Tracking**: Monitor pending, accepted, and expired invitations
- **Team Directory**: View all registered team members
- **List Sharing**: Share specific lists with team members
- **Task Assignment**: Assign tasks to specific team members

### Security
- **Row Level Security (RLS)**: Database-level security ensures users can only access their own data
- **Authenticated Access**: All features require authentication
- **Secure Invitations**: Time-limited invitation tokens that expire after 7 days

## Getting Started

### First Time Setup

1. **Create an Account**
   - Click "Don't have an account? Sign up"
   - Enter your name, email, and password (min 6 characters)
   - Click "Create Account"

2. **Sign In**
   - Enter your email and password
   - Click "Sign In"

### Managing Team Members

1. Click the **"Team"** button in the top right
2. View the **Members** tab to see all registered users
3. Switch to the **Invitations** tab to:
   - Send new invitations by entering an email address
   - Track invitation status (Pending/Accepted/Expired)
   - View all previously sent invitations

When the invited user signs up with the invited email address, they'll automatically join your team and appear in the Members tab.

### Managing Tasks

1. **Create a List**
   - Click "Add New List"
   - Enter a name and press Enter

2. **Add Tasks**
   - Type in the task input field
   - Press Enter or click the "+" button

3. **Edit Tasks**
   - Click on any task to edit details
   - Assign to team members
   - Set due dates
   - Add tags
   - Click "Done" when finished

4. **Share Lists**
   - Click the lock/users icon next to a list name
   - Select "Shared"
   - Check team members to share with

5. **Complete Tasks**
   - Click the circle next to a task to mark it complete
   - Completed tasks show with a checkmark

## Database Schema

### Tables
- **profiles**: User profiles linked to auth.users
- **invitations**: Track email invitations with status
- **task_lists**: Task lists with owner and privacy settings
- **tasks**: Individual tasks with assignees and dates
- **tags**: Reusable tags for categorizing tasks
- **list_members**: Junction table for shared list access
- **task_tags**: Junction table linking tasks to tags

### Security

All tables have Row Level Security (RLS) enabled:
- Users can only view/edit their own lists
- Shared lists are visible to specified team members
- Tasks inherit access from their parent list
- Invitations can only be created and viewed by the inviter

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend**: Supabase
  - Authentication
  - PostgreSQL Database
  - Row Level Security
- **Hosting**: Can be deployed anywhere that supports Vite apps

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

The following environment variables are required:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

These are automatically configured in your Supabase project.
