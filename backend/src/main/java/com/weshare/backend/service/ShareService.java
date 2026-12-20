
package com.weshare.backend.service;

import com.weshare.backend.entity.ShareSession;
import com.weshare.backend.entity.SharedFile;
import com.weshare.backend.repository.ShareSessionRepository;
import com.weshare.backend.repository.SharedFileRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import com.weshare.backend.dto.ShareResponse;

@Service
public class ShareService {
    public ShareResponse getShareDetails(String token) {

    ShareSession session = shareSessionRepository
            .findByShareToken(token)
            .orElseThrow(() ->
                    new IllegalArgumentException("Share link not found."));

    if (session.getExpiresAt().isBefore(
            java.time.LocalDateTime.now())) {
        throw new IllegalArgumentException("Share link has expired.");
    }

    List<SharedFile> files =
            sharedFileRepository.findByShareSessionId(session.getId());

    List<ShareResponse.FileInfo> fileInfos = files.stream()
            .map(file -> new ShareResponse.FileInfo(
                    file.getId(),
                    file.getOriginalName(),
                    file.getFileSize(),
                    file.getFileType()
            ))
            .toList();

    return new ShareResponse(
            session.getShareToken(),
            session.getExpiresAt(),
            fileInfos
    );
}
    private final ShareSessionRepository shareSessionRepository;
    private final SharedFileRepository sharedFileRepository;
    private final FileStorageService fileStorageService;

    public ShareService(
            ShareSessionRepository shareSessionRepository,
            SharedFileRepository sharedFileRepository,
            FileStorageService fileStorageService) {

        this.shareSessionRepository = shareSessionRepository;
        this.sharedFileRepository = sharedFileRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(rollbackFor = Exception.class)
    public ShareSession createShare(List<MultipartFile> files)
            throws IOException {

        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("Please select files.");
        }

        if (files.size() > 20) {
            throw new IllegalArgumentException("Maximum 20 files allowed.");
        }

        long totalSize = 0;

        for (MultipartFile file : files) {
            if (file.isEmpty()) {
                throw new IllegalArgumentException("Empty files are not allowed.");
            }

            totalSize += file.getSize();
        }

        if (totalSize > 100L * 1024 * 1024) {
            throw new IllegalArgumentException("Total upload size exceeds 100 MB.");
        }

        ShareSession session =
                shareSessionRepository.save(new ShareSession());

        for (MultipartFile file : files) {

            String storagePath = fileStorageService.storeFile(file);

            SharedFile sharedFile = new SharedFile();

            sharedFile.setOriginalName(
                    file.getOriginalFilename() == null
                            ? "unnamed"
                            : file.getOriginalFilename()
            );

            sharedFile.setStoredName(
                    Path.of(storagePath).getFileName().toString()
            );

            sharedFile.setFileType(file.getContentType());
            sharedFile.setFileSize(file.getSize());
            sharedFile.setStoragePath(storagePath);
            sharedFile.setShareSession(session);

            sharedFileRepository.save(sharedFile);
        }

        return session;
    }
    @Transactional(readOnly = true)
public SharedFile getFileForDownload(String token, Long fileId) {

    ShareSession session = shareSessionRepository
            .findByShareToken(token)
            .orElseThrow(() ->
                    new IllegalArgumentException("Share link not found."));

    if (session.getExpiresAt().isBefore(
            java.time.LocalDateTime.now())) {
        throw new IllegalArgumentException("Share link has expired.");
    }

    return sharedFileRepository.findById(fileId)
            .filter(file -> file.getShareSession().getId()
                    .equals(session.getId()))
            .orElseThrow(() ->
                    new IllegalArgumentException("File not found."));
}

@Transactional(readOnly = true)
public List<SharedFile> getFilesForDownload(String token) {

    ShareSession session = shareSessionRepository
            .findByShareToken(token)
            .orElseThrow(() ->
                    new IllegalArgumentException("Share link not found."));

    if (session.getExpiresAt().isBefore(
            java.time.LocalDateTime.now())) {
        throw new IllegalArgumentException("Share link has expired.");
    }

    return sharedFileRepository
            .findByShareSessionId(session.getId());
}

}
