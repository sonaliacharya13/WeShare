
package com.weshare.backend.controller;

import com.weshare.backend.entity.ShareSession;
import com.weshare.backend.service.ShareService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import com.weshare.backend.entity.SharedFile;
import com.weshare.backend.service.FileStorageService;
import java.nio.file.Path;

import java.io.ByteArrayOutputStream;
import java.util.HashSet;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import java.nio.file.Files;

@RestController
@RequestMapping("/api/shares")
public class ShareController {

    private final ShareService shareService;
    private final FileStorageService fileStorageService;

    public ShareController(
        ShareService shareService,
        FileStorageService fileStorageService) {

    this.shareService = shareService;
    this.fileStorageService = fileStorageService;
}

    @PostMapping
    public ResponseEntity<?> createShare(
            @RequestParam("files") List<MultipartFile> files) {

        try {
            ShareSession session = shareService.createShare(files);

            return ResponseEntity.ok(Map.of(
                    "message", "Files uploaded successfully!",
                    "shareToken", session.getShareToken(),
                    "expiresAt", session.getExpiresAt()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));

        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "File upload failed."));
        }
    }

    @GetMapping("/{token}")
public ResponseEntity<?> getShareDetails(@PathVariable String token) {

    try {
        return ResponseEntity.ok(
                shareService.getShareDetails(token)
        );

    } catch (IllegalArgumentException e) {
        return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
    }
}

@GetMapping("/{token}/files/{fileId}")
public ResponseEntity<?> downloadFile(
        @PathVariable String token,
        @PathVariable Long fileId) {

    try {
        SharedFile file =
                shareService.getFileForDownload(token, fileId);

        Path path = fileStorageService.getFile(file.getStoragePath());

        org.springframework.core.io.Resource resource =
                new org.springframework.core.io.UrlResource(path.toUri());

        return ResponseEntity.ok()
                .header(
                    org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"" + file.getOriginalName() + "\""
                )
                .contentType(
                    org.springframework.http.MediaType.APPLICATION_OCTET_STREAM
                )
                .body(resource);

    } catch (IllegalArgumentException e) {
        return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));

    } catch (java.net.MalformedURLException e) {
        return ResponseEntity.internalServerError()
                .body(Map.of("error", "Unable to access file."));
    }
}

@GetMapping("/{token}/download-all")
public ResponseEntity<?> downloadAllFiles(
        @PathVariable String token) {

    try {
        List<SharedFile> files =
                shareService.getFilesForDownload(token);

        if (files.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "No files available."));
        }

        ByteArrayOutputStream byteArrayOutputStream =
                new ByteArrayOutputStream();

        Set<String> usedNames = new HashSet<>();

        try (ZipOutputStream zipOutputStream =
                     new ZipOutputStream(byteArrayOutputStream)) {

            for (SharedFile file : files) {

                Path path = fileStorageService
                        .getFile(file.getStoragePath());

                String fileName = file.getOriginalName()
                        .replace("\\", "/");

                fileName = fileName.substring(
                        fileName.lastIndexOf("/") + 1);

                String uniqueName = fileName;
                int count = 1;

                while (!usedNames.add(uniqueName)) {
                    int dot = fileName.lastIndexOf(".");

                    if (dot > 0) {
                        uniqueName = fileName.substring(0, dot)
                                + "(" + count++ + ")"
                                + fileName.substring(dot);
                    } else {
                        uniqueName = fileName
                                + "(" + count++ + ")";
                    }
                }

                zipOutputStream.putNextEntry(
                        new ZipEntry(uniqueName));

                Files.copy(path, zipOutputStream);

                zipOutputStream.closeEntry();
            }
        }

        return ResponseEntity.ok()
                .header(
                    org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"weshare-files.zip\""
                )
                .contentType(
                    org.springframework.http.MediaType.APPLICATION_OCTET_STREAM
                )
                .body(byteArrayOutputStream.toByteArray());

    } catch (IllegalArgumentException e) {

        return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));

    } catch (IOException e) {

        return ResponseEntity.internalServerError()
                .body(Map.of("error", "ZIP creation failed."));
    }
}

}
