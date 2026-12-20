
package com.weshare.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    public Path getFile(String storagePath) {
    Path path = Paths.get(storagePath).toAbsolutePath().normalize();

    if (!Files.exists(path) || !Files.isRegularFile(path)) {
        throw new IllegalArgumentException("File not found.");
    }

    return path;
}

    public String storeFile(MultipartFile file) throws IOException {

        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(uploadPath);

        String storedName = UUID.randomUUID().toString();

        String originalName = Paths.get(file.getOriginalFilename())
                .getFileName()
                .toString();

        String extension = "";

        int dotIndex = originalName.lastIndexOf(".");

        if (dotIndex > 0) {
            extension = originalName.substring(dotIndex);
        }

        storedName += extension;

        Path targetLocation = uploadPath.resolve(storedName)
                .normalize();

        if (!targetLocation.startsWith(uploadPath)) {
            throw new IOException("Invalid file path");
        }

        Files.copy(
                file.getInputStream(),
                targetLocation,
                StandardCopyOption.REPLACE_EXISTING
        );

        return targetLocation.toString();
    }

}
