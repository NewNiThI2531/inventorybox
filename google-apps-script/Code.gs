const SHEETS = {
  items: [
    "id",
    "name",
    "category",
    "quantity",
    "unit",
    "unitsPerPack",
    "packUnit",
    "sizeValue",
    "sizeUnit",
    "price",
    "paidPrice",
    "priceNote",
    "rating",
    "status",
    "note",
    "barcode",
    "imageUrl",
    "imageFileId",
    "created_at",
    "updated_at",
  ],
  notes: [
    "id",
    "type",
    "title",
    "content",
    "category",
    "status",
    "priority",
    "dueDate",
    "dueTime",
    "remindAt",
    "created_at",
    "updated_at",
  ],
  expenses: [
    "id",
    "date",
    "title",
    "amount",
    "category",
    "paymentMethod",
    "merchant",
    "note",
    "created_at",
    "updated_at",
  ],
  bills: [
    "id",
    "name",
    "amount",
    "dueDate",
    "category",
    "status",
    "note",
    "attachmentFileId",
    "attachmentUrl",
    "created_at",
    "updated_at",
  ],
  running: [
    "id",
    "date",
    "title",
    "runType",
    "distanceKm",
    "durationMinutes",
    "pace",
    "zone",
    "route",
    "note",
    "created_at",
    "updated_at",
  ],
  workouts: [
    "id",
    "date",
    "dayOfWeek",
    "workoutType",
    "title",
    "durationMinutes",
    "status",
    "note",
    "created_at",
    "updated_at",
  ],
};

const NUMBER_FIELDS = new Set([
  "quantity",
  "unitsPerPack",
  "sizeValue",
  "price",
  "paidPrice",
  "rating",
  "amount",
  "distanceKm",
  "durationMinutes",
]);

function doPost(event) {
  try {
    const payload = JSON.parse(event.postData.contents || "{}");
    verifySecret(payload.secret);

    if (payload.action === "upload") {
      return jsonResponse({
        ok: true,
        data: uploadFile(payload.file),
      });
    }

    const sheetName = payload.sheet;
    const headers = SHEETS[sheetName];

    if (!headers) {
      throw new Error("Unknown sheet: " + sheetName);
    }

    const sheet = getOrCreateSheet(sheetName, headers);

    if (payload.action === "list") {
      return jsonResponse({
        ok: true,
        data: listRows(sheet, headers),
      });
    }

    if (payload.action === "create") {
      return jsonResponse({
        ok: true,
        data: createRow(sheet, headers, payload.row || {}),
      });
    }

    if (payload.action === "update") {
      return jsonResponse({
        ok: true,
        data: updateRow(sheet, headers, payload.id, payload.patch || {}),
      });
    }

    if (payload.action === "delete") {
      return jsonResponse({
        ok: true,
        data: deleteRow(sheet, payload.id),
      });
    }

    throw new Error("Unknown action: " + payload.action);
  } catch (error) {
    return jsonResponse({
      ok: false,
      message: error.message,
    });
  }
}

function verifySecret(secret) {
  const expected = PropertiesService.getScriptProperties().getProperty("SCRIPT_SECRET");

  if (!expected || secret !== expected) {
    throw new Error("Unauthorized");
  }
}

function getSpreadsheet() {
  const sheetId = PropertiesService.getScriptProperties().getProperty("SHEET_ID");

  if (!sheetId) {
    throw new Error("Missing SHEET_ID script property");
  }

  return SpreadsheetApp.openById(sheetId);
}

function getOrCreateSheet(sheetName, headers) {
  const spreadsheet = getSpreadsheet();
  const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
  const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const hasHeaders = firstRow.some(Boolean);

  if (!hasHeaders) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  } else if (firstRow.join("|") !== headers.join("|")) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function listRows(sheet, headers) {
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    return [];
  }

  return sheet
    .getRange(2, 1, lastRow - 1, headers.length)
    .getValues()
    .filter((row) => row.some((cell) => cell !== ""))
    .map((row) => rowToObject(headers, row));
}

function createRow(sheet, headers, row) {
  const prepared = prepareRow(headers, row);
  sheet.appendRow(headers.map((header) => prepared[header] ?? ""));

  return prepared;
}

function updateRow(sheet, headers, id, patch) {
  if (!id) {
    throw new Error("Missing id");
  }

  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    throw new Error("Row not found: " + id);
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  const rowIndex = ids.findIndex((row) => row[0] === id);

  if (rowIndex === -1) {
    throw new Error("Row not found: " + id);
  }

  const sheetRow = rowIndex + 2;
  const current = rowToObject(
    headers,
    sheet.getRange(sheetRow, 1, 1, headers.length).getValues()[0]
  );
  const updated = prepareRow(headers, {
    ...current,
    ...patch,
    id,
  });

  sheet.getRange(sheetRow, 1, 1, headers.length).setValues([
    headers.map((header) => updated[header] ?? ""),
  ]);

  return updated;
}

function deleteRow(sheet, id) {
  if (!id) {
    throw new Error("Missing id");
  }

  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    throw new Error("Row not found: " + id);
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  const rowIndex = ids.findIndex((row) => row[0] === id);

  if (rowIndex === -1) {
    throw new Error("Row not found: " + id);
  }

  sheet.deleteRow(rowIndex + 2);

  return { id };
}

function prepareRow(headers, row) {
  return headers.reduce((record, header) => {
    record[header] = row[header] ?? "";
    return record;
  }, {});
}

function rowToObject(headers, row) {
  return headers.reduce((record, header, index) => {
    const value = row[index];

    if (value === "") {
      return record;
    }

    record[header] = NUMBER_FIELDS.has(header) ? Number(value) : String(value);
    return record;
  }, {});
}

function uploadFile(file) {
  if (!file || !file.base64 || !file.fileName) {
    throw new Error("Missing file payload");
  }

  const folderId = PropertiesService.getScriptProperties().getProperty("DRIVE_FOLDER_ID");

  if (!folderId) {
    throw new Error("Missing DRIVE_FOLDER_ID script property");
  }

  const bytes = Utilities.base64Decode(file.base64);
  const blob = Utilities.newBlob(
    bytes,
    file.mimeType || "application/octet-stream",
    file.fileName
  );
  const createdFile = DriveApp.getFolderById(folderId).createFile(blob);

  createdFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return {
    fileId: createdFile.getId(),
    url: "https://drive.google.com/uc?export=view&id=" + createdFile.getId(),
    name: createdFile.getName(),
  };
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
