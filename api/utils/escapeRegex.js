/**
 * Escape a user-supplied string so it can be safely embedded in a RegExp.
 * Prevents crashes on input like "(" and regex-based query injection.
 */
const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = escapeRegex;
