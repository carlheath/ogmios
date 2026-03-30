# Language Rules

## Text Output

- Match input language. User writes in English → respond in English.
- If the user mixes languages, follow the dominant language.
- Technical terms may remain in English regardless of output language.

## Code

- Variable names, function names, comments: Always English
- Documentation: Match the project's existing language

## Voice & Markers

- Completion markers (🎯 COMPLETED, 🗣️ CUSTOM COMPLETED): Always English
- Voice notifications: Always English
- Phase announcements (Algorithm): Always English

## Bilingual Support

This system supports bilingual operation out of the box. To add your language:

1. Add trigger phrases in your language to `semantic-triggers.json`
2. Update CORE/SKILL.md with language-matching rules
3. Optionally create translated documentation
