import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, '.data');
const BACKUPS_DIR = path.resolve(ROOT_DIR, 'backups');

interface BackupFileEntry {
  relativePath: string;
  sizeBytes: number;
  sha256: string;
  contentBase64: string;
}

interface BackupArchive {
  schemaVersion: 1;
  createdAt: string;
  sourceDir: string;
  fileCount: number;
  files: BackupFileEntry[];
  archiveChecksum: string;
}

function sha256Buffer(buf: Buffer): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function computeArchiveChecksum(files: BackupFileEntry[]): string {
  const hash = crypto.createHash('sha256');
  for (const f of files) {
    hash.update(`${f.relativePath}:${f.sizeBytes}:${f.sha256}\n`);
  }
  return hash.digest('hex');
}

export function createBackupSnapshot(targetDir = BACKUPS_DIR): {
  backupPath: string;
  fileCount: number;
  checksum: string;
} {
  fs.mkdirSync(targetDir, { recursive: true, mode: 0o700 });

  const files: BackupFileEntry[] = [];
  if (fs.existsSync(DATA_DIR)) {
    const entries = fs.readdirSync(DATA_DIR).sort();
    for (const name of entries) {
      if (name.endsWith('.tmp')) continue;
      const fullPath = path.resolve(DATA_DIR, name);
      if (!fullPath.startsWith(DATA_DIR + path.sep)) continue;
      const stat = fs.lstatSync(fullPath);
      if (!stat.isFile() || stat.isSymbolicLink()) continue;
      const buf = fs.readFileSync(fullPath);
      files.push({
        relativePath: name,
        sizeBytes: buf.length,
        sha256: sha256Buffer(buf),
        contentBase64: buf.toString('base64'),
      });
    }
  }

  const archiveChecksum = computeArchiveChecksum(files);
  const archive: BackupArchive = {
    schemaVersion: 1,
    createdAt: new Date().toISOString(),
    sourceDir: '.data',
    fileCount: files.length,
    files,
    archiveChecksum,
  };

  const stamp = archive.createdAt.replace(/[:.]/g, '-');
  const backupPath = path.join(targetDir, `calander-q-backup-${stamp}.json`);
  fs.writeFileSync(backupPath, JSON.stringify(archive, null, 2), { encoding: 'utf8', mode: 0o600 });

  return {
    backupPath,
    fileCount: files.length,
    checksum: archiveChecksum,
  };
}

export function verifyAndTestRestore(backupPath: string, restoreDir: string): {
  ok: boolean;
  restoredFiles: number;
  checksum: string;
} {
  const raw = fs.readFileSync(backupPath, 'utf8');
  const archive = JSON.parse(raw) as BackupArchive;
  if (archive.schemaVersion !== 1 || !Array.isArray(archive.files)) {
    throw new Error('Unsupported backup archive format.');
  }

  const expectedArchiveChecksum = computeArchiveChecksum(archive.files);
  if (expectedArchiveChecksum !== archive.archiveChecksum) {
    throw new Error('Backup archive checksum mismatch — archive may be corrupted or tampered.');
  }

  const normalizedRestoreDir = path.resolve(restoreDir);
  fs.mkdirSync(normalizedRestoreDir, { recursive: true, mode: 0o700 });

  let restoredFiles = 0;
  for (const entry of archive.files) {
    if (
      !entry.relativePath ||
      entry.relativePath.includes('/') ||
      entry.relativePath.includes('\\') ||
      entry.relativePath.includes('..')
    ) {
      throw new Error(`Unsafe file entry in backup archive: ${entry.relativePath}`);
    }
    const buf = Buffer.from(entry.contentBase64, 'base64');
    if (buf.length !== entry.sizeBytes || sha256Buffer(buf) !== entry.sha256) {
      throw new Error(`Integrity check failed for ${entry.relativePath}`);
    }
    const dest = path.resolve(normalizedRestoreDir, entry.relativePath);
    if (!dest.startsWith(normalizedRestoreDir + path.sep)) {
      throw new Error('Restore destination escaped target directory.');
    }
    fs.writeFileSync(dest, buf, { mode: 0o600 });
    restoredFiles += 1;
  }

  return {
    ok: true,
    restoredFiles,
    checksum: expectedArchiveChecksum,
  };
}

// CLI execution
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename || '')) {
  const snapshot = createBackupSnapshot();
  console.log(`Backup created: ${snapshot.backupPath}`);
  console.log(`Files archived: ${snapshot.fileCount} | SHA-256: ${snapshot.checksum}`);

  if (process.argv.includes('--verify')) {
    const tmpRestore = path.join(BACKUPS_DIR, `_verify_${Date.now()}`);
    try {
      const result = verifyAndTestRestore(snapshot.backupPath, tmpRestore);
      console.log(`Restore verification PASSED (${result.restoredFiles} files verified).`);
    } finally {
      fs.rmSync(tmpRestore, { recursive: true, force: true });
    }
  }
}
