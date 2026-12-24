export const starterMarkdown = `# Moving the school site to a new server

Planned for **Friday 9 October 2026**, 22:00 to 23:30. The site is read only during the move.

## Before the move

- [x] Copy the database to the new server
- [x] Test sign in with a teacher and a parent account
- [ ] Post the notice on the home page
- [ ] Lower the DNS lifetime to 5 minutes

## Steps

| Time  | Step                      | Who    |
|:------|:--------------------------|:-------|
| 22:00 | Turn on read only mode    | Farhan |
| 22:10 | Copy files and database   | Nusrat |
| 22:50 | Point the domain          | Farhan |
| 23:10 | Check admissions and fees | Nusrat |

## Copying the database

\`\`\`bash
pg_dump --format=custom school > school.dump
pg_restore --dbname=school_new school.dump
\`\`\`

> If a check fails, point the domain back to the old server. Nothing there is deleted until Monday.
`
