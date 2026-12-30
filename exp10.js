// Experiment 10: Verify MongoDB + Express project readiness for GitHub
// Checks for:
//   - Proper README.md
//   - .gitignore included (and ignoring node_modules)
//   - Clean folder structure
//   - Local Git repository status and push instructions

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = __dirname;
const IGNORED_DIRS = new Set(['node_modules', '.git']);

// Print clean directory tree (excluding node_modules and .git)
function printTree(dir, prefix = '') {
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !IGNORED_DIRS.has(entry.name))
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));

  entries.forEach((entry, index) => {
    const isLast = index === entries.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    console.log(`${prefix}${connector}${entry.name}${entry.isDirectory() ? '/' : ''}`);

    if (entry.isDirectory()) {
      printTree(path.join(dir, entry.name), prefix + (isLast ? '    ' : '│   '));
    }
  });
}

function checkRequirements() {
  console.log('=== Experiment 10: GitHub Readiness Check ===\n');

  const requiredFiles = ['README.md', '.gitignore', 'package.json', 'exp9.js'];
  let allPassed = true;

  for (const file of requiredFiles) {
    const exists = fs.existsSync(path.join(ROOT, file));
    console.log(`[${exists ? 'PASS' : 'FAIL'}] ${file} ${exists ? 'found' : 'missing'}`);
    if (!exists) allPassed = false;
  }

  // Verify .gitignore ignores node_modules
  const gitignorePath = path.join(ROOT, '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    const content = fs.readFileSync(gitignorePath, 'utf8');
    const ignoresModules = /node_modules/.test(content);
    console.log(
      `[${ignoresModules ? 'PASS' : 'FAIL'}] .gitignore ${ignoresModules ? 'excludes node_modules/' : 'does NOT exclude node_modules/'}`
    );
    if (!ignoresModules) allPassed = false;
  }

  // Print clean folder structure
  console.log('\n=== Clean Folder Structure ===');
  console.log(`${path.basename(ROOT)}/`);
  printTree(ROOT);

  // Check git status if Git is initialized
  console.log('\n=== Git Repository Status ===');
  if (fs.existsSync(path.join(ROOT, '.git'))) {
    try {
      const branch = execSync('git branch --show-current', { cwd: ROOT, encoding: 'utf8' }).trim();
      const status = execSync('git status --short', { cwd: ROOT, encoding: 'utf8' }).trim();
      const remotes = execSync('git remote -v', { cwd: ROOT, encoding: 'utf8' }).trim();

      console.log(`Branch: ${branch || '(unborn)'}`);
      console.log(`Remotes: ${remotes || 'None configured yet'}`);
      console.log(status ? `Pending changes:\n${status}` : 'Working tree clean.');
    } catch (err) {
      console.log('Could not read Git status:', err.message);
    }
  } else {
    console.log('[WARN] Git repository not initialized. Run: git init -b main');
  }

  console.log('\n=== Commands to Push to GitHub ===');
  console.log('  git add .');
  console.log('  git commit -m "Complete Node.js, Express, GraphQL, and MongoDB experiments"');
  console.log('  git branch -M main');
  console.log('  git remote add origin https://github.com/<your-username>/<your-repo>.git');
  console.log('  git push -u origin main');

  console.log(
    allPassed
      ? '\nResult: Project is clean and ready to push to GitHub.'
      : '\nResult: Some checks failed. Please fix the items marked [FAIL] above.'
  );
}

checkRequirements();
