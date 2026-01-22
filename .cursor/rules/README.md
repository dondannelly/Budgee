# Cursor Rules Structure

This directory contains development standards and rules for the Budget App project.

## Directory Structure

### `/core/`
Core application standards that apply broadly:
- **budget-core.mdc** - Core budgeting app standards (financial data integrity, user isolation, period organization)

### `/framework/`
Framework-specific standards:
- **typescript.mdc** - TypeScript development standards and best practices
- **nextjs-app-router.mdc** - Next.js 16 App Router patterns and standards

### `/integration/`
Third-party integration standards:
- **supabase.mdc** - Supabase integration patterns and best practices

### `/archive/`
Archived rules (no longer in use):
- Old AI agent development rules (moved from `/domain/`)
- Old base agentic and DevOps rules (moved from `/core/`)

### Root Level
- **project-management.mdc** - Project management and progress tracking standards

## Rule Priority

Rules are loaded by priority (lower numbers = higher priority):
1. **project-management.mdc** (priority: 5) - Project workflow
2. **budget-core.mdc** (priority: 10) - Core app standards
3. **typescript.mdc** (priority: 20) - TypeScript standards
4. **nextjs-app-router.mdc** (priority: 20) - Next.js patterns
5. **supabase.mdc** (priority: 25) - Supabase integration

## Dependencies

- `typescript.mdc` depends on `core/budget-core.mdc`
- `nextjs-app-router.mdc` depends on `core/budget-core.mdc`
- `supabase.mdc` depends on `core/budget-core.mdc`

## Usage

These rules guide AI-assisted development in Cursor, ensuring:
- Consistent code patterns
- Security best practices
- Proper financial data handling
- User data isolation
- Type safety and error handling

