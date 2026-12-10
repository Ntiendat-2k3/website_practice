# Enterprise dashboard design system

UI UX Pro Max was applied with the query `enterprise SaaS dashboard modern minimal professional` and a Next.js layout query. The matched direction was Minimalism & Swiss Style: a clear grid, restrained motion, strong focus visibility, and low visual noise. The requested Be Vietnam Pro font takes precedence over the skill's generic font pairing.

| Token | Light value | Use |
| --- | --- | --- |
| Primary | `#2563eb` | Primary actions, focus, information |
| Background | `#f8fafc` | Page canvas |
| Card | `#ffffff` | Content panels |
| Text | `#1e293b` | Main content |
| Border | `#e2e8f0` | Separation |
| Success | `#15803d` | Positive state |
| Warning | `#b45309` | Attention |
| Error | `#dc2626` | Destructive/error |

Dark mode uses Ant Design's dark algorithm, with the same primary hue and semantic status colors. Ant Design `ConfigProvider` is the implementation source for typography, radius, spacing, and component tokens. Do not repeat token values in each page. The CSS module controls layout measurements only.

Spacing follows a 4 px unit with a 16/24/32 px section rhythm. Buttons and inputs use 40 px control height on desktop. The sidebar is 240 px expanded or 76 px collapsed; below 768 px it becomes a drawer. Text contrast should be checked against the rendered light and dark surfaces before changing colors. Icons are from Lucide, icon-only controls have accessible names, and reduced-motion users do not receive nonessential animation.

The `/design-system` route is a practical showcase for actions, forms, feedback, loading, modal, status tags, and Monaco Editor. It is intended for visual QA at 375 px, 768 px, 1024 px, and 1440 px after dependencies are installed.
