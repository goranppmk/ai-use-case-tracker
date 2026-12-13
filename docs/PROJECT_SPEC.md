AI Use-Case Tracker: Project Spec
AI Implementers Academy · Dec 7, 2026
Overview
Build and deploy a web app where employees log the ways they use AI at work and a manager reviews
them. The app shows how many hours per week AI saves the company, by tool and by department.
The project practices what we covered in the module: building with Claude Code, writing a CLAUDE.md
and a custom skill, working with Git branches and pull requests, and deploying a Supabase-backed app
on Netlify for free.
Roles
The app has two roles. Every new sign-up becomes an employee. The manager role is set by hand in the
Supabase dashboard and can never be chosen by the user.
Role Can do
Employee Sign up, log in, create use cases, see, edit and delete only their own use cases, see the
status and manager comment on their own use cases
Manager Everything an employee can do, plus see all use cases, filter them, change their
status, add a comment, and see the dashboard
Required features
These features make up the basic version. All of them must work on the live link.
Authentication
• Sign up and log in with email and password (Supabase Auth). Log out.
• Pages behind login redirect to the login page when the user is not logged in
Employee: My use cases
• A list of the logged-in user's own use cases, newest first, showing title, AI tool, hours saved per
week and status
• A form to create a use case with these fields:
o Title (required)
o Problem it solves (required, multi-line text)
o AI tool used (dropdown: ChatGPT, Claude, Copilot, Gemini, Other)
o Department (dropdown, loaded from the database)
o Hours saved per week (number, 0 or more)
• Edit and delete their own use cases
• New use cases start with status Idea. The employee sees the status and the manager comment
but cannot change them
Manager: Review
• A list of all use cases from all employees, with the author's name
• Filters by status and by department
• Change the status of a use case: Idea, Testing, In use, Rejected
• Add or edit a short manager comment
Manager: Dashboard
• Total hours saved per week, counting only use cases with status In use
• Number of use cases per status
• Hours saved per week by department
• The most used AI tools
Charts are optional. Numbers in cards or a simple table are enough.
Other
• At least 10 sample use cases across at least 3 departments, so the dashboard shows real
numbers
• A footer link to the project's GitHub repository
Data model
Use three tables in Supabase. You may add columns, but keep these names so everyone in class speaks
the same language.
departments
Column Type Notes
id uuid Primary key
name text For example Sales, Marketing,
Finance, HR, IT
profiles
Column Type Notes
id uuid Primary key, references
auth.users
full_name text Entered at sign-up
department_id uuid References departments
role text employee or manager, default
employee
created_at timestamptz Default now()
use_cases
Column Type Notes
id uuid Primary key
user_id uuid References profiles, the author
title text Required
problem text Required
ai_tool text ChatGPT, Claude, Copilot,
Gemini or Other
department_id uuid References departments
hours_saved_per_week numeric 0 or more
status text Idea, Testing, In use or Rejected,
default Idea
manager_comment text Optional, written by the
manager
created_at timestamptz Default now()
updated_at timestamptz Updated on every change
Save the SQL for the schema, the trigger and the RLS policies in the repository under supabase/
migrations/, so the database can be rebuilt from the code.
Security
The security rules live in the database, not in the frontend. Hiding a button is not security: if the
database allows it, anyone can do it from the browser console.
• Row Level Security is turned on for every table
• Employees can read, create, edit and delete only their own use cases
• Employees cannot change status or manager_comment, even on their own rows. Row Level
Security works per row, not per column, so use a trigger or a database function for this. Ask
Claude Code to explain the options before it writes one
• Managers can read all use cases and update status and manager_comment
• Users cannot change their own role. New profiles always get role employee
• All logged-in users can read departments
• The frontend uses only the Supabase anon (publishable) key. The service_role key never goes
into the frontend code, the repository or Netlify
Test every rule. Log in as an employee and try to read another employee's use case and to change your
own status. Both must fail.
Workflow requirements
Build the project with Claude Code, not Lovable.
CLAUDE.md
• Create it at the start of the project, before the first feature
• Describe the stack, the folder structure, the table names, the commands to run the app locally,
and the rules Claude Code must follow
• Update it when the project changes
Git and GitHub
• One GitHub repository for the project
• The main branch must always be deployable
• Each feature gets its own branch, for example feature/auth, feature/use-case-form,
feature/manager-review, feature/dashboard
• Each branch is merged into main through a pull request on GitHub
• Commit often, with messages that say what changed
• .env is in .gitignore. Commit a .env.example with the variable names and no values
Custom skill
• Write at least one custom skill in .claude/skills/<skill-name>/SKILL.md
• It must describe a task you repeat in this project, for example new-dashboard-card (add a
dashboard number following the project's conventions) or add-ai-tool (add a new tool to the
dropdown, the database and the dashboard)
• Use it at least once while building the project, and commit it to the repository
Stack and hosting
Everything runs on free tiers. The recommended stack is Vite + React + supabase-js, with Tailwind for
styling. Plain HTML and JavaScript is also acceptable.
Netlify
• Connect the Netlify site to the GitHub repository, so every merge into main deploys
automatically
• Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY as environment variables in the Netlify
site settings
• Add a public/_redirects file with the line /* /index.html 200. Without it, refreshing any
page other than the home page returns a 404
Supabase
• In Authentication settings, set the Site URL to your Netlify URL
• Turn off email confirmation for this project, so the grader can sign up and log in right away
• Free Supabase projects are paused after about a week without activity. Make sure the project
is active when you submit and until the project is graded
Stretch goals
These are optional and do not affect the grade.
1. Auto-categorization with a Supabase Edge Function
• Add a category column to use_cases
• Write an Edge Function categorize-use-case that receives the title and problem, calls an LLM
API (Claude or OpenAI) and returns one category from a fixed list: Writing, Analysis, Customer
support, Coding, Research, Automation, Other
• Call it after a use case is created and save the result in the category column
• Store the LLM API key as a Supabase secret (supabase secrets set). It must never appear in
the frontend or the repository
• Deploy the function with the Supabase CLI (supabase functions deploy) and keep its code in
supabase/functions/
• Show the number of use cases per category on the dashboard
2. Screenshot attachment
• Employees can attach one image to a use case
• Store it in a private Supabase Storage bucket, with policies so only the author and managers can
view it
Submission and evaluation
Submit one link on the platform: the live Netlify URL of your app. The grade is 1 if the app works and 0 if
it does not.
The login page must show the email and password of a demo manager account, so the grader can test
both roles. The grader creates their own employee account through sign-up.
The app works when every check below passes. Run them yourself in a private browser window before
you submit.
The URL opens over https and the login page loads without errors
A new user can sign up, log in and log out
As an employee, a new use case can be created and appears in My use cases with status Idea
The employee can edit and delete their own use case
The employee does not see use cases created by other users
The demo manager can log in and sees all use cases, including the grader's
The manager can filter by status and department, change a status and add a comment
Back in the employee account, the new status and comment are visible
The dashboard shows numbers that match the data
Refreshing any page does not return a 404
The footer links to the GitHub repository
Suggested order of work
Deploy early and deploy often. A problem found on Netlify on day one is easier to fix than on the last
evening.
1. Create the Supabase project and turn off email confirmation
2. Create the GitHub repository, open the folder in Claude Code and write the CLAUDE.md together
with it
3. Ask Claude Code to plan the schema and the RLS policies. Read the plan, then let it write the
migration and run it in the Supabase SQL editor
4. On feature/auth, build sign-up, login and logout. Merge through a pull request and deploy to
Netlify right away
5. On feature/use-case-form, build My use cases with create, edit and delete
6. Create the manager account and set its role in the Supabase dashboard
7. On feature/manager-review, build the review list, filters, status change and comment
8. Write your custom skill, then use it on feature/dashboard to add the dashboard numbers
9. Add the sample data and the footer link to the repository
10. Run the evaluation checklist in a private browser window, fix what fails, and submit the link