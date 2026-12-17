import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { describe, expect, it } from 'vitest';

import { initProject, runDoctor, runScan, verifyProject } from '../src/application/commands.js';

describe('Engineering Guardian commands', () => {
  it('initializes config and agent instructions in a target directory', () => {
    const target = mkdtempSync(join(tmpdir(), 'guardian-init-'));
    try {
      writeFileSync(join(target, 'package.json'), JSON.stringify({ name: 'test-app' }), 'utf8');
      expect(existsSync(join(target, '.guardian'))).toBe(false);
      const result = initProject(target);
      expect(result.configPath).toBe(join(target, '.guardian', 'config.json'));
      expect(result.agentsPath).toBe(join(target, 'AGENTS.md'));
      const config = readFileSync(result.configPath, 'utf8');
      const agents = readFileSync(result.agentsPath, 'utf8');
      expect(JSON.parse(config).version).toBe(1);
      expect(agents).toContain('ENGINEERING_GUARDIAN:START');
      initProject(target);
      expect(readFileSync(result.configPath, 'utf8')).toBe(config);
      expect(readFileSync(result.agentsPath, 'utf8')).toBe(agents);
    } finally {
      rmSync(target, { recursive: true, force: true });
    }
  });

  it('detects basic project metadata', () => {
    const result = runDoctor(process.cwd());
    expect(result.output).toContain('Engineering Guardian doctor');
    expect(result.project).toBeDefined();
  });

  it('returns scan summary object', () => {
    const result = runScan(process.cwd());
    expect(result.summary.total).toBeGreaterThanOrEqual(0);
    expect(result.summary.bySeverity).toBeDefined();
  });

  it('returns verification status', () => {
    const result = verifyProject(process.cwd());
    expect(result.status).toMatch(/detected|scripts/i);
  });
});
