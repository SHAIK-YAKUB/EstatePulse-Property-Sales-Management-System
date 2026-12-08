package com.psms.service;

import com.psms.exception.BadRequestException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Stores and cleans up uploaded property images on the local filesystem safely.
 */
@Service
public class FileStorageService {

    private static final Map<String, String> ALLOWED_CONTENT_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private final Path uploadRoot;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public String storePropertyImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an image file to upload.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.containsKey(contentType.toLowerCase())) {
            throw new BadRequestException("Only JPG, PNG, and WebP images are supported.");
        }

        String extension = ALLOWED_CONTENT_TYPES.get(contentType.toLowerCase());
        String fileName = UUID.randomUUID() + extension;

        try {
            Path propertiesDir = uploadRoot.resolve("properties").normalize();
            Files.createDirectories(propertiesDir);

            Path targetPath = propertiesDir.resolve(fileName).normalize();
            if (!targetPath.startsWith(propertiesDir)) {
                throw new BadRequestException("Invalid file destination path.");
            }

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }

            return "/uploads/properties/" + fileName;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded image.", ex);
        }
    }

    public void deleteFileByUrl(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith("/uploads/")) {
            return;
        }
        String relativePath = fileUrl.substring("/uploads/".length());
        Path targetPath = uploadRoot.resolve(relativePath).normalize();
        if (!targetPath.startsWith(uploadRoot)) {
            return;
        }
        try {
            Files.deleteIfExists(targetPath);
        } catch (IOException ignored) {
            // Non-fatal cleanup failure should not block primary operation
        }
    }
}
