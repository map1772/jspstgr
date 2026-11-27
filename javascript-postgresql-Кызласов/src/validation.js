function parseTaskId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateTaskInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be an object.' };
  }
  if (typeof body.title !== 'string' || !body.title.trim()) {
    return { error: 'Task title is required.' };
  }
  if (body.title.trim().length > 255) {
    return { error: 'Task title must be 255 characters or fewer.' };
  }
  if (body.description !== undefined && (typeof body.description !== 'string' || body.description.length > 2000)) {
    return { error: 'Description must be a string of 2000 characters or fewer.' };
  }
  return { value: { title: body.title.trim(), description: body.description || '' } };
}

module.exports = { parseTaskId, validateTaskInput };
