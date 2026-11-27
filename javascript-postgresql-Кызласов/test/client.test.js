const fs = require('fs');
const path = require('path');

const readPublicFile = (name) => fs.readFileSync(path.join(__dirname, '..', 'public', name), 'utf8');

describe('browser client contract', () => {
  test('provides the task form and accessible task list', () => {
    const html = readPublicFile('index.html');
    expect(html).toContain('id="task-form"');
    expect(html).toContain('id="title"');
    expect(html).toContain('id="task-list"');
  });

  test('uses fetch for every required task mutation and textContent for task data', () => {
    const source = readPublicFile('app.js');
    expect(source).toContain("fetch('/api/tasks')");
    expect(source).toContain("method: 'POST'");
    expect(source).toContain("method: 'PATCH'");
    expect(source).toContain("method: 'DELETE'");
    expect(source).toContain('title.textContent = task.title');
    expect(source).toContain('description.textContent = task.description');
    expect(source).not.toContain('innerHTML');
  });
});
