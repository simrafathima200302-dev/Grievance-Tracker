## Packages
jwt-decode | Safely decode JWT tokens to quickly check expiry or role if needed

## Notes
- JWT Authentication: All API requests must include the `Authorization: Bearer <token>` header. A custom fetch wrapper (`lib/api.ts`) is implemented to handle this automatically.
- Token Storage: Tokens are stored in `localStorage` under the key `token`.
- Routing: The root route `/` automatically redirects to the appropriate dashboard based on the user's role (`student`, `admin`, or `staff`).
- Fonts: Using 'Plus Jakarta Sans' for display and 'DM Sans' for body text.
- Tailwind Config: Using CSS variables for colors to maintain consistency with Shadcn UI.
