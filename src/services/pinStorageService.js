import { Directory, File, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'appreclamacoes.db';
const PHOTOS_FOLDER_NAME = 'pin-photos';

let databasePromise = null;

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS pins (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type_id TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          photo_uris TEXT NOT NULL DEFAULT '[]',
          latitude REAL NOT NULL,
          longitude REAL NOT NULL,
          created_at TEXT NOT NULL
        );
      `);
      return db;
    })();
  }

  return databasePromise;
}

async function persistPhotoUri(sourceUri, index) {
  try {
    const photosDir = new Directory(Paths.document, PHOTOS_FOLDER_NAME);
    if (!photosDir.exists) {
      photosDir.create({ idempotent: true, intermediates: true });
    }

    const sourceFile = new File(sourceUri);
    const extension = sourceFile.extension || '.jpg';
    const fileName = `pin_${Date.now()}_${index}${extension}`;
    const destinationFile = new File(photosDir, fileName);

    await sourceFile.copy(destinationFile);
    return destinationFile.uri;
  } catch {
    return sourceUri;
  }
}

function parsePhotoUris(rawValue) {
  try {
    const parsed = JSON.parse(rawValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapRowToPin(row) {
  return {
    id: row.id,
    typeId: row.type_id,
    description: row.description ?? '',
    photoUris: parsePhotoUris(row.photo_uris),
    latitude: row.latitude,
    longitude: row.longitude,
    createdAt: row.created_at,
  };
}

export async function getAllPins() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT * FROM pins ORDER BY id DESC;');
  return rows.map(mapRowToPin);
}

export async function createPin({
  typeId,
  description = '',
  photoUris = [],
  latitude,
  longitude,
  createdAt,
}) {
  const persistedPhotos = await Promise.all(
    photoUris.map((uri, index) => persistPhotoUri(uri, index))
  );

  const db = await getDatabase();
  const cleanDescription = description.trim();
  const result = await db.runAsync(
    `INSERT INTO pins (type_id, description, photo_uris, latitude, longitude, created_at)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [
      typeId,
      cleanDescription,
      JSON.stringify(persistedPhotos),
      latitude,
      longitude,
      createdAt,
    ]
  );

  return {
    id: result.lastInsertRowId,
    typeId,
    description: cleanDescription,
    photoUris: persistedPhotos,
    latitude,
    longitude,
    createdAt,
  };
}

export async function deletePin(id) {
  const db = await getDatabase();
  const existing = await db.getFirstAsync('SELECT photo_uris FROM pins WHERE id = ?;', [id]);

  if (existing) {
    const photosDir = new Directory(Paths.document, PHOTOS_FOLDER_NAME);
    const uris = parsePhotoUris(existing.photo_uris);

    for (const uri of uris) {
      if (uri.startsWith(photosDir.uri)) {
        try {
          const file = new File(uri);
          if (file.exists) {
            file.delete();
          }
        } catch {
        }
      }
    }
  }

  await db.runAsync('DELETE FROM pins WHERE id = ?;', [id]);
}
