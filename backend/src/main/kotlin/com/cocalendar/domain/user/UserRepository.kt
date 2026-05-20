package com.cocalendar.domain.user

import org.springframework.data.jpa.repository.JpaRepository

interface UserRepository : JpaRepository<User, Long> {
    fun findByOauthProviderAndOauthProviderId(
        oauthProvider: String,
        oauthProviderId: String,
    ): User?
}
