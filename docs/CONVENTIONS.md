# Conventions

- Use TypeScript strict mode. Keep runtime validation at input boundaries with Zod.
- Use kebab-case filenames, PascalCase React components/classes, camelCase functions and variables.
- Keep code comments and documentation comments in Vietnamese.
- Use `@starter/shared` for contracts used by both apps; avoid copying schemas.
- Keep API controllers thin. Use cases take plain values and a narrow repository port when persistence is involved.
- Return DTOs, never Sequelize model instances.
- Use Ant Design components directly unless a wrapper encodes a real shared convention or behavior.
- Add meaningful tests for validation, authorization, error mapping, and persistence changes.
- Do not add package dependencies before checking platform and existing packages.
