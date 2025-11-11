# Contributing to TypeScript PlantUML Generator

Thank you for your interest in contributing! This is an academic project, but we welcome contributions from the community.

## 🎓 Academic Context

This project was developed as part of a software engineering course at Biopark University. While it started as an academic exercise, we're committed to maintaining and improving it as an open-source tool.

## 🤝 How to Contribute

### Reporting Issues

- **Check existing issues** first to avoid duplicates
- **Use issue templates** when creating new issues
- **Be specific**: Include error messages, environment details, and steps to reproduce
- **Examples welcome**: Show us your entity files and expected behavior

### Suggesting Features

- **Check the roadmap** in CHANGELOG.md to see if it's planned
- **Explain the use case**: Why would this feature be valuable?
- **Consider compatibility**: How would it work with different ORMs/frameworks?
- **Think about configuration**: Should it be opt-in or opt-out?

### Submitting Pull Requests

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes**
4. **Test thoroughly**: Run the example project
5. **Update documentation**: If you change behavior, update the docs
6. **Commit with clear messages**: Follow conventional commits format
7. **Push and create a PR**: Describe what you changed and why

## 📝 Code Style

### JavaScript Style Guide

- **Use Node.js built-in modules**: `node:fs`, `node:path`, `node:child_process`
- **Prefer `const`** over `let` when possible
- **Use template literals** for string concatenation
- **Descriptive variable names**: `entityFiles` not `files`
- **JSDoc comments** for functions
- **Consistent indentation**: 2 spaces

### Good Example

```javascript
/**
 * Extract class name from TypeScript file content
 * @param {string} content - File content
 * @returns {string|null} Class name or null if not found
 */
function extractClassName(content) {
  const classMatch = content.match(/export\s+(?:abstract\s+)?class\s+(\w+)/);
  return classMatch ? classMatch[1] : null;
}
```

### Documentation Style

- **Clear headings**: Use proper markdown hierarchy
- **Code examples**: Show actual code, not pseudo-code
- **Explanations**: Don't assume knowledge - explain concepts
- **Visual aids**: Use diagrams when helpful
- **Cross-references**: Link to related sections

## 🧪 Testing Your Changes

### Manual Testing Checklist

- [ ] Run `npm install` successfully
- [ ] Generate diagrams with `npm run generate`
- [ ] Verify output in `docs/uml/`
- [ ] Check that relationships are correct
- [ ] Test with your own entity files
- [ ] Verify no errors in console
- [ ] Check generated PlantUML syntax is valid

### Test with Different Scenarios

- **Single entity file**: Does it work?
- **Multiple entities**: Are all included?
- **Complex relationships**: ManyToMany, self-referencing?
- **Multi-line decorators**: Properly detected?
- **Nested folders**: Recursive search working?
- **Empty modules**: Handles gracefully?

## 🐛 Bug Fixes

When fixing bugs:

1. **Reproduce the bug** first
2. **Write a test case** if possible
3. **Fix the root cause**, not symptoms
4. **Verify the fix** with multiple scenarios
5. **Document the fix** in CHANGELOG.md
6. **Add prevention** if it's a common mistake

## ✨ New Features

When adding features:

1. **Discuss first** - Open an issue to discuss the approach
2. **Keep it focused** - One feature per PR
3. **Maintain backward compatibility** when possible
4. **Add configuration** if it changes default behavior
5. **Update all documentation** - README, guides, and inline comments
6. **Add examples** showing the new feature in action

## 📚 Documentation

Good documentation is as important as code:

- **Update README.md** for new features or changed behavior
- **Update guides** - Quick Start, Comprehensive, or Scripts README as needed
- **Add examples** - Show don't tell
- **Explain rationale** - Why was this decision made?
- **Keep it current** - Remove outdated information

## 🔄 Review Process

1. **Automated checks**: Code must pass any CI checks
2. **Manual review**: Maintainers will review code and documentation
3. **Discussion**: We may ask questions or request changes
4. **Approval**: Once approved, we'll merge your PR
5. **Release**: Changes are included in the next release

## 🎯 Priority Areas

We're especially interested in contributions in these areas:

### High Priority
- Support for other ORMs (Prisma, Sequelize, Mikro-ORM)
- Improved error messages and validation
- Performance optimizations
- Cross-platform compatibility improvements

### Medium Priority
- Inheritance relationship detection (`extends`)
- Configuration file support
- Watch mode for automatic regeneration
- CLI tool with interactive mode

### Low Priority
- PNG/SVG export automation
- Integration with documentation tools
- Custom styling options
- Extended decorator support

## ❓ Questions?

- **Open a discussion**: Use GitHub Discussions for questions
- **Check existing docs**: Answer might be in the guides
- **Be patient**: This is maintained by students with limited time

## 📜 Code of Conduct

### Our Standards

- **Be respectful**: Treat everyone with respect
- **Be constructive**: Criticism should be helpful
- **Be patient**: We're all learning
- **Be inclusive**: Welcome people of all backgrounds
- **Be professional**: Keep discussions focused on the project

### Unacceptable Behavior

- Harassment or discrimination of any kind
- Trolling or insulting comments
- Spam or self-promotion
- Publishing others' private information

## 🙏 Recognition

Contributors will be recognized in:

- README.md contributors section
- Release notes for their contributions
- GitHub contributors page

## 📋 Pull Request Template

When opening a PR, please include:

```markdown
## Description
[What does this PR do?]

## Motivation
[Why is this change needed?]

## Changes
- [List of changes]

## Testing
- [ ] Tested with example project
- [ ] Tested with own entity files
- [ ] Documentation updated
- [ ] CHANGELOG.md updated

## Screenshots (if applicable)
[Show the before/after]

## Related Issues
Fixes #[issue number]
```

## 🚀 Release Process

1. Update version in `package.json`
2. Update `CHANGELOG.md` with new version
3. Create a git tag: `git tag v1.x.x`
4. Push tag: `git push origin v1.x.x`
5. Create GitHub release with notes

---

Thank you for contributing to making TypeScript PlantUML Generator better! 🎉
