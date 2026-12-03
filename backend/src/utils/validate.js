const mongoose = require("mongoose");

const AVAILABILITY = ["hackathon", "project", "research", "quiz"];

const isObjectId = (value) =>
  typeof value === "string" && mongoose.Types.ObjectId.isValid(value);

const isEmail = (value) =>
  typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// Skill lists arrive from the client: keep them short, lower-case and unique.
const cleanSkills = (value) => {
  const list = Array.isArray(value) ? value : [value];
  const cleaned = list
    .filter((s) => typeof s === "string")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0 && s.length <= 40);
  return [...new Set(cleaned)].slice(0, 12);
};

// Only real web links: a "javascript:" URL in a profile link would run code
// in the browser of everyone who clicks it.
const cleanUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return undefined;
  let candidate = value.trim();
  if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

module.exports = { AVAILABILITY, isObjectId, isEmail, cleanSkills, cleanUrl };
