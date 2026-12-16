/**
 * K-Architecture 3D Design — Google Drive STL Receiver
 *
 * SETUP (takes ~3 minutes):
 * 1. Create a folder in Google Drive (e.g. "K-Architecture STL Submissions").
 * 2. Open that folder and copy its Folder ID from the URL:
 *      https://drive.google.com/drive/folders/THIS_PART_IS_THE_FOLDER_ID
 * 3. Paste the Folder ID into FOLDER_ID below.
 * 4. Go to https://script.google.com -> New project -> paste this entire file.
 * 5. Click Deploy -> New deployment -> Type: Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Click Deploy, authorize Drive access, and copy the Web App URL.
 * 7. Paste that Web App URL into js/uploadConfig.js (TEACHER_UPLOAD_URL) and push to GitHub!
 */

const FOLDER_ID = 'PASTE_YOUR_GOOGLE_DRIVE_FOLDER_ID_HERE';

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const rawName = (payload.filename || 'student-design.stl').toString();
    const safeName = rawName.replace(/[^a-zA-Z0-9._\-\uAC00-\uD7A3 ]/g, '_').slice(0, 100);

    const bytes = Utilities.base64Decode(payload.stlBase64);
    const blob = Utilities.newBlob(bytes, 'application/octet-stream', safeName);

    const parentFolder = DriveApp.getFolderById(FOLDER_ID);

    // Optional: automatically organize into class subfolders if student typed a Class/Group
    let targetFolder = parentFolder;
    const className = (payload.className || '').toString().trim().replace(/[^a-zA-Z0-9._\-\uAC00-\uD7A3 ]/g, '_');
    if (className) {
      const existing = parentFolder.getFoldersByName(className);
      targetFolder = existing.hasNext() ? existing.next() : parentFolder.createFolder(className);
    }

    const file = targetFolder.createFile(blob);

    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true,
        fileName: file.getName(),
        fileId: file.getId()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        ok: false,
        error: err.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'K-Architecture STL Uploader is running!' }))
    .setMimeType(ContentService.MimeType.JSON);
}
