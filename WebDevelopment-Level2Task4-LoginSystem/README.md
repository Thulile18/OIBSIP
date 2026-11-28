# Login Authentication System

Level 2, Task 4 of the Web Development & Designing track.

A front-end authentication system (Option A) built with HTML5, CSS3 and vanilla JavaScript.

## Features
- Registration with username/email and password
- Password rules: at least 8 characters and 1 number
- Duplicate username/email check
- Login with a generic error message (does not reveal which field is wrong)
- Protected dashboard that redirects to the login page without a session
- Logout button that clears the session
- Passwords are salted and hashed with SHA-256 (Web Crypto API), never stored as plain text
- No empty form submissions

## Important note
This is a learning project. Accounts are saved in the browser's localStorage, so anyone with access to the browser could read the stored data. A real app checks passwords on a server and uses a slow hash such as bcrypt.

## How to run
Open index.html over https (for example on GitHub Pages).
