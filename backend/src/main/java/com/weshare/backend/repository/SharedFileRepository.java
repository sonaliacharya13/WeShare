
package com.weshare.backend.repository;

import com.weshare.backend.entity.SharedFile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SharedFileRepository
        extends JpaRepository<SharedFile, Long> {

    List<SharedFile> findByShareSessionId(Long sessionId);
}
