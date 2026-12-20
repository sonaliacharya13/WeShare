
package com.weshare.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ShareResponse(
        String shareToken,
        LocalDateTime expiresAt,
        List<FileInfo> files
) {
    public record FileInfo(
            Long id,
            String originalName,
            Long fileSize,
            String fileType
    ) {}
}
