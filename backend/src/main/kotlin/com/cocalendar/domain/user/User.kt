package com.cocalendar.domain.user

import com.cocalendar.common.BaseEntity
import jakarta.persistence.*

@Entity
@Table(name = "users")
class User(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(length = 255)
    var email: String? = null,

    @Column(nullable = false, length = 100)
    var nickname: String,

    @Column(name = "profile_image_url", length = 500)
    var profileImageUrl: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    var role: UserRole = UserRole.MEMBER,

    @Column(name = "oauth_provider", nullable = false, length = 20)
    var oauthProvider: String,

    @Column(name = "oauth_provider_id", nullable = false, length = 255)
    var oauthProviderId: String,
) : BaseEntity()
