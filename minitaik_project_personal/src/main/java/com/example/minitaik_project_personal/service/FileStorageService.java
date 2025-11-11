package com.example.minitaik_project_personal.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    // returns relative public path like /uploads/messages/{filename}
    public String storeFile(MultipartFile file, String subFolder) {
        if (file == null || file.isEmpty()) return null;

        try {
            Path basePath = Paths.get(uploadDir);
            if (!Files.exists(basePath)) Files.createDirectories(basePath);

            Path targetFolder = basePath;
            if (subFolder != null && !subFolder.isBlank()) {
                targetFolder = basePath.resolve(subFolder);
                if (!Files.exists(targetFolder)) Files.createDirectories(targetFolder);
            }

            String original = StringUtils.cleanPath(file.getOriginalFilename());
            String filename = UUID.randomUUID().toString() + "_" + original;
            Path target = targetFolder.resolve(filename);

            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            // return relative url for serving (WebMvcConfig maps /uploads/**)
            String relative = "/uploads";
            if (subFolder != null && !subFolder.isBlank()) relative += "/" + subFolder;
            relative += "/" + filename;
            return relative;
        } catch (IOException e) {
            throw new RuntimeException("Could not store file: " + e.getMessage(), e);
        }
    }
}
