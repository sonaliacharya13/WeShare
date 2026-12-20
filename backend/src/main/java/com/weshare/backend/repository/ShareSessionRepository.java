
package com.weshare.backend.repository;

import com.weshare.backend.entity.ShareSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ShareSessionRepository
        extends JpaRepository<ShareSession, Long> {

    Optional<ShareSession> findByShareToken(String shareToken);
}
